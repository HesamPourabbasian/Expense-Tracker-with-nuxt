import prisma from '~~/server/utils/prisma'
import { getAccountCurrentBalance } from '~~/server/utils/account'
import { parseOptionalText, parsePositiveAmount, parsePositiveIntId, parseValidDate } from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const id = parsePositiveIntId(getRouterParam(event, 'id'), 'شناسه انتقال نامعتبر است')
  const body = await readBody(event)

  const transaction = await prisma.transaction.findUnique({
    where: { id },
    include: {
      sourceAccount: true,
      destinationAccount: true
    }
  })

  if (!transaction || transaction.userId !== user.id) {
    throw createError({ statusCode: 404, statusMessage: 'تراکنش یافت نشد' })
  }

  const newAmount = body?.amount !== undefined
    ? parsePositiveAmount(body.amount, 'مبلغ انتقال باید عددی مثبت و معتبر باشد')
    : transaction.amount

  const newSourceId = body?.sourceAccountId !== undefined
    ? parsePositiveIntId(body.sourceAccountId, 'شناسه حساب مبدأ نامعتبر است')
    : (transaction.sourceAccountId ?? transaction.bankAccountId)
  const newDestId = body?.destinationAccountId !== undefined
    ? parsePositiveIntId(body.destinationAccountId, 'شناسه حساب مقصد نامعتبر است')
    : (transaction.destinationAccountId ?? transaction.bankAccountId)

  if (newSourceId === newDestId) {
    throw createError({ statusCode: 400, statusMessage: 'حساب مبدأ و مقصد نمی‌توانند یکسان باشند' })
  }

  const [sourceAcc, destAcc] = await Promise.all([
    prisma.bankAccount.findUnique({ where: { id: newSourceId } }),
    prisma.bankAccount.findUnique({ where: { id: newDestId } })
  ])

  if (!sourceAcc || sourceAcc.userId !== user.id) {
    throw createError({ statusCode: 404, statusMessage: 'حساب مبدأ یافت نشد یا متعلق به شما نیست' })
  }
  if (!destAcc || destAcc.userId !== user.id) {
    throw createError({ statusCode: 404, statusMessage: 'حساب مقصد یافت نشد یا متعلق به شما نیست' })
  }

  const newDate = body?.date !== undefined
    ? parseValidDate(body.date, 'تاریخ نامعتبر است')
    : transaction.date

  const newDescription = body?.description !== undefined
    ? parseOptionalText(body.description, 500, 'توضیحات نباید بیشتر از ۵۰۰ کاراکتر باشد')
    : transaction.description

  const pairedId = transaction.relatedTransactionId
  const pairedTx = pairedId ? await prisma.transaction.findUnique({ where: { id: pairedId } }) : null

  const isCurrentSource = transaction.sourceAccountId === transaction.bankAccountId || (!transaction.sourceAccountId && !pairedTx)
  const sourceTxId = isCurrentSource ? transaction.id : (pairedTx ? pairedTx.id : transaction.id)
  const destTxId = isCurrentSource ? (pairedTx ? pairedTx.id : null) : transaction.id

  return await prisma.$transaction(async (tx) => {
    const currentSourceBalance = await getAccountCurrentBalance(newSourceId, tx)
    const oldSourceId = transaction.sourceAccountId ?? (isCurrentSource ? transaction.bankAccountId : (pairedTx?.bankAccountId ?? 0))
    
    const availableBalance = (oldSourceId === newSourceId)
      ? currentSourceBalance + transaction.amount
      : currentSourceBalance

    if (availableBalance < newAmount) {
      throw createError({ statusCode: 400, statusMessage: 'موجودی حساب مبدأ برای این انتقال کافی نیست' })
    }

    const updatedSource = await tx.transaction.update({
      where: { id: sourceTxId },
      data: {
        bankAccountId: newSourceId,
        sourceAccountId: newSourceId,
        destinationAccountId: newDestId,
        amount: newAmount,
        date: newDate,
        description: newDescription
      },
      include: {
        bankAccount: { select: { id: true, name: true, icon: true } },
        sourceAccount: { select: { id: true, name: true, icon: true } },
        destinationAccount: { select: { id: true, name: true, icon: true } }
      }
    })

    if (destTxId) {
      await tx.transaction.update({
        where: { id: destTxId },
        data: {
          bankAccountId: newDestId,
          sourceAccountId: newSourceId,
          destinationAccountId: newDestId,
          amount: newAmount,
          date: newDate,
          description: newDescription
        }
      })
    }

    return isCurrentSource ? updatedSource : await tx.transaction.findUnique({
      where: { id: transaction.id },
      include: {
        bankAccount: { select: { id: true, name: true, icon: true } },
        sourceAccount: { select: { id: true, name: true, icon: true } },
        destinationAccount: { select: { id: true, name: true, icon: true } }
      }
    })
  }, { isolationLevel: 'Serializable' })
})

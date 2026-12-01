import prisma from '~~/server/utils/prisma'
import { getAccountCurrentBalance } from '~~/server/utils/account'
import { parseOptionalText, parsePositiveAmount, parsePositiveIntId, parseValidDate } from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const body = await readBody(event)

  const sourceAccountId = parsePositiveIntId(body?.sourceAccountId, 'شناسه حساب مبدأ نامعتبر است')
  const destinationAccountId = parsePositiveIntId(body?.destinationAccountId, 'شناسه حساب مقصد نامعتبر است')

  if (sourceAccountId === destinationAccountId) {
    throw createError({ statusCode: 400, statusMessage: 'حساب مبدأ و مقصد نمی‌توانند یکسان باشند' })
  }

  const amount = parsePositiveAmount(body?.amount, 'مبلغ انتقال باید عددی مثبت و معتبر باشد')
  const parsedDate = parseValidDate(body?.date, 'تاریخ انتقال نامعتبر است')
  const description = parseOptionalText(body?.description, 500, 'توضیحات نباید بیشتر از ۵۰۰ کاراکتر باشد')

  const [sourceAccount, destinationAccount] = await Promise.all([
    prisma.bankAccount.findUnique({ where: { id: sourceAccountId } }),
    prisma.bankAccount.findUnique({ where: { id: destinationAccountId } })
  ])

  if (!sourceAccount || sourceAccount.userId !== user.id) {
    throw createError({ statusCode: 404, statusMessage: 'حساب مبدأ یافت نشد یا متعلق به شما نیست' })
  }
  if (!destinationAccount || destinationAccount.userId !== user.id) {
    throw createError({ statusCode: 404, statusMessage: 'حساب مقصد یافت نشد یا متعلق به شما نیست' })
  }

  const result = await prisma.$transaction(async (tx) => {
    const sourceBalance = await getAccountCurrentBalance(sourceAccountId, tx)
    if (sourceBalance < amount) {
      throw createError({ statusCode: 400, statusMessage: 'موجودی حساب مبدأ برای این انتقال کافی نیست' })
    }

    const sourceTx = await tx.transaction.create({
      data: {
        userId: user.id,
        bankAccountId: sourceAccountId,
        type: 'transfer',
        amount,
        description,
        date: parsedDate,
        sourceAccountId,
        destinationAccountId,
        isUnnecessary: false
      }
    })

    const destTx = await tx.transaction.create({
      data: {
        userId: user.id,
        bankAccountId: destinationAccountId,
        type: 'transfer',
        amount,
        description,
        date: parsedDate,
        sourceAccountId,
        destinationAccountId,
        relatedTransactionId: sourceTx.id,
        isUnnecessary: false
      }
    })

    // Link source transaction to destination transaction
    const updatedSourceTx = await tx.transaction.update({
      where: { id: sourceTx.id },
      data: { relatedTransactionId: destTx.id },
      include: {
        bankAccount: { select: { id: true, name: true, icon: true } },
        sourceAccount: { select: { id: true, name: true, icon: true } },
        destinationAccount: { select: { id: true, name: true, icon: true } }
      }
    })

    return {
      success: true,
      transaction: updatedSourceTx,
      pairedTransactionId: destTx.id
    }
  }, { isolationLevel: 'Serializable' })

  return result
})

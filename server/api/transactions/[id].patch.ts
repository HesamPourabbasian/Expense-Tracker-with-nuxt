import prisma from '~~/server/utils/prisma'
import { getAccountCurrentBalance } from '~~/server/utils/account'
import { resolveUserCategorySlug } from '~~/server/utils/categories'
import { handleLinkedTransactionUpdated } from '~~/server/utils/debt'
import {
  parseOptionalText,
  parsePositiveAmount,
  parsePositiveIntId,
  parseValidDate
} from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const id = parsePositiveIntId(getRouterParam(event, 'id'), 'شناسه تراکنش نامعتبر است')

  const body = await readBody(event)

  const transaction = await prisma.transaction.findUnique({
    where: { id },
    include: {
      sourceAccount: true,
      destinationAccount: true
    }
  })

  if (!transaction || transaction.userId !== user.id) {
    throw createError({ statusCode: 404, statusMessage: 'Transaction not found' })
  }

  // Handle transfer transactions
  if (transaction.type === 'transfer' || transaction.type === 'TRANSFER') {
    const rawAmount = body.amount !== undefined ? (typeof body.amount === 'number' ? body.amount : Number(body.amount)) : transaction.amount
    const newAmount = rawAmount
    if (newAmount !== undefined && (!Number.isFinite(newAmount) || newAmount <= 0)) {
      throw createError({ statusCode: 400, statusMessage: 'مبلغ انتقال باید عددی مثبت باشد' })
    }

    const newSourceId = body.sourceAccountId !== undefined ? Number(body.sourceAccountId) : (transaction.sourceAccountId ?? transaction.bankAccountId)
    const newDestId = body.destinationAccountId !== undefined ? Number(body.destinationAccountId) : (transaction.destinationAccountId ?? transaction.bankAccountId)

    if (!Number.isInteger(newSourceId) || newSourceId <= 0 || !Number.isInteger(newDestId) || newDestId <= 0) {
      throw createError({ statusCode: 400, statusMessage: 'شناسه حساب مبدأ و مقصد نامعتبر است' })
    }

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

    const newDate = body.date ? new Date(body.date) : transaction.date
    if (isNaN(newDate.getTime())) {
      throw createError({ statusCode: 400, statusMessage: 'تاریخ نامعتبر است' })
    }

    const newDescription = body.description !== undefined ? (body.description?.trim() || null) : transaction.description

    const pairedId = transaction.relatedTransactionId
    const pairedTx = pairedId ? await prisma.transaction.findUnique({ where: { id: pairedId } }) : null

    // Determine which transaction record is source and which is destination
    const isCurrentSource = transaction.sourceAccountId === transaction.bankAccountId || (!transaction.sourceAccountId && !pairedTx)
    const sourceTxId = isCurrentSource ? transaction.id : (pairedTx ? pairedTx.id : transaction.id)
    const destTxId = isCurrentSource ? (pairedTx ? pairedTx.id : null) : transaction.id

    return await prisma.$transaction(async (tx) => {
      // Check available balance on new source account
      const currentSourceBalance = await getAccountCurrentBalance(newSourceId, tx)
      const oldSourceId = transaction.sourceAccountId ?? (isCurrentSource ? transaction.bankAccountId : (pairedTx?.bankAccountId ?? 0))
      
      const availableBalance = (oldSourceId === newSourceId)
        ? currentSourceBalance + transaction.amount
        : currentSourceBalance

      if (availableBalance < newAmount) {
        throw createError({ statusCode: 400, statusMessage: 'موجودی حساب مبدأ برای این انتقال کافی نیست' })
      }

      // Update source transaction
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

      // Update paired destination transaction if it exists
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
  }

  // Handle standard income/expense and balance adjustment transactions
  const { type, amount, description, date, isUnnecessary } = body
  const isBalanceAdjustment = transaction.type === 'balance'

  if (isBalanceAdjustment) {
    if (type && type !== 'balance') {
      throw createError({ statusCode: 400, statusMessage: 'نوع تراکنش تنظیم موجودی قابل تغییر نیست' })
    }
  } else if (type && !['income', 'expense'].includes(type)) {
    throw createError({ statusCode: 400, statusMessage: 'Type must be income or expense' })
  }

  let numAmount: number | undefined
  if (amount !== undefined) {
    if (isBalanceAdjustment) {
      const parsed = typeof amount === 'number' ? amount : Number(amount)
      if (!Number.isFinite(parsed) || Math.abs(parsed) > 1e15) {
        throw createError({ statusCode: 400, statusMessage: 'مبلغ نامعتبر است' })
      }
      numAmount = parsed
    } else {
      numAmount = parsePositiveAmount(amount, 'مبلغ باید عددی مثبت و معتبر باشد')
    }
  }

  const parsedDate = date !== undefined ? parseValidDate(date, 'تاریخ نامعتبر است') : undefined
  const parsedDescription = description !== undefined
    ? parseOptionalText(description, 500, 'توضیحات نباید بیشتر از ۵۰۰ کاراکتر باشد')
    : undefined
  const parsedCategory = !isBalanceAdjustment && body?.category !== undefined
    ? await resolveUserCategorySlug(user.id, body.category)
    : undefined

  return await prisma.$transaction(async (tx) => {
    const updated = await tx.transaction.update({
      where: { id },
      data: {
        ...(type && { type }),
        ...(parsedCategory !== undefined && { category: parsedCategory }),
        ...(numAmount !== undefined && { amount: numAmount }),
        ...(parsedDescription !== undefined && { description: parsedDescription }),
        ...(parsedDate && { date: parsedDate }),
        ...(isUnnecessary !== undefined && { isUnnecessary: Boolean(isUnnecessary) })
      },
      include: {
        bankAccount: { select: { id: true, name: true, icon: true } }
      }
    })

    if (numAmount !== undefined || parsedDate) {
      await handleLinkedTransactionUpdated(tx, user.id, 'transactionId', id, {
        amount: numAmount,
        date: parsedDate
      })
    }

    return updated
  })
})

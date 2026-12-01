import prisma from '~~/server/utils/prisma'
import {
  parseOptionalText,
  parsePositiveAmount,
  parsePositiveIntId,
  parseRequiredText,
  parseValidDate
} from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const body = await readBody(event)
  const { type, status, paymentMethod, bankAccountId, paymentDate } = body

  const person = parseRequiredText(body?.person, 120, 'نام طرف حساب الزامی است', 'نام طرف حساب نباید بیشتر از ۱۲۰ کاراکتر باشد')
  if (!['I_OWE', 'OWED_TO_ME'].includes(type)) {
    throw createError({ statusCode: 400, statusMessage: 'Type must be I_OWE or OWED_TO_ME' })
  }

  const amount = parsePositiveAmount(body?.amount, 'Amount must be a positive finite number')
  const parsedDate = parseValidDate(body?.date, 'تاریخ بدهی یا طلب نامعتبر است')
  const description = parseOptionalText(body?.description, 500, 'توضیحات نباید بیشتر از ۵۰۰ کاراکتر باشد')

  const isPaid = status === 'paid'
  const resolvedPaymentDate = paymentDate
    ? parseValidDate(paymentDate, 'تاریخ تسویه نامعتبر است')
    : parsedDate

  if (isPaid) {
    if (!paymentMethod || !['bank', 'cash'].includes(paymentMethod)) {
      throw createError({ statusCode: 400, statusMessage: 'لطفاً روش پرداخت (حساب بانکی یا نقدی) را مشخص کنید' })
    }
    if (paymentMethod === 'bank') {
      parsePositiveIntId(bankAccountId, 'لطفاً حساب بانکی معتبر را انتخاب کنید')
    }
  }

  return await prisma.$transaction(async (tx) => {
    let createdTransactionId: number | null = null
    let createdCashTransactionId: number | null = null
    let targetBankAccountId: number | null = null

    if (isPaid) {
      const txType = type === 'I_OWE' ? 'expense' : 'income'
      const baseNote = type === 'I_OWE' ? `پرداخت بدهی به ${person}` : `دریافت طلب از ${person}`
      const txDescription = description ? `${baseNote} (${description})` : baseNote

      if (paymentMethod === 'bank') {
        targetBankAccountId = Number(bankAccountId)
        const account = await tx.bankAccount.findUnique({ where: { id: targetBankAccountId } })
        if (!account || account.userId !== user.id) {
          throw createError({ statusCode: 404, statusMessage: 'حساب بانکی یافت نشد' })
        }

        const newTx = await tx.transaction.create({
          data: {
            userId: user.id,
            bankAccountId: targetBankAccountId,
            type: txType,
            amount,
            description: txDescription,
            date: resolvedPaymentDate
          }
        })
        createdTransactionId = newTx.id
      } else if (paymentMethod === 'cash') {
        const newCashTx = await tx.cashTransaction.create({
          data: {
            userId: user.id,
            type: txType,
            amount,
            description: txDescription,
            date: resolvedPaymentDate
          }
        })
        createdCashTransactionId = newCashTx.id
      }
    }

    const debt = await tx.debt.create({
      data: {
        userId: user.id,
        person,
        amount,
        type,
        description,
        status: isPaid ? 'paid' : 'pending',
        date: parsedDate,
        paymentDate: isPaid ? resolvedPaymentDate : null,
        bankAccountId: targetBankAccountId,
        isCash: isPaid && paymentMethod === 'cash',
        transactionId: createdTransactionId,
        cashTransactionId: createdCashTransactionId
      },
      include: {
        bankAccount: {
          select: { id: true, name: true, icon: true }
        }
      }
    })

    return debt
  })
})

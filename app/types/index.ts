export interface User {
  id: number
  username: string
  avatar?: string | null
}

export interface BankAccount {
  id: number
  userId: number
  name: string
  icon: string
  createdAt: string
  updatedAt: string
  _count?: { transactions: number }
  balance?: number
  unnecessaryExpense?: number
}

export interface BankAccountWithBalance extends BankAccount {
  balance: number
  unnecessaryExpense?: number
}

export interface Transaction {
  id: number
  userId: number
  bankAccountId: number
  type: 'income' | 'expense' | 'transfer' | 'balance'
  category?: string | null
  amount: number
  description: string | null
  date: string
  isUnnecessary: boolean
  sourceAccountId?: number | null
  destinationAccountId?: number | null
  relatedTransactionId?: number | null
  createdAt: string
  updatedAt?: string
  bankAccount?: { id?: number; name: string; icon: string }
  sourceAccount?: { id: number; name: string; icon: string } | null
  destinationAccount?: { id: number; name: string; icon: string } | null
}

export interface TransferPayload {
  sourceAccountId: number
  destinationAccountId: number
  amount: number
  date: string
  description?: string | null
}

export interface PaginatedTransactions {
  transactions: Transaction[]
  pagination: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}

export interface CashTransaction {
  id: number
  userId: number
  type: 'income' | 'expense' | 'balance'
  category?: string | null
  amount: number
  description: string | null
  date: string
  createdAt: string
}

export interface DebtPayment {
  id: number
  debtId: number
  userId: number
  amount: number
  paymentDate: string
  note?: string | null
  bankAccountId?: number | null
  isCash: boolean
  transactionId?: number | null
  cashTransactionId?: number | null
  createdAt: string
  bankAccount?: { id: number; name: string; icon: string } | null
}

export interface Debt {
  id: number
  userId: number
  person: string
  amount: number
  paidAmount: number
  type: 'I_OWE' | 'OWED_TO_ME'
  description: string | null
  status: 'pending' | 'paid'
  date: string
  paymentDate?: string | null
  bankAccountId?: number | null
  isCash?: boolean
  transactionId?: number | null
  cashTransactionId?: number | null
  createdAt: string
  updatedAt: string
  bankAccount?: { id: number; name: string; icon: string } | null
  payments?: DebtPayment[]
}

export interface DashboardData {
  bankAccounts: BankAccountWithBalance[]
  totalBankBalance: number
  cashBalance: number
  monthlyIncome: number
  monthlyExpenses: number
  monthlyCashIncome: number
  monthlyCashExpenses: number
  netBalance: number
  debtsIOwe: number
  debtsOwedToMe: number
}

export interface CryptoTrade {
  id: number
  userId: number
  asset: string
  symbol: string
  type: 'BUY' | 'SELL'
  quantity: number
  price: number
  totalValue: number
  note: string | null
  date: string
  createdAt: string
  realizedProfit?: number
}

export interface CryptoHolding {
  asset: string
  symbol: string
  icon: string
  color: string
  quantity: number
  invested: number
  averagePrice: number
}

export interface CryptoMarketPrice {
  price: number
  change24h: number
}

export interface MarketRate {
  id: string
  name: string
  symbol: string
  price: number
  priceToman: number
  change24h: number
  trend: 'up' | 'down' | 'neutral'
  icon: string
  color: string
}

export interface MarketPricesResponse {
  rates: MarketRate[]
  unit: 'IRR'
  updatedAt: string
  stale: boolean
}

export interface MarketOverviewItem {
  id: string
  name: string
  symbol: string
  category: 'currency' | 'coin' | 'gold' | 'crypto'
  unit: 'IRR' | 'USD'
  price: number
  high?: number
  low?: number
  change24h: number
  trend: 'up' | 'down' | 'neutral'
  usdApprox?: number
  icon: string
}

export interface MarketOverviewResponse {
  currencies: MarketOverviewItem[]
  goldAndCoins: MarketOverviewItem[]
  cryptos: MarketOverviewItem[]
  updatedAt: string
  sources: {
    fiatGold: string
    crypto: string
  }
  stale: {
    fiatGold: boolean
    crypto: boolean
  }
}

export type CalendarEventCategory = 'personal' | 'finance' | 'work' | 'celebration'

export interface CalendarEvent {
  id: number
  userId: number
  title: string
  description: string | null
  category: CalendarEventCategory
  eventTime: string | null
  date: string
  isDone: boolean
  createdAt: string
  updatedAt: string
}

export interface CalendarMonthResponse {
  events: CalendarEvent[]
  debts: Pick<Debt, 'id' | 'person' | 'amount' | 'paidAmount' | 'type' | 'status' | 'date'>[]
}

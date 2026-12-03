import { requireAuth } from '~~/server/utils/auth'
import { getUserCategories } from '~~/server/utils/categories'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  return getUserCategories(user.id)
})

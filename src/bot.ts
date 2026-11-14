import { config } from '@/config'
import { handlers } from '@/handlers'
import { Bot } from 'grammy'
import { I18n } from '@grammyjs/i18n'
import type { BotContext } from '@/types/bot'
import { RegistrationService, AwardPointsService, PointsService } from '@/services'
import { db } from '@/db'
import { PostgresUserRepository } from '@/repositories/user.repository.drizzle'
import { ActivityRepository } from '@/repositories/activity.repository'
import { requireWorkChatMember, requireRegisteredUser, requireRole } from '@/middleware'
import { PointTransactionsRepository } from '@/repositories/pointTransactions.repository'

export const createBot = () => {
  const bot = new Bot<BotContext>(config.botToken)
  const i18n = new I18n<BotContext>({
    defaultLocale: 'ru',
    directory: 'src/locales',
  })

  bot.use(i18n.middleware())

  const transactionsRepository = new PointTransactionsRepository(db)

  const userRepository = new PostgresUserRepository(db)
  const registrationService = new RegistrationService(userRepository)

  const activityRepository = new ActivityRepository(db)
  const awardPointsService = new AwardPointsService(transactionsRepository, activityRepository)
  const pointsService = new PointsService(transactionsRepository)

  // middlewares
  const requireRegisteredUserMiddleware = requireRegisteredUser(userRepository)
  const requireTutorMiddleware = requireRole(userRepository, 'tutor')
  const requireWorkChatMemberMiddleware = requireWorkChatMember
  // const requireAdminMiddleware = requireRole(userRepository, 'admin')

  handlers(
    bot,
    registrationService,
    awardPointsService,
    pointsService,
    requireRegisteredUserMiddleware,
    requireTutorMiddleware,
    // requireAdminMiddleware,
    requireWorkChatMemberMiddleware,
  )

  return bot
}

import { config } from '@/config'
import { handlers } from '@/handlers'
import { Bot } from 'grammy'
import { I18n } from '@grammyjs/i18n'
import type { BotContext } from '@/types/bot'
import { RegistrationService, ActivityService, PointsService, RewardService } from '@/services'
import { db } from '@/db'
import { PostgresUserRepository } from '@/repositories/user.repository.drizzle'
import { ActivityRepository } from '@/repositories/activity.repository'
import { requireWorkChatMember, requireRole } from '@/middleware'
import { PointTransactionsRepository } from '@/repositories/pointTransactions.repository'
import { RewardRepository } from './repositories/rewards.repository'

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
  const rewardRepository = new RewardRepository(db)

  const activityRepository = new ActivityRepository(db)
  const activityService = new ActivityService(activityRepository)
  const pointsService = new PointsService(transactionsRepository)
  const rewardService = new RewardService(rewardRepository)

  // middlewares
  const requireTutorMiddleware = requireRole(userRepository, 'tutor')
  const requireWorkChatMemberMiddleware = requireWorkChatMember
  // const requireAdminMiddleware = requireRole(userRepository, 'admin')

  handlers(
    bot,
    registrationService,
    activityService,
    pointsService,
    rewardService,
    requireTutorMiddleware,
    // requireAdminMiddleware,
    requireWorkChatMemberMiddleware,
  )

  return bot
}

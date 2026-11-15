import type { AppBot, BotContext } from '@/types/bot'
import { callbackData, historyNavigation } from '@/keyboards'
import type { MiddlewareFn } from 'grammy'
import type { PointsService } from '@/services'

const LIMIT_HISTORY_ITEMS = 10

export const history = (
  bot: AppBot,
  pointsService: PointsService,
  ...middleware: MiddlewareFn<BotContext>[]
) => {
  bot.callbackQuery(callbackData.user.historyClose, ...middleware, async (ctx) => {
    await ctx.answerCallbackQuery()
    await ctx.deleteMessage()
  })

  bot.callbackQuery(callbackData.user.historyPattern, ...middleware, async (ctx) => {
    await ctx.answerCallbackQuery({ text: ctx.t('answer-is-accepted') })
    await ctx.deleteMessage()

    const { currentUser } = ctx

    const [_request, page] = ctx.match
    if (!page) return ctx.reply(ctx.t('page_number_not_found'))

    const offset = Number(page) * LIMIT_HISTORY_ITEMS
    const { items: operations, meta } = await pointsService.getTransactionHistory(
      currentUser.id,
      LIMIT_HISTORY_ITEMS,
      offset,
    )

    if (!operations.length) return ctx.reply(ctx.t('operations_not_found'))

    const lines = operations.map(operation => ctx.t('history-item', {
      date: operation.createdAt.toLocaleDateString('ru-RU'),
      amount: operation.amount,
      activityTitle: operation.activityTitle ?? '',
    }))

    await ctx.reply(lines.join('\n'), {
      reply_markup: historyNavigation(ctx, Number(page), meta.hasMore),
    })
  })
}

import type { AppBot, BotContext } from '@/types/bot'
import { callbackData } from '@/keyboards'
import type { MiddlewareFn } from 'grammy'

export const history = (
  bot: AppBot,
  ...middleware: MiddlewareFn<BotContext>[]
) => {
  bot.callbackQuery(callbackData.user.history, ...middleware, async (ctx) => {
    await ctx.answerCallbackQuery({ text: ctx.t('answer-is-accepted') })

    await ctx.reply('есть контакт')
  })
}

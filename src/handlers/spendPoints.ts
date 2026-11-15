import { callbackData } from '@/keyboards'
import type { AppBot } from '@/types/bot'

export const spendPoints = (bot: AppBot) => {
  bot.callbackQuery(callbackData.user.spendPoints, async (ctx) => {
    ctx.answerCallbackQuery({ text: ctx.t('answer-is-accepted') })
    ctx.reply('Сообщение получено')
  })
}

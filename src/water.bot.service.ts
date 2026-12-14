import { Injectable, OnModuleInit } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Telegraf, Markup } from 'telegraf';

const MESSAGES = [
  'Привет! Просто напоминаю про воду. Без давления.',
  'Не хочу вмешиваться, но воду кто-то изобрёл.',
  'Ничего-ничего, я подожду. Я же стакан.',
  'Кофе ты находишь, а про меня забыла. Интересный выбор.',
  'Твои клетки пишут жалобу. Там есть слово «жестокость».',
  'КАКТУСЫ ПЬЮТ ЧАЩЕ ТЕБЯ. Кактусы!',
  'Я СМОТРЮ НА ТЕБЯ ИЗ ПУСТОТЫ. ВЫПЕЙ ВОДЫ. 😭',
];

@Injectable()
export class WaterBotService implements OnModuleInit {
  private bot = new Telegraf(process.env.BOT_TOKEN!);
  private users = new Map<number, { level: number; last: number }>();

  async onModuleInit() {
    const open = Markup.inlineKeyboard([
      Markup.button.webApp('💧 Открыть стакан', process.env.WEBAPP_URL!),
    ]);

    this.bot.start((ctx) => {
      this.users.set(ctx.chat.id, { level: 0, last: Date.now() });
      return ctx.reply('Я буду напоминать тебе пить воду. Сначала вежливо.', open);
    });

    this.bot.command('drank', (ctx) => {
      this.users.set(ctx.chat.id, { level: 0, last: Date.now() });
      return ctx.reply('Спасибо! Я так счастлив(а), что аж переливаюсь 💦');
    });

    this.bot.command('stop', (ctx) => {
      this.users.delete(ctx.chat.id);
      return ctx.reply('Хорошо. Но я всё запомнил(а).');
    });

    this.bot.launch();
  }

  @Cron(CronExpression.EVERY_30_MINUTES)
  async remind() {
    for (const [chatId, u] of this.users) {
      const text = MESSAGES[Math.min(u.level, MESSAGES.length - 1)];
      await this.bot.telegram.sendMessage(chatId, text);
      u.level++;
    }
  }
}
import { Client, TextChannel, EmbedBuilder } from 'discord.js';
import cron from 'node-cron';
import { TIME_EMOJIS, WEATHER_EMOJIS } from './voteManager';

const createVoteEmbed = () => new EmbedBuilder()
    .setTitle('📅 Голосование за сессию')
    .setDescription('Выберите время и погоду для предстоящей сессии.')
    .addFields(
        { name: '⏰ Время', value: '🌅 - Утро\n🌆 - Вечер', inline: true },
        { name: '☀️ Погода', value: '☀️ - Ясно\n☁️ - Облачно\n🌧️ - Дождь', inline: true }
    )
    .setColor(0x0099FF);

export function setupScheduler(client: Client) {
    // 12:00 - Запуск голосования
    cron.schedule('0 12 * * *', async () => {
        const channel = client.channels.cache.get(process.env.CHANNEL_ID!) as TextChannel;
        if (!channel) return;

        const msg = await channel.send({ content: '@everyone', embeds: [createVoteEmbed()] });
        for (const e of [...TIME_EMOJIS, ...WEATHER_EMOJIS]) {
            await msg.react(e);
        }
        console.log('Ежедневное голосование запущено.');
    });

    // 18:00 - Подведение итогов
    cron.schedule('0 18 * * *', async () => {
        const channel = client.channels.cache.get(process.env.CHANNEL_ID!) as TextChannel;
        if (!channel) return;

        const messages = await channel.messages.fetch({ limit: 10 });
        const voteMsg = messages.find(m => m.author.id === client.user?.id && m.embeds.length > 0);

        if (!voteMsg) return;

        const getWinner = (emojis: string[]) => {
            let maxCount = -1;
            let winner = 'Нет голосов';
            emojis.forEach(e => {
                const count = (voteMsg.reactions.cache.get(e)?.count || 1) - 1;
                if (count > maxCount) {
                    maxCount = count;
                    winner = e;
                }
            });
            return { winner, count: maxCount };
        };

        const time = getWinner(TIME_EMOJIS);
        const weather = getWinner(WEATHER_EMOJIS);

        const resultEmbed = new EmbedBuilder()
            .setTitle('📢 Итоги голосования')
            .setDescription('Сессия начинается сегодня в 19:00!')
            .addFields(
                { name: 'Выбранное время', value: `${time.winner} (${time.count} голосов)`, inline: true },
                { name: 'Выбранная погода', value: `${weather.winner} (${weather.count} голосов)`, inline: true }
            )
            .setColor(0x00FF00);

        await channel.send({ content: '@everyone', embeds: [resultEmbed] });
    });
}
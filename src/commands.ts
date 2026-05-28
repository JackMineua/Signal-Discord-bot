import { Client, EmbedBuilder, TextChannel } from 'discord.js';
import { TIME_EMOJIS, WEATHER_EMOJIS } from './voteManager';

export function setupCommands(client: Client) {
    client.on('interactionCreate', async (interaction) => {
        if (!interaction.isChatInputCommand()) return;

        if (interaction.commandName === 'vote-start') {
            const channel = client.channels.cache.get(process.env.CHANNEL_ID!) as TextChannel;
            const embed = new EmbedBuilder()
                .setTitle('📅 Голосование за сессию')
                .setDescription('Выберите время и погоду для предстоящей сессии.')
                .setColor(0x0099FF)
                .addFields(
                    { name: 'Время', value: '🌅 - Утро\n🌆 - Вечер', inline: true },
                    { name: 'Погода', value: '☀️ - Ясно\n☁️ - Облачно\n🌧️ - Дождь', inline: true }
                );

            const msg = await channel.send({ content: '@everyone', embeds: [embed] });
            for (const e of [...TIME_EMOJIS, ...WEATHER_EMOJIS]) await msg.react(e);
        }

        if (interaction.commandName === 'vote-end') {
            const channel = interaction.channel as TextChannel;

            const messages = await channel.messages.fetch({ limit: 20 });
            const voteMsg = messages.find(m => m.author.id === client.user?.id && m.embeds.length > 0);

            if (!voteMsg) {
                return interaction.reply({ content: 'Голосование не найдено!', ephemeral: true });
            }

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
                .setDescription('**Сессия начинается сегодня в 19:00!**')
                .addFields(
                    { name: 'Выбранное время', value: `${time.winner} (${time.count} голосов)`, inline: true },
                    { name: 'Выбранная погода', value: `${weather.winner} (${weather.count} голосов)`, inline: true }
                )
                .setColor(0x00FF00);

            await channel.send({ content: '@everyone', embeds: [resultEmbed] });
        }
    });
}
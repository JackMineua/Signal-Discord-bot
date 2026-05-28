import { Client, MessageReaction, User, PartialMessageReaction, PartialUser } from 'discord.js';

export const TIME_EMOJIS = ['🌅', '🌆'];
export const WEATHER_EMOJIS = ['☀️', '☁️', '🌧️'];

export function setupVoteManager(client: Client) {
    client.on('messageReactionAdd', async (reaction: MessageReaction | PartialMessageReaction, user: User | PartialUser) => {
        if (user.bot) return;

        // Загрузка данных, если это частичные объекты
        if (reaction.partial) await reaction.fetch().catch(() => {});
        if (user.partial) await user.fetch().catch(() => {});

        const emoji = reaction.emoji.name;
        if (!emoji) return;

        const isTime = TIME_EMOJIS.includes(emoji);
        const isWeather = WEATHER_EMOJIS.includes(emoji);
        
        if (!isTime && !isWeather) return;

        const message = reaction.message;
        const group = isTime ? TIME_EMOJIS : WEATHER_EMOJIS;

        // Удаляем все другие реакции этого пользователя в данной категории
        for (const em of group) {
            if (em !== emoji) {
                const existingReaction = message.reactions.cache.get(em);
                if (existingReaction) {
                    await existingReaction.users.remove(user.id).catch(() => {});
                }
            }
        }
    });
}
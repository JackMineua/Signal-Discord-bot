import { Client, TextChannel, EmbedBuilder } from 'discord.js';
import axios, { AxiosResponse, AxiosError } from 'axios';

let CURRENT_AOP = 'ИЗ не обновлена';

const createAopEmbed = () => new EmbedBuilder()
    .setTitle('🗺️ Игровая зона установлена')
    .setDescription('Игровая зона изменена. Завершите все неприоритетные ситуации и направляйтесь туда.')
    .addFields(
        { name: '📌 Текущая игровая зона:', value: `**${CURRENT_AOP}**`, inline: true },
    )
    .setColor(0x0099FF);

export function aopUpdate(client: Client) {
    setInterval(() => {
        axios.get(`https://signal.colisium.net/api/fivem/aop?token=${process.env.CAD_TOKEN}`).then(async (res: AxiosResponse) => {
            if(CURRENT_AOP == res.data) return;
            else {
                CURRENT_AOP = res.data;

                const channel = client.channels.cache.get(process.env.CHANNEL_ID!) as TextChannel;
                if (!channel) return;

                await channel.send({ content: '@everyone', embeds: [createAopEmbed()] });
            }
        })
    }, 10000)
}
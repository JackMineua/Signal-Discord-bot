import { Client, GatewayIntentBits, Partials, TextChannel } from 'discord.js';
import 'dotenv/config';
import { setupCommands } from './src/commands';
import { setupScheduler } from './src/scheduler';
import { setupVoteManager } from './src/voteManager';
import { aopUpdate } from './src/aopUpdate';

export const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMessageReactions],
    partials: [Partials.Message, Partials.Channel, Partials.Reaction]
});

client.once('ready', async () => {
    console.log(`Бот запущен как ${client.user?.tag}`);
    setupCommands(client);
    setupScheduler(client);
    setupVoteManager(client);
    aopUpdate(client);
    const channel = await client.channels.fetch(process.env.CHANNEL_ID!) as TextChannel;
    await channel.messages.fetch({ limit: 5 }); 
});

client.login(process.env.TOKEN);
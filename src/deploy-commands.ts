import { REST, Routes, SlashCommandBuilder } from 'discord.js';
import 'dotenv/config';

const commands = [
    new SlashCommandBuilder().setName('vote-start').setDescription('Запустить голосование вручную'),
    new SlashCommandBuilder().setName('vote-end').setDescription('Завершить голосование и подвести итоги')
].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN!);

(async () => {
    try {
        await rest.put(Routes.applicationCommands(process.env.CLIENT_ID!), { body: commands });
        console.log('Команды успешно зарегистрированы!');
    } catch (error) {
        console.error(error);
    }
})();
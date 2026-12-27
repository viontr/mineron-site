// Rehberi ve komutları bottan alır, game.json'a yazar: node update-game.mjs. Bot deposu yandaki klasörde olmalı (../mineron).
// Hiçbir şeye bağlanmaz, yalnızca dosyaları okur. Yeni özellik canlıya çıktıktan sonra çalıştırılır.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const LOCALES = ['en', 'tr'];
const SUBCOMMAND = 1;
const src = new URL('../mineron/main_bot/src/', import.meta.url);
const load = async (path) => (await import(new URL(path, src))).default;
const [getGuide, getTexts] = await Promise.all([load('game/guideTexts.js'), load('game/texts.js')]);

const both = ({ description, description_localizations: local }) => ({ en: description, tr: local?.tr ?? description });
const optionsOf = ({ options = [] }) => options.map((option) => ({ name: option.name, text: both(option) }));

const files = readdirSync(src.pathname.slice(1) + 'modules').filter((name) => !name.startsWith('_'))
    .flatMap((name) => { const dir = `modules/${name}/commands/`; return existsSync(new URL(dir, src)) ? readdirSync(new URL(dir, src)).map((file) => dir + file) : []; });
const commands = (await Promise.all(files.map(load))).filter((command) => command.helpCommand && command.enabled !== false).sort((a, b) => a.name.localeCompare(b.name));

// Alt komutları olan komut tek başına çalışmaz, alt komutları yazılır
const rows = (command) => {
    const subs = (command.options ?? []).filter((option) => option.type === SUBCOMMAND);
    const manager = Boolean(command.default_member_permissions & (1n << 5n)); // Sunucuyu Yönet
    return (subs.length ? subs.map((sub) => [`${command.name} ${sub.name}`, sub]) : [[command.name, command]])
        .map(([name, part]) => ({ name, text: both(part), options: optionsOf(part), ...(manager && { manager }) }));
};

const names = Object.fromEntries(LOCALES.map((locale) => [locale, getTexts(locale).helpCategories]));
const data = {
    guide: Object.fromEntries(LOCALES.map((locale) => [locale, Object.entries(getGuide(locale).topics).map(([id, [name, text]]) => ({ id, name, text }))])),
    count: commands.length,
    commands: Object.keys(names.en).map((id) => ({
        id,
        name: Object.fromEntries(LOCALES.map((locale) => [locale, names[locale][id].split(' ').slice(1).join(' ')])), // baştaki emoji atılır
        rows: commands.filter(({ category }) => (category === 'help' ? 'bot' : category) === id).flatMap(rows),
    })),
};

const old = existsSync('game.json') ? JSON.parse(readFileSync('game.json', 'utf8')) : {};
const { updated, ...before } = old;
const same = JSON.stringify(before) === JSON.stringify(data);
writeFileSync('game.json', `${JSON.stringify({ updated: same ? updated : new Date().toISOString().slice(0, 10), ...data }, null, 1)}\n`);
console.log(same ? 'değişen yok' : 'güncellendi', data.count, 'komut', data.guide.en.length, 'konu');
process.exit(0);

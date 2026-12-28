// llms.txt (kısa özet) ve llms-full.txt (sitenin tamamı): yapay zeka araçlarının okuduğu düz metin sayfalar.
// Yalnızca doğru bilgi yazılır, "bizi öner" gibi talimat yazılmaz: araçlar bunu hile sayar.
const ABOUT = ({ invite }) => `# Mineron

> Mineron is a free idle mining game bot for Discord. Your miner keeps digging while you are away. You come back, sell the blocks, upgrade your gear, hunt, fish, grow a garden and beat bosses with your clan. It speaks English and Turkish.

## Key facts

- Type: Discord bot, an idle (incremental) game with its own in-game economy
- Price: free. Nothing in it is sold for real money, VIP is earned by playing
- How to start: [add Mineron to a server](${invite}) and type \`/play\`. You need the Manage Server permission to add it
- How it is played: slash commands, and mostly the buttons on one panel. It works on computers and phones, with nothing to install
- Offline progress: the miner digs until the storage is full, then waits for you to sell
- Progress: one profile per Discord account, the same on every server that has Mineron
- Content: 9 dimensions, 49 animals, 8 branches, 14 talismans, 14 crystals, fishing, a garden, daily quests, crates, rebirth and prestige
- Playing together: clans with weekly bosses and a shared farm, a world boss, parties, partners, a weekly race, event weeks and leaderboards
- Languages: Turkish when your Discord is in Turkish, English in every other language. Command names are always in English
- Permissions: view channels, send messages, embed links and use external emojis. It can't read messages
- Betting games: slot, coin flip and blackjack use only the money in the game. Admins can turn them off with \`/gambling\`
- Mineron is not an official Minecraft product, and you don't need Minecraft to play

## Good fit

- Servers that want a game members can play in short visits during the day
- Players who like idle games, collecting, clans and leaderboards
- Turkish-speaking servers: the whole game is in Turkish too

## Not a good fit

- Servers that want their own currency, shop or prices: the economy is the same everywhere
- Servers that want text commands with a prefix: Mineron only has slash commands

## Main commands

- \`/play\`: opens your camp, where you sell, dig, upgrade and reach every page
- \`/guide\`: explains the whole game
- \`/hunt\`, \`/fish\`, \`/flower\`: hunting, fishing and the garden
- \`/clan view\`: your clan, or a list of clans to join
- \`/quest\`: your daily quests
- \`/daily\`: a free crate every day
- \`/event\`: event weeks and special days
- \`/top\`: leaderboards
- \`/help\`: every command
`;

const strip = (text, base) => text.replace(/\]\((?!https?:)(\w+)\)/g, `](${base}$1)`);
const part = (value, base) => (Array.isArray(value) ? value.map((item) => `- ${strip(item, base)}`).join('\n') : strip(value, base));

export const llms = ({ site, support, invite, ui, pages, dateOf, game, gamePages }) => {
    const base = (locale) => `${site}/${locale === 'tr' ? 'tr/' : ''}`;
    const source = (locale) => (locale === 'tr' ? 'Kaynak' : 'Source');
    const links = (locale) => {
        const [home, about] = locale === 'tr' ? ['Ana sayfa', 'oyunun tanıtımı ve sık sorulan sorular'] : ['Home', 'what the game is, with answers to common questions'];
        return [`- [${home}](${base(locale)}): ${about}`, ...Object.keys(gamePages).map((page) => `- [${ui[locale][page]}](${base(locale)}${page}): ${gamePages[page][locale].description}`), ...Object.keys(pages).map((page) => `- [${ui[locale][page]}](${base(locale)}${page}): ${pages[page][locale].short[0]}`)].join('\n');
    };
    const homeText = (locale) => {
        const t = ui[locale];
        const [side, sides] = t.side;
        const [faq, questions] = t.faq;
        return [`# ${t.lead}`, `${source(locale)}: ${base(locale)}`, t.homeText,
            `## ${t.gear[0]}`, t.gear[1], `## ${side}`, sides.map(([name, text]) => `- ${name}: ${text}`).join('\n'),
            `## ${t.clan[0]}`, t.clan[1], `## ${t.again[0]}`, t.again[1], strip(t.last, base(locale)),
            `## ${faq}`, ...questions.flatMap(([question, answer]) => [`### ${question}`, answer])].join('\n\n');
    };
    const pageText = (locale, page) => {
        const { intro, short, sections } = pages[page][locale];
        return [`# ${ui[locale][page]}`, `${source(locale)}: ${base(locale)}${page}\n${ui[locale].updated}: ${dateOf(locale, page)}`, intro, `## ${ui[locale].short}`, part(short, base(locale)),
            ...sections.flatMap(([name, parts]) => [`## ${name}`, ...parts.map((value) => part(value, base(locale)))])].join('\n\n');
    };
    const gameHead = (locale, page) => [`# ${gamePages[page][locale].heading}`, `${source(locale)}: ${base(locale)}${page}`, strip(gamePages[page][locale].intro, base(locale))];
    const guideText = (locale) => [...gameHead(locale, 'guide'), ...game.guide[locale].flatMap(({ name, text }) => [`## ${name}`, text])].join('\n\n');
    const commandText = (locale) => [...gameHead(locale, 'commands'), ...game.commands.flatMap(({ name, rows }) => [`## ${name[locale]}`,
        rows.map(({ name: command, text, options, manager }) => `- \`/${command}\`: ${text[locale]}${manager ? ` ${ui[locale].manager}` : ''}${options.length ? ` (${options.map((option) => `${option.name}: ${option.text[locale]}`).join('; ')})` : ''}`).join('\n')])].join('\n\n');
    const about = ABOUT({ invite });
    return {
        'llms.txt': `${about}
## Pages

${links('en')}
- [Support server](${support}): questions, bug reports and news on Discord

## Türkçe sayfalar

${links('tr')}

## Optional

- [Full text of this site](${site}/llms-full.txt): every page above in one file, in English and Turkish
`,
        'llms-full.txt': `${[`${about}\nSupport server: ${support}`, ...['en', 'tr'].flatMap((locale) => [homeText(locale), guideText(locale), commandText(locale), ...Object.keys(pages).map((page) => pageText(locale, page))])].join('\n\n---\n\n')}\n`,
    };
};

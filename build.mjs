// Sayfaları üretir: node build.mjs. Metinler burada, .html dosyaları elle değiştirilmez.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { art, edge } from './art.mjs';
import { llms } from './llms.mjs';

const SITE = 'https://mineron.vion.tr';
const SUPPORT = 'https://discord.gg/bF3w5rBbpp';
const INVITE = 'https://discord.com/oauth2/authorize?client_id=738348250360184832&permissions=281600&scope=bot%20applications.commands';
const UPDATED = { privacy: '2026-12-29', terms: '2026-12-27' }; // Gizlilik ve Koşullar: sayfada yazan tarih
const HOME_UPDATED = '2026-12-27'; // yalnızca ana sayfanın metni değişince

const GAME = JSON.parse(readFileSync('game.json', 'utf8')); // rehber ve komutlar bottan gelir: update-game.mjs

// Tarayıcılar dosyaları 10 dakika saklar. İçerik değişince adres de değişir, yeni sayfa eski tasarımla açılmaz
const fresh = (file) => `/${file}?v=${createHash('sha1').update(readFileSync(file, 'utf8').replaceAll('\r\n', '\n')).digest('hex').slice(0, 8)}`;

const UI = {
    en: {
        other: 'Türkçe', bannerAlt: 'Mineron: a miner with a headlamp in a cave of glowing crystals', updated: 'Last updated', short: 'In short', contents: 'On this page', lost: ['Page not found', 'Your miner found nothing at this address. The page may be gone, or the address may be mistyped.'], home: 'Home', faqLink: 'FAQ', guide: 'Guide', commands: 'Commands', search: 'Search commands', noMatch: 'No command matches your search.', manager: 'You need the Manage Server permission.', support: 'Support server', invite: 'Add to Discord',
        terms: 'Terms of Service', privacy: 'Privacy Policy',
        cookies: { name: 'Cookie choice', text: 'May we use cookies to count visits with Google Analytics? It shows us which pages people read. We don\'t use it for ads.', more: 'Learn more', yes: 'Accept', no: 'Reject', settings: 'Cookie settings' },
        title: 'Mineron: Idle Mining Game Bot for Discord',
        description: 'Free idle mining game bot for Discord. Your miner digs while you are away. Sell blocks, hunt 86 animals, go fishing and beat bosses with your clan.',
        lead: 'An idle mining game for Discord',
        homeText: 'Mineron is a free Discord bot with a mining game you play on your own server. Your miner keeps digging while you are away. Come back, sell the blocks and go deeper.',
        tryIt: 'Try it: sell the blocks or dig some more.',
        game: { player: 'Miner', place: 'Overworld', digs: 'Digs', perMinute: 'min', pickaxe: 'Stone Pickaxe', storage: 'Barrel', level: 'Lvl', sell: 'Sell', upgrade: 'Upgrade', mine: 'Mine', hunt: 'Hunt', fish: 'Fish', garden: 'Garden', clan: 'Clan' },
        gear: ['Dig, sell, upgrade', 'A better pickaxe digs faster, and a bigger storage lets you stay away longer. There are 9 dimensions to reach, and the ores in each new one are worth more. Crates, daily quests and boosters help you along the way.'],
        side: ['While your miner works', [
            ['Go hunting', 'There are 86 animals to catch with `/hunt`. Each one gives a small bonus that stays forever.'],
            ['Go fishing', 'What you catch with `/fish` is sold right away. Sometimes you pull up a treasure too.'],
            ['Grow a garden', 'Plant flowers with `/flower`. They never wither, so harvest whenever you like.'],
        ]],
        clan: ['Beat the boss with your clan', 'Start a clan or join one with `/clan view`. Every hunt and every fish hits the weekly boss, and everyone who hit it gets a reward when it falls. You also share a farm, where you grow crops together.'],
        again: ['Start over, come back stronger', 'A rebirth resets your money and gear, but you sell for more forever. Later, prestige brings tokens for new upgrades.'],
        faq: ['Frequently asked questions', [
            ['How do I add Mineron to my Discord server?', 'Press **Add to Discord**, choose your server and confirm. You need the Manage Server permission there. Then type `/play` in a channel and your camp opens.'],
            ['Is Mineron free?', 'Yes. Nothing in it costs real money. You earn everything by playing, even VIP.'],
            ['Does my miner work while I am offline?', 'Yes. It digs until your storage is full, then it waits for you to sell. A bigger storage lets you stay away longer.'],
            ['Is my progress the same on every server?', 'Yes. It belongs to your Discord account, so you continue from the same place on every server that has Mineron.'],
            ['Can Mineron read our messages?', 'No. It works with slash commands and buttons, and doesn\'t ask Discord for access to your messages. It needs four permissions: view channels, send messages, embed links and use external emojis.'],
            ['Do I need Minecraft to play?', 'No. You play Mineron entirely in Discord, on a computer or a phone. There is nothing to install.'],
            ['Which languages does it speak?', 'English and Turkish. If your Discord is in Turkish, Mineron speaks Turkish. In every other language you see English.'],
            ['Can I turn the betting games off?', 'Yes. An admin can turn off slot, coin flip and blackjack for the whole server with `/gambling`. They only use the money in the game.'],
        ]],
        last: 'Add Mineron to your server and type `/play` to start. The [guide](guide) explains every part of the game.',
        magoa: 'https://magoa.com.tr/en',
        mojang: 'Mineron is not an official Minecraft product. It is not approved by or associated with Mojang or Microsoft.',
    },
    tr: {
        other: 'English', bannerAlt: 'Mineron: parlayan kristallerle dolu mağarada, alnında lambası olan bir madenci', updated: 'Son güncelleme', short: 'Kısaca', contents: 'Bu sayfada', lost: ['Sayfa bulunamadı', 'Madencin bu adreste hiçbir şey bulamadı. Sayfa kaldırılmış ya da adres yanlış yazılmış olabilir.'], home: 'Ana sayfa', faqLink: 'Sorular', guide: 'Rehber', commands: 'Komutlar', search: 'Komut ara', noMatch: 'Aramana uyan komut yok.', manager: 'Sunucuyu Yönet izni gerekir.', support: 'Destek sunucusu', invite: 'Discord\'a ekle',
        terms: 'Hizmet Koşulları', privacy: 'Gizlilik Politikası',
        cookies: { name: 'Çerez tercihi', text: 'Ziyaretleri Google Analytics ile saymak için çerez kullanabilir miyiz? Hangi sayfaların okunduğunu böyle görüyoruz. Reklam için kullanmıyoruz.', more: 'Ayrıntılar', yes: 'Kabul et', no: 'Reddet', settings: 'Çerez ayarları' },
        title: 'Mineron: Türkçe Discord Madencilik Oyunu Botu',
        description: 'Discord için ücretsiz madencilik oyunu botu. Madencin sen yokken de kazar. Blokları sat, 86 hayvanı avla, balık tut, klanınla boss\'ları yen.',
        lead: 'Discord\'da oynanan bir madencilik oyunu',
        homeText: 'Mineron, sunucuna ekleyip oynayabileceğin ücretsiz bir Discord oyun botu. Madencin sen yokken de kazmaya devam eder. Döndüğünde blokları satar, daha derine inersin.',
        tryIt: 'Dene: blokları sat veya biraz daha kaz.',
        game: { player: 'Madenci', place: 'Üst Dünya', digs: 'Kazı', perMinute: 'dk', pickaxe: 'Taş Kazma', storage: 'Varil', level: 'Sv.', sell: 'Sat', upgrade: 'Yükselt', mine: 'Kaz', hunt: 'Avlan', fish: 'Balık', garden: 'Bahçe', clan: 'Klan' },
        gear: ['Kaz, sat, geliştir', 'Kazman geliştikçe daha hızlı kazarsın, depon büyüdükçe daha uzun süre uzak kalabilirsin. Açılacak 9 boyut var, her yenisinin madenleri daha değerli. Kasalar, günlük görevler ve güçlendirmeler de sana yardım eder.'],
        side: ['Madencin çalışırken', [
            ['Ava çık', '`/hunt` ile yakalayabileceğin 86 hayvan var. Her biri sana hiç gitmeyen küçük bir bonus verir.'],
            ['Balık tut', '`/fish` ile tuttuğun balık hemen satılır. Bazen oltaya hazine de takılır.'],
            ['Bahçe yetiştir', '`/flower` ile çiçek ek. Çiçekler solmaz, istediğin zaman toplarsın.'],
        ]],
        clan: ['Klanınla boss\'u yen', '`/clan view` ile klan kur veya birine katıl. Her av ve her balık haftalık boss\'a vurur, boss yenilince vuran herkes ödül alır. Ortak tarlanızda birlikte ürün de yetiştirirsiniz.'],
        again: ['Baştan başla, daha güçlü dön', 'Rebirth paranı ve ekipmanını sıfırlar ama bundan sonra her şeyi daha pahalıya satarsın. İlerledikçe prestij açılır, jetonlarıyla yeni yükseltmeler alırsın.'],
        faq: ['Sık sorulan sorular', [
            ['Mineron\'u sunucuma nasıl eklerim?', '**Discord\'a ekle** düğmesine bas, sunucunu seç ve onayla. O sunucuda Sunucuyu Yönet iznin olmalı. Sonra bir kanala `/play` yaz, kampın açılır.'],
            ['Mineron ücretsiz mi?', 'Evet. Gerçek parayla satılan hiçbir şey yok. VIP dahil her şeyi oynayarak kazanırsın.'],
            ['Madencim ben yokken de çalışır mı?', 'Evet. Depon dolana kadar kazar, sonra satmanı bekler. Depon büyüdükçe daha uzun süre uzak kalabilirsin.'],
            ['İlerlemem her sunucuda aynı mı?', 'Evet. İlerlemen Discord hesabına bağlı, Mineron\'un olduğu her sunucuda kaldığın yerden devam edersin.'],
            ['Mineron mesajlarımızı okuyabilir mi?', 'Hayır. Komutlar ve düğmelerle çalışır, Discord\'dan mesajlarına erişim istemez. Dört izin yeter: kanalları görmek, mesaj göndermek, bağlantı yerleştirmek ve harici emoji kullanmak.'],
            ['Oynamak için Minecraft gerekir mi?', 'Hayır. Mineron baştan sona Discord\'da oynanır, bilgisayardan da telefondan da. Bir şey indirmen gerekmez.'],
            ['Mineron Türkçe mi?', 'Evet. Discord\'un Türkçeyse Mineron da Türkçe konuşur, başka bir dildeyse İngilizce. Komut adları her zaman İngilizcedir.'],
            ['Bahis oyunları kapatılabilir mi?', 'Evet. Bir yönetici `/gambling` ile slot, yazı tura ve blackjack\'i bütün sunucuda kapatabilir. Bu oyunlarda da yalnızca oyundaki para kullanılır.'],
        ]],
        last: 'Mineron\'u sunucuna ekle, başlamak için `/play` yaz. Oyunun her bölümünü [rehberde](guide) bulursun.',
        magoa: 'https://magoa.com.tr/',
        mojang: 'Mineron resmî bir Minecraft ürünü değildir. Mojang veya Microsoft tarafından onaylanmamıştır ve onlarla bağlantısı yoktur.',
    },
};

const PAGES = {
    privacy: {
        en: {
            intro: 'Mineron is a game bot on Discord. This page explains what we store when you play, why we need it and how you can delete it.',
            short: [
                'We store your Discord ID, your display name and your progress in the game.',
                'Mineron can\'t read the messages in your server. It only receives the commands, buttons and forms you use.',
                'We don\'t sell your data or use it for ads.',
                'If you allow it, this website counts your visits with Google Analytics. The game doesn\'t use it.',
                'You can delete your profile at any time with `/deleteprofile`.',
            ],
            sections: [
                ['What we store', [[
                    '**Your Discord ID and display name.** The ID tells us which profile is yours. The name is what other players see.',
                    '**Your progress.** Money, levels, items, settings, race and event results, how long you have played and when you last did.',
                    '**What you do with others.** Your clan, party, partner and event teammate, and any invites and applications that are waiting.',
                    '**Notifications, if you turn them on.** What you want to hear about and the language we write to you in.',
                    '**Server settings.** When an admin uses `/gambling`, we store the server\'s ID and whether the betting games are on.',
                    '**Error records.** When something breaks, our server writes down what went wrong. The record can include a command name or a Discord ID. Newer records push out the old ones.',
                    '**Game records.** When you start playing, delete your profile, rebirth or prestige, found a clan, pray or curse, we write your name and Discord ID to a Discord server that only our team can enter. Error records go there too. All of them are deleted after 30 days.',
                    '**Macro checks.** If your presses look like a macro, we ask you a question. We keep the reason, your answer and our team\'s decision for 30 days. If we stopped you from playing, this record stays until the block ends, even if you delete your profile.',
                    '**Unusual gains.** If you earn an unusually large amount at once or rebirth very quickly, our team gets a note with your name, your Discord ID and what you earned. We don\'t ask you anything and you can keep playing. We keep this record for 30 days too.',
                    '**Suggestions and servers.** We keep what you send with `/suggest` together with your name and ID. When Mineron is added to or removed from a server, we also write down the server\'s name, its member count and its owner\'s ID.',
                ]]],
                ['What we don\'t store', [
                    'Mineron doesn\'t ask Discord for access to your messages. Discord doesn\'t share your email address, password or IP address with Mineron. Nothing in Mineron costs real money, so we have no payment details either.',
                    'Your profile picture appears on your cards, but it comes straight from Discord and we don\'t keep a copy.',
                ]],
                ['Why we need it', [
                    'We use this data to run the game: to keep your progress, show the leaderboards, send the notifications you asked for and give out rank roles on our own server. We also use it to fix bugs and stop cheating.',
                ]],
                ['Who can see it', [[
                    '**Other players.** Your display name, picture and progress appear on leaderboards, in clans and parties, and on your profile, which anyone can open with `/profile`. They are the same on every server that has Mineron.',
                    '**The Mineron team.** Only we can reach the database. It runs on a server we rent from a hosting company.',
                    '**Discord.** What you do on Discord also falls under [Discord\'s Privacy Policy](https://discord.com/privacy).',
                ], 'We don\'t give your game data to anyone else unless the law requires it.']],
                ['How long we keep it', [
                    'We keep your profile until you delete it, so your progress is still there when you come back after a long break. A clan is deleted when its last member leaves, and parties end on their own.',
                    'We back up the game every night. The backups are on our server and in our Google Drive account, and only our team can open them.',
                    'After you delete your profile, a copy can stay in an older backup until we delete that backup. We only use backups to recover from a failure.',
                ]],
                ['Deleting your data', [
                    'Use `/deleteprofile` in any server that has Mineron. It deletes your profile, your race and event records, and takes you out of your clan, party and partnership. This can\'t be undone.',
                    'Your ID or name can stay in a few records you shared with others, such as the event result of an old teammate. Write to us and we will remove those too.',
                    'You can also ask us for a copy of your data or have something corrected. We answer within 30 days.',
                    'Removing Mineron from a server doesn\'t delete the profiles of the people who play there. If you want the server\'s own settings deleted, write to us.',
                ]],
                ['Age', [
                    'You must be old enough to use Discord in your country, which means at least 13. If we learn that a player is younger, we delete their profile.',
                ]],
                ['Visits to this website', [
                    'If you accept cookies on mineron.vion.tr, we use Google Analytics to see how many people visit, which pages they open and which site they came from. Google also receives details such as your browser, your device and your approximate location. We don\'t link any of this to your game profile.',
                    'Google Analytics uses cookies to recognise a repeat visit. We turned off its advertising features. If you reject cookies or don\'t choose, Google Analytics doesn\'t load and nothing is sent to it. We keep your choice in your browser for a year. You can change it at any time with **Cookie settings** at the bottom of every page, and rejecting also deletes the cookies.',
                    'What Google does with this data is explained in [Google\'s Privacy Policy](https://policies.google.com/privacy).',
                ]],
                ['Changes to this page', [
                    'When we change what we store, we update this page and the date at the top. We announce important changes on our support server.',
                ]],
                ['Contact', [`For questions and requests about your data, write to us on the [Mineron support server](${SUPPORT}).`]],
            ],
        },
        tr: {
            intro: 'Mineron, Discord\'da çalışan bir oyun botu. Bu sayfada, oynarken neleri sakladığımızı, bunlara neden ihtiyacımız olduğunu ve nasıl silebileceğini anlatıyoruz.',
            short: [
                'Discord ID\'ni, görünen adını ve oyundaki ilerlemeni saklıyoruz.',
                'Mineron sunucundaki mesajları okuyamaz. Ona yalnızca kullandığın komutlar, düğmeler ve formlar ulaşır.',
                'Verilerini satmıyoruz, reklam için de kullanmıyoruz.',
                'İzin verirsen bu site ziyaretlerini Google Analytics ile sayar. Oyunda Analytics yok.',
                'Profilini istediğin zaman `/deleteprofile` ile silebilirsin.',
            ],
            sections: [
                ['Neleri saklıyoruz', [[
                    '**Discord ID\'n ve görünen adın.** ID, hangi profilin sana ait olduğunu gösterir. Öbür oyuncular adını görür.',
                    '**İlerlemen.** Paran, seviyelerin, eşyaların, ayarların, yarış ve etkinlik sonuçların, ne kadar oynadığın ve en son ne zaman oynadığın.',
                    '**Başkalarıyla yaptıkların.** Klanın, partin, partnerin, etkinlikteki takım arkadaşın, bekleyen davetlerin ve başvuruların.',
                    '**Açtıysan bildirimlerin.** Nelerden haber almak istediğin ve sana hangi dilde yazacağımız.',
                    '**Sunucu ayarları.** Bir yönetici `/gambling` kullanınca sunucunun ID\'sini ve bahis oyunlarının açık olup olmadığını saklarız.',
                    '**Hata kayıtları.** Bir şey bozulduğunda sunucumuz neyin ters gittiğini yazar. Kayıtta komutun adı veya bir Discord ID\'si bulunabilir. Yeni kayıtlar geldikçe eskiler silinir.',
                    '**Oyun kayıtları.** Oyuna başladığında, profilini sildiğinde, rebirth veya prestij attığında, klan kurduğunda, dua veya lanet ettiğinde adını ve Discord ID\'ni yalnızca ekibimizin girebildiği bir Discord sunucusuna yazarız. Hata kayıtları da oraya düşer. Hepsi 30 gün sonra silinir.',
                    '**Makro kontrolü.** Basışların makroya benzerse sana bir soru sorarız. Sorunun nedenini, cevabını ve ekibin kararını 30 gün saklarız. Oynaman durdurulduysa bu kayıt, profilini silsen de engel bitene kadar kalır.',
                    '**Olağan dışı kazançlar.** Bir seferde alışılmadık kadar çok kazanırsan veya çok hızlı rebirth atarsan ekibimize adın, Discord ID\'n ve kazancınla birlikte haber gider. Sana bir şey sorulmaz, oynamaya devam edersin. Bu kaydı da 30 gün saklarız.',
                    '**Öneriler ve sunucular.** `/suggest` ile yazdığın öneriyi adın ve ID\'nle saklarız. Mineron bir sunucuya eklenince veya çıkarılınca sunucunun adını, üye sayısını ve sahibinin ID\'sini de yazarız.',
                ]]],
                ['Neleri saklamıyoruz', [
                    'Mineron, Discord\'dan mesajlarına erişim istemez. Discord da e-posta adresini, şifreni ve IP adresini Mineron\'la paylaşmaz. Mineron\'da gerçek parayla satılan bir şey olmadığı için ödeme bilgin de bizde yok.',
                    'Kartlarında görünen profil resmin Discord\'dan gelir, kopyasını tutmayız.',
                ]],
                ['Neden ihtiyacımız var', [
                    'Bu verileri oyunu çalıştırmak için kullanıyoruz: ilerlemeni korumak, sıralamaları göstermek, istediğin bildirimleri göndermek ve kendi sunucumuzda rütbe rollerini vermek. Hataları düzeltirken ve hileyi önlerken de bunlara bakarız.',
                ]],
                ['Kimler görebilir', [[
                    '**Öbür oyuncular.** Görünen adın, resmin ve ilerlemen sıralamalarda, klanlarda, partilerde ve profilinde görünür. Profilini herkes `/profile` ile açabilir. Bunlar Mineron\'un olduğu her sunucuda aynıdır.',
                    '**Mineron ekibi.** Veri tabanına yalnızca biz ulaşabiliriz. Bir barındırma şirketinden kiraladığımız sunucuda durur.',
                    '**Discord.** Discord\'da yaptıkların [Discord\'un Gizlilik Politikası](https://discord.com/privacy) kapsamına da girer.',
                ], 'Yasa zorunlu tutmadıkça oyundaki verilerini başka kimseye vermeyiz.']],
                ['Ne kadar süre saklıyoruz', [
                    'Profilini sen silene kadar saklarız. Böylece uzun bir aradan sonra döndüğünde ilerlemeni yerinde bulursun. Son üyesi ayrılan klan silinir, partiler de kendiliğinden biter.',
                    'Oyunun kayıtlarını her gece yedekliyoruz. Yedekler sunucumuzda ve Google Drive hesabımızda durur, onları yalnızca ekibimiz açabilir.',
                    'Profilini sildikten sonra eski bir yedekte kopyası kalabilir, o yedeği sildiğimizde o da gider. Yedekleri yalnızca bir arızadan sonra oyunu geri getirmek için kullanırız.',
                ]],
                ['Verilerini silmek', [
                    'Mineron\'un olduğu herhangi bir sunucuda `/deleteprofile` yaz. Profilin, yarış ve etkinlik kayıtların silinir. Klanından ve partinden çıkarsın, partnerliğin de biter. Bu işlem geri alınamaz.',
                    'Başkalarıyla ortak birkaç kayıtta ID\'n veya adın kalabilir. Eski takım arkadaşının etkinlik sonucu buna örnek. Bize yazarsan onları da sileriz.',
                    'Verilerinin bir kopyasını veya yanlış bir bilginin düzeltilmesini de isteyebilirsin. 30 gün içinde cevap veririz.',
                    'Mineron\'u bir sunucudan çıkarmak, orada oynayanların profillerini silmez. Sunucunun kendi ayarlarının silinmesini istersen bize yaz.',
                ]],
                ['Yaş sınırı', [
                    'Oynamak için ülkende Discord kullanabilecek yaşta, yani en az 13 yaşında olmalısın. Daha küçük olduğunu öğrendiğimiz oyuncuların profilini sileriz.',
                ]],
                ['Bu sitedeki ziyaretler', [
                    'mineron.vion.tr\'de çerezleri kabul edersen, siteyi kaç kişinin gezdiğini, hangi sayfaları açtığını ve hangi siteden geldiğini Google Analytics ile görüyoruz. Tarayıcın, cihazın ve yaklaşık konumun gibi bilgiler de Google\'a gider. Bunları oyundaki profilinle eşleştirmiyoruz.',
                    'Google Analytics tekrar gelen ziyaretçiyi tanımak için çerez kullanır. Reklam özelliklerini kapattık. Çerezleri reddedersen veya seçim yapmazsan Google Analytics hiç yüklenmez, ona bir şey gitmez. Seçimini tarayıcında bir yıl saklarız. Her sayfanın altındaki **Çerez ayarları** ile istediğin zaman değiştirebilirsin, reddedince çerezler de silinir.',
                    'Google\'ın bu verilerle ne yaptığı [Google Gizlilik Politikası](https://policies.google.com/privacy)\'nda yazıyor.',
                ]],
                ['Bu sayfadaki değişiklikler', [
                    'Sakladıklarımız değişince bu sayfayı ve üstteki tarihi güncelleriz. Önemli değişiklikleri destek sunucumuzda duyururuz.',
                ]],
                ['İletişim', [`Verilerinle ilgili soruların ve isteklerin için bize [Mineron destek sunucusundan](${SUPPORT}) yazabilirsin.`]],
            ],
        },
    },
    terms: {
        en: {
            intro: 'These terms apply when you play Mineron or add it to your Discord server. By using Mineron you accept them. If you don\'t agree with them, please don\'t use the bot.',
            short: [
                'Mineron is free. Everything in it is earned by playing and has no value in real money.',
                'Play fair: no macros, self-bots, scripts or abuse of bugs.',
                'The game can change, stop working for a while or close.',
                'You can leave at any time and delete your profile with `/deleteprofile`.',
            ],
            sections: [
                ['Who can play', [
                    'You must be old enough to use Discord in your country, which means at least 13. Discord\'s [Terms of Service](https://discord.com/terms) and [Community Guidelines](https://discord.com/guidelines) also apply while you play.',
                ]],
                ['Money and items in the game', [
                    'Money, crowns, crates, VIP and everything else in Mineron exist only in the game. They have no value in real money and can\'t be exchanged for it. We don\'t sell them, and you may not buy or sell them for real money either.',
                    'The betting games use only money from the game, so you can\'t win or lose anything real. Server admins can turn them off with `/gambling`.',
                ]],
                ['Fair play', ['You may not:', [
                    'play with macros, self-bots, scripts or other automation,',
                    'use a bug to get ahead instead of reporting it,',
                    'sell or buy accounts, items or progress for real money,',
                    'try to break, overload or get into Mineron or its server.',
                ]]],
                ['Names and texts you write', [
                    'Other players see your display name and the name you give your clan. Don\'t use insults, hate speech, sexual content, ads or someone else\'s personal information in them. We can change or remove names that break this rule.',
                ]],
                ['If you break these terms', [
                    'We can take back what you gained unfairly, reset your profile or stop you or your server from using Mineron. If you think we made a mistake, tell us on the support server and we will look at it again.',
                ]],
                ['If you add Mineron to a server', [
                    'You decide which permissions the bot gets and in which channels it works. You can remove it whenever you want.',
                ]],
                ['Changes and outages', [
                    'We keep working on Mineron, so prices, chances, rewards and rules in the game can change. The bot can be offline for a while, and one day we may close it.',
                    'We try to protect your progress but can\'t promise that it will never be lost. Mineron is provided as it is, without any guarantee. As far as the law allows, we are not responsible for losses that come from using it. Your legal rights as a consumer stay the same.',
                ]],
                ['Leaving', [
                    'You can stop playing at any time. `/deleteprofile` deletes your profile. The [Privacy Policy](privacy) explains what we store.',
                ]],
                ['Other companies', [
                    'Mineron is an independent project. It is not an official Minecraft product and is not approved by or associated with Mojang or Microsoft. It is not made or endorsed by Discord.',
                ]],
                ['Changes to these terms', [
                    'When we change these terms, we update this page and the date at the top. We announce important changes on our support server. If you keep playing after a change, you accept the new terms.',
                ]],
                ['Contact', [`If you have a question, write to us on the [Mineron support server](${SUPPORT}).`]],
            ],
        },
        tr: {
            intro: 'Mineron\'u oynarken veya Discord sunucuna eklediğinde bu koşullar geçerlidir. Mineron\'u kullanarak bunları kabul etmiş olursun. Kabul etmiyorsan lütfen botu kullanma.',
            short: [
                'Mineron ücretsizdir. Oyundaki her şey oynayarak kazanılır ve gerçek parada bir karşılığı yoktur.',
                'Adil oyna: makro, self-bot, script ve hatalardan yararlanmak yasak.',
                'Oyun değişebilir, bir süre çalışmayabilir veya kapanabilir.',
                'İstediğin zaman bırakabilir, profilini `/deleteprofile` ile silebilirsin.',
            ],
            sections: [
                ['Kimler oynayabilir', [
                    'Ülkende Discord kullanabilecek yaşta, yani en az 13 yaşında olmalısın. Oynarken Discord\'un [Hizmet Koşulları](https://discord.com/terms) ve [Topluluk Kuralları](https://discord.com/guidelines) da geçerlidir.',
                ]],
                ['Oyundaki para ve eşyalar', [
                    'Para, taç, kasa, VIP ve Mineron\'daki diğer her şey yalnızca oyunun içinde vardır. Gerçek parada karşılıkları yoktur, paraya da çevrilemezler. Biz bunları satmıyoruz, sen de gerçek parayla alıp satamazsın.',
                    'Bahis oyunları yalnızca oyun parasıyla oynanır, gerçek bir şey kazanmaz veya kaybetmezsin. Sunucu yöneticileri bu oyunları `/gambling` ile kapatabilir.',
                ]],
                ['Adil oyun', ['Şunlar yasak:', [
                    'makro, self-bot, script veya başka bir otomasyonla oynamak,',
                    'bulduğun bir hatayı bildirmek yerine ondan yararlanmak,',
                    'hesap, eşya veya ilerlemeyi gerçek parayla alıp satmak,',
                    'Mineron\'u veya sunucusunu bozmaya, aşırı yüklemeye ya da içine sızmaya çalışmak.',
                ]]],
                ['Yazdığın adlar ve metinler', [
                    'Görünen adını ve klanına verdiğin adı öbür oyuncular görür. Bunlarda hakaret, nefret söylemi, cinsel içerik, reklam veya başkasının kişisel bilgisi olamaz. Kurala uymayan adları değiştirebilir veya kaldırabiliriz.',
                ]],
                ['Koşullara uymazsan', [
                    'Haksız kazandıklarını geri alabilir, profilini sıfırlayabilir, senin veya sunucunun Mineron\'u kullanmasını engelleyebiliriz. Yanlış karar verdiğimizi düşünüyorsan destek sunucusunda bize anlat, yeniden bakarız.',
                ]],
                ['Mineron\'u sunucuna eklersen', [
                    'Botun hangi izinleri alacağına ve hangi kanallarda çalışacağına sen karar verirsin. İstediğin zaman çıkarabilirsin.',
                ]],
                ['Değişiklikler ve kesintiler', [
                    'Mineron\'u geliştirmeye devam ediyoruz, bu yüzden oyundaki fiyatlar, ihtimaller, ödüller ve kurallar değişebilir. Bot bir süre kapalı kalabilir, bir gün tamamen kapatabiliriz de.',
                    'İlerlemeni korumaya çalışıyoruz ama hiç kaybolmayacağına söz veremeyiz. Mineron\'u olduğu gibi, garanti vermeden sunuyoruz. Yasaların izin verdiği ölçüde, kullanımından doğan kayıplardan sorumlu değiliz. Tüketici olarak yasal hakların aynen geçerlidir.',
                ]],
                ['Bırakmak', [
                    'Oynamayı istediğin zaman bırakabilirsin. `/deleteprofile` profilini siler. Neleri sakladığımızı [Gizlilik Politikası](privacy) anlatır.',
                ]],
                ['Diğer şirketler', [
                    'Mineron bağımsız bir projedir. Resmî bir Minecraft ürünü değildir, Mojang veya Microsoft tarafından onaylanmamıştır ve onlarla bağlantısı yoktur. Discord\'un yaptığı veya desteklediği bir ürün de değildir.',
                ]],
                ['Bu koşullardaki değişiklikler', [
                    'Koşullar değişince bu sayfayı ve üstteki tarihi güncelleriz. Önemli değişiklikleri destek sunucumuzda duyururuz. Değişiklikten sonra oynamaya devam edersen yeni koşulları kabul etmiş olursun.',
                ]],
                ['İletişim', [`Bir sorun olursa bize [Mineron destek sunucusundan](${SUPPORT}) yazabilirsin.`]],
            ],
        },
    },
};

const GAME_PAGES = {
    guide: {
        en: {
            title: 'Mineron Guide: How to Play the Discord Mining Game', heading: 'How to play Mineron',
            description: 'Learn Mineron step by step: selling blocks, upgrading your pickaxe, catching animals, clans and bosses, rebirth, prestige and crystals.',
            intro: 'You can start with a single command and learn the rest as you go. The same guide opens in the game with `/guide`. To see what a command does, press it or open the [commands page](commands).',
        },
        tr: {
            title: 'Mineron Rehberi: Discord Madencilik Oyunu Nasıl Oynanır?', heading: 'Mineron nasıl oynanır?',
            description: 'Mineron\'u adım adım öğren: blok satmak, kazmayı geliştirmek, hayvan yakalamak, klanlar ve boss\'lar, rebirth, prestij ve kristaller.',
            intro: 'Başlamak için tek komut yeter, gerisini oynadıkça öğrenirsin. Aynı rehber oyunda `/guide` ile de açılır. Bir komutun ne yaptığını görmek için üstüne bas ya da [komutlar sayfasını](commands) aç.',
        },
    },
    commands: {
        en: {
            title: 'Mineron Commands: Every Slash Command of the Bot', heading: 'Mineron commands',
            description: `All ${GAME.count} slash commands of the Mineron Discord bot and what they do: digging, hunting, fishing, clans, crates, the shop and server settings.`,
            intro: `Mineron has ${GAME.count} commands, but you only need \`/play\` to start. Almost everything opens from the buttons there, the commands are shortcuts. The [guide](guide) explains how the game works.`,
        },
        tr: {
            title: 'Mineron Komutları: Discord Botunun Bütün Komutları', heading: 'Mineron komutları',
            description: `Mineron Discord botunun ${GAME.count} komutu ve ne işe yaradıkları: kazı, av, balık, klan, kasa, mağaza ve sunucu ayarları.`,
            intro: `Mineron'da ${GAME.count} komut var ama başlamak için \`/play\` yeter. Neredeyse her şey oradaki düğmelerden açılır, komutlar kestirme yoldur. Oyunun nasıl işlediğini [rehber](guide) anlatır.`,
        },
    },
};

const html = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');
const list = (items) => `<ul>${items.map((item) => `<li>${html(item)}</li>`).join('')}</ul>`;
const block = (part) => (Array.isArray(part) ? list(part) : `<p>${html(part)}</p>`);
const attr = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
const plain = (text) => text.replace(/\*\*(.+?)\*\*/g, '$1').replace(/`(.+?)`/g, '$1');
const dateOf = (locale, page) => new Date(UPDATED[page]).toLocaleDateString(locale === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const pathOf = (locale, page) => `/${locale === 'tr' ? 'tr/' : ''}${page === 'index' ? '' : page}`;

const layout = (locale, page, { title, description, body, data }) => {
    const t = UI[locale];
    const other = locale === 'en' ? 'tr' : 'en';
    const link = (name, label) => (name === page ? `<span aria-current="page">${label}</span>` : `<a href="${pathOf(locale, name)}">${label}</a>`);
    const lost = page === '404'; // her yanlış adreste aynı dosya açılır: kendi adresi yok, aramada çıkmaz
    return `<!DOCTYPE html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${attr(description)}">
<meta name="theme-color" content="#0a1028">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Mineron">
<meta property="og:locale" content="${locale === 'tr' ? 'tr_TR' : 'en_US'}">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(description)}">
<meta property="og:image" content="${SITE}/banner.png">
<meta property="og:image:width" content="1360">
<meta property="og:image:height" content="480">
<meta property="og:image:alt" content="${attr(UI[locale].bannerAlt)}">
${lost ? '<meta name="robots" content="noindex">' : `<meta property="og:url" content="${SITE}${pathOf(locale, page)}">`}
<meta name="twitter:card" content="summary_large_image">
${lost ? '' : `<link rel="canonical" href="${SITE}${pathOf(locale, page)}">
<link rel="alternate" hreflang="en" href="${SITE}${pathOf('en', page)}">
<link rel="alternate" hreflang="tr" href="${SITE}${pathOf('tr', page)}">
<link rel="alternate" hreflang="x-default" href="${SITE}${pathOf('en', page)}">
`}<link rel="icon" type="image/png" sizes="192x192" href="/icon.png">
<link rel="apple-touch-icon" href="/icon.png">
<link rel="alternate" type="text/plain" title="llms.txt" href="/llms.txt">
<link rel="stylesheet" href="${fresh('style.css')}">${data ? `\n<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>` : ''}
<script defer src="${fresh('consent.js')}"></script>
</head>
<body class="${page === 'index' ? 'home' : 'doc'}">
<header>
<a href="${pathOf(locale, 'index')}"><img src="/banner.png" width="1360" height="480" alt="${attr(page === 'index' ? t.bannerAlt : t.home)}" fetchpriority="high"></a>
<nav class="wrap">${link('index', t.home)}${link('guide', t.guide)}${link('commands', t.commands)}<a href="${page === 'index' ? '' : pathOf(locale, 'index')}#faq">${t.faqLink}</a><a class="lang" lang="${other}" hreflang="${other}" href="${pathOf(other, lost ? 'index' : page)}">${t.other}</a><a class="add" href="${attr(INVITE)}">${t.invite}</a></nav>
</header>
${body}
<footer class="wrap">
<nav>${link('terms', t.terms)}${link('privacy', t.privacy)}<a href="${SUPPORT}">${t.support}</a><a href="${attr(`${t.magoa}?utm_source=mineron&utm_medium=referral&utm_campaign=footer`)}">Mágoa (Magoa)</a><a href="/llms.txt">llms.txt</a><button type="button" class="cookie-settings" hidden>${t.cookies.settings}</button></nav>
<p>${t.mojang}</p>
</footer>
<section class="cookies" aria-label="${t.cookies.name}" hidden>
<p>${t.cookies.text} <a href="${pathOf(locale, 'privacy')}#s8">${t.cookies.more}</a></p>
<div><button type="button" data-choice="no">${t.cookies.no}</button><button type="button" data-choice="yes">${t.cookies.yes}</button></div>
</section>
</body>
</html>
`;
};

const doc = (locale, page) => {
    const t = UI[locale];
    const { intro, short, sections } = PAGES[page][locale];
    return layout(locale, page, {
        title: `${t[page]} · Mineron`,
        description: intro,
        body: `<main class="wrap">
<h1>${t[page]}</h1>
<p class="date">${t.updated}: ${dateOf(locale, page)}</p>
<p class="intro">${html(intro)}</p>
<section class="short"><h2>${t.short}</h2>${list(short)}</section>
<div class="columns">
<nav class="contents" aria-label="${t.contents}"><ol>${sections.map(([name], i) => `<li><a href="#s${i + 1}">${html(name)}</a></li>`).join('')}</ol></nav>
<article>
${sections.map(([name, parts], i) => `<section id="s${i + 1}"><h2>${i + 1}. ${html(name)}</h2>${parts.map(block).join('')}</section>`).join('\n')}
</article>
</div>
</main>`,
    });
};

// Rehber metnindeki satırlar: "1. " ve "- " liste olur, komutlar komutlar sayfasına bağlanır
const commandId = (name) => name.replace(' ', '-');
const commandIds = new Set(GAME.commands.flatMap(({ rows }) => rows.map(({ name }) => commandId(name))));
const guideLine = (line) => html(line).replace(/<code>\/([a-z ]+)<\/code>/g, (code, name) => {
    if (!commandIds.has(commandId(name))) throw new Error(`rehberdeki /${name} komut listesinde yok`);
    return `<a class="to" href="commands#${commandId(name)}">${code}</a>`;
});
const guideText = (text) => {
    const parts = [];
    for (const line of text.split('\n').filter(Boolean)) {
        const [, mark, rest] = line.match(/^(\d+\.|-) (.+)/) ?? [];
        const tag = mark && (mark === '-' ? 'ul' : 'ol');
        if (!tag) parts.push(`<p>${guideLine(line)}</p>`);
        else if (parts.at(-1)?.tag === tag) parts.at(-1).items.push(rest);
        else parts.push({ tag, items: [rest] });
    }
    return parts.map((part) => (part.tag ? `<${part.tag}>${part.items.map((item) => `<li>${guideLine(item)}</li>`).join('')}</${part.tag}>` : part)).join('');
};

const TOPIC_ART = {
    start: 'helmet', upgrade: 'pickaxe', crates: 'chest', animals: 'paw', fishing: 'fish', waits: 'hourglass', garden: 'flower', quests: 'target',
    race: 'crown', events: 'calendar', branches: 'bolt', clans: 'shield', together: 'boss', games: 'dice', rebirth: 'again', prestige: 'crystal',
};

const gamePage = (locale, page, { contents, body, script = '' }) => {
    const { title, description, heading, intro } = GAME_PAGES[page][locale];
    return layout(locale, page, {
        title, description,
        body: `<main class="wrap ${page}">
<h1>${html(heading)}</h1>
<p class="intro">${html(intro)}</p>
<div class="columns">
<nav class="contents" aria-label="${UI[locale].contents}"><ol>${contents.map(([id, name]) => `<li><a href="#${id}">${html(name)}</a></li>`).join('')}</ol></nav>
<article>
${body}
</article>
</div>
</main>${script}`,
    });
};

const guide = (locale) => {
    const topics = GAME.guide[locale];
    return gamePage(locale, 'guide', {
        contents: topics.map(({ id, name }) => [id, name]),
        body: topics.map(({ id, name, text }) => `<section id="${id}"><h2>${art(TOPIC_ART[id])}${html(name)}</h2>${guideText(text)}</section>`).join('\n'),
    });
};

// Klan ve parti komutları oyun listesini ikiye katlar, kendi başlıklarında dururlar
const GROUPS = [{ id: 'clan', name: { en: 'Clan', tr: 'Klan' } }, { id: 'party', name: { en: 'Party', tr: 'Parti' } }];
const groupOf = ({ name }) => GROUPS.find(({ id }) => name.startsWith(`${id} `));
const COMMANDS = GAME.commands.flatMap((category) => [
    { ...category, rows: category.rows.filter((row) => !groupOf(row)) },
    ...GROUPS.map((group) => ({ ...group, rows: category.rows.filter((row) => groupOf(row) === group) })),
]).filter(({ rows }) => rows.length);

const commands = (locale) => {
    const t = UI[locale];
    const row = ({ name, text, options, manager }) => `<div id="${commandId(name)}"><dt><code>/${name}</code></dt><dd>${html(text[locale])}${manager ? ` ${t.manager}` : ''}${options.map((option) => `<span class="option"><b>${option.name}</b> ${html(option.text[locale])}</span>`).join('')}</dd></div>`;
    return gamePage(locale, 'commands', {
        contents: COMMANDS.map(({ id, name }) => [`list-${id}`, name[locale]]),
        body: `<p class="search" hidden><input type="search" placeholder="${t.search}" aria-label="${t.search}" autocomplete="off" spellcheck="false"></p>
<p class="none" role="status"></p>
${COMMANDS.map(({ id, name, rows }) => `<section id="list-${id}"><h2>${html(name[locale])}</h2><dl>${rows.map(row).join('')}</dl></section>`).join('\n')}`,
        script: `\n<script src="${fresh('commands.js')}" data-none="${t.noMatch}"></script>`,
    });
};

// GitHub Pages her yanlış adreste 404.html dosyasını açar. İki dil de içinde durur, betik adrese bakar: /tr/ altında Türkçe, ötekilerde İngilizce.
// Sonuna / konmuş ya da büyük harfle yazılmış doğru adresi de düzeltir.
const lostPage = () => {
    const [en, tr] = Object.keys(UI).map((locale) => {
        const t = UI[locale];
        const [heading, text] = t.lost;
        return layout(locale, '404', {
            title: `${heading} · Mineron`, description: text,
            body: `<main class="wrap lost">${art('sign')}<div><h1>${heading}</h1><p class="intro">${text}</p><p class="actions"><a class="main" href="${pathOf(locale, 'index')}">${t.home}</a><a href="${pathOf(locale, 'guide')}">${t.guide}</a><a href="${pathOf(locale, 'commands')}">${t.commands}</a></p></div></main>`,
        });
    });
    const inside = (page) => page.slice(page.indexOf('<header>'), page.indexOf('</body>'));
    const known = Object.keys(UI).flatMap((locale) => ['index', ...Object.keys(GAME_PAGES), ...Object.keys(PAGES)].map((page) => pathOf(locale, page).replace(/\/$/, ''))).filter(Boolean);
    return en.replace('</body>', () => `<template>${inside(tr)}</template>
<script>
{
    const path = location.pathname.toLowerCase().replace(/\\/+$/, '');
    if (${JSON.stringify(known)}.includes(path) && path !== location.pathname) location.replace(path + location.search + location.hash);
    else if (/^\\/tr(\\/|$)/.test(path)) {
        document.documentElement.lang = 'tr';
        document.title = ${JSON.stringify(tr.match(/<title>(.*?)</)[1])};
        document.body.replaceChildren(document.querySelector('template').content);
    }
}
</script>
</body>`);
};

// /play kartının sayfada çalışan küçük bir örneği (card.js). Av, balık, bahçe ve klan düğmeleri sayfadaki bölümlere iner.
const gameCard = ({ game: g, tryIt }) => {
    const act = (name, label, look = 'blue') => `<button type="button" class="${look}" data-do="${name}">${label}</button>`;
    const go = (id, label) => `<a href="#${id}">${label}</a>`;
    return `<div class="play">
<div class="game">
<p class="who"><img src="/icon.png" width="44" height="44" alt=""><strong>${g.player}</strong></p>
<p>${g.place}<br><strong class="money" data-money>$1.28M</strong></p>
<p class="bar" data-bar>${'<i class="on"></i>'.repeat(4)}${'<i></i>'.repeat(6)}</p>
<p><strong data-blocks>5,200</strong>/<span data-room>16,500</span> · ${g.digs} <span data-rate>444</span>/${g.perMinute}</p>
<p>${g.pickaxe} <strong>${g.level} <span data-pickaxe>42</span></strong> · ${g.storage} <strong>${g.level} <span data-storage>38</span></strong></p>
<div class="keys">${act('sell', g.sell, 'green')}${act('mine', g.mine)}</div>
<div class="keys">${act('pickaxe', `${g.upgrade}: ${g.pickaxe}`)}${act('storage', `${g.upgrade}: ${g.storage}`)}</div>
<div class="keys links">${go('side', g.hunt)}${go('side', g.fish)}${go('side', g.garden)}${go('clan', g.clan)}</div>
</div>
<p class="try">${tryIt}</p>
</div>`;
};

// Arama motorlarının okuduğu özet (schema.org). Sayfada yazmayan bir şey söylemez.
const homeData = (locale) => {
    const t = UI[locale];
    const url = SITE + pathOf(locale, 'index');
    return {
        '@context': 'https://schema.org',
        '@graph': [
            { '@type': 'WebSite', '@id': `${SITE}/#site`, name: 'Mineron', url: `${SITE}/`, inLanguage: ['en', 'tr'] },
            {
                '@type': ['VideoGame', 'SoftwareApplication'], '@id': `${SITE}/#game`, name: 'Mineron', url, description: t.description,
                image: `${SITE}/banner.png`, installUrl: INVITE, applicationCategory: 'GameApplication', operatingSystem: 'Discord', gamePlatform: 'Discord',
                genre: ['Idle game', 'Mining game'], inLanguage: ['en', 'tr'], isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
            },
            { '@type': 'FAQPage', '@id': `${url}#faq`, inLanguage: locale, mainEntity: t.faq[1].map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: plain(text) } })) },
        ],
    };
};

const home = (locale) => {
    const t = UI[locale];
    const actions = `<p class="actions"><a class="main" href="${attr(INVITE)}">${t.invite}</a><a href="${SUPPORT}">${t.support}</a></p>`;
    const [sideTitle, sides] = t.side;
    const [faqTitle, questions] = t.faq;
    return layout(locale, 'index', {
        title: t.title,
        description: t.description,
        data: homeData(locale),
        body: `<main>
<section class="wrap start"><div><h1>${html(t.lead)}</h1><p class="intro">${html(t.homeText)}</p>${actions}</div>${gameCard(t)}</section>
<section class="layer stone" id="gear">${edge('gear')}<div class="wrap pair">${art('pickaxe')}<div><h2>${html(t.gear[0])}</h2><p>${html(t.gear[1])}</p></div></div></section>
<section class="layer moss" id="side">${edge('side')}<div class="wrap"><h2>${html(sideTitle)}</h2><div class="three">${['paw', 'fish', 'flower'].map((name, i) => `<div>${art(name)}<h3>${html(sides[i][0])}</h3><p>${html(sides[i][1])}</p></div>`).join('')}</div></div></section>
<section class="layer magma" id="clan">${edge('clan')}<div class="wrap pair turn">${art('boss')}<div><h2>${html(t.clan[0])}</h2><p>${html(t.clan[1])}</p></div></div></section>
<section class="layer deep" id="faq">${edge('faq')}<div class="wrap"><h2>${html(faqTitle)}</h2><div class="faq">${questions.map(([question, answer]) => `<div><h3>${html(question)}</h3><p>${html(answer)}</p></div>`).join('')}</div></div></section>
<section class="layer core" id="again">${edge('again')}<div class="wrap pair">${art('crystal')}<div><h2>${html(t.again[0])}</h2><p>${html(t.again[1])}</p><p>${html(t.last)}</p>${actions}</div></div></section>
</main>
<script src="${fresh('card.js')}"></script>`,
    });
};

mkdirSync('tr', { recursive: true });
for (const [locale, dir] of [['en', ''], ['tr', 'tr/']]) {
    writeFileSync(`${dir}index.html`, home(locale));
    writeFileSync(`${dir}guide.html`, guide(locale));
    writeFileSync(`${dir}commands.html`, commands(locale));
    for (const page of Object.keys(PAGES)) writeFileSync(`${dir}${page}.html`, doc(locale, page));
}
for (const [name, text] of Object.entries(llms({ site: SITE, support: SUPPORT, invite: INVITE, ui: UI, pages: PAGES, dateOf, game: { ...GAME, commands: COMMANDS }, gamePages: GAME_PAGES }))) writeFileSync(name, text);
writeFileSync('404.html', lostPage());
writeFileSync('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
// Sade tutulur: dil bağlantıları sayfaların <head> kısmında, buraya konunca tarayıcı haritayı düz yazı gibi gösteriyor.
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['index', ...Object.keys(GAME_PAGES), ...Object.keys(PAGES)].flatMap((page) => ['en', 'tr'].map((locale) => `  <url>
    <loc>${SITE}${pathOf(locale, page)}</loc>
    <lastmod>${page === 'index' ? HOME_UPDATED : page in GAME_PAGES ? GAME.updated : UPDATED[page]}</lastmod>
  </url>`)).join('\n')}
</urlset>
`);
for (const page of Object.keys(PAGES)) {
    const [en, tr] = ['en', 'tr'].map((locale) => PAGES[page][locale].sections);
    console.log(page, en.length, tr.length, en.every(([, parts], i) => JSON.stringify(parts.map((p) => (Array.isArray(p) ? p.length : 0))) === JSON.stringify(tr[i][1].map((p) => (Array.isArray(p) ? p.length : 0)))) ? 'iki dil aynı yapıda' : 'YAPI FARKLI');
}

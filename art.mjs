// Ana sayfanın piksel çizimleri. Her harf bir renk, nokta boşluktur.
const COLORS = {
    O: '#0b1126', a: '#5fe6c8', b: '#25a392', w: '#e9fffa', h: '#8a5a34', H: '#b17a4a', p: '#ff8fb3', q: '#d95f8c', y: '#ffd75e', g: '#4fbf67',
    o: '#f08a45', k: '#c25a26', c: '#f3e6cf', s: '#8d93b8', S: '#666c96', r: '#ff5b57',
};

const ART = {
    pickaxe: `
....OOOOOOOO....
..OOaaaaaaaaOO..
.OwabbbbbbbbaaO.
OwabOOhHHhOObbaO
OabO..OHHO..ObbO
ObO...OhHO...ObO
OO....OHHO....OO
......OhHO......
......OHHO......
......OhHO......
......OHHO......
......OhHO......
......OHHO......
......OhHO......
......OHHO......
.......OO.......`,
    paw: `
...cc..cc...
...cc..cc...
cc.cc..cc.cc
cc........cc
....cccc....
...cccccc...
..cccccccc..
..cccccccc..
...cc..cc...`,
    fish: `
......OOOOO.....
O....OoooooOO...
kO..OoooooooooO.
kkOOokkookkoowOO
.kkkooooooooOkoO
.kkkkokkokkooooO
kkOOkkkkkkkkkkO.
kO..OkkkkkkkOO..
O....OOkkOOO....`,
    flower: `
....ppp....
.pp.ppp.pp.
.ppppppppp.
..ppqyqpp..
.pppyyyppp.
..ppqyqpp..
.ppppppppp.
.pp.ppp.pp.
....ppp....
.....g.....
.gg..g.....
.ggg.g.gg..
...ggggg...
.....g.....`,
    helmet: `
....aaaaaa....
...aaaaaaaa...
..aaaaccaaaa..
..aaacyycaaa..
..aaaaccaaaa..
.aaaaaaaaaaaa.
bbbbbbbbbbbbbb`,
    chest: `
OOOOOOOOOOOOOO
OHHHHHHHHHHHHO
OHhhhhhhhhhhHO
OhhhhhhhhhhhhO
OOOOOOyyOOOOOO
OHHHHOyyOHHHHO
OHhhhHOOHhhhHO
OhhhhhhhhhhhhO
OhhhhhhhhhhhhO
OOOOOOOOOOOOOO`,
    hourglass: `
HHHHHHHHHH
.hccccccH.
.hccccccH.
.hyyyyyyH.
..hyyyyH..
...hyyH...
...hyyH...
..hcyycH..
.hccyyccH.
.hcyyyycH.
.hyyyyyyH.
HHHHHHHHHH`,
    target: `
...rrrrr...
..rwwwwwr..
.rwrrrrrwr.
rwrwwwwwrwr
rwrwrrrwrwr
rwrwrrrwrwr
rwrwrrrwrwr
rwrwwwwwrwr
.rwrrrrrwr.
..rwwwwwr..
...rrrrr...`,
    crown: `
y.....y.....y
yy...yyy...yy
yyy.yyyyy.yyy
yyyyyyyyyyyyy
yyyryyayyryyy
yyyyyyyyyyyyy
ooooooooooooo`,
    calendar: `
..k......k..
rrkrrrrrrkrr
rrkrrrrrrkrr
cccccccccccc
cccccooccccc
cooooooooooc
ccoooooooocc
cccooooooccc
cccooooooccc
ccooccccoocc
cccccccccccc`,
    bolt: `
....yyyy.
...yyyy..
..yyyy...
.yyyyyyy.
...oyyy..
...yyy...
..yyy....
..yy.....
.yy......
.y.......`,
    shield: `
ssssssssssss
saaaaabbbbbs
saaaaabbbbbs
saaaaabbbbbs
sbbbbbaaaaas
sbbbbbaaaaas
sbbbbbaaaaas
.sbbbbaaaas.
.sbbbbaaaas.
..sbbbaaas..
...sbbaas...
....ssss....`,
    dice: `
.ccccccccc.
ccccccccccc
ccOOcccOOcc
ccOOcccOOcc
ccccccccccc
ccccOOOcccc
ccccOOOcccc
ccccccccccc
ccOOcccOOcc
ccOOcccOOcc
ccccccccccc
.ccccccccc.`,
    again: `
...aaaaaa...
..aaaaaaaa..
.aaa....aaa.
aaa......aa.
aa.....aaaaa
aa......aaa.
aa.......a..
aaa.........
.aaa....aaa.
..aaaaaaaa..
...aaaaaa...`,
    sign: `
HHHHHHHHHHHHHHHHH
HhhhhhhhhhhhhhhhH
HhhchchccchchchhH
HhhchchchchchchhH
HhhccchchchccchhH
HhhhhchchchhhchhH
HhhhhchccchhhchhH
HhhhhhhhhhhhhhhhH
HHHHHHHHHHHHHHHHH
.......hhH.......
.......hhH.......
.......hhH.......
....sSSssSSsS....
...SssSSssSSssS..`,
    boss: `
..OOOOOOOOOOOO..
.OssssssssssssO.
OsSssssssssSsssO
OssssssssssssssO
OsOOOssssssOOOsO
OsOrrOssssOrrOsO
OssOrOssssOrOssO
OsssssSssSsssssO
OssssssOOssssssO
OSsssssssssssSsO
OssOOOOOOOOOOssO
OssOwOwOOwOwOssO
OssOOOOOOOOOOssO
OSSssssssssssSSO
.OSSSSSSSSSSSSO.
..OOOOOOOOOOOO..`,
    crystal: `
......OO......
.....OwaO.....
....OwaabO....
....OwaabO....
....OwaabO.OO.
.OO.OwaabOOwbO
OwbOOwaabOwabO
OwabOwaabOwabO
OwabOwaabOwabO
OwabOwaabOwabO
OwabOwaabOwabO
.OabOwaabOabO.
.OabOwaabOabO.
OOOOOOOOOOOOOO`,
};

export const art = (name) => {
    const rows = ART[name].trim().split('\n');
    const width = rows[0].length;
    if (rows.some((row) => row.length !== width)) throw new Error(`${name}: satırlar eşit değil`);
    const rects = rows.flatMap((row, y) => [...row.matchAll(/([^.])\1*/g)].map(({ 0: run, 1: key, index: x }) => `<rect x="${x}" y="${y}" width="${run.length}" height="1" fill="${COLORS[key]}"/>`));
    return `<svg class="art ${name}" viewBox="0 0 ${width} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true">${rects.join('')}</svg>`;
};

// İki katman arasındaki kaya kenarı: 8 piksellik basamaklar, sayılar yüksekliktir
const STEPS = [2, 2, 1, 1, 3, 3, 3, 2, 0, 0, 1, 2, 2, 3, 1, 1, 1, 0, 2, 3, 3, 2, 2, 1, 0, 0, 1, 3, 3, 2, 1, 1, 2, 2, 0, 1, 3, 2, 2, 1];
export const edge = (id) => `<svg class="edge" height="24" aria-hidden="true"><pattern id="edge-${id}" width="${STEPS.length * 8}" height="24" patternUnits="userSpaceOnUse">${STEPS.map((step, x) => `<rect x="${x * 8}" y="${24 - step * 8}" width="8" height="${step * 8}"/>`).join('')}</pattern><rect width="100%" height="24" fill="url(#edge-${id})"/></svg>`;

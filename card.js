// Ana sayfadaki deneme kartı: Sat, Kaz ve Yükselt çalışır, gerçek oyuna dokunmaz
{
    const card = document.querySelector('.game');
    const state = { money: 1284500, blocks: 5200, room: 16500, rate: 444, pickaxe: 42, storage: 38, at: performance.now() };
    const PRICE = 14;
    const part = (name) => card.querySelector(`[data-${name}]`);
    const short = (value) => (value < 1e6 ? value.toLocaleString('en-US', { maximumFractionDigits: 0 }) : `${(value / 1e6).toFixed(2)}M`);
    const cost = (level) => Math.round(9000 * 1.09 ** level);
    const draw = () => {
        const blocks = Math.floor(state.blocks);
        part('money').textContent = `$${short(state.money)}`;
        part('blocks').textContent = blocks.toLocaleString('en-US');
        part('room').textContent = state.room.toLocaleString('en-US');
        part('rate').textContent = state.rate.toLocaleString('en-US');
        part('pickaxe').textContent = state.pickaxe;
        part('storage').textContent = state.storage;
        [...part('bar').children].forEach((cell, index) => cell.classList.toggle('on', blocks / state.room > index / 10));
        for (const gear of ['pickaxe', 'storage']) card.querySelector(`[data-do="${gear}"]`).disabled = state.money < cost(state[gear]);
        card.querySelector('[data-do="sell"]').disabled = !blocks;
        card.querySelector('[data-do="mine"]').disabled = blocks >= state.room;
    };
    const dig = (blocks) => { state.blocks = Math.min(state.room, state.blocks + blocks); };
    const ACTIONS = {
        sell: () => { state.money += Math.floor(state.blocks) * PRICE; state.blocks = 0; },
        mine: () => dig(state.rate * 3),
        pickaxe: () => { state.money -= cost(state.pickaxe); state.pickaxe += 1; state.rate = Math.round(state.rate * 1.04); },
        storage: () => { state.money -= cost(state.storage); state.storage += 1; state.room = Math.round(state.room * 1.04 / 100) * 100; },
    };
    const tick = () => {
        const now = performance.now();
        dig(state.rate * Math.min(now - state.at, 60000) / 60000);
        state.at = now;
        draw();
    };
    card.addEventListener('click', ({ target }) => {
        const button = target.closest('[data-do]');
        if (!button) return;
        ACTIONS[button.dataset.do]();
        draw();
    });
    tick();
    setInterval(tick, 500);
}

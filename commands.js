// Komutlar sayfasındaki arama kutusu. Türkçe harfler olmadan yazılsa da bulur.
{
    const { none } = document.currentScript.dataset;
    const plain = (text) => text.toLocaleLowerCase(document.documentElement.lang).normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i');
    const box = document.querySelector('.search');
    const message = document.querySelector('.none');
    const sections = [...document.querySelectorAll('article section')].map((section) => ({
        section, link: document.querySelector(`.contents a[href="#${section.id}"]`).parentElement,
        rows: [...section.querySelectorAll('dl > div')].map((row) => ({ row, text: plain(row.textContent) })),
    }));
    box.hidden = false;
    box.firstElementChild.addEventListener('input', ({ target }) => {
        const words = plain(target.value).split(/\s+/).filter(Boolean);
        let found = 0;
        for (const { section, link, rows } of sections) {
            const shown = rows.filter(({ row, text }) => !(row.hidden = !words.every((word) => text.includes(word)))).length;
            section.hidden = link.hidden = !shown;
            found += shown;
        }
        message.textContent = found ? '' : none;
    });
}

// Çerez onayı. İzin verilmeden Google Analytics hiç yüklenmez. Gizlilik sayfasındaki "Bu sitedeki ziyaretler" bölümü de bunu anlatır, ikisi birlikte değişir.
{
    const ID = 'G-6PRN62XKW8';
    const YEAR = 365 * 24 * 60 * 60; // saniye: seçim ve çerezler bir yıl sonra düşer, yeniden sorulur
    const box = document.querySelector('.cookies');
    const settings = document.querySelector('.cookie-settings');

    const read = () => {
        try {
            const { choice, at } = JSON.parse(localStorage.getItem('analytics'));
            return Date.now() - at < YEAR * 1000 ? choice : null;
        } catch { return null; }
    };
    const save = (choice) => {
        try { localStorage.setItem('analytics', JSON.stringify({ choice, at: Date.now() })); } catch { /* saklanamazsa sonraki sayfada yeniden sorulur */ }
    };
    const start = () => {
        window[`ga-disable-${ID}`] = false;
        if (window.gtag) return;
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
        gtag('js', new Date());
        gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_domain: location.hostname, cookie_expires: YEAR });
        const script = document.createElement('script');
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
        document.head.append(script);
    };
    const stop = () => {
        window[`ga-disable-${ID}`] = true;
        const parts = location.hostname.split('.');
        const domains = ['', ...parts.map((_, i) => `; domain=${parts.slice(i).join('.')}`)];
        for (const name of document.cookie.split('; ').map((cookie) => cookie.split('=')[0]).filter((name) => /^_ga(_|$)/.test(name))) {
            for (const domain of domains) document.cookie = `${name}=; path=/; max-age=0${domain}`;
        }
    };
    const show = (open) => {
        box.hidden = !open;
        document.body.style.paddingBottom = open ? `${box.offsetHeight + 32}px` : ''; // pencere sayfanın sonunu örtmesin
    };

    box.addEventListener('click', ({ target }) => {
        const { choice } = target.dataset;
        if (!choice) return;
        save(choice);
        if (choice === 'yes') start(); else stop();
        const inside = settings.dataset.opened;
        delete settings.dataset.opened;
        show(false);
        if (inside) settings.focus();
    });
    settings.addEventListener('click', () => {
        settings.dataset.opened = 'yes';
        show(true);
        box.querySelector('button').focus();
    });
    settings.hidden = false;

    const choice = read();
    if (choice === 'yes') start(); else stop();
    if (!choice) show(true);
}

# mineron.vion.tr

Mineron'un ana sayfası, rehberi, komut listesi, Hizmet Koşulları ve Gizlilik Politikası, İngilizce ve Türkçe.

Rehber ve komutlar bottan gelir: yandaki `mineron` klasöründe değişince `node update-game.mjs` çalıştır, `game.json` yenilenir. Elle değiştirilmez.

Öteki metinler `build.mjs` içinde. Değiştirince üstteki tarihi de güncelle (Koşullar ve Gizlilik için `UPDATED` içinde kendi satırı, ana sayfa için `HOME_UPDATED`), sonra `node build.mjs` çalıştır. Komut `robots.txt`, `sitemap.xml`, `llms` dosyalarını ve yanlış adreste açılan `404.html` sayfasını da üretir. `.html` dosyaları elle değiştirilmez. Çizimler `art.mjs`, ana sayfadaki deneme kartı `card.js`, komut araması `commands.js`, çerez onayı ve Google Analytics `consent.js`, yapay zeka araçlarının okuduğu `llms.txt` ve `llms-full.txt` dosyalarının kalıbı `llms.mjs` içinde.

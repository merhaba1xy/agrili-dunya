# Ağrılı Dünya — Online Sürme Kılavuzu

Bu site **statik**tir (HTML + CSS + JS; build gerekmez).

## Klasör
Site verileri bu klasörde: `index.html`, `app.js`, `styles.css`, `icon.ico`, `robots.txt`, `sitemap.xml`, `_redirects`, `_headers`, `netlify.toml`, `vercel.json`, `.nojekyll`, `.gitignore`.

## Gerekli (yayın için)
1. **index.html** giriş sayfası.
2. **app.js** + **styles.css** aynı klasörde (relative yol).
3. **UTF-8** + `<meta charset="UTF-8">` (Türkçe).
4. **HTTPS**.
5. **Base URL** kök `/`. `sitemap.xml` ve `robots.txt`.
6. Font linkleri Google Fonts; bağlantı yoksa yedek font.

## Reklam
`#reklam` bölümünde **4 reklam bölmesi** (`#ad-space-1..4`, `.ad-slot`, `.ad-content`). Reklam için `.ad-content` içine HTML/resim/link koyun. `.ad-close-btn` çarpı. `.disease-ad` detayda. Reklam ağı (Google AdSense vb.) kendi kodunuzu `.ad-content`'e ekleyin; reklam JS'i CSP'ye göre `script-src`/`connect-src` güncellenmelidir.

## ads.txt (AdSense için şart)
Doğru satır **tek** olmalı:

```
google.com, pub-2577478671380595, DIRECT, f08c47fec0942fa0
```

Bu dosya **alan adının kökünde** olmalıdır: `https://merhaba1xy.github.io/ads.txt`.
`agrili-dunya` deposuna yüklenen `ads.txt` yalnızca `/agrili-dunya/ads.txt` altında kalır ve Google tarafından kök `ads.txt` sayılmaz. GitHub Pages'te kök alan adı için ayrı **`merhaba1xy.github.io`** deposu gerekir; `ads.txt` oraya (depo köküne) konmalıdır. Eski/yanlış `...f08c47fec0942d1e` satırı varsa düzeltin.

## Deploy
### Netlify
`netlify.toml`; publish=".", command=""; drag-drop veya Git.
### Vercel
`vercel.json`; output=".".
### GitHub Pages
`.nojekyll`; repo root veya `docs`; `_redirects`/`_headers` Netlify-only.

Yükleme sayfası: `https://github.com/merhaba1xy/agrili-dunya/upload/main`
Yüklenecek güncel dosyalar: `index.html`, `app.js`, `styles.css`, `gizlilik.html`, `icon.ico`, `ads.txt`, `robots.txt`, `sitemap.xml`, `_redirects`, `_headers`, `netlify.toml`, `vercel.json`, `.nojekyll`, `.gitignore`, `ONLINE.md`.
`ads.txt` ayrıca kök alan adı deposuna (`merhaba1xy.github.io`) konmalıdır.
### Cloudflare Pages
publish ".", build ""; `_headers` + `_redirects`.
### Herhangi statik sunucu
klasörü serve et; `Content-Type: text/html; charset=utf-8`.

## Herkes girebilir
Site **açık/public**tir; siteye giriş için şifre, beyaz liste veya erişim kısıtı yoktur. `robots.txt` `Allow: /`, `X-Robots-Tag: index, follow`, `X-Robots-Tag`/redirect ile herkes açabilir. Yönetici girişi sadece log/Eksikler/Hatalar görünümü içindir; siteye girişi engellemez.

## Kalıcı admin/log
Statik site **localStorage**; gerçek admin/log için backend (DB + HTTPS + sunucu oturumu + CSRF) gerekir. `Ctrl+Shift+L`.

## CSP
`netlify.toml` Content-Security-Policy; reklam eklerken `script-src`, `img-src`, `connect-src`, `frame-src` ayarlayın.


## Dağıtılmış reklam bölmeleri
Reklam **tek yerde değil**: `#reklam-top` (üst), `#reklam-mid-1..4` (aralar), `#reklam-bottom` (alt), `#reklam` (karışık), `.disease-ad`.
**AdSense onaylanırsa** kodu `.ad-content` içine koyun (`script-src`, `img-src`, `connect-src`, `frame-src`, `style-src` CSP güncelleyin). **Onay gelmeden gerçek reklam gösterilmez**; şu an slotlar gizli, herkes reklam görmez.
Her detaylı kısmın en altında `#disease-ad` reklam yeri vardır. Karttan detaya basan kişi, gerçek reklam varsa (`data-ad-filled="1"` veya `show-ad`) otomatik en alta kaydırılır; `.ad-close-btn` çarpı ile reklamdan çıkılabilir. Şu an gözükmez.

### AdSense reklam birimlerini bağlama (kod hazır)
`app.js` başındaki `ADSENSE_CONFIG.slots` nesnesine AdSense'in verdiği 10 haneli `data-ad-slot` numaralarını yazın; site kodu gerisini yapar:

```js
var ADSENSE_CONFIG = {
  client: 'ca-pub-2577478671380595',
  slots: {
    'top': '1234567890',   // üst reklam
    'mid-1': '',            // boş = gizli
    'mid-2': '',
    'mid-3': '',
    'mid-4': '',
    '1': '', '2': '', '3': '', '4': '',  // #reklam bölümü
    'bottom': '',
    'detail': ''            // detay sayfası en altı
  }
};
```

Numara girilen slot otomatik görünür (`data-ad-filled="1"` + `show-ad`) ve gerçek `<ins class="adsbygoogle">` kodu basılır. Boş kalanlar gizli kalır. Alternatif olarak AdSense'te **Otomatik reklamlar** açılırsa ek kod gerekmez.


## Reklam şu an gösterilmiyor
Bölmeler **karışık** dağıtılmış (üst/orta/alt/#reklam/.disease-ad) ve her detaylı kısmın en altında `#disease-ad` vardır; ama **şu an siteye giren kişilere reklam gösterilmiyor**; slotlar **gizli**. **AdSense onaylanırsa** kodu `.ad-content`'e ekleyin, elemana `data-ad-filled="1"` (veya `.show-ad`) koyun ve CSP güncelleyin. Onay gelmeden **herkes reklam görmez**. Reklam çıktığında `.ad-close-btn` ile kapatılabilir; karttan detaya basan kişi gerçek reklama kaydırılır.

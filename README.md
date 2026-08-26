# UniVerse Public Website

UniVerse’in Figma tasarım sistemiyle eşleşen, bağımlılıksız HTML/CSS/JavaScript web sitesi. GitHub Pages üzerinde `main` branch ve repository kökünden yayınlanır.

## Canlı adres

https://cayankuzu.github.io/uniVerse_web/

## Rotalar

- `/` — landing ve gerçek native ekran carousel’i
- `/download/` — iOS canlı, Android “çok yakında”
- `/gizlilik.html`
- `/kvkk.html`
- `/cocuk-guvenligi.html`
- `/kullanim-kosullari.html`
- `/support/` — doğrulanmış `mailto:` destek akışı
- `/account-delete/` — uygulamadaki hesap silme akışının web açıklaması
- `/auth/callback/` — query/hash koruyan uygulama deep-link handoff’u
- `/reset-password/` — query/hash koruyan uygulama deep-link handoff’u
- `/404.html` — GitHub Pages özel 404 sayfası

## Gerçek kaynaklar

- Uygulama ikonu ve altı native auth ekranı `assets/` altında tutulur.
- App Store: https://apps.apple.com/tr/app/universe-app/id6761912452?l=tr
- Destek: `memodee333@gmail.com`
- Deep link’ler: `ogrencisosyalagi://auth/callback` ve `ogrencisosyalagi://reset-password`

Android mağaza adresi, web destek backend’i ve doğrulanmış web hesap-silme API’si henüz yoktur. Bu nedenle Android CTA disabled, destek `mailto:` tabanlı ve gerçek hesap silme işlemi mobil uygulamaya bırakılmıştır.

## Yerel kontrol

Herhangi bir statik sunucuyla repository kökünü yayınla. Kontrol edilmesi gereken hedefler: 1512, 1024, 390 ve 320 px; klavye odağı; reduced motion; tüm yasal metinler; query/hash aktarımı; kırık iç bağlantı ve asset olmaması.

## Yayın

`main` branch’e yapılan push GitHub Pages `pages-build-deployment` workflow’unu otomatik olarak tetikler.

## Yayın öncesi hukuki not

Resmî veri sorumlusu kimliği ve kurumsal adres kaynakta doğrulanmış değildir. Canlı yasal metinler yayımlanmadan önce hukuk uzmanı tarafından ayrıca incelenmelidir.

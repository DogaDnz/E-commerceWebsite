TarımMarket - Statik Site
=========================

Bu proje tarım malzemeleri için basit bir statik e‑ticaret vitrini içerir. Sepete ekle, yerel saklama ve WhatsApp üzerinden sipariş tamamlama vardır.

Kullanım
--------

1. `index.html` dosyasını tarayıcıda açın.
2. `src/app.js` içinde `WHATSAPP_PHONE` numarasını kendi numaranızla değiştirin:

```js
const WHATSAPP_PHONE = "+905551234567"; // 905xxxxxxxxx
```

3. Ürünleri düzenlemek için `PRODUCTS` dizisini düzenleyin.
4. Görselleri `assets/` klasörüne ekleyip ürünlerdeki `img` alanını güncelleyebilirsiniz.

Özellikler
----------

- Ürün arama ve kategori filtreleme
- Sepete ekleme/çıkarma, adet değiştirme
- `localStorage` ile sepet kalıcılığı
- WhatsApp'a siparişi metin olarak aktarma
- Mobil/masaüstü uyumlu basit tasarım

Yayınlama
---------

Bu saf HTML/CSS/JS olduğu için GitHub Pages, Netlify veya herhangi bir statik barındırma ile yayımlayabilirsiniz.



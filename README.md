# BireBir · Koçluk

Sınıf Pusulası'ndaki BireBir koçluk modülünün ayrı sitesi.

- `index.html`: koç (öğretmen) uygulaması. Sınıf Pusulası kodunun aynısı, `window.BB_ONLY=1` ile yalnız BireBir ve Ayarlar açılır.
- `birebir.html`: öğrenci / veli sayfası (değişmedi).
- Veri: Sınıf Pusulası ile aynı Firebase projesi (`config.js`). Hesaplar, öğrenciler ve öğrenci girişleri ortaktır.
- Bildirim gönderimi (GitHub Actions + Cloud Functions) ve Firestore kuralları `sinif-pusulasi` deposunda kalır; burada kopyası yoktur, yoksa bildirimler iki kez gider.

# BireBir · Koçluk

Sınıf Pusulası'ndaki BireBir koçluk modülünün ayrı sitesi.

- `index.html`: koç (öğretmen) uygulaması. Sınıf Pusulası kodunun aynısı, `window.BB_ONLY=1` ile yalnız BireBir ve Ayarlar açılır.
- `birebir.html`: öğrenci / veli sayfası (değişmedi).
- Veri: Sınıf Pusulası ile aynı Firebase projesi (`config.js`). Hesaplar, öğrenciler ve öğrenci girişleri ortaktır.
- Bildirim gönderimi (GitHub Actions + Cloud Functions) ve Firestore kuralları `sinif-pusulasi` deposunda kalır; burada kopyası yoktur, yoksa bildirimler iki kez gider.

## LGS Kaynak Rehberi (`kaynak/`)

- `kaynak/index.html`: rehberin BireBir tasarımıyla yazılmış salt okunur sayfası (elle düzenlenir). Koç uygulamasında BireBir → Kaynak Rehberi, öğrenci/veli sayfasında Kaynaklar sekmesinden açılır; doğrudan açılınca uyarı gösterir. Sınıf seçimi, Test/Okuma ayrımı, arama, ders ve zorluk filtreleri, çok satanlar, cihazda saklanan "Listem" (yazdır/paylaş) ve yapay zekâ önerileri (`bbai.js`) içerir.
- `kaynak/data.json`: rehberin verisi. Haftalık taramadan sonra Claude'daki LGS Kaynak Rehberi veritabanından `python3 tools/kaynak/export.py DOKUM_KLASORU kaynak/data.json` ile yenilenir.
- `kaynak/embed.js`: sekmeyi açan sayfalara rehberi tek, sabit bir iframe olarak yerleştirir; öğrencinin sınıfı değişince sayfaya bildirir.
- Onaylar, silme ve haftalık tarama Claude'daki uygulamada yapılır.

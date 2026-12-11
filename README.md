# BireBir · Koçluk

Sınıf Pusulası'ndaki BireBir koçluk modülünün ayrı sitesi.

- `index.html`: koç (öğretmen) uygulaması. Sınıf Pusulası kodunun aynısı, `window.BB_ONLY=1` ile yalnız BireBir ve Ayarlar açılır.
- `birebir.html`: öğrenci / veli sayfası (değişmedi).
- Veri: Sınıf Pusulası ile aynı Firebase projesi (`config.js`). Hesaplar, öğrenciler ve öğrenci girişleri ortaktır.
- Bildirim gönderimi (GitHub Actions + Cloud Functions) ve Firestore kuralları `sinif-pusulasi` deposunda kalır; burada kopyası yoktur, yoksa bildirimler iki kez gider.

## LGS Kaynak Rehberi (`kaynak/`)

- `kaynak/index.html`: Claude'daki LGS Kaynak Rehberi'nin BireBir sürümü. Koç uygulamasında BireBir → 📗 Kaynak Rehberi, öğrenci/veli sayfasında 📗 Kaynaklar sekmesinden açılır (doğrudan açılınca uyarı gösterir). Salt okunurdur; yapay zekâ önerileri `bbai.js` ile çalışır.
- `kaynak/data.json`: rehberin verisi (soru bankaları, denemeler, setler, çok satanlar, okuma kitapları). Haftalık taramadan sonra Claude veritabanından alınıp yenilenir.
- `kaynak/embed.js`: sekmeyi açan sayfalara rehberi tek, sabit bir iframe olarak yerleştirir (sayfa yeniden çizilince rehber baştan yüklenmez).
- Güncelleme: `python3 tools/kaynak/export.py DOKUM_KLASORU kaynak/data.json` (veri), `python3 tools/kaynak/build_page.py` (sayfa; kaynak kodu `tools/kaynak/rehber.html`).
- Onaylar, silme ve haftalık tarama Claude'daki uygulamada yapılır.

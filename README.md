# BireBir · Koçluk

Sınıf Pusulası'ndaki BireBir koçluk modülünün ayrı sitesi.

- `index.html`: koç (öğretmen) uygulaması. Sınıf Pusulası kodunun aynısı, `window.BB_ONLY=1` ile yalnız BireBir ve Ayarlar açılır.
- `birebir.html`: öğrenci / veli sayfası (değişmedi).
- Veri: Sınıf Pusulası ile aynı Firebase projesi (`config.js`). Hesaplar, öğrenciler ve öğrenci girişleri ortaktır.
- Bildirim gönderimi (GitHub Actions + Cloud Functions) ve Firestore kuralları `sinif-pusulasi` deposunda kalır; burada kopyası yoktur, yoksa bildirimler iki kez gider.

## LGS Kaynak Rehberi (`kaynak/`)

- `kaynak/index.html`: rehberin BireBir tasarımıyla yazılmış salt okunur sayfası (elle düzenlenir). Koç uygulamasında BireBir → Kaynak Rehberi, öğrenci/veli sayfasında Kaynaklar sekmesinden açılır; doğrudan açılınca uyarı gösterir. Sınıf seçimi, Test/Okuma ayrımı, arama, açılır filtreler (yayın türü, ders, yayınevi, zorluk), kaydırmasız tek ekran düzeni (ders kutuları; listeler ekrana sığdığı kadar satırla sayfalanır), çok satanlar, cihazda saklanan "Listem" (yazdır/paylaş) ve yapay zekâ önerileri (`bbai.js`) içerir.
- Veri: rehber önce `kaynak-veri` dalındaki `data.json`'u (raw.githubusercontent.com) okur, `kaynak/data.json` yedektir; ikisinden yenisi kullanılır. Haftalık güncelleme: Claude'daki veritabanı dökülür ve `bash tools/kaynak/sync.sh DOKUM_KLASORU` çalıştırılır (yalnızca `kaynak-veri` dalına yazar, main'e dokunmaz).
- `kaynak/embed.js`: sekmeyi açan sayfalara rehberi tek, sabit bir iframe olarak yerleştirir; öğrencinin sınıfı değişince sayfaya bildirir.
- Onaylar, silme ve haftalık tarama Claude'daki uygulamada yapılır.

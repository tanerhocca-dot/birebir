# BireBir Koç · Android

Play Store uygulaması, `www.birebironline.com.tr` sitesini **Trusted Web Activity (TWA)** ile tam ekran açar.
Siteye gönderilen her değişiklik uygulamada da hemen görünür; yalnız simge, ad veya Android ayarları değişince yeni sürüm gerekir.

- Paket adı: `tr.com.birebironline.koc` (Play'e ilk yüklemeden sonra değişmez)
- Derleme: GitHub Actions → "Android uygulaması" (her `android/` değişikliğinde ya da elle çalıştırılır).
  Çıktıda `.aab` (Play'e yüklenir) ve `.apk` (telefona doğrudan kurulur) bulunur.
- İmza: GitHub gizli değişkenleri `BB_KEYSTORE_B64`, `BB_KEYSTORE_PASSWORD`, `BB_KEY_ALIAS`, `BB_KEY_PASSWORD`.
  Yerelde derlemek için `android/keystore.properties` (depoya girmez).
- Adres doğrulama: sitedeki `/.well-known/assetlinks.json` içinde uygulamanın imza parmak izleri olmalı.
  Play App Signing açıldıktan sonra Play Console → Uygulama bütünlüğü → "Uygulama imzalama anahtarı sertifikası"
  SHA-256 değeri de bu dosyaya eklenmeli; yoksa uygulamada üstte adres çubuğu görünür.
- Eski `app/` klasörü Sınıf Pusulası'ndan kalan Capacitor projesidir (Sınıf Pusulası paket adı ve simgesiyle); kullanılmıyor.

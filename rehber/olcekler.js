/* BireBir · Rehberlik kütüphanesi (ölçekler, envanterler, etkinlikler, PDF)  — window.RHLIB
   ---------------------------------------------------------------------------------------------
   Bu dosya uygulamadan BAĞIMSIZDIR: S, save, render gibi uygulama değişkenlerine dokunmaz.
   BireBir (index.html koç tarafı, birebir.html öğrenci tarafı) ve ileride Sınıf Pusulası
   aynı dosyayı <script src="rehber/olcekler.js"> ile yükleyip kendi verisini "bağdaştırıcı" ile verir.

   Sağladıkları:
     RHLIB.olcekler            ölçek/envanter tanımları (maddeler, alt boyutlar, puanlama, yönerge, kaynak ve lisans)
     RHLIB.olcek(id)           tek tanım
     RHLIB.uygun(id, sinif)    sınıf düzeyine uygun mu ('5'..'12', 'M' = mezun)
     RHLIB.puanla(tanim, cevap)→ {tamam, toplamMadde, alt:[{k,ad,ham,min,max,yuzde,bant}], kod, isaret, acik}
     RHLIB.ozet(tanim, sonuc)  → kurala dayalı kısa yorum cümleleri (yapay zekâ yoksa yedek)
     RHLIB.formHtml(tanim, cevap, ops) / RHLIB.formTikla(olay, tanim, cevap) → ekranda doldurma
     RHLIB.etkinlikler, RHLIB.temalar  hazır rehberlik etkinlikleri (koç adımları s, öğrenci adımları og)
     RHLIB.pdf(bloklar, ust)   → Promise<{blob, sayfalar}> A4 PDF (canvas + jsPDF; jsPDF yoksa cdnjs'ten yükler)
     RHLIB.formBloklari(...), RHLIB.sonucBloklari(...), RHLIB.etkinlikBloklari(...), RHLIB.raporBloklari(...)
     RHLIB.yzIstem(veri)       → {sistem, istem} veli raporu yorumu için yapay zekâ istemi (ad yerine {AD})
     RHLIB.css()               form ve sonuç görünümü stilleri (bir kez eklenir)

   Veri biçimi (uygulamadan bağımsız):
     cevap = { "0": 3, "1": 5, ... }  likert/ilgi: madde sırası → seçenek değeri;  liste: madde sırası → 1;  açık uçlu: "a0": "metin"
   --------------------------------------------------------------------------------------------- */
(function(){
'use strict';
var SIK5=[[1,'Hiçbir zaman'],[2,'Nadiren'],[3,'Bazen'],[4,'Sık sık'],[5,'Her zaman']];
var UY5=[[1,'Bana hiç uymuyor'],[2,'Pek uymuyor'],[3,'Kısmen uyuyor'],[4,'Çoğunlukla uyuyor'],[5,'Tamamen uyuyor']];
var KY4=[[1,'Hiç'],[2,'Biraz'],[3,'Oldukça'],[4,'Çok']];
var RS4=[[0,'Kesinlikle katılmıyorum'],[1,'Katılmıyorum'],[2,'Katılıyorum'],[3,'Kesinlikle katılıyorum']];
var IL5=[[0,'Hiç hoşlanmam'],[1,'Hoşlanmam'],[2,'Kararsızım'],[3,'Hoşlanırım'],[4,'Çok hoşlanırım']];
/* bant: yüzdeye göre (0-100). y: +1 yüksek iyi, -1 yüksek risk, 0 nötr */
var B_IYI=[[0,49,'gel','Geliştirilmeli','#D9534F'],[50,74,'ort','Orta','#E0A526'],[75,100,'guc','Güçlü','#2E9E6A']];
var B_RISK=[[0,33,'dus','Düşük','#2E9E6A'],[34,66,'ort','Orta','#E0A526'],[67,100,'yuk','Yüksek','#D9534F']];
var B_NOTR=[[0,39,'dus','Düşük','#8C8370'],[40,69,'ort','Orta','#5B8BD9'],[70,100,'yuk','Yüksek','#5B3A9E']];

var GENEL={
 baslik:'Rehberlikte ölçek ve envanter kullanımı: genel ilkeler',
 maddeler:[
  'Buradaki araçlar tanı koymak için değil, öğrenciyi tanımak ve koçlukla konuşmayı başlatmak için hazırlanmış tarama ve farkındalık araçlarıdır. Sonuçlar bir "etiket" değil, bir görüşme konusudur.',
  'Psikolojik test uygulama ve yorumlama yetkisi, ilgili eğitimi almış psikolojik danışmanlara ve psikologlara aittir. Lisanslı ve norm (ölçüt) gerektiren testleri yalnız yetkili kişiler uygulamalıdır.',
  'Hassas olarak işaretli araçları (kaygı, benlik saygısı, problem tarama) göndermeden önce veliye amacı anlatın ve yazılı onayını alın. Öğrenciye de neden doldurduğunu ve sonuçları kimin göreceğini söyleyin.',
  'Ölçek sonuçları öğrencinin kişisel verisidir; ruh sağlığına ilişkin bilgiler KVKK\'ya göre özel nitelikli veri sayılabilir. Yalnız gerekli kişilerle paylaşın, veli raporunda öğrencinin mahremiyetine özen gösterin.',
  'Öğrenci kaygı, mutsuzluk, zorbalık, kendine zarar verme ya da yaşam güvenliğini tehdit eden bir durumdan söz ederse koçluk sınırının dışına çıkılmıştır: veliyi bilgilendirin ve okul rehberlik servisine ya da bir uzmana yönlendirin. Acil durumda 112 aranır.',
  'Ölçeği öğrenci dinlenmişken, acele ettirmeden uygulayın. "Doğru ya da yanlış cevap yok, sana en uygun olanı işaretle" deyin. Öğrenci boş bırakmak isterse zorlamayın.',
  'Tek bir uygulamaya göre karar vermeyin. Sonucu öğrenciyle konuşun, gözlemlerinizle ve veli görüşmesiyle birlikte değerlendirin; 2-3 ay sonra tekrar uygulayıp değişimi izleyin.'
 ]};

var O=[];
/* ---------- 1. Verimli ders çalışma alışkanlıkları ---------- */
O.push({id:'calisma',ad:'Verimli Ders Çalışma Alışkanlıkları Envanteri',kisa:'Çalışma alışkanlıkları',ic:'📚',tur:'likert',sec:SIK5,y:1,bant:B_IYI,siniflar:['5','6','7','8','9','10','11','12','M'],sure:'10-15 dk',hassas:0,
 aciklama:'Planlama, dikkat ve çalışma ortamı, okuma ve not alma, tekrar ve sınava hazırlık alışkanlıklarını tarar.',
 talimat:'Aşağıdaki cümleler ders çalışma alışkanlıklarınla ilgili. Her cümlenin senin için ne kadar sık geçerli olduğunu işaretle. Doğru ya da yanlış cevap yok; olduğun gibi cevapla.',
 alt:{pl:'Planlama ve zaman',do:'Dikkat ve çalışma ortamı',ok:'Okuma, anlama ve not alma',tk:'Tekrar ve pekiştirme',sv:'Sınava hazırlık'},
 maddeler:[
  ['Haftalık ya da günlük bir çalışma planım var.','pl'],['Çalışırken telefonum yanımda ve açık olur.','do',1],['Derste önemli yerleri not alırım.','ok'],['Öğrendiğim konuları birkaç gün sonra tekrar ederim.','tk'],['Sınavlara son geceye bırakmadan hazırlanırım.','sv'],
  ['Plan yaptığımda çoğunlukla ona uyarım.','pl'],['Sessiz ve düzenli bir yerde çalışırım.','do'],['Okurken önemli yerleri işaretler ya da özet çıkarırım.','ok'],['Konu çalıştıktan sonra soru çözerim.','tk'],['Deneme sınavlarını süre tutarak çözerim.','sv'],
  ['Ders çalışmaya her gün yaklaşık aynı saatte başlarım.','pl'],['Çalışmaya oturduğumda gereken her şey yanımda olur.','do'],['Anlamadığım bir yeri öğretmenime ya da koçuma sorarım.','ok'],['Yanlış yaptığım soruların doğrusunu öğrenirim.','tk'],['Sınavda zor bir soruda takılıp kalmam, geçip sonra dönerim.','sv'],
  ['Ödevlerimi ve çalışmalarımı son güne bırakırım.','pl',1],['Çalışırken dikkatim sık sık dağılır.','do',1],['Okuduğumu kendi cümlelerimle anlatabilirim.','ok'],['Bir konuyu yalnızca okuyup geçerim.','tk',1],['Sınav sonuçlarıma bakıp eksik konularımı belirlerim.','sv'],
  ['Hangi derse ne kadar zaman ayıracağımı önceden belirlerim.','pl'],['Belirli aralıklarla kısa molalar veririm.','do'],['Bir konuya başlamadan önce başlıklara göz gezdiririm.','ok'],['Yanlışlarımı bir deftere ya da listeye not ederim.','tk'],['Sınavdan önceki gece yeterince uyurum.','sv']],
 oneri:{pl:'Birlikte haftalık plan kurun; her akşam ertesi günün 2-3 görevini yazma alışkanlığı kazandırın.',do:'Telefonu çalışma sırasında başka odaya koyma kuralı ve Pomodoro (dikkat süresine göre blok) deneyin.',ok:'Konu sonunda "kapat ve anlat" ve 3 soru yazma alışkanlığı kazandırın.',tk:'1-7-30 aralıklı tekrar ve hata defteri kurun.',sv:'Süre tutarak deneme ve sınav günü rutini çalışın.'},
 yonerge:{
  amac:'Öğrencinin çalışma alışkanlıklarında güçlü ve zayıf yönleri görmek, koçluk planını bu alanlara göre kurmak.',
  kim:'5. sınıftan mezuna kadar. Okuma güçlüğü olan küçük öğrencilerde maddeleri birlikte okuyun.',
  uygulama:['Öğrenciye amacın "nasıl çalıştığını birlikte görmek" olduğunu söyleyin; not vermediğinizi vurgulayın.','Talimatı birlikte okuyun; "son bir ayı düşün" deyin.','Öğrenci kendi başına doldurur (ortalama 10-15 dakika).'],
  puanlama:'Her madde 1-5 puan alır; ters maddeler (telefon, dikkat dağılması, son güne bırakma, yalnız okuyup geçme) ters çevrilir. Her alt boyutun ortalaması 0-100 arası bir yüzdeye çevrilir.',
  yorum:'%75 ve üzeri güçlü, %50-74 orta, %50\'nin altı geliştirilmesi gereken alandır. En düşük iki alan koçluk hedefi olarak seçilir.',
  dikkat:'Kendini değerlendirme ölçeğidir; öğrenciler kendini olduğundan iyi gösterebilir. Program uygulama verisiyle (Kayıtlar) karşılaştırın.',
  kaynak:'BireBir için özgün olarak hazırlanmıştır (MEB rehberlik servislerinde kullanılan "Verimli ders çalışma" anketlerinin konu başlıkları esas alınmıştır). Standart puan ya da norm yoktur.',lisans:'Özgün içerik · serbest kullanım'}});
/* ---------- 2. Sınav kaygısı tarama ---------- */
O.push({id:'kaygi',ad:'Sınav Kaygısı Tarama Formu',kisa:'Sınav kaygısı',ic:'🫁',tur:'likert',sec:KY4,y:-1,bant:B_RISK,siniflar:['5','6','7','8','9','10','11','12','M'],sure:'8-10 dk',hassas:1,
 aciklama:'Sınavla ilgili endişe, bedensel belirtiler, sınav anındaki performans ve kaçınma davranışlarını tarar.',
 talimat:'Aşağıda sınavlarla ilgili bazı durumlar var. Her durumun sende ne kadar olduğunu işaretle. Herkes sınavdan önce biraz heyecanlanır; burada amaç seni daha iyi anlamak.',
 alt:{en:'Endişe ve düşünceler',bd:'Bedensel belirtiler',pf:'Sınav anında performans',kc:'Kaçınma ve erteleme'},
 maddeler:[
  ['Sınavdan günler önce başarısız olacağımı düşünmeye başlarım.','en'],['Sınavdan önce midem bulanır ya da ağrır.','bd'],['Sınavda bildiğim şeyleri unuttuğumu fark ederim.','pf'],['Sınavı düşünmemek için çalışmayı ertelerim.','kc'],
  ['Sınavda kötü sonuç alırsam ailemin ne diyeceğini çok düşünürüm.','en'],['Sınav sırasında ellerim terler ya da titrer.','bd'],['Sınavda soruları okurken dikkatimi toplayamam.','pf'],['Deneme sınavlarına girmekten kaçınırım.','kc'],
  ['Sınav sırasında "yapamayacağım" diye düşünürüm.','en'],['Sınavdan önceki gece uyumakta zorlanırım.','bd'],['Süre yetmeyecek diye panikler, acele ederim.','pf'],['Sınav sonucumu öğrenmek istemem.','kc'],
  ['Başkalarının benden daha iyi yaptığını düşünüp endişelenirim.','en'],['Sınav başlarken kalbim hızlı çarpar.','bd'],['Sınav bitince aslında bildiğim soruları yanlış yaptığımı görürüm.','pf'],['Sınav yaklaşınca okula gitmemek için bahane ararım.','kc'],
  ['Bir sınavda kötü not alırsam her şeyin kötü gideceğini düşünürüm.','en'],['Sınav günü iştahım kaçar.','bd'],['Bir soruda takılınca diğerlerini de yapamayacağımı düşünürüm.','pf'],['Sınav konuşulduğunda konuyu değiştiririm.','kc']],
 oneri:{en:'Düşünce kartları etkinliğiyle felaketleştiren düşünceleri gerçekçi cümlelere çevirin; beklentileri veliyle konuşun.',bd:'Kutu nefes ve gevşeme egzersizlerini her çalışma öncesi kısa bir rutine dönüştürün; uyku düzenine bakın.',pf:'Süre tutarak deneme ve soru atlama stratejisi çalışın; sınav provası yapın.',kc:'Kaçınılan şeyi küçük adımlara bölün (ör. önce 20 soruluk mini deneme); her adımı takdir edin.'},
 yonerge:{
  amac:'Sınav kaygısının hangi yönden (düşünce, beden, performans, kaçınma) yoğunlaştığını görüp uygun koçluk etkinliğini seçmek.',
  kim:'5. sınıftan mezuna kadar; özellikle LGS ve YKS hazırlığındaki öğrenciler. Deneme sonuçları dalgalı ya da "bildiğim halde yapamıyorum" diyen öğrencilerde önerilir.',
  uygulama:['Hassas araçtır: göndermeden önce veliye amacını anlatın ve onay alın.','Öğrenciye "Biraz heyecan normaldir ve işe yarar; amacımız seni zorlayan kısmı bulmak" deyin.','Sınavdan hemen önce ya da hemen sonra değil, sakin bir günde uygulayın.'],
  puanlama:'Her madde 1-4 puan alır. Alt boyutlar ve toplam puan 0-100 arası yüzdeye çevrilir; yüksek puan daha yoğun kaygı demektir.',
  yorum:'%0-33 düşük, %34-66 orta (çoğu öğrencide görülen, yönetilebilir düzey), %67 ve üzeri yüksek. Yüksek çıkan alt boyuta göre etkinlik seçin. Toplam puan yüksekse ve günlük hayatı etkiliyorsa (uyku, iştah, okula gitmeme) veliyle görüşüp okul rehberlik servisine ya da bir uzmana yönlendirin.',
  dikkat:'Tanı aracı değildir; "kaygı bozukluğu" gibi ifadeler kullanmayın. Standartlaştırılmış bir ölçüm gerekiyorsa, Türkçe geçerlik-güvenirlik çalışması yapılmış ölçekleri (ör. Westside Sınav Kaygısı Ölçeği, Totan ve Yavuz 2009) yazarlarından izin alarak ve yetkili bir psikolojik danışmanla kullanın.',
  kaynak:'BireBir için özgün olarak hazırlanmıştır; madde alanları sınav kaygısı alanyazınındaki endişe/duyuşsallık ayrımına (Liebert ve Morris, 1967) ve kaçınma davranışlarına dayanır. Norm yoktur.',lisans:'Özgün içerik · serbest kullanım'}});
/* ---------- 3. Akademik erteleme ---------- */
O.push({id:'erteleme',ad:'Akademik Erteleme Tarama Formu',kisa:'Erteleme',ic:'⏳',tur:'likert',sec:SIK5,y:-1,bant:B_RISK,siniflar:['6','7','8','9','10','11','12','M'],sure:'5 dk',hassas:0,
 aciklama:'Ödev ve çalışmaları erteleme eğilimini ve ertelemenin olası nedenlerini (dikkat dağıtıcılar, mükemmeliyetçilik, zorluktan kaçma) tarar.',
 talimat:'Aşağıdaki cümleler ödev ve ders çalışmayla ilgili. Her birinin senin için ne kadar sık geçerli olduğunu işaretle.',
 alt:{er:'Erteleme eğilimi'},
 maddeler:[['Ödevlerimi son ana bırakırım.','er'],['Çalışmaya başlamadan önce uzun süre oyalanırım.','er'],['"Sonra yaparım" deyip işlerimi ertelerim.','er'],['Bir işe başladığımda bitirene kadar devam ederim.','er',1],['Telefon ya da bilgisayar yüzünden çalışmaya geç başlarım.','er'],['Zor bir konuya çalışmayı sürekli sonraya bırakırım.','er'],['Planladığım çalışmaları zamanında yaparım.','er',1],['Teslim tarihi yaklaşınca telaşla çalışırım.','er'],['Bir işi mükemmel yapamayacaksam hiç başlamamayı tercih ederim.','er'],['Yapmam gereken işleri listeleyip sırayla bitiririm.','er',1],['Ertelediğim için sonradan pişman olurum.','er'],['Çalışmam gerektiğini bildiğim hâlde başka şeylerle vakit geçiririm.','er']],
 oneri:{er:'"İlk 5 dakika" kuralı (yalnızca başla), görevleri küçük parçalara bölme ve telefonsuz çalışma bloğu deneyin; mükemmeliyetçi maddeler yüksekse "yeterince iyi" hedefini konuşun.'},
 yonerge:{amac:'Erteleme eğiliminin düzeyini ve hangi durumlarda ortaya çıktığını görmek.',kim:'6. sınıftan mezuna kadar.',uygulama:['Öğrenci kendi başına doldurabilir.','Doldurduktan sonra en yüksek puan verdiği 2-3 maddeyi birlikte konuşun: "Bu en çok ne zaman oluyor?"'],
  puanlama:'Her madde 1-5; üç madde (bitirene kadar devam ederim, zamanında yaparım, listeleyip bitiririm) ters çevrilir. Toplam 0-100 yüzdeye çevrilir; yüksek puan daha fazla erteleme demektir.',
  yorum:'%0-33 düşük, %34-66 orta, %67 ve üzeri yüksek erteleme. 9. madde (mükemmeliyetçilik) yüksekse ertelemenin altında başarısızlık korkusu olabilir; sınav kaygısı formunu da uygulayın.',dikkat:'Tanı aracı değildir. Standart bir ölçüm gerekiyorsa Türkçe uyarlaması yapılmış ölçekleri yazar izniyle kullanın.',
  kaynak:'BireBir için özgün olarak hazırlanmıştır; maddeler akademik erteleme alanyazınında öne çıkan davranışlara dayanır. Norm yoktur.',lisans:'Özgün içerik · serbest kullanım'}});
/* ---------- 4. Akademik motivasyon ---------- */
O.push({id:'motivasyon',ad:'Akademik Motivasyon Tarama Formu',kisa:'Motivasyon',ic:'🔥',tur:'likert',sec:UY5,y:1,bant:B_IYI,siniflar:['5','6','7','8','9','10','11','12','M'],sure:'8 dk',hassas:0,
 aciklama:'Öğrenme isteği, "yapabilirim" inancı, amaç bilinci ve dış desteğe duyarlılığı tarar.',
 talimat:'Aşağıdaki cümlelerin sana ne kadar uyduğunu işaretle. Doğru ya da yanlış cevap yok.',
 alt:{ic:'Öğrenme isteği',oy:'Yapabilirim inancı',am:'Amaç ve gelecek',dc:'Takdir ve dış destek'},
 bantAlt:{dc:B_NOTR},yAlt:{dc:0},
 maddeler:[['Yeni şeyler öğrenmek hoşuma gider.','ic'],['Yeterince çalışırsam zor konuları da öğrenebilirim.','oy'],['Okuldaki başarımın geleceğim için önemli olduğunu düşünüyorum.','am'],['Çalıştığım için takdir edilmek beni motive eder.','dc'],
  ['Bir konuyu anladığımda büyük keyif alırım.','ic'],['Zor bir soruyla karşılaşınca hemen vazgeçerim.','oy',1],['Gelecekte ne olmak istediğime dair bir fikrim var.','am'],['Ailemin benimle gurur duyması benim için önemlidir.','dc'],
  ['Merak ettiğim konuları kendi isteğimle araştırırım.','ic'],['Kendime bir hedef koyduğumda ona ulaşabileceğime inanırım.','oy'],['Hedeflediğim okul ya da bölüm için çalışıyorum.','am'],['Ödül ya da hedef konduğunda daha çok çalışırım.','dc'],
  ['Ders çalışmak bana çoğu zaman sıkıcı gelir.','ic',1],['Kötü bir sonuç aldığımda daha çok çalışırsam düzelebileceğini düşünürüm.','oy'],['Neden ders çalıştığımı çoğu zaman bilmiyorum.','am',1],['Koçumun ya da öğretmenimin beni takip etmesi daha çok çalışmamı sağlar.','dc']],
 oneri:{ic:'Konuları ilgi alanlarıyla bağlayın, küçük merak soruları ve çeşitli etkinlikler kullanın.',oy:'Ulaşılabilir küçük hedefler ve "küçük zafer günlüğü" ile başarı deneyimi biriktirin; çabayı övün.',am:'Hayal panosu, meslek araştırması ve hedef okul/bölüm çalışmasıyla "neden" sorusunu netleştirin.',dc:'Dış destek yüksekse düzenli geri bildirim ve takdir planlayın; düşükse içsel hedeflere ağırlık verin.'},
 yonerge:{amac:'Öğrencinin motivasyon kaynaklarını görmek ve koçluk dilini buna göre ayarlamak.',kim:'5. sınıftan mezuna kadar.',uygulama:['Öğrenci kendi başına doldurabilir.','Sonuçları öğrenciyle konuşurken "seni ne harekete geçiriyor?" sorusunu açın.'],
  puanlama:'Her madde 1-5; üç madde (vazgeçerim, sıkıcı gelir, nedenini bilmiyorum) ters çevrilir. Alt boyutlar 0-100 yüzdeye çevrilir.',
  yorum:'İlk üç alanda %75 ve üzeri güçlü, %50-74 orta, altı geliştirilmeli. "Takdir ve dış destek" iyi ya da kötü değildir: öğrencinin dış geri bildirime ne kadar duyarlı olduğunu gösterir.',dikkat:'Motivasyon dönemlik değişir; sınav dönemlerinden önce ve sonra tekrar uygulayın.',
  kaynak:'BireBir için özgün olarak hazırlanmıştır; alt boyutlar öz-belirleme kuramı (Deci ve Ryan) ve öz-yeterlik (Bandura) kavramlarına dayanır. Norm yoktur.',lisans:'Özgün içerik · serbest kullanım'}});
/* ---------- 5. Öğrenme tercihleri ---------- */
O.push({id:'ogrenme',ad:'Öğrenme Tercihleri Anketi',kisa:'Öğrenme tercihleri',ic:'🎨',tur:'likert',sec:UY5,y:0,bant:B_NOTR,siniflar:['5','6','7','8','9','10','11','12','M'],sure:'8 dk',hassas:0,
 aciklama:'Öğrencinin görerek, dinleyerek, okuyup yazarak ve yaparak öğrenme tercihlerini gösterir.',
 talimat:'Aşağıdaki cümlelerin sana ne kadar uyduğunu işaretle. Birden çok yolla öğreniyor olabilirsin; bu normal.',
 alt:{gr:'Görerek',is:'Dinleyerek ve konuşarak',oy:'Okuyup yazarak',kn:'Yaparak ve hareket ederek'},
 maddeler:[['Şema, tablo ve renkli notlarla daha kolay öğrenirim.','gr'],['Öğretmen anlatırken dinleyerek iyi öğrenirim.','is'],['Okuyarak öğrenmeyi severim.','oy'],['Yaparak, deneyerek daha iyi öğrenirim.','kn'],
  ['Bir konuyu video ya da resimle görünce daha iyi anlarım.','gr'],['Konuyu yüksek sesle tekrar etmek aklımda kalmasını sağlar.','is'],['Kendi notlarımı yazınca daha iyi öğrenirim.','oy'],['Uzun süre oturunca sıkılır, hareket etme ihtiyacı duyarım.','kn'],
  ['Kavram haritası ya da çizim yapmak işime yarar.','gr'],['Bir arkadaşımla konuşarak çalışmak işime yarar.','is'],['Özet çıkarmak konuyu anlamamı kolaylaştırır.','oy'],['Soru çözerek öğrenmek bana okumaktan daha kolay gelir.','kn'],
  ['Bir yeri hatırlarken defterdeki görüntüsünü gözümde canlandırırım.','gr'],['Sesli anlatımlı videolar bana iyi gelir.','is'],['Yazılı talimatları sözlü olanlardan daha kolay takip ederim.','oy'],['Deney, model ya da canlandırmayla öğrendiklerimi unutmam.','kn'],
  ['Grafik ve görsel içeren sorular bana kolay gelir.','gr'],['Duyduğum bilgileri kolay hatırlarım.','is'],['Listeler ve madde madde notlar işime yarar.','oy'],['Çalışırken ayakta durmak ya da yürümek işime yarar.','kn']],
 oneri:{gr:'Kavram haritası, renkli şema ve video destekli görevler ekleyin.',is:'"Kapat ve sesli anlat", tartışarak çalışma ve sesli tekrar görevleri ekleyin.',oy:'Özet çıkarma, madde madde not ve kendi soru yazma görevleri ekleyin.',kn:'Soru çözme, kısa bloklar arasında hareket molası ve canlandırma görevleri ekleyin.'},
 yonerge:{amac:'Öğrencinin nasıl çalışmaktan hoşlandığını konuşmak ve görevleri çeşitlendirmek.',kim:'5. sınıftan mezuna kadar.',uygulama:['Öğrenci kendi başına doldurabilir.','Sonucu öğrenciyle paylaşırken "en çok hangi yolla öğrendiğini hissediyorsun?" diye sorun.'],
  puanlama:'Her madde 1-5. Dört alanın her biri 0-100 yüzdeye çevrilir; ters madde yoktur.',
  yorum:'Yüksek çıkan alanlar öğrencinin tercih ettiği yollardır. Önemli: Araştırmalar, öğretimi tek bir "öğrenme stiline" göre ayarlamanın başarıyı artırdığını desteklemiyor (Pashler ve ark., 2008). Bu nedenle sonucu bir etiket olarak değil, görevleri çeşitlendirmek ve öğrenciyi motive etmek için kullanın; zayıf çıkan yolları da (ör. okuyup yazarak) programdan çıkarmayın.',dikkat:'"Sen görselsin, okuma sana göre değil" gibi sınırlayıcı ifadelerden kaçının.',
  kaynak:'BireBir için özgün olarak hazırlanmıştır. Ticari öğrenme stili envanterlerinin (ör. VARK, Kolb) maddeleri kullanılmamıştır; bunlar lisanslıdır.',lisans:'Özgün içerik · serbest kullanım'}});
/* ---------- 6. Mesleki ilgi (RIASEC) ---------- */
var RIA={R:['Gerçekçi (Uygulayıcı)','Araç, makine, malzeme ve elle yapılan işlerden; somut sonuç görmekten hoşlanır.','Makine, elektrik-elektronik, inşaat, otomotiv teknisyeni, pilot, ziraat, mimarlık, veteriner hekimlik','Mühendislik ve meslek liselerinin teknik alanları; YKS\'de SAY puan türü (mühendislik), meslek yüksekokulları'],
 I:['Araştırmacı','Merak eder, sorular sorar; düşünmeyi, araştırmayı ve problem çözmeyi sever.','Doktor, eczacı, biyolog, kimyager, fizikçi, yazılım geliştirici, veri bilimci, araştırmacı','Fen lisesi; YKS\'de SAY puan türü (tıp, temel bilimler, mühendislik)'],
 A:['Sanatçı','Yaratıcıdır; yazmayı, çizmeyi, tasarlamayı, müzik ve sahne sanatlarını sever, kuralları az işleri tercih eder.','Grafik tasarımcı, mimar, yazar, müzisyen, oyuncu, yönetmen, iç mimar, moda tasarımcısı','Güzel sanatlar lisesi; özel yetenek sınavları; YKS\'de SÖZ ve EA (iletişim, mimarlık için SAY)'],
 S:['Sosyal','İnsanlara yardım etmekten, öğretmekten, dinlemekten ve iş birliğinden hoşlanır.','Öğretmen, psikolojik danışman, psikolog, hemşire, fizyoterapist, sosyal hizmet uzmanı','Sosyal bilimler ve Anadolu liseleri; YKS\'de EA ve SÖZ (eğitim, psikoloji), SAY (sağlık bilimleri)'],
 E:['Girişimci','İkna etmeyi, liderlik etmeyi, risk almayı, satış ve yönetim işlerini sever.','Yönetici, avukat, girişimci, pazarlamacı, satış uzmanı, siyaset bilimci, otel yöneticisi','Anadolu lisesi; YKS\'de EA (hukuk, işletme, iktisat)'],
 C:['Geleneksel (Düzenli)','Düzenli, kurallı ve ayrıntılı işlerden; kayıt tutmaktan, verilerle çalışmaktan hoşlanır.','Muhasebeci, bankacı, aktüer, büro yöneticisi, kütüphaneci, lojistik uzmanı, veri giriş uzmanı','Anadolu lisesi, meslek liselerinin muhasebe-finans alanları; YKS\'de EA (işletme, maliye) ve SAY (aktüerya, istatistik)']};
O.push({id:'ilgi',ad:'Mesleki İlgi Envanteri (Holland RIASEC)',kisa:'Mesleki ilgi',ic:'🧭',tur:'ilgi',sec:IL5,y:0,bant:B_NOTR,siniflar:['7','8','9','10','11','12','M'],sure:'10 dk',hassas:0,
 aciklama:'30 iş etkinliği üzerinden altı ilgi alanını (Gerçekçi, Araştırmacı, Sanatçı, Sosyal, Girişimci, Geleneksel) ölçer ve öğrencinin üç harfli Holland kodunu çıkarır.',
 talimat:'Aşağıda bazı iş etkinlikleri var. Her birini bir meslekte yaptığını düşün ve ne kadar hoşlanacağını işaretle. Eğitimini, maaşını ya da yapıp yapamayacağını düşünme; yalnızca hoşlanıp hoşlanmayacağını düşün.',
 alt:{R:'Gerçekçi',I:'Araştırmacı',A:'Sanatçı',S:'Sosyal',E:'Girişimci',C:'Geleneksel'},tipler:RIA,
 maddeler:[['Mobilya ya da ahşap bir eşya yapmak','R'],['Yeni bir ilaç geliştirmek','I'],['Kitap ya da tiyatro oyunu yazmak','A'],['Kişisel ya da duygusal sorunları olan insanlara yardım etmek','S'],['Büyük bir şirkette bir bölümü yönetmek','E'],['Bir kurumun bilgisayarlarına yazılım kurmak','C'],
  ['Ev aletlerini tamir etmek','R'],['Su kirliliğini azaltmanın yollarını araştırmak','I'],['Müzik bestelemek ya da düzenlemek','A'],['İnsanlara meslek seçiminde rehberlik etmek','S'],['Kendi işini kurmak','E'],['Hesap makinesiyle hesap işleri yapmak','C'],
  ['Elektronik parçaları birleştirmek','R'],['Kimya deneyleri yapmak','I'],['Filmler için özel efektler hazırlamak','A'],['Fizik tedaviyle hastaların iyileşmesine yardım etmek','S'],['Şirketler arasında anlaşma görüşmeleri yapmak','E'],['Gelen ve giden kargoların kayıtlarını tutmak','C'],
  ['Bir araçla evlere ve iş yerlerine teslimat yapmak','R'],['Mikroskopla kan örneklerini incelemek','I'],['Bir tiyatro oyunu için dekor boyamak','A'],['Gönüllü bir kuruluşta çalışmak','S'],['Yeni bir giyim markasının pazarlamasını yapmak','E'],['Depodaki malzemelerin sayımını el bilgisayarıyla yapmak','C'],
  ['Üretilen parçaların kalitesini gönderilmeden önce test etmek','R'],['Hava durumunu daha iyi tahmin etmenin bir yolunu geliştirmek','I'],['Film ya da dizi senaryosu yazmak','A'],['Lisede öğretmenlik yapmak','S'],['Bir mağazada satış yapmak','E'],['Bir kurumda gelen postaları sınıflandırıp dağıtmak','C']],
 yonerge:{amac:'Öğrencinin ilgi alanlarını meslek ve alan seçimiyle ilişkilendirmek; lise türü, alan (SAY, EA, SÖZ, DİL) ve bölüm konuşmalarını başlatmak.',kim:'7. sınıftan mezuna kadar; özellikle LGS tercihleri, 9-10. sınıfta alan seçimi ve YKS tercih dönemi.',
  uygulama:['Öğrenci kendi başına doldurabilir.','"Yapabilir miyim, çok para kazandırır mı diye düşünme; sadece hoşlanır mıydın?" vurgusunu yapın.','Sonuçtan sonra İlgi ve yetenek haritası ile Meslek röportajı etkinliklerine geçin.'],
  puanlama:'Her madde 0-4 puan (Hiç hoşlanmam = 0 … Çok hoşlanırım = 4). Her ilgi alanının 5 maddesi toplanır (0-20). En yüksek üç alanın harfleri Holland kodunu oluşturur (ör. IAS).',
  yorum:'En yüksek iki-üç alan öğrencinin baskın ilgileridir. Puanlar birbirine çok yakınsa ilgiler henüz netleşmemiştir; bu ortaokulda normaldir. Kod bir meslek "reçetesi" değildir; ilgiyi yetenek, değerler, başarı ve iş imkânlarıyla birlikte konuşun.',
  dikkat:'İlgi yetenek değildir. Sonuçları kesin bir meslek önerisi gibi sunmayın. Türkiye\'de standartlaştırılmış ilgi envanterleri (ör. Holland Mesleki Tercih Envanteri Türkçe formu) rehberlik servislerinde uygulanır; ayrıntılı değerlendirme için okul rehber öğretmenine yönlendirin.',
  kaynak:'Bu envanter, ABD Çalışma Bakanlığı İstihdam ve Eğitim İdaresi\'nin (USDOL/ETA) O*NET Mini Interest Profiler aracından uyarlanmıştır. Holland\'ın RIASEC kuramına dayanır (Holland, 1997).',
  lisans:'O*NET Career Exploration Tools, USDOL/ETA. O*NET Tools Developer License ile kullanılmıştır (onetcenter.org/license_tools.html). Maddeler BireBir tarafından Türkçeye çevrilip Türkiye bağlamına uyarlanmıştır; USDOL/ETA bu değişiklikleri onaylamamıştır. O*NET, USDOL/ETA\'nın tescilli markasıdır.'}});
/* ---------- 7. Rosenberg benlik saygısı ---------- */
O.push({id:'rosenberg',ad:'Rosenberg Benlik Saygısı Ölçeği',kisa:'Benlik saygısı',ic:'🌱',tur:'likert',sec:RS4,y:1,toplamBant:[[0,14,'dus','Düşük','#D9534F'],[15,25,'nor','Olağan aralık','#2E9E6A'],[26,30,'yuk','Yüksek','#2E9E6A']],siniflar:['7','8','9','10','11','12','M'],sure:'5 dk',hassas:1,
 aciklama:'Kişinin kendine ilişkin genel değer duygusunu ölçen, dünyada en yaygın kullanılan 10 maddelik ölçek.',
 talimat:'Aşağıda kendinle ilgili genel duygularını anlatan cümleler var. Her cümleye ne kadar katıldığını işaretle.',
 alt:{bs:'Benlik saygısı'},bantAlt:{bs:[[0,48,'dus','Düşük','#D9534F'],[49,83,'nor','Olağan aralık','#2E9E6A'],[84,100,'yuk','Yüksek','#2E9E6A']]},
 maddeler:[['Genel olarak kendimden memnunum.','bs'],['Bazen hiç işe yaramadığımı düşünürüm.','bs',1],['Birçok iyi özelliğim olduğunu düşünüyorum.','bs'],['Çoğu insan kadar iyi iş çıkarabilirim.','bs'],['Kendimde gurur duyacak pek bir şey bulamıyorum.','bs',1],['Bazen kendimi gerçekten yararsız hissediyorum.','bs',1],['En az diğer insanlar kadar değerli biri olduğumu düşünüyorum.','bs'],['Kendime karşı daha fazla saygı duyabilmeyi isterdim.','bs',1],['Genelde kendimi başarısız biri gibi görme eğilimindeyim.','bs',1],['Kendime karşı olumlu bir tutum içindeyim.','bs']],
 oneri:{bs:'Güçlü yönler listesi, küçük zafer günlüğü ve ulaşılabilir hedeflerle başarı deneyimi biriktirin; kıyaslayan dil yerine çabayı övün. Düşük çıkarsa ve öğrenci mutsuzluk dile getiriyorsa uzmana yönlendirin.'},
 yonerge:{amac:'Öğrencinin kendine bakışını anlamak; motivasyon ve sınav kaygısı sonuçlarını bu bağlamda değerlendirmek.',kim:'7. sınıftan mezuna kadar (ölçek ergenler için geliştirilmiştir).',
  uygulama:['Hassas araçtır: veliye amacını anlatıp onay alın.','Öğrenciye cevaplarını yalnız koçunun göreceğini, veli raporunda ayrıntı verilmeyeceğini söyleyin.','Sakin bir ortamda, tek başına doldurmasını sağlayın.'],
  puanlama:'Kesinlikle katılmıyorum = 0 … Kesinlikle katılıyorum = 3. Olumsuz maddeler (2, 5, 6, 8, 9) ters çevrilir. Toplam puan 0-30.',
  yorum:'15-25 arası olağan aralık kabul edilir; 15\'in altı düşük benlik saygısına işaret eder. Düşük puan tek başına bir sorun göstergesi değildir ama öğrencinin kendini nasıl gördüğünü konuşmak için önemli bir işarettir.',
  dikkat:'Türkiye norm ve kesme puanları için Çuhadaroğlu\'nun (1986) uyarlama çalışmasına başvurun. Buradaki Türkçe ifadeler BireBir\'in kendi çevirisidir.',
  kaynak:'Rosenberg, M. (1965). Society and the Adolescent Self-Image. Princeton University Press. Türkçe uyarlama: Çuhadaroğlu, F. (1986), Hacettepe Üniversitesi.',lisans:'Maryland Üniversitesi Sosyoloji Bölümü\'ne göre ölçek kamu malıdır (public domain); izin ve ücret gerekmeden, kaynak gösterilerek kullanılabilir.'}});
/* ---------- 8. Problem tarama listesi ---------- */
O.push({id:'problem',ad:'Problem Tarama Listesi',kisa:'Problem tarama',ic:'🗂',tur:'liste',siniflar:['5','6','7','8','9','10','11','12','M'],sure:'10 dk',hassas:1,
 aciklama:'Okul, aile, arkadaşlık, duygular, sağlık ve gelecek alanlarında öğrencinin yaşadığı sorunları işaretlemesini sağlar.',
 talimat:'Aşağıda öğrencilerin zaman zaman yaşadığı bazı durumlar var. Son zamanlarda seni zorlayan ya da üzen durumları işaretle. İstediğin kadar işaretleyebilir ya da hiç işaretlemeyebilirsin.',
 alt:{ok:'Okul ve dersler',ai:'Aile',ar:'Arkadaşlık',dy:'Duygular ve kendim',sa:'Sağlık ve alışkanlıklar',ge:'Gelecek ve meslek'},
 maddeler:[['Derslerimde başarısız olmaktan korkuyorum.','ok'],['Ders çalışmaya bir türlü başlayamıyorum.','ok'],['Derste anlatılanları anlamakta zorlanıyorum.','ok'],['Okula gitmek istemiyorum.','ok'],['Öğretmenlerimle ilgili sorun yaşıyorum.','ok'],['Ödevlerime yetişemiyorum.','ok'],['Sınav sonuçlarım emeğimi yansıtmıyor.','ok'],
  ['Ailem benden çok fazla şey bekliyor.','ai'],['Ailemle sık sık tartışıyorum.','ai'],['Ailem beni anlamıyor gibi hissediyorum.','ai'],['Kardeş(ler)imle sorun yaşıyorum.','ai'],['Evde rahat çalışabileceğim bir yer yok.','ai'],['Ailemle yeterince vakit geçiremiyorum.','ai'],
  ['Yakın bir arkadaşım yok.','ar'],['Arkadaşlarım tarafından dışlandığımı hissediyorum.','ar'],['Yeni insanlarla tanışırken çok utanıyorum.','ar'],['Arkadaşlarımın baskısıyla istemediğim şeyler yapıyorum.','ar'],['Okulda alay edildiğimi ya da zorbalığa uğradığımı hissediyorum.','ar',0,1],['Hayır demekte zorlanıyorum.','ar'],
  ['Kendimi çoğu zaman mutsuz hissediyorum.','dy',0,1],['Çabuk sinirleniyorum.','dy'],['Sık sık endişeleniyorum.','dy'],['Kendime güvenmiyorum.','dy'],['Dış görünüşümden memnun değilim.','dy'],['Kendimi yalnız hissediyorum.','dy'],['Eskiden sevdiğim şeylerden artık zevk alamıyorum.','dy',0,1],
  ['Uykuya dalmakta zorlanıyorum ya da çok geç yatıyorum.','sa'],['Sabahları yorgun uyanıyorum.','sa'],['Telefon, oyun ya da sosyal medyada çok fazla vakit geçiriyorum.','sa'],['Düzenli beslenmiyorum.','sa'],['Sık sık baş ağrısı ya da karın ağrısı çekiyorum.','sa'],['Spor ya da hareket için vaktim olmuyor.','sa'],
  ['Ne olmak istediğimi bilmiyorum.','ge'],['Hangi okulu ya da bölümü seçeceğimi bilmiyorum.','ge'],['Hedeflerime ulaşamayacağımdan korkuyorum.','ge'],['Ailemin istediği meslekle benim istediğim farklı.','ge'],['Geleceğim hakkında çok kaygılanıyorum.','ge']],
 acik:['Listede olmayan, seni zorlayan başka bir durum var mı?','Bu konulardan hangisi hakkında koçunla konuşmak istersin?'],
 yonerge:{amac:'Öğrencinin yaşadığı sorunları erken fark etmek ve birebir görüşmenin gündemini belirlemek.',kim:'5. sınıftan mezuna kadar.',
  uygulama:['Hassas araçtır: veliye amacını anlatıp onay alın.','Öğrenciye işaretlediklerini yalnız koçunun göreceğini, kendisine sormadan veliyle paylaşmayacağınızı söyleyin; ancak güvenliğini tehdit eden bir durum olursa veliyi bilgilendirmek zorunda olduğunuzu da açıkça belirtin.','Doldurduktan sonra mutlaka kısa bir görüşme yapın.'],
  puanlama:'Puanlama yoktur. Her alanda işaretlenen madde sayısı gösterilir. Kırmızı işaretli maddeler (zorbalık, sürekli mutsuzluk, zevk alamama) ayrıca vurgulanır.',
  yorum:'Bir alanda 3 ve daha fazla madde işaretlenmesi o alanın öncelikli konuşulması gerektiğini gösterir. Kırmızı işaretli maddelerden biri işaretlendiyse aynı hafta öğrenciyle birebir konuşun; durum sürüyorsa veliyi bilgilendirip okul rehberlik servisine ya da bir uzmana yönlendirin.',
  dikkat:'Liste tanı koymaz; yalnızca konuşma gündemi oluşturur. İşaretlenen maddeleri ayrıntısıyla veli raporuna koymayın; raporda yalnız genel alanlardan söz edin.',
  kaynak:'BireBir için özgün olarak hazırlanmıştır; MEB rehberlik servislerinde kullanılan problem tarama listelerinin alan başlıkları esas alınmıştır (maddeler özgündür).',lisans:'Özgün içerik · serbest kullanım'}});
/* ---------- 9. Beni tanıyalım (otobiyografi formu) ---------- */
O.push({id:'tanima',ad:'Beni Tanıyalım Formu',kisa:'Beni tanıyalım',ic:'🙋',tur:'acik',siniflar:['5','6','7','8','9','10','11','12','M'],sure:'15 dk',hassas:0,
 aciklama:'Öğrencinin kendini kendi cümleleriyle anlattığı açık uçlu tanışma formu (otobiyografi tekniği).',
 talimat:'Seni daha iyi tanımak istiyorum. Soruları kendi cümlelerinle cevapla; istemediğin soruyu boş bırakabilirsin.',
 maddeler:[],acik:['Kendini üç kelimeyle anlatır mısın?','Boş zamanlarında en çok ne yapmaktan hoşlanırsın?','En sevdiğin ve en zorlandığın ders hangisi? Neden?','Seni en çok ne motive eder?','Ders çalışırken seni en çok ne zorlar?','Gelecekte ne olmak istiyorsun? Neden?','Bu yıl için en büyük hedefin ne?','Koçundan en çok hangi konuda destek istersin?','Bilmemi istediğin başka bir şey var mı? (isteğe bağlı)'],
 yonerge:{amac:'Koçluğun başında öğrenciyi kendi anlatımıyla tanımak, ilişkiyi güçlendirmek.',kim:'Tüm öğrenciler; ilk hafta önerilir.',uygulama:['Öğrenci evde, acele etmeden doldurabilir.','Cevapları sonraki görüşmede birlikte okuyun; merak eden sorular sorun.'],
  puanlama:'Puanlama yoktur.',yorum:'Cevaplardaki ilgi alanları, motivasyon kaynakları ve zorlanmaları Tanıma profiline aktarın.',dikkat:'Öğrencinin yazdıklarını izinsiz paylaşmayın.',kaynak:'Otobiyografi, rehberlikte yaygın kullanılan bir test dışı tekniktir. Sorular BireBir için özgün olarak hazırlanmıştır.',lisans:'Özgün içerik · serbest kullanım'}});

var BY={};O.forEach(function(o){BY[o.id]=o});
function olcek(id){return BY[id]||null}
function uygun(id,g){var o=BY[id];if(!o)return false;g=String(g==null?'8':g);return o.siniflar.indexOf(g)>=0}
function bantBul(B,v){for(var i=0;i<B.length;i++){if(v>=B[i][0]&&v<=B[i][1])return {k:B[i][2],ad:B[i][3],renk:B[i][4]}}return null}
function secAralik(o){var v=o.sec.map(function(s){return s[0]});return [Math.min.apply(0,v),Math.max.apply(0,v)]}
/* puanlama */
function puanla(o,c){c=c||{};var R={tamam:0,toplamMadde:o.maddeler.length,alt:[],kod:'',isaret:[],acik:{}};
  (o.acik||[]).forEach(function(q,i){var t=c['a'+i];if(t&&String(t).trim())R.acik[q]=String(t).trim()});
  if(o.tur==='acik'){R.tamam=Object.keys(R.acik).length;R.toplamMadde=(o.acik||[]).length;return R}
  if(o.tur==='liste'){var say={};o.maddeler.forEach(function(m,i){if(c[i]){R.tamam++;say[m[1]]=(say[m[1]]||0)+1;if(m[3])R.isaret.push(m[0])}});
    Object.keys(o.alt).forEach(function(k){var n=o.maddeler.filter(function(m){return m[1]===k}).length,v=say[k]||0;R.alt.push({k:k,ad:o.alt[k],ham:v,min:0,max:n,yuzde:Math.round(v/n*100),bant:v>=3?{k:'yuk',ad:'Öncelikli',renk:'#D9534F'}:v>0?{k:'ort',ad:'Konuşulmalı',renk:'#E0A526'}:{k:'dus',ad:'Sorun yok',renk:'#2E9E6A'}})});
    R.toplam={ham:R.tamam,max:o.maddeler.length};return R}
  var mm=secAralik(o),lo=mm[0],hi=mm[1],T={s:0,n:0,mn:0,mx:0};
  Object.keys(o.alt).forEach(function(k){var s=0,n=0,cnt=0;o.maddeler.forEach(function(m,i){if(m[1]!==k)return;cnt++;var v=c[i];if(v===undefined||v===null||v==='')return;v=+v;if(m[2])v=lo+hi-v;s+=v;n++});
    if(n)R.tamam+=n;T.s+=s;T.n+=n;
    var y=o.tur==='ilgi'?(n?Math.round(s/(cnt*hi)*100):null):(n?Math.round((s/n-lo)/(hi-lo)*100):null);
    var yon=o.yAlt&&o.yAlt[k]!=null?o.yAlt[k]:o.y,B=(o.bantAlt&&o.bantAlt[k])||(yon>0?B_IYI:yon<0?B_RISK:B_NOTR);
    R.alt.push({k:k,ad:o.alt[k],ham:s,min:lo*cnt,max:hi*cnt,n:n,adet:cnt,yuzde:y,y:yon,bant:y==null?null:bantBul(B,y)})});
  if(o.tur==='ilgi'){var s2=R.alt.filter(function(a){return a.n}).slice().sort(function(a,b){return b.ham-a.ham});R.kod=s2.slice(0,3).map(function(a){return a.k}).join('')}
  if(T.n){var ty=Math.round((T.s/T.n-lo)/(hi-lo)*100);R.toplam={ham:T.s,max:hi*o.maddeler.length,yuzde:ty};
    if(o.toplamBant)R.toplam.bant=bantBul(o.toplamBant,T.s);else if(o.alt&&Object.keys(o.alt).length>1&&o.y!==0)R.toplam.bant=bantBul(o.y>0?B_IYI:B_RISK,ty)}
  return R}
/* kurala dayalı yorum (yapay zekâ yoksa yedek; koç için) */
function ozet(o,R){var c=[];if(!R)return c;
  if(o.tur==='acik'){c.push(Object.keys(R.acik).length+' soruya cevap verildi.');return c}
  if(o.tur==='ilgi'){if(!R.kod)return c;var t=R.kod.split('').map(function(k){return RIA[k][0]});c.push('Baskın ilgi alanları: '+t.join(', ')+' (Holland kodu '+R.kod+').');var k0=RIA[R.kod[0]];c.push(k0[1]);c.push('Bu ilgiye yakın meslekler: '+k0[2]+'.');
    var sp=R.alt.map(function(a){return a.ham});if(Math.max.apply(0,sp)-Math.min.apply(0,sp)<=4)c.push('Puanlar birbirine yakın; ilgiler henüz netleşmemiş görünüyor.');return c}
  if(o.tur==='liste'){var on=R.alt.filter(function(a){return a.ham>=3}),hep=R.alt.filter(function(a){return a.ham>0});c.push(R.tamam?R.tamam+' madde işaretlendi.':'Hiçbir madde işaretlenmedi.');if(on.length)c.push('Öncelikli alanlar: '+on.map(function(a){return a.ad}).join(', ')+'.');else if(hep.length)c.push('Konuşulabilecek alanlar: '+hep.map(function(a){return a.ad}).join(', ')+'.');if(R.isaret.length)c.push('⚠ Dikkat gerektiren madde işaretlendi: '+R.isaret.join(' / ')+' Aynı hafta birebir görüşün.');return c}
  if(R.toplam&&R.toplam.bant&&o.id==='rosenberg')c.push('Toplam puan '+R.toplam.ham+'/30 · '+R.toplam.bant.ad+'.');
  var A=R.alt.filter(function(a){return a.yuzde!=null});
  if(o.y>0||o.y<0){var iyi=A.filter(function(a){return a.y!==0}).slice().sort(function(a,b){return o.y>0?b.yuzde-a.yuzde:a.yuzde-b.yuzde});
    if(A.length>1){c.push((o.y>0?'En güçlü alan: ':'En az zorlandığı alan: ')+iyi[0].ad+' (%'+iyi[0].yuzde+').');var z=iyi[iyi.length-1];c.push((o.y>0?'Geliştirilecek alan: ':'En yoğun alan: ')+z.ad+' (%'+z.yuzde+').');if(o.oneri&&o.oneri[z.k])c.push('Öneri: '+o.oneri[z.k])}
    else if(A[0]){if(!o.toplamBant)c.push(A[0].ad+': %'+A[0].yuzde+' · '+(A[0].bant?A[0].bant.ad:''));if(o.oneri&&o.oneri[A[0].k])c.push('Öneri: '+o.oneri[A[0].k])}}
  else{var s=A.slice().sort(function(a,b){return b.yuzde-a.yuzde});if(s[0])c.push('En çok tercih edilen: '+s[0].ad+(s[1]?' ve '+s[1].ad:'')+'.');if(o.oneri&&s[0])c.push('Öneri: '+o.oneri[s[0].k])}
  return c}

/* ---------- ekranda doldurma ---------- */
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function formHtml(o,c,ops){c=c||{};ops=ops||{};var h='<div class="rlf" data-rlo="'+o.id+'"><p class="rlt">'+esc(o.talimat)+'</p>';
  if(o.tur==='likert'||o.tur==='ilgi'){h+='<ol class="rlm">'+o.maddeler.map(function(m,i){return '<li class="rli'+(c[i]!=null?' ok':'')+'"><span class="rlq">'+esc(m[0])+'</span><span class="rls">'+o.sec.map(function(s){return '<button type="button" class="rlb'+(+c[i]===s[0]&&c[i]!==undefined&&c[i]!==null?' on':'')+'" data-rli="'+i+'" data-rlv="'+s[0]+'">'+esc(s[1])+'</button>'}).join('')+'</span></li>'}).join('')+'</ol>'}
  if(o.tur==='liste'){Object.keys(o.alt).forEach(function(k){h+='<div class="rlg"><b>'+esc(o.alt[k])+'</b>'+o.maddeler.map(function(m,i){if(m[1]!==k)return '';return '<button type="button" class="rlk'+(c[i]?' on':'')+'" data-rli="'+i+'" data-rlv="t"><i></i>'+esc(m[0])+'</button>'}).join('')+'</div>'})}
  (o.acik||[]).forEach(function(q,i){h+='<div class="rla"><b>'+esc(q)+'</b><textarea rows="3" maxlength="800" data-rla="'+i+'">'+esc(c['a'+i]||'')+'</textarea></div>'});
  return h+'</div>'}
function formTikla(ev,o,c){var b=ev.target.closest&&ev.target.closest('[data-rli]');if(!b)return false;var i=b.getAttribute('data-rli'),v=b.getAttribute('data-rlv');
  if(v==='t'){if(c[i])delete c[i];else c[i]=1;b.classList.toggle('on',!!c[i]);return true}
  c[i]=+v;var li=b.closest('.rli');if(li){li.classList.add('ok');li.querySelectorAll('.rlb').forEach(function(x){x.classList.toggle('on',x===b)})}return true}
function formYaz(ev,c){var t=ev.target;if(!t||!t.getAttribute||t.getAttribute('data-rla')==null)return false;c['a'+t.getAttribute('data-rla')]=String(t.value||'').slice(0,800);return true}
function eksik(o,c){c=c||{};if(o.tur==='likert'||o.tur==='ilgi')return o.maddeler.map(function(m,i){return i}).filter(function(i){return c[i]==null});return []}
var CSSID='rlcss';
function css(){if(document.getElementById(CSSID))return;var s=document.createElement('style');s.id=CSSID;s.textContent=
'.rlf{font-size:14px}.rlt{margin:0 0 12px;padding:10px 12px;border-radius:12px;background:#FFF8E1;color:#5A4600;line-height:1.45}'+
'.rlm{list-style:none;margin:0;padding:0;counter-reset:rl}.rli{counter-increment:rl;padding:10px 0;border-bottom:1px solid rgba(37,64,107,.1)}.rli:before{content:counter(rl)".";font-weight:800;color:#A07A12;margin-right:6px}'+
'.rlq{font-weight:700;line-height:1.4}.rls{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}'+
'.rlb{all:unset;box-sizing:border-box;cursor:pointer;padding:7px 10px;border-radius:999px;border:1px solid rgba(37,64,107,.18);background:#fff;font:700 12.5px/1.2 Nunito,system-ui,sans-serif;color:#4A4433}.rlb.on{background:#FBDD86;border-color:#E0A526;color:#4A3600}'+
'.rli.ok:before{color:#2E9E6A}.rlg{margin:14px 0}.rlg>b{display:block;margin-bottom:6px;color:#8A6D12}'+
'.rlk{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:flex-start;gap:10px;width:100%;padding:8px 6px;border-radius:10px;line-height:1.4;font-weight:600}.rlk i{flex:none;width:18px;height:18px;border-radius:5px;border:2px solid #C9A227;margin-top:1px}.rlk.on{background:#FFF6DA}.rlk.on i{background:#C9A227;box-shadow:inset 0 0 0 2px #fff}'+
'.rla{margin:12px 0}.rla b{display:block;margin-bottom:6px}.rla textarea{width:100%;box-sizing:border-box}'+
'.rlr{display:flex;flex-direction:column;gap:8px}.rlrr{display:grid;grid-template-columns:minmax(120px,190px) 1fr auto;gap:10px;align-items:center;font-size:13px}.rlrb{height:12px;border-radius:6px;background:#F1EBDB;overflow:hidden}.rlrb i{display:block;height:100%;border-radius:6px}.rlrr em{font-style:normal;font-weight:800;font-size:12px;padding:2px 8px;border-radius:999px;color:#fff;white-space:nowrap}'+
'@media(max-width:560px){.rlrr{grid-template-columns:1fr auto}.rlrb{grid-column:1/-1;order:3}}';document.head.appendChild(s)}
function sonucHtml(o,R){if(!R)return '';if(o.tur==='acik')return '<div class="rlr">'+Object.keys(R.acik).map(function(q){return '<div><b>'+esc(q)+'</b><p style="margin:4px 0 0">'+esc(R.acik[q])+'</p></div>'}).join('')+'</div>';
  var h='<div class="rlr">'+R.alt.map(function(a){var y=a.yuzde==null?0:a.yuzde,bt=a.bant;return '<div class="rlrr"><span>'+esc(o.tur==='ilgi'?a.k+' · '+a.ad:a.ad)+'</span><span class="rlrb"><i style="width:'+Math.max(2,y)+'%;background:'+(bt?bt.renk:'#ccc')+'"></i></span>'+(o.tur==='liste'?'<em style="background:'+bt.renk+'">'+a.ham+'/'+a.max+'</em>':o.tur==='ilgi'?'<em style="background:'+(bt?bt.renk:'#999')+'">'+a.ham+'/20</em>':a.yuzde==null?'<em style="background:#bbb">—</em>':'<em style="background:'+bt.renk+'">%'+a.yuzde+' · '+bt.ad+'</em>')+'</div>'}).join('')+'</div>';
  if(o.id==='rosenberg'&&R.toplam&&R.toplam.bant)h='<p style="margin:0 0 8px"><b>Toplam: '+R.toplam.ham+'/30</b> · '+R.toplam.bant.ad+'</p>'+h;
  if(o.tur==='ilgi'&&R.kod)h='<p style="margin:0 0 8px">Holland kodu: <b style="font-size:18px;letter-spacing:.1em">'+R.kod+'</b></p>'+h;
  if(Object.keys(R.acik).length)h+='<div class="rlr" style="margin-top:10px">'+Object.keys(R.acik).map(function(q){return '<div><b>'+esc(q)+'</b><p style="margin:4px 0 0">'+esc(R.acik[q])+'</p></div>'}).join('')+'</div>';
  return h}

/* ---------- etkinlikler ---------- */
var TEMALAR=[['hd','🎯','Hedef belirleme'],['vc','📚','Verimli çalışma'],['zm','⏰','Zaman yönetimi'],['sk','🫁','Sınav kaygısı'],['mt','🔥','Motivasyon'],['kr','🧭','Meslek ve gelecek'],['ai','👪','Aile ile iş birliği']];
var ETK=[
 {id:'hayal',c:'hd',t:'Hayal panosu',dk:20,a:'Öğrencinin uzun vadeli hayalini görünür kılmak ve ondan somut hedefler çıkarmak.',s:['Bir yıl sonra nerede olmak istediğini yazmasını ya da çizmesini isteyin (okul, bölüm, kendisi hakkında).','Panodaki her hayal için "Bunun için bu ay ne yapmalıyım?" sorusunu sorun.','Çıkan cevaplardan 3 somut hedef seçip Hedefler bölümüne ekleyin.','Panonun fotoğrafını çalışma masasının görebileceği bir yere asmasını önerin.'],
  og:['Bir kâğıda bir yıl sonra nerede olmak istediğini yaz ya da çiz: hangi okul, hangi sınıf, nasıl biri?','Her hayalin yanına "Bunun için bu ay ne yapmalıyım?" sorusunun cevabını yaz.','Bunlardan 3 tanesini seç ve koçunla paylaş.','Panonu çalışma masandan görebileceğin bir yere as.']},
 {id:'smart',c:'hd',t:'Akıllı hedef (SMART)',dk:15,a:'Belirsiz hedefleri ölçülebilir hâle getirmek.',s:['Öğrencinin bir hedefini olduğu gibi yazın (ör. "Matematiği düzelteceğim").','Birlikte beş soruya bakın: Belirli mi? Ölçülebilir mi? Ulaşılabilir mi? Gerçekçi mi? Süresi belli mi?','Hedefi yeniden yazın (ör. "3 hafta içinde matematik netimi 12\'den 15\'e çıkaracağım").','Hedef kartını Hedefler bölümüne son tarihiyle ekleyin.'],
  og:['Bir hedefini olduğu gibi yaz (ör. "Matematiği düzelteceğim").','Kendine sor: Belirli mi? Ölçülebilir mi? Ulaşılabilir mi? Gerçekçi mi? Ne zamana kadar?','Hedefini yeniden yaz (ör. "3 hafta içinde matematik netimi 12\'den 15\'e çıkaracağım").','Hedefini koçuna gönder.']},
 {id:'pomo',c:'vc',t:'Pomodoro ile tanışma',dk:15,a:'Dikkat süresine uygun çalışma-mola döngüsü kurmak.',s:['Profildeki dikkat süresine göre blok seçin: 15/5, 25/5 ya da 40/10.','İlk bloğu görüşmede birlikte yapın; telefon başka odada olsun.','Mola sırasında ekrana bakmamasını, su içip hareket etmesini önerin.','Bir hafta boyunca günde kaç blok yaptığını not etmesini isteyin.'],
  og:['Bir zamanlayıcıyı 25 dakikaya kur (zorlanıyorsan 15 dakika).','Telefonunu başka odaya bırak ve süre bitene kadar yalnız tek bir derse çalış.','Süre bitince 5 dakika mola ver: ekrana bakma, su iç, biraz hareket et.','Bir hafta boyunca her gün kaç blok yaptığını not et.']},
 {id:'aktif',c:'vc',t:'Aktif ve aralıklı tekrar',dk:20,a:'Okuyup geçmek yerine hatırlayarak öğrenme alışkanlığı kazandırmak.',s:['Yeni öğrendiği bir konuyu defteri kapatıp size 2 dakikada anlatmasını isteyin.','Konu sonunda kendine 3 soru yazmasını alışkanlık hâline getirin.','1-7-30 kuralını anlatın: konuyu 1 gün, 7 gün ve 30 gün sonra kısaca tekrar etsin.','Bu tekrarları programa "tekrar" görevi olarak ekleyin.'],
  og:['Bir konuyu çalıştıktan sonra defterini kapat ve 2 dakikada sesli anlat.','Konunun sonunda kendine 3 soru yaz ve ertesi gün cevapla.','1-7-30 kuralı: konuyu 1 gün, 7 gün ve 30 gün sonra kısaca tekrar et.']},
 {id:'ortam',c:'vc',t:'Çalışma ortamı kontrol listesi',dk:10,a:'Dikkat dağıtan şeyleri çalışmaya başlamadan önce ortadan kaldırmak.',s:['Birlikte liste yapın: masa düzenli, ışık yeterli, su hazır, kitap-defter yanında.','Telefon başka odada ya da sessizde ve ters çevrili olsun.','Masada yalnız o bloğun dersi olsun.','Listeyi masasına yapıştırıp her çalışmadan önce bakmasını isteyin.'],
  og:['Masan düzenli ve ışık yeterli mi?','Suyun, kalemin, kitabın ve defterin yanında mı?','Telefonun başka odada ya da sessizde mi?','Masada yalnız çalışacağın dersin kitabı mı var? Hepsi tamamsa başla!']},
 {id:'hata',c:'vc',t:'Hata defteri',dk:15,a:'Yanlış ve boş soruları kalıcı öğrenmeye çevirmek.',s:['Denemede ya da testte yanlış/boş kalan soruları ayrı bir deftere (ya da fotoğrafla) toplamasını isteyin.','Her sorunun altına neden yanlış yaptığını yazsın: bilgi eksiği, dikkat, süre.','Hafta sonu defteri baştan çözsün; doğru yaptığını işaretlesin.','Aynı türde üç kez doğru yaptığı soruyu defterden çıkarsın.'],
  og:['Yanlış ya da boş bıraktığın soruları bir deftere yapıştır ya da fotoğrafını çek.','Altına neden yapamadığını yaz: bilmiyordum, dikkatsizlik, süre yetmedi.','Hafta sonu defteri baştan çöz; doğru yaptıklarını işaretle.','Üç kez doğru yaptığın soruyu defterden çıkar.']},
 {id:'gunluk',c:'zm',t:'Zaman günlüğü',dk:10,a:'Zamanın gerçekte nereye gittiğini görmek.',s:['Üç gün boyunca okuldan sonrasını yarım saatlik dilimlerle yazmasını isteyin.','Görüşmede birlikte renklendirin: ders, dinlenme, ekran, diğer.','Kayıp zamanı ve en verimli saatleri bulun.','Programdaki görevleri bu saatlere göre yeniden yerleştirin.'],
  og:['Üç gün boyunca okuldan sonra her yarım saatte ne yaptığını kısaca yaz.','Günlüğü koçuna getir; birlikte ders, dinlenme ve ekran zamanını renklendireceğiz.']},
 {id:'matris',c:'zm',t:'Önemli-acil matrisi',dk:15,a:'Öncelik belirlemeyi öğretmek.',s:['Kâğıdı dört kutuya bölün: önemli-acil, önemli-acil değil, acil-önemli değil, ikisi de değil.','Bu haftaki tüm işlerini (ödev, deneme, kurs, sosyal) kutulara yerleştirsin.','Önemli ama acil olmayan işlere (düzenli tekrar, hedef çalışması) zaman ayırmanın değerini konuşun.','Bu hafta için ilk üç önceliği seçip programa koyun.'],
  og:['Bir kâğıdı dört kutuya böl: Önemli ve acil · Önemli ama acil değil · Acil ama önemli değil · İkisi de değil.','Bu haftaki tüm işlerini kutulara yaz.','"Önemli ama acil değil" kutusundaki işlere her gün biraz zaman ayır.','Bu haftanın ilk üç önceliğini koçuna gönder.']},
 {id:'nefes',c:'sk',t:'Kutu nefes (4-4-4-4)',dk:10,a:'Sınav öncesinde ve sırasında bedeni sakinleştirmek.',s:['4 saniye burundan nefes al, 4 saniye tut, 4 saniye ver, 4 saniye bekle.','Görüşmede birlikte 4 tur yapın; öncesi ve sonrası nasıl hissettiğini sorun.','Sınavda takıldığı bir soruda kalemi bırakıp bir tur yapmasını önerin.','Bir hafta boyunca her çalışmaya başlamadan önce bir tur yapsın.'],
  og:['4 saniye burnundan nefes al.','4 saniye tut.','4 saniye boyunca yavaşça ver.','4 saniye bekle. Bunu 4 kez tekrarla.','Sınavda bir soruda takılınca kalemini bırak ve bir tur yap.']},
 {id:'dusunce',c:'sk',t:'Düşünce kartları',dk:20,a:'Kaygı yaratan düşünceleri gerçekçi düşüncelerle değiştirmek.',s:['Sınavdan önce aklından geçen düşünceleri yazmasını isteyin (ör. "Ya hepsini unutursam?").','Her düşünce için kanıt sorun: Daha önce böyle oldu mu? Olsa ne olurdu?','Kartın arkasına gerçekçi bir cümle yazın (ör. "Hazırlandım; bilmediğim soruyu geçip sonra dönerim.").','Kartları deneme öncesi okumasını isteyin.'],
  og:['Sınavdan önce aklından geçen endişeli düşünceleri küçük kartlara yaz (ör. "Ya hepsini unutursam?").','Her kart için kendine sor: Daha önce böyle oldu mu? Olsa ne olurdu?','Kartın arkasına daha gerçekçi bir cümle yaz (ör. "Hazırlandım; bilmediğim soruyu geçip sonra dönerim.").','Denemeden önce kartlarının arka yüzünü oku.']},
 {id:'prova',c:'sk',t:'Sınav günü provası',dk:30,a:'Gerçek sınav koşullarına alıştırıp belirsizliği azaltmak.',s:['Bir denemeyi gerçek sınav saatinde, süre tutarak ve optik formla çözmesini planlayın.','Sınav sabahı rutinini birlikte yazın: uyku saati, kahvaltı, yanına alacakları.','Soruları hangi sırayla çözeceğini ve süreyi nasıl böleceğini belirleyin.','Provadan sonra neyin iyi gittiğini ve neyin değişeceğini konuşun.'],
  og:['Bir denemeyi gerçek sınav saatinde, süre tutarak çöz.','Sınav sabahı rutinini yaz: kaçta yatacaksın, ne yiyeceksin, yanına ne alacaksın?','Soruları hangi sırayla çözeceğine karar ver.','Sonra koçuna neyin iyi gittiğini ve neyi değiştirmek istediğini yaz.']},
 {id:'zafer',c:'mt',t:'Küçük zafer günlüğü',dk:10,a:'İlerlemeyi görünür kılıp özgüveni artırmak.',s:['Her akşam o gün başardığı bir şeyi tek cümleyle yazmasını isteyin.','Küçük şeyler de sayılır: bir konuyu bitirmek, telefonu bırakmak, erken kalkmak.','Görüşmelerde günlükten birkaç satırı birlikte okuyun.','Zor bir haftada günlüğü açıp neler başardığını hatırlatın.'],
  og:['Her akşam o gün başardığın bir şeyi tek cümleyle yaz.','Küçük şeyler de sayılır: bir konuyu bitirmek, telefonu bırakmak, erken kalkmak.','Zor bir günde günlüğünü açıp neler başardığını oku.']},
 {id:'odul',c:'mt',t:'Ödül planı',dk:10,a:'Hedefle ödül arasında bağ kurmak.',s:['Öğrencinin kendi seçtiği küçük ödülleri listeleyin (sevdiği bir aktivite, oyun süresi, bir gezi).','Her ödülü bir hedefe bağlayın (ör. haftalık programın %80\'i tamamlanınca).','Veliyle ödül planını paylaşıp onayını alın.','Ödülü hak ettiğinde gecikmeden verilmesine dikkat edin.'],
  og:['Seni mutlu edecek küçük ödüllerin listesini yaz.','Her ödülü bir hedefe bağla (ör. "Haftalık programımın %80\'ini bitirirsem…").','Listeni koçuna ve ailene göster.']},
 {id:'ilgi',c:'kr',t:'İlgi ve yetenek haritası',dk:25,a:'İlgilerinden yola çıkarak meslek ve alan seçeneklerini görmek.',s:['Sevdiği dersleri, hobilerini ve "zamanın nasıl geçtiğini anlamadığı" işleri yazsın.','Güçlü yönlerini birlikte bulun (çevresi ne söylüyor?).','Bunlarla uyumlu 3-5 meslek ya da alan çıkarın.','Her biri için kısa bir araştırma ödevi verin: ne iş yapar, hangi okuldan geçilir.'],
  og:['Sevdiğin dersleri, hobilerini ve yaparken zamanın nasıl geçtiğini anlamadığın işleri yaz.','Ailene ve arkadaşlarına "Sence neyi iyi yapıyorum?" diye sor, cevapları ekle.','Bunlara uyan 3-5 meslek düşün.','Her biri için araştır: Ne iş yapar? Hangi okuldan ve bölümden geçilir?']},
 {id:'roportaj',c:'kr',t:'Meslek röportajı',dk:30,a:'Hayal ettiği mesleği o mesleği yapan birinden dinlemek.',s:['İlgilendiği meslekten tanıdık birini bulmasına yardım edin.','Birlikte 5 soru hazırlayın: Bir günün nasıl geçiyor? En zor yanı ne? Hangi derslere çalışmak gerekti?','Görüşmeyi yapıp notlarını getirmesini isteyin.','Mesleğin ona hâlâ uygun görünüp görünmediğini konuşun.'],
  og:['İlgilendiğin meslekten tanıdığın birini bul.','Ona şu soruları sor: Bir günün nasıl geçiyor? En sevdiğin ve en zor yanı ne? Hangi derslere çalışmak gerekti? Bu mesleğe nasıl başladın? Bana ne tavsiye edersin?','Cevapları not al ve koçuna getir.']},
 {id:'lgstr',c:'kr',g:'o',t:'Lise türlerini tanıma',dk:20,a:'Liselerin türlerini ve tercih mantığını öğrenmek.',s:['Fen lisesi, Anadolu lisesi, sosyal bilimler, mesleki ve teknik Anadolu lisesi gibi türleri birlikte inceleyin.','Hedef okulların geçen yılki yüzdelik dilimlerine bakın.','Öğrencinin hedeflediği okul için gereken puanı ve şu anki deneme ortalamasını karşılaştırın.','Hedef okulu Hedefler bölümüne ekleyin.'],
  og:['Fen lisesi, Anadolu lisesi, sosyal bilimler lisesi ve mesleki ve teknik Anadolu lisesinin farklarını araştır.','İlgini çeken 3 okulun geçen yılki yüzdelik dilimine bak.','Hedef okulunu ve gereken puanı koçuna yaz.']},
 {id:'yksbol',c:'kr',g:'l',t:'Bölüm ve puan türü araştırması',dk:25,a:'Hedef bölümün puan türünü ve başarı sırasını bilmek.',s:['İlgilendiği 3-5 bölümü yazsın.','YÖK Atlas\'tan her birinin puan türüne ve geçen yılki başarı sırasına bakın.','Gereken TYT ve AYT netlerini kabaca hesaplayın.','Bu netleri hedef olarak Hedefler bölümüne ekleyin.'],
  og:['İlgilendiğin 3-5 bölümü yaz.','YÖK Atlas\'ta her birinin puan türüne (SAY, EA, SÖZ, DİL) ve geçen yılki başarı sırasına bak.','Hedef bölümün için kaç net gerektiğini koçunla birlikte hesapla.']},
 {id:'uclu',c:'ai',t:'Öğrenci, veli ve koç görüşmesi',dk:30,a:'Beklentileri ortak bir zemine oturtmak.',s:['Öğrenciden ve veliden ayrı ayrı bu dönemden beklentilerini yazmalarını isteyin.','Görüşmede beklentileri karşılaştırın; ortak 2-3 hedef belirleyin.','Evde kim neyi destekleyecek, netleştirin (çalışma saati, telefon kuralı, uyku).','Görüşmeyi Görüşmeler bölümüne not edin.'],
  og:['Bu dönem kendinden ne beklediğini 3 madde olarak yaz.','Ailenden ve koçundan nasıl destek istediğini yaz.','Görüşmeye bu listeyle gel.']},
 {id:'evkural',c:'ai',t:'Ev çalışma kuralları',dk:15,a:'Ev ortamını çalışmaya uygun hâle getirmek.',s:['Öğrenciyle birlikte 4-5 basit kural yazın (ör. çalışma saatinde televizyon kapalı, telefon salonda).','Kuralları veliyle paylaşın, ailenin de uyacağı kuralları ekleyin.','Kuralları buzdolabına ya da çalışma masasına assınlar.','İki hafta sonra işe yarayıp yaramadığını konuşun.'],
  og:['Evde daha rahat çalışmak için 4-5 basit kural yaz (ör. çalışma saatinde telefon salonda).','Kuralları ailenle konuş; onların uyacağı kuralları da ekleyin.','Listeyi çalışma masana as.']}
];
function etkinlik(id){for(var i=0;i<ETK.length;i++)if(ETK[i].id===id)return ETK[i];return null}
function etkinliklerFor(g){var L=String(g)==='M'||+g>=9;return ETK.filter(function(e){return !e.g||(e.g==='l')===L})}

/* ---------- PDF (canvas → jsPDF) ---------- */
var W=1240,H=1754,M=96,F='"Plus Jakarta Sans", Nunito, "Segoe UI", Roboto, Arial, sans-serif',NAVY='#2B2516',MUT='#7D786E',GOLD='#C9A227',LINE='#E6DCC3';
function loadJs(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
function wrap(x,t,w){var out=[];String(t==null?'':t).split('\n').forEach(function(par){var ws=par.split(/\s+/),ln='';ws.forEach(function(wd){var tt=ln?ln+' '+wd:wd;if(x.measureText(tt).width>w&&ln){out.push(ln);ln=wd}else ln=tt});out.push(ln)});return out}
function rr(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
function Doc(ust){var D={pages:[],x:null,y:0,ust:ust||{}};
  D.yeni=function(){var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);D.pages.push(c);D.x=x;D.y=M;
    /* üst bilgi */
    var u=D.ust,lx=M;if(u.logo&&u.logo.complete&&u.logo.naturalWidth){try{x.drawImage(u.logo,M,M-36,64,64)}catch(e){}lx=M+80}
    x.fillStyle=GOLD;x.font='800 22px '+F;x.textBaseline='alphabetic';x.fillText((u.ust||'REHBERLİK').toLocaleUpperCase('tr-TR'),lx,M-8);
    x.fillStyle=NAVY;x.font='800 38px '+F;x.fillText(D.pages.length>1?(u.baslik||'')+' (devam)':(u.baslik||''),lx,M+30);
    x.strokeStyle=GOLD;x.lineWidth=3;x.beginPath();x.moveTo(M,M+58);x.lineTo(W-M,M+58);x.stroke();D.y=M+92;
    if(D.pages.length===1&&u.bilgi&&u.bilgi.length){x.font='600 22px '+F;var bx=M;u.bilgi.forEach(function(kv){var k=kv[0]+': ',v=kv[1]||'';x.fillStyle=MUT;x.fillText(k,bx,D.y);bx+=x.measureText(k).width;x.fillStyle=NAVY;x.font='800 22px '+F;if(v){x.fillText(v,bx,D.y);bx+=x.measureText(v).width+36}else{x.strokeStyle='#B9AE92';x.lineWidth=1.5;x.beginPath();x.moveTo(bx,D.y+4);x.lineTo(bx+220,D.y+4);x.stroke();bx+=256}x.font='600 22px '+F});D.y+=44}
    return x};
  D.yer=function(h){if(!D.x||D.y+h>H-M-30)D.yeni();return D.x};
  D.bitir=function(){var n=D.pages.length;D.pages.forEach(function(c,i){var x=c.getContext('2d');x.font='600 18px '+F;x.fillStyle=MUT;x.textAlign='left';x.fillText(D.ust.alt||'BireBir · Rehberlik',M,H-48);x.textAlign='right';x.fillText((i+1)+' / '+n,W-M,H-48);x.textAlign='left'})};
  return D}
var BL={
 h:function(D,b){var x=D.yer(70);x.font='800 28px '+F;x.fillStyle=b.renk||NAVY;D.y+=14;x.fillText(b.s,M,D.y+22);D.y+=46},
 p:function(D,b){var sz=b.sz||22,lh=Math.round(sz*1.45);var x=D.x||D.yer(0);x.font=(b.k?'700 ':'500 ')+sz+'px '+F;var L=wrap(x,b.s,W-2*M-(b.ic||0));L.forEach(function(l){x=D.yer(lh);x.font=(b.k?'700 ':'500 ')+sz+'px '+F;x.fillStyle=b.renk||NAVY;x.fillText(l,M+(b.ic||0),D.y+sz);D.y+=lh});D.y+=b.alt==null?8:b.alt},
 kutu:function(D,b){var x=D.x||D.yer(0);x.font='500 21px '+F;var L=wrap(x,b.s,W-2*M-48),hh=L.length*31+(b.bas?44:0)+30;x=D.yer(hh);x.fillStyle=b.bg||'#FFF8E1';rr(x,M,D.y,W-2*M,hh,16);x.fill();var y=D.y+22;if(b.bas){x.font='800 22px '+F;x.fillStyle=b.renk||'#8A6D12';x.fillText(b.bas,M+24,y+18);y+=44}x.font='500 21px '+F;x.fillStyle=NAVY;L.forEach(function(l){x.fillText(l,M+24,y+20);y+=31});D.y+=hh+16},
 liste:function(D,b){(b.items||[]).forEach(function(it,i){var x=D.x||D.yer(0);x.font='500 21px '+F;var L=wrap(x,it,W-2*M-44);x=D.yer(L.length*30+8);x.fillStyle=b.renk||GOLD;x.font='800 21px '+F;x.fillText(b.num?(i+1)+'.':'•',M+6,D.y+21);x.font='500 21px '+F;x.fillStyle=NAVY;L.forEach(function(l){x.fillText(l,M+40,D.y+21);D.y+=30});D.y+=8});D.y+=6},
 maddeler:function(D,b){/* numaralı maddeler + seçenek sütunları */var opts=b.sec,ow=Math.min(118,Math.floor((W-2*M)*0.55/opts.length)),qw=W-2*M-ow*opts.length-50,ox=W-M-ow*opts.length;
   var head=function(){var x=D.x;x.font='700 15px '+F;x.fillStyle=MUT;var mh=0;opts.forEach(function(o,j){var L=wrap(x,o[1],ow-8);mh=Math.max(mh,L.length);L.forEach(function(l,k){x.textAlign='center';x.fillText(l,ox+j*ow+ow/2,D.y+16+k*18)})});x.textAlign='left';D.y+=mh*18+14;x.strokeStyle=LINE;x.lineWidth=1.5;x.beginPath();x.moveTo(M,D.y);x.lineTo(W-M,D.y);x.stroke();D.y+=6};
   D.yer(90);head();var pg=D.pages.length;
   b.items.forEach(function(it,i){var x=D.x;x.font='500 20px '+F;var L=wrap(x,it,qw),hh=Math.max(44,L.length*27+16);x=D.yer(hh);if(D.pages.length!==pg){pg=D.pages.length;head();x=D.x}
     if(i%2===0){x.fillStyle='#FBF7EC';x.fillRect(M,D.y,W-2*M,hh)}x.fillStyle=GOLD;x.font='800 19px '+F;x.fillText((i+1)+'.',M+8,D.y+28);x.fillStyle=NAVY;x.font='500 20px '+F;L.forEach(function(l,k){x.fillText(l,M+50,D.y+28+k*27)});
     opts.forEach(function(o,j){var cx=ox+j*ow+ow/2,cy=D.y+hh/2,on=b.cevap&&b.cevap[i]!=null&&+b.cevap[i]===o[0];x.beginPath();x.arc(cx,cy,11,0,7);x.strokeStyle=on?NAVY:'#B9AE92';x.lineWidth=2;x.stroke();if(on){x.fillStyle=NAVY;x.beginPath();x.arc(cx,cy,6.5,0,7);x.fill()}});D.y+=hh});D.y+=14},
 kutular:function(D,b){(b.gruplar||[]).forEach(function(g){var x=D.yer(80);x.font='800 22px '+F;x.fillStyle='#8A6D12';D.y+=6;x.fillText(g.t,M,D.y+22);D.y+=38;
   g.items.forEach(function(it){var x2=D.x;x2.font='500 20px '+F;var L=wrap(x2,it.t,W-2*M-56),hh=L.length*27+10;x2=D.yer(hh);x2.strokeStyle='#B9AE92';x2.lineWidth=2;rr(x2,M+4,D.y+5,22,22,5);x2.stroke();if(it.on){x2.fillStyle=NAVY;rr(x2,M+9,D.y+10,12,12,3);x2.fill()}x2.fillStyle=NAVY;x2.font='500 20px '+F;L.forEach(function(l,k){x2.fillText(l,M+44,D.y+24+k*27)});D.y+=hh});D.y+=8})},
 acik:function(D,b){(b.sorular||[]).forEach(function(q,i){var x=D.x||D.yer(0);x.font='700 21px '+F;var L=wrap(x,(i+1)+'. '+q,W-2*M);var cev=b.cevap&&b.cevap['a'+i],CL=cev?wrap(x,cev,W-2*M-20):null,n=CL?CL.length:(b.satir||3);x=D.yer(L.length*30+n*40+20);
   x.fillStyle=NAVY;L.forEach(function(l){x.font='700 21px '+F;x.fillText(l,M,D.y+22);D.y+=30});
   if(CL){x.font='500 21px '+F;x.fillStyle='#3A3628';CL.forEach(function(l){x.fillText(l,M+20,D.y+28);D.y+=32});D.y+=12}
   else{x.strokeStyle='#CFC4A6';x.lineWidth=1.3;for(var k=0;k<n;k++){D.y+=40;x.beginPath();x.moveTo(M,D.y);x.lineTo(W-M,D.y);x.stroke()}D.y+=20}})},
 cubuklar:function(D,b){(b.satirlar||[]).forEach(function(r){var x=D.yer(48);var lw=380,bw=W-2*M-lw-190;x.font='700 20px '+F;x.fillStyle=NAVY;var L=wrap(x,r.l,lw-16);x.fillText(L[0]+(L.length>1?'…':''),M,D.y+26);
   x.fillStyle='#F1EBDB';rr(x,M+lw,D.y+12,bw,18,9);x.fill();x.fillStyle=r.renk||GOLD;rr(x,M+lw,D.y+12,Math.max(18,bw*Math.max(0,Math.min(100,r.v))/100),18,9);x.fill();
   x.font='800 19px '+F;x.fillStyle=r.renk||NAVY;x.fillText(r.e||'',M+lw+bw+16,D.y+28);D.y+=46});D.y+=10},
 imza:function(D,b){var x=D.yer(110);D.y+=50;(b.kim||[]).forEach(function(k,i){var X=M+i*(W-2*M)/b.kim.length;x.strokeStyle='#B9AE92';x.lineWidth=1.5;x.beginPath();x.moveTo(X,D.y);x.lineTo(X+(W-2*M)/b.kim.length-60,D.y);x.stroke();x.font='600 18px '+F;x.fillStyle=MUT;x.fillText(k,X,D.y+26)});D.y+=50},
 bosluk:function(D,b){D.y+=b.h||20}
};
function pdf(bloklar,ust){ust=ust||{};return (window.jspdf?Promise.resolve():loadJs('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')).then(function(){return (document.fonts&&document.fonts.ready)||null}).then(function(){
  var yap=function(u){var D=Doc(u);D.yeni();bloklar.forEach(function(b){if(b&&BL[b.t])BL[b.t](D,b)});D.bitir();return D};
  var D=yap(ust),img;try{img=D.pages.map(function(c){return c.toDataURL('image/jpeg',.9)})}catch(e){/* logo başka kaynaktan geldiyse tuval kirlenir: logosuz yeniden çiz */D=yap(Object.assign({},ust,{logo:null}));img=D.pages.map(function(c){return c.toDataURL('image/jpeg',.9)})}
  var P=new window.jspdf.jsPDF({unit:'mm',format:'a4'});img.forEach(function(u,i){if(i)P.addPage();P.addImage(u,'JPEG',0,0,210,297)});
  return {blob:P.output('blob'),sayfalar:D.pages}})}
function grLab(g){g=String(g==null?'':g);return !g?'':g==='M'?'Mezun':g+'. sınıf'}
function trTarih(d){try{return new Date((d||new Date().toISOString().slice(0,10))+'T12:00:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'})}catch(e){return d||''}}
/* boş ya da dolu form */
function formBloklari(o,cevap){var B=[{t:'kutu',s:o.talimat}];
  if(o.tur==='likert'||o.tur==='ilgi')B.push({t:'maddeler',sec:o.sec,items:o.maddeler.map(function(m){return m[0]}),cevap:cevap});
  if(o.tur==='liste')B.push({t:'kutular',gruplar:Object.keys(o.alt).map(function(k){return {t:o.alt[k],items:o.maddeler.map(function(m,i){return m[1]===k?{t:m[0],on:!!(cevap&&cevap[i])}:null}).filter(Boolean)}})});
  if((o.acik||[]).length)B.push({t:'acik',sorular:o.acik,cevap:cevap,satir:o.tur==='acik'?4:3});
  return B}
function formUst(o,ogr){return {ust:'Rehberlik · '+o.kisa,baslik:o.ad,bilgi:[['Ad Soyad',ogr&&ogr.ad||''],['Sınıf',ogr&&ogr.sinif||''],['Tarih',ogr&&ogr.tarih||'']],alt:'BireBir · '+o.ad+(o.lisans&&o.id==='ilgi'?' · O*NET Mini-IP uyarlaması (USDOL/ETA)':''),logo:ogr&&ogr.logo}}
function yonergeBloklari(o){var y=o.yonerge||{};return [{t:'h',s:'Uygulama yönergesi'},{t:'p',s:'Amaç: '+y.amac},{t:'p',s:'Kimlere: '+y.kim+' · Süre: '+o.sure},{t:'liste',num:1,items:y.uygulama||[]},{t:'p',s:'Puanlama: '+y.puanlama},{t:'p',s:'Yorumlama: '+y.yorum},{t:'kutu',bas:'Dikkat',s:y.dikkat,bg:'#FDEDEB',renk:'#8E2C1E'},{t:'p',sz:18,renk:MUT,s:'Kaynak: '+y.kaynak},{t:'p',sz:18,renk:MUT,s:'Lisans: '+y.lisans}]}
function sonucBloklari(o,R,yorum){var B=[];if(!R)return B;
  if(o.tur==='ilgi'&&R.kod)B.push({t:'p',k:1,sz:26,s:'Holland kodu: '+R.kod+'  ('+R.kod.split('').map(function(k){return RIA[k][0]}).join(', ')+')'});
  if(o.id==='rosenberg'&&R.toplam)B.push({t:'p',k:1,sz:24,s:'Toplam puan: '+R.toplam.ham+' / 30 · '+(R.toplam.bant?R.toplam.bant.ad:'')});
  if(o.tur!=='acik')B.push({t:'cubuklar',satirlar:R.alt.map(function(a){return {l:o.tur==='ilgi'?a.k+' · '+a.ad:a.ad,v:a.yuzde||0,renk:a.bant?a.bant.renk:'#bbb',e:o.tur==='liste'?a.ham+'/'+a.max:o.tur==='ilgi'?a.ham+'/20':a.yuzde==null?'—':'%'+a.yuzde+' '+(a.bant?a.bant.ad:'')}})});
  if(yorum&&!Array.isArray(yorum)&&yorum.ozet)B=B.concat(yzKocBloklari(yorum));else{var oz=yorum&&yorum.length?yorum:ozet(o,R);if(oz.length)B.push({t:'kutu',bas:'Değerlendirme',s:oz.join('\n')})}
  if(o.tur==='ilgi'&&R.kod){R.kod.split('').forEach(function(k){var r=RIA[k];B.push({t:'p',k:1,s:k+' · '+r[0]});B.push({t:'p',s:r[1]+' Örnek meslekler: '+r[2]+'. Eğitim yolu: '+r[3]+'.',ic:20})})}
  if(Object.keys(R.acik||{}).length)B.push({t:'h',s:'Öğrencinin yazdıkları'},{t:'acik',sorular:Object.keys(R.acik),cevap:Object.keys(R.acik).reduce(function(a,q,i){a['a'+i]=R.acik[q];return a},{})});
  return B}
function etkinlikBloklari(e,ogrenciIcin){var t=TEMALAR.filter(function(x){return x[0]===e.c})[0]||['','',''];return [{t:'kutu',bas:t[2]+' · '+e.dk+' dk',s:e.a},{t:'h',s:ogrenciIcin?'Ne yapacaksın?':'Uygulama adımları'},{t:'liste',num:1,items:ogrenciIcin?e.og:e.s},ogrenciIcin?{t:'acik',sorular:['Bu etkinlikten ne öğrendin? Nasıl hissettin?'],satir:4}:{t:'acik',sorular:['Koç notu'],satir:3}]}
/* veli raporu: sonuçlar [{o, R, yorum}], yz = yapay zekâ çıktısı ({ozet,guclu,gelisim,evde,koc}) */
function raporBloklari(ogr,sonuclar,yz,ek){ek=ek||{};var B=[],ad=ogr.ad||'';var fill=function(s){return String(s||'').replace(/\{AD\}/g,ad.split(' ')[0])};
  if(yz&&yz.ozet)B.push({t:'kutu',bas:'Genel değerlendirme',s:fill(yz.ozet)});
  sonuclar.forEach(function(x){var o=x.o,R=x.R;B.push({t:'h',s:o.ic+' '+o.ad});if(x.tarih)B.push({t:'p',sz:18,renk:MUT,s:'Uygulama tarihi: '+trTarih(x.tarih)});
    if(o.tur==='liste'||o.hassas&&!ek.ayrinti){var yy=(yz&&yz.olcekler&&yz.olcekler[o.id])||'';B.push({t:'p',s:fill(yy)||'Bu formun sonuçları öğrencinin mahremiyeti gereği ayrıntılı olarak paylaşılmamıştır; koçunuz görüşmede bilgi verecektir.'});return}
    if(o.tur!=='acik')B.push({t:'cubuklar',satirlar:R.alt.map(function(a){return {l:o.tur==='ilgi'?a.ad:a.ad,v:a.yuzde||0,renk:a.bant?a.bant.renk:'#bbb',e:o.tur==='ilgi'?a.ham+'/20':a.yuzde==null?'—':'%'+a.yuzde+' '+(a.bant?a.bant.ad:'')}})});
    var t=(yz&&yz.olcekler&&yz.olcekler[o.id])||ozet(o,R).join(' ');if(t)B.push({t:'p',s:fill(t)})});
  if(yz){if(yz.guclu&&yz.guclu.length)B.push({t:'h',s:'Güçlü yönleri',renk:'#1F6B4A'},{t:'liste',items:yz.guclu.map(fill),renk:'#2E9E6A'});
    if(yz.gelisim&&yz.gelisim.length)B.push({t:'h',s:'Birlikte geliştireceğimiz alanlar',renk:'#8A6D12'},{t:'liste',items:yz.gelisim.map(fill)});
    if(yz.evde&&yz.evde.length)B.push({t:'h',s:'Evde nasıl destek olabilirsiniz?',renk:'#1E4E8C'},{t:'liste',items:yz.evde.map(fill),renk:'#5B8BD9'});
    if(yz.koc&&yz.koc.length)B.push({t:'h',s:'Koçluk planımız'},{t:'liste',num:1,items:yz.koc.map(fill)})}
  if(ek.not)B.push({t:'kutu',bas:'Koçun notu',s:ek.not});
  B.push({t:'p',sz:17,renk:MUT,s:'Bu rapordaki araçlar tanı amaçlı değildir; öğrenciyi tanımaya ve koçluk planını kişiselleştirmeye yönelik tarama ve farkındalık araçlarıdır. Sonuçlar öğrencinin o dönemdeki kendi değerlendirmesini yansıtır.'});
  B.push({t:'imza',kim:['Koç'+(ek.koc?': '+ek.koc:''),'Veli']});return B}
/* koç için tek araç yorumu (yapay zekâ): veri adsızdır. Koç her şeyi görür; hassas araçlarda da ayrıntı verilir ama tanı konmaz. */
function yzKocVeri(ogr,o,R,c,ek){ek=ek||{};c=c||{};var d={ogrenci:{sinif:grLab(ogr.sinif),hedef:ogr.hedef||''},arac:{id:o.id,ad:o.ad,tur:o.tur,hassas:!!o.hassas,amac:o.aciklama||'',yorum_yonergesi:(o.yonerge&&o.yonerge.yorum)||''},cevaplanan:R.tamam+'/'+R.toplamMadde};
  if(o.tur==='acik'){d.acik_cevaplar=R.acik}
  else if(o.tur==='liste'){d.alanlar=R.alt.map(function(a){return {alan:a.ad,isaretlenen:a.ham,madde:a.max,duzey:a.bant?a.bant.ad:null}});
    d.isaretlenen_maddeler=o.maddeler.filter(function(m,i){return c[i]}).map(function(m){return (m[3]?'[ÖNEMLİ] ':'')+m[0]+' ('+o.alt[m[1]]+')'});if(R.isaret.length)d.yuksek_risk=R.isaret;if(Object.keys(R.acik).length)d.acik_cevaplar=R.acik}
  else{var lab={};(o.sec||[]).forEach(function(x){lab[x[0]]=x[1]});
    d.alt_boyutlar=R.alt.map(function(a){return {ad:a.ad,yuzde:a.yuzde,duzey:a.bant?a.bant.ad:null,ham:a.ham+'/'+a.max,yon:a.y>0?'yüksek puan iyi':a.y<0?'yüksek puan zorlanma':'nötr (iyi/kötü yok)'}});
    if(R.toplam)d.toplam=R.toplam;if(R.kod)d.holland_kodu=R.kod;
    d.madde_cevaplari=o.maddeler.map(function(m,i){var v=c[i];return v==null||v===''?null:{m:m[0],boyut:o.alt[m[1]],cevap:lab[v]||String(v),ters:m[2]?1:undefined}}).filter(Boolean);
    var vs=o.maddeler.map(function(m,i){return c[i]}).filter(function(v){return v!=null&&v!==''});if(vs.length>=8&&vs.every(function(v){return v==vs[0]}))d.cevap_deseni='Bütün maddelere aynı cevap verilmiş; özenli doldurulmamış olabilir.';
    if(o.id==='kaygi'&&R.toplam&&R.toplam.yuzde>=67)d.yuksek_risk=['Sınav kaygısı toplam puanı yüksek'];if(o.id==='rosenberg'&&R.toplam&&R.toplam.ham<15)d.yuksek_risk=['Benlik saygısı toplam puanı düşük aralıkta'];
    if(Object.keys(R.acik).length)d.acik_cevaplar=R.acik}
  if(ek.onceki)d.onceki_uygulama=ek.onceki;if(ek.profil)d.profil=ek.profil;if(ek.not)d.koc_notlari=ek.not;
  d.uygun_etkinlikler=(ek.etk||[]).map(function(e){return {id:e.id,ad:e.t}});return d}
function yzKocIstem(veri){var sistem='Sen Türkiye\'de ortaokul ve lise öğrencileriyle çalışan, psikolojik danışma ve rehberlik alanında deneyimli bir uzmansın. Bir eğitim koçuna, öğrencisine uyguladığı tek bir tarama/farkındalık aracının sonucunu yorumlamasında yardım ediyorsun. Yazdığın değerlendirme KOÇA yöneliktir, veliye ya da öğrenciye değil.\n'+
 'Kurallar:\n- Öğrencinin adı verilmez; "öğrenci" de. Türkçe, açık ve profesyonel yaz.\n- Tanı koyma; klinik etiket (depresyon, anksiyete bozukluğu, DEHB vb.) kullanma. Bu araçlar tanı aracı değil, öz bildirime dayalı tarama araçlarıdır; bunu yorumunda dikkate al.\n- Yalnız alt boyut yüzdelerini tekrar etme: madde cevaplarına bakarak öğrencinin özellikle hangi davranışlarda güçlü, hangilerinde zorlandığını SOMUT maddelerle göster. Alt boyutlar arasındaki ilişkiyi yorumla (ör. planlama düşük + erteleme yüksek).\n- "yon" alanına dikkat et: "yüksek puan zorlanma" olan boyutlarda yüksek yüzde olumsuzdur; "nötr" boyutlar iyi/kötü değildir, öğrencinin tercihini gösterir.\n- Profil, koç notları ya da önceki uygulama varsa sonuçları onlarla karşılaştır; tutarlılık ya da çelişki varsa belirt.\n- "cevap_deseni" varsa sonucun güvenilirliği konusunda uyar.\n- "yuksek_risk" varsa bunu açıkça ve sakin bir dille belirt; koçun öğrenciyle birebir konuşmasını, veliyle paylaşmasını ve okul rehberlik servisi ya da bir ruh sağlığı uzmanına yönlendirmeyi değerlendirmesini öner. Kendine zarar verme ya da zorbalık işareti varsa bunun ertelenmemesi gerektiğini söyle.\n- Öneriler bir koçun yapabileceği somut adımlar olsun (çalışma planı, teknik, görüşme konusu). Gerekirse "uygun_etkinlikler" listesinden en fazla 3 etkinliğin id\'sini öner.\n'+
 '- Yalnızca şu JSON biçiminde yanıt ver: {"ozet":"4-6 cümlelik bütüncül değerlendirme","guclu":["2-4 madde, somut"],"dikkat":["2-4 madde, somut; dikkat edilmesi gereken noktalar"],"oneriler":["3-5 somut koçluk adımı"],"gorusme":["öğrenciyle görüşmede sorulabilecek 2-4 açık uçlu soru"],"etkinlik":["etkinlik id"],"yonlendirme":"risk varsa yönlendirme önerisi, yoksa boş"}';
 return {sistem:sistem,istem:JSON.stringify(veri)}}
/* koç yorumunu PDF bloklarına çevirir */
function yzKocBloklari(yz){var B=[];if(!yz||!yz.ozet)return B;var L=function(a){return Array.isArray(a)?a.filter(Boolean):[]};
  B.push({t:'kutu',bas:'Değerlendirme (yapay zekâ destekli)',s:String(yz.ozet)});
  if(yz.yonlendirme)B.push({t:'kutu',bas:'Yönlendirme önerisi',s:String(yz.yonlendirme)});
  if(L(yz.guclu).length)B.push({t:'h',s:'Güçlü yönler',renk:'#1F6B4A'},{t:'liste',items:L(yz.guclu),renk:'#2E9E6A'});
  if(L(yz.dikkat).length)B.push({t:'h',s:'Dikkat edilecek noktalar',renk:'#8A6D12'},{t:'liste',items:L(yz.dikkat)});
  if(L(yz.oneriler).length)B.push({t:'h',s:'Koçluk önerileri',renk:'#1E4E8C'},{t:'liste',num:1,items:L(yz.oneriler),renk:'#5B8BD9'});
  if(L(yz.gorusme).length)B.push({t:'h',s:'Görüşmede sorulabilecekler'},{t:'liste',items:L(yz.gorusme)});
  B.push({t:'p',sz:17,renk:MUT,s:'Bu değerlendirme yapay zekâ desteğiyle hazırlanmıştır ve tanı amaçlı değildir; koçun mesleki yargısı ve öğrenciyle yapılan görüşmeyle birlikte kullanılmalıdır.'});return B}
/* yapay zekâ istemi: veri adsızdır, ad yerine {AD} */
function yzIstem(veri){var sistem='Sen Türkiye\'de ortaokul ve lise öğrencilerine birebir koçluk yapan, rehberlik alanında deneyimli bir eğitim koçusun. Koç, öğrencisine bazı tarama ve farkındalık araçları (ölçek, envanter, form) uyguladı. Görevin bu sonuçları VELİYE yönelik, sıcak, saygılı, anlaşılır ve gerçekçi bir dille yorumlamak.\n'+
 'Kurallar:\n- Öğrencinin adı yerine {AD} yaz. Veliye "siz" diye hitap et.\n- Tanı koyma; "bozukluk", "hastalık", "depresyon", "DEHB" gibi klinik ifadeler KULLANMA. Sonuçların öğrencinin kendi değerlendirmesi olduğunu unutma.\n- Önce güçlü yönleri söyle, sonra geliştirilecek alanları yapıcı bir dille anlat. Etiketleyici dil kullanma ("tembel", "kaygılı biri" gibi).\n- "hassas":true olan araçlarda (kaygı, benlik saygısı, problem tarama) madde ya da puan ayrıntısı verme; yalnızca genel bir eğilim ve destek önerisi yaz. Problem tarama listesinde işaretlenen tek tek maddelerden SÖZ ETME.\n- "yuksek_risk" alanı varsa veliye panik yaratmadan, koçun konuyu yakından takip edeceğini ve gerekirse okul rehberlik servisi ya da bir uzmanla görüşmenin faydalı olabileceğini söyle.\n- Evde yapılabilecek önerileri somut, küçük ve uygulanabilir yaz (ör. "Çalışma saatlerinde telefonun salonda kalması").\n- Yapay zekâdan ya da otomatik bir sistemden ASLA bahsetme; metin koçun kaleminden çıkmış gibi olsun. Abartılı övgü ve klişelerden kaçın.\n'+
 '- Yalnızca şu JSON biçiminde yanıt ver: {"ozet":"4-6 cümlelik genel değerlendirme","olcekler":{"<araç id>":"o araç için 2-3 cümle"},"guclu":["2-4 madde"],"gelisim":["2-3 madde"],"evde":["3-4 somut öneri"],"koc":["koçun önümüzdeki haftalarda yapacağı 2-4 adım"]}';
 return {sistem:sistem,istem:JSON.stringify(veri)}}
/* yapay zekâya gidecek adsız veri */
function yzVeri(ogr,sonuclar,ek){ek=ek||{};return {ogrenci:{sinif:grLab(ogr.sinif),hedef:ogr.hedef||''},araclar:sonuclar.map(function(x){var o=x.o,R=x.R,d={id:o.id,ad:o.ad,hassas:!!o.hassas,tarih:x.tarih||''};
   if(o.tur==='acik'){d.cevaplar=R.acik;return d}
   if(o.tur==='liste'){d.alanlar=R.alt.map(function(a){return {alan:a.ad,isaretlenen:a.ham,madde:a.max}});if(R.isaret.length)d.yuksek_risk=true;d.not='Ayrıntı veliye verilmeyecek';return d}
   d.alt_boyutlar=R.alt.map(function(a){return {ad:a.ad,yuzde:a.yuzde,duzey:a.bant?a.bant.ad:null,yon:a.y>0?'yüksek iyi':a.y<0?'yüksek zorlanma':'nötr'}});if(R.toplam)d.toplam=R.toplam;if(R.kod)d.holland_kodu=R.kod;if(o.id==='kaygi'&&R.toplam&&R.toplam.yuzde>=67)d.yuksek_risk=true;if(o.id==='rosenberg'&&R.toplam&&R.toplam.ham<15)d.yuksek_risk=true;return d}),
  koc_gozlemi:ek.not||'',profil:ek.profil||null}}

window.RHLIB={surum:'2026-12-12',genel:GENEL,olcekler:O,olcek:olcek,uygun:uygun,puanla:puanla,ozet:ozet,formHtml:formHtml,formTikla:formTikla,formYaz:formYaz,eksik:eksik,sonucHtml:sonucHtml,css:css,
 temalar:TEMALAR,etkinlikler:ETK,etkinlik:etkinlik,etkinliklerFor:etkinliklerFor,riasec:RIA,
 pdf:pdf,formBloklari:formBloklari,formUst:formUst,yonergeBloklari:yonergeBloklari,sonucBloklari:sonucBloklari,etkinlikBloklari:etkinlikBloklari,raporBloklari:raporBloklari,yzIstem:yzIstem,yzVeri:yzVeri,yzKocVeri:yzKocVeri,yzKocIstem:yzKocIstem,yzKocBloklari:yzKocBloklari,grLab:grLab,trTarih:trTarih,esc:esc};
})();

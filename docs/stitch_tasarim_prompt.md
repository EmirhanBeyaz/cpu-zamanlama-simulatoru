# CPU Zamanlama Simülatörü Web Tasarım Promptu

Bu dosya, CPU Zamanlama Simülatörü projesinin PDF kapsam dokümanına göre hazırlanmış web arayüzü tasarım promptudur. Stitch PDF dosyası alamadığı için proje kapsamı, sayfa yapısı, kullanıcı senaryoları ve tasarım beklentileri aşağıda metin olarak verilmiştir.

## Proje Tanımı

CPU Zamanlama Simülatörü, işletim sistemlerinde kullanılan CPU zamanlama algoritmalarını web tabanlı, etkileşimli ve görsel bir ortamda incelemek için geliştirilen bir platformdur.

Kullanıcılar süreç bilgilerini girer, algoritma seçer, simülasyonu çalıştırır ve sonuçları tablo, Gantt şeması, metrik kartları ve grafiklerle inceler. Sistem aynı süreç kümesi üzerinde birden fazla algoritmayı karşılaştırabilir. Kayıtlı kullanıcılar senaryolarını kaydedebilir, daha sonra tekrar görüntüleyebilir ve yeniden çalıştırabilir.

## Desteklenen Algoritmalar

- FCFS
- SJF
- Priority Scheduling / Öncelikli Zamanlama
- Round Robin

Round Robin algoritması için kullanıcı ayrıca quantum değeri girmelidir.

Priority Scheduling algoritması için öncelik değeri kullanılmalıdır.

## Süreç Bilgileri

Simülasyon sayfasında kullanıcı aşağıdaki süreç bilgilerini girebilmelidir:

- Süreç adı / PID
- Arrival Time
- Burst Time
- Priority

Girilen süreçler bir tablo içinde listelenmelidir. Kullanıcı süreç ekleyebilmeli, düzenleyebilmeli ve silebilmelidir.

## Hesaplanacak Sonuçlar

Simülasyon sonucunda aşağıdaki değerler gösterilmelidir:

- Completion Time
- Waiting Time
- Turnaround Time
- Response Time
- Ortalama Waiting Time
- Ortalama Turnaround Time
- Ortalama Response Time
- CPU kullanım oranı
- Throughput
- Gantt şeması

## Kullanıcı Türleri

### Ziyaretçi

Ziyaretçi kullanıcı:

- Ana sayfayı görüntüleyebilir.
- Proje hakkında bilgi alabilir.
- Örnek simülasyonları inceleyebilir.
- Giriş yapabilir.
- Kayıt olabilir.
- İletişim / geri bildirim formunu kullanabilir.

### Kayıtlı Kullanıcı

Kayıtlı kullanıcı:

- Sisteme giriş yapabilir.
- Süreç verisi ekleyebilir.
- Algoritma seçip simülasyon çalıştırabilir.
- Sonuçları tablo, Gantt şeması ve grafiklerle inceleyebilir.
- Senaryoları kaydedebilir.
- Önceki senaryolarını tekrar açabilir.
- Farklı algoritmaları karşılaştırabilir.

### Öğretmen / Eğitmen

Öğretmen:

- Algoritmaların çalışma mantığını ders anlatımında görsel olarak kullanabilir.
- Farklı örnek senaryolar üzerinden algoritmaların davranışını gösterebilir.
- Özellikle Round Robin algoritmasında quantum değişiminin sonucu nasıl etkilediğini gösterebilir.

## Menü Yapısı

### Ziyaretçi Menüsü

- Ana Sayfa
- Hakkında
- Örnek Simülasyon
- Giriş Yap
- Kayıt Ol
- İletişim

### Giriş Yapan Kullanıcı Menüsü

- Ana Sayfa
- Simülasyon
- Karşılaştırma
- Senaryolar
- Kullanıcı Paneli
- Çıkış Yap

## Sayfa Yapısı

### 1. Ana Sayfa

Amaç: Kullanıcıyı karşılayan, projenin ne işe yaradığını kısa ve net anlatan giriş ekranı.

İçerik:

- Başlık: CPU Zamanlama Simülatörü
- Kısa açıklama: CPU zamanlama algoritmalarını görsel olarak simüle eden web platformu
- Desteklenen algoritmalar için kısa kartlar:
  - FCFS
  - SJF
  - Priority
  - Round Robin
- Simülasyona Başla butonu
- Küçük örnek Gantt şeması önizlemesi
- Ortalama metrikleri temsil eden küçük kartlar

Tasarım notu:

Landing page gibi uzun ve pazarlama odaklı olmamalı. İlk ekranda proje ve simülasyon mantığı hemen anlaşılmalı.

### 2. Hakkında Sayfası

Amaç: CPU zamanlama kavramını ve projenin amacını açıklamak.

İçerik:

- CPU zamanlama nedir?
- Bu proje neden geliştirilmiştir?
- Desteklenen algoritmaların kısa açıklamaları
- Kullanıcının sistemde neler yapabileceği

### 3. Giriş Yap Sayfası

İçerik:

- Email alanı
- Şifre alanı
- Giriş Yap butonu
- Kayıt Ol sayfasına yönlendirme

Tasarım:

- Sade ve net form
- Hata mesajları için alan
- Mobil uyumlu yapı

### 4. Kayıt Ol Sayfası

İçerik:

- Ad soyad
- Email
- Şifre
- Rol seçimi:
  - Kullanıcı
  - Öğretmen
- Kayıt Ol butonu
- Giriş Yap sayfasına yönlendirme

### 5. Simülasyon Sayfası

Bu sayfa projenin ana çalışma ekranıdır.

İçerik:

- Süreç ekleme formu
- Süreç listesi tablosu
- Algoritma seçimi
- Round Robin seçilirse quantum alanı
- Priority için öncelik sıralama alanı
- Simülasyonu Çalıştır butonu
- Senaryoyu Kaydet butonu
- Form doğrulama mesajları

Süreç tablosu kolonları:

- PID
- Arrival Time
- Burst Time
- Priority
- İşlemler

Tasarım:

- Sol tarafta form, sağ tarafta süreç tablosu olabilir.
- Mobilde form ve tablo alt alta gelmelidir.
- Algoritma seçimi radio button, segmented control veya select olarak tasarlanabilir.
- Sayfa yoğun ama okunabilir olmalıdır.

### 6. Sonuçlar Sayfası

İçerik:

- Seçilen algoritma adı
- Gantt şeması
- Sonuç tablosu
- Ortalama metrik kartları
- CPU kullanım oranı
- Throughput
- Geri dön / Yeni simülasyon butonu

Sonuç tablosu kolonları:

- PID
- Arrival Time
- Burst Time
- Priority
- Completion Time
- Waiting Time
- Turnaround Time
- Response Time

Gantt şeması:

- Her süreç farklı renkle gösterilmeli.
- Başlangıç ve bitiş zamanları okunabilir olmalı.
- IDLE zaman aralıkları farklı ve daha nötr renkte gösterilmeli.

### 7. Karşılaştırma Sayfası

Amaç: Aynı süreç seti üzerinde farklı algoritmaların performansını karşılaştırmak.

İçerik:

- Algoritma karşılaştırma kartları
- Ortalama Waiting Time grafiği
- Ortalama Turnaround Time grafiği
- Ortalama Response Time grafiği
- CPU kullanım oranı karşılaştırması
- En iyi algoritmayı vurgulayan özet kartı

Tasarım:

- Bar chart alanları net olmalı.
- En iyi algoritma fazla abartılmadan vurgulanmalı.
- Kullanıcı aynı sayfada algoritmaların farkını kolayca okuyabilmeli.

### 8. Senaryolar Sayfası

İçerik:

- Kayıtlı senaryolar listesi
- Senaryo adı
- Kullanılan algoritma
- Süreç sayısı
- Oluşturulma tarihi
- Detay butonu
- Tekrar çalıştır butonu
- Sil butonu

Tasarım:

- Liste veya tablo görünümü kullanılabilir.
- Çok sayıda senaryo olduğunda filtreleme/arama alanı eklenebilir.

### 9. Senaryo Detay Sayfası

İçerik:

- Senaryo adı
- Açıklama
- Kayıtlı süreç tablosu
- Kullanılan algoritma
- Eski simülasyon sonuçları
- Tekrar çalıştır butonu
- Karşılaştırma yap butonu

### 10. Kullanıcı Paneli

İçerik:

- Kullanıcı bilgileri
- Kayıtlı senaryo sayısı
- Geçmiş simülasyon sayısı
- Son oluşturulan senaryolar
- Hızlı erişim butonları:
  - Yeni Simülasyon
  - Senaryolarım
  - Karşılaştırma

### 11. İletişim / Geri Bildirim Sayfası

İçerik:

- Ad
- Email
- Mesaj
- Gönder butonu

Tasarım:

- Basit ve temiz form
- Gönderim başarılı / hata mesajları için alan

## Tasarım Tarzı

Genel tasarım:

- Türkçe arayüz
- Yeni nesil, modern ve etkileyici
- Sadece klasik form/tablo görünümü olmamalı
- Akışkan ekran geçişleri ve iyi düşünülmüş mikro animasyonlar kullanılmalı
- Dashboard hissi veren ama karmaşık olmayan yapı
- Proje sunumuna uygun profesyonel ve kaliteli görünüm
- Mobil ve masaüstü uyumlu responsive tasarım
- Formlar ve tablolar okunabilir olmalı
- Gereksiz pazarlama bölümleri, blog, e-ticaret veya sosyal medya alanları eklenmemeli
- Kullanıcı simülasyon akışını görsel olarak takip edebilmeli
- Algoritmaların çalışma mantığı yalnızca yazıyla değil, hareketli ve açıklayıcı görsellerle de anlatılmalı

Renk önerisi:

- Açık arka plan
- Koyu ve okunabilir metin
- Mavi / indigo vurgu rengi
- Başarı için yeşil
- Uyarı için amber/sarı
- Hata için kırmızı
- IDLE süreçleri için gri tonlar

Tipografi:

- Başlıklar net ve okunabilir
- Form etiketleri küçük ama belirgin
- Tablo yazıları sıkışık olmamalı
- Sayısal metrikler kartlarda öne çıkmalı

Component önerileri:

- Üst navigasyon menüsü
- Responsive sidebar veya mobil hamburger menü
- Algoritma kartları
- Metrik kartları
- Süreç giriş formu
- Süreç tablosu
- Animasyonlu Gantt şeması bileşeni
- Animasyonlu grafik kartları
- Senaryo kartları
- Modal veya inline düzenleme alanı
- Bildirim/toast alanı

## Modern Etkileşim ve Animasyon Beklentileri

Tasarım sadece statik sayfalardan oluşmamalıdır. Proje, CPU zamanlama algoritmalarını anlattığı için hareketli ve açıklayıcı bir deneyim sunmalıdır.

İstenen modern etkileşimler:

- Sayfa geçişleri yumuşak olmalı.
- Menü açılış/kapanış animasyonları doğal olmalı.
- Kartlar hover durumunda hafif yükselme veya gölge değişimi göstermeli.
- Form alanları focus durumunda belirginleşmeli.
- Simülasyon çalıştırıldığında kullanıcıya işlem başladığını gösteren animasyonlu durum olmalı.
- Sonuçlar bir anda sert şekilde görünmemeli; metrik kartları ve grafikler sırayla yumuşak animasyonla gelmeli.
- Gantt şeması, süreçlerin zaman içinde sırayla çalışmasını anlatacak şekilde animasyonlu tasarlanmalı.
- Grafikler ilk açılışta bar/line animasyonuyla dolmalı.
- Başarı, hata ve uyarı mesajları küçük toast animasyonlarıyla gösterilmeli.

Animasyonlar dikkat dağıtıcı olmamalı. Eğitim/proje sunumuna yakışan, profesyonel ve ölçülü animasyonlar kullanılmalı.

## Ana Sayfa İçin Daha Etkileyici Deneyim

Ana sayfa klasik düz metinli bir giriş olmamalı. İlk ekranda kullanıcı projenin CPU zamanlama simülasyonu olduğunu hemen anlamalı.

Ana sayfa önerileri:

- İlk bölümde büyük başlık ve kısa açıklama yer alsın.
- Arka planda veya sağ tarafta animasyonlu küçük bir CPU zamanlama/Gantt önizlemesi olsun.
- Bu önizlemede P1, P2, P3 gibi süreç blokları zaman çizelgesinde hareket ediyor gibi gösterilebilir.
- Algoritma kartları yatay veya grid düzende modern kartlar olarak yer almalı.
- Kullanıcı aşağı kaydırdıkça bölümler yumuşak şekilde görünmeli.
- “Simülasyona Başla” butonu belirgin ve modern olmalı.

## Simülasyon Sayfası İçin Deneyim

Simülasyon sayfası projenin en önemli ekranıdır. Sadece basit bir form gibi görünmemeli; kullanıcı yaptığı işlemin akışını hissetmelidir.

Önerilen düzen:

- Üstte algoritma seçimi için modern segmented control kullanılabilir.
- Sol tarafta süreç ekleme formu, sağ tarafta süreç listesi veya masaüstünde iki kolonlu yapı olabilir.
- Süreç eklendiğinde tabloya animasyonlu şekilde eklenmelidir.
- Algoritma Round Robin seçildiğinde quantum alanı yumuşak şekilde görünmelidir.
- Simülasyon çalıştır butonu basıldığında kısa bir loading animasyonu olmalıdır.
- Sonuç alanına geçiş yumuşak olmalı.

## Sonuç ve Grafik Deneyimi

Sonuçlar sayfası güçlü görünmelidir.

Beklenen görseller:

- Gantt şeması büyük ve rahat okunabilir olmalı.
- Süreç blokları farklı renklerde olmalı.
- Blokların üzerinde PID yazmalı.
- Başlangıç/bitiş zamanları çizelgede net görünmeli.
- IDLE blokları gri/nötr renkte olmalı.
- Metrik kartları sayısal değerleri büyük ve okunabilir göstermeli.
- Grafikler animasyonlu şekilde yüklenmeli.

Karşılaştırma sayfasında:

- Algoritmalar arası farklar bar chart ile açık görünmeli.
- En iyi algoritma vurgulanmalı.
- Kullanıcı hangi algoritmanın hangi metrikte daha iyi olduğunu hızlıca anlayabilmeli.

## Scroll ve Sayfa Akışı

Site yeni nesil bir his vermeli.

- Ana sayfada bölümler aşağı kaydırıldıkça yumuşak görünmeli.
- Sabit üst menü kullanılabilir.
- Mobilde menü sade ve kullanışlı olmalı.
- Uzun sayfalarda kullanıcıyı yormayan bölüm geçişleri olmalı.
- İçerik yoğunluğu iyi ayarlanmalı; çok boş veya çok sıkışık görünmemeli.

## Klasör Yapısı

Tasarım aşağıdaki proje yapısına uygun düşünülmelidir:

```text
templates/
  base.html
  index.html
  about.html
  login.html
  register.html
  simulation.html
  results.html
  comparison.html
  scenarios.html
  scenario_detail.html
  user_panel.html
  contact.html

static/
  css/
    style.css
  js/
    main.js
    validation.js
    charts.js
    gantt.js
  images/
    logo.png
```

## Backend Bilgisi

Backend hazırdır. Tasarım frontend odaklı yapılmalıdır. API endpointleri daha sonra bu sayfalara bağlanacaktır.

Kullanılacak endpointler:

- `POST /api/simulate`
- `POST /api/compare`
- `GET /api/scenarios`
- `POST /api/scenarios`
- `GET /api/scenarios/{id}`
- `PUT /api/scenarios/{id}`
- `DELETE /api/scenarios/{id}`
- `POST /api/scenarios/{id}/run`
- `POST /api/scenarios/{id}/compare`
- `GET /api/scenarios/{id}/results`
- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/auth/me`
- `POST /api/feedback`

## İstenen Çıktı

Stitch aşağıdaki çıktıları üretmelidir:

- Sayfa sayfa tasarım önerisi
- Ortak layout / base yapı
- Renk paleti
- Component listesi
- Her sayfa için bölüm düzeni
- Gantt şeması için net görsel düzen
- Grafik alanları için net görsel düzen
- Responsive davranış açıklaması
- HTML / CSS / JS dosya yapısına uygun uygulanabilir tasarım notları

## Önemli Kısıtlar

- Tasarım proje kapsamına bağlı kalmalıdır.
- Alakasız sayfalar eklenmemelidir.
- Web sitesi bir blog, e-ticaret veya sosyal medya sitesi gibi tasarlanmamalıdır.
- Ana odak simülasyon, sonuç gösterimi, senaryo kaydetme ve algoritma karşılaştırma olmalıdır.
- Arayüz Türkçe olmalıdır.

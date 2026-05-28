# CPU Zamanlama Simülatörü

Bu proje, işletim sistemlerinde kullanılan CPU zamanlama algoritmalarını simüle etmek için hazırlanmıştır. Backend tarafı süreç bilgilerini alır, seçilen algoritmayı çalıştırır, metrikleri hesaplar ve senaryoları SQLite veritabanında saklar.

## Çalıştırma

```powershell
python app.py --host 127.0.0.1 --port 8000
```

API ana sayfası: `http://127.0.0.1:8000/api`

Sağlık kontrolü: `http://127.0.0.1:8000/api/health`

Web arayüzü: `http://127.0.0.1:8000/`

## Email Doğrulama

Kayıt ekranında email doğrulama kodu zorunludur. Kodun gerçek email olarak
gidebilmesi için SMTP ortam değişkenleri ayarlanmalıdır:

```powershell
$env:SMTP_HOST="smtp.example.com"
$env:SMTP_PORT="587"
$env:SMTP_FROM="simucpu@gmail.com"
$env:SMTP_USER="simucpu@gmail.com"
$env:SMTP_PASSWORD="vzqk fngg fxpp iylv"
$env:SMTP_USE_TLS="1"
python app.py --host 127.0.0.1 --port 8000
```

## Backend Özellikleri

- Kullanıcı kayıt, giriş, oturum ve profil işlemleri
- Senaryo oluşturma, listeleme, güncelleme ve silme
- Senaryolara süreç ekleme, güncelleme ve silme
- FCFS, SJF, Öncelikli Zamanlama ve Round Robin algoritmaları
- Completion, waiting, turnaround ve response time hesapları
- Ortalama metrikler, CPU kullanım oranı ve throughput
- Gantt şeması için zaman çizelgesi verisi
- Algoritmalar arası karşılaştırma
- Simülasyon sonuçlarını SQLite veritabanına kaydetme

## Örnek Simülasyon İsteği

POST: `/api/simulate`

```json
{
  "algorithm": "round_robin",
  "quantum": 2,
  "processes": [
    { "pid": "P1", "arrival_time": 0, "burst_time": 5, "priority": 2 },
    { "pid": "P2", "arrival_time": 1, "burst_time": 3, "priority": 1 },
    { "pid": "P3", "arrival_time": 2, "burst_time": 1, "priority": 3 }
  ]
}
```

## Test

```powershell
python -m unittest -v
```

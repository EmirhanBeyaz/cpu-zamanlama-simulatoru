# Gmail SMTP Kurulumu

Bu proje email dogrulama kodunu gercek mail olarak gondermek icin `.env` dosyasindaki SMTP ayarlarini okur.

## 1. Gmail Hesabi

Kullanilacak hesap:

```text
cpucheduler@gmail.com
```

Hesap acildiktan sonra Google hesabinda iki adimli dogrulama aktif edilmelidir.

## 2. Uygulama Sifresi

Gmail SMTP icin normal Gmail sifresi kullanilmaz. Google hesabindan bir uygulama sifresi olusturulup `.env` dosyasindaki `SMTP_PASSWORD` alanina yazilmalidir.

`.env` dosyasi:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_FROM=cpucheduler@gmail.com
SMTP_USER=cpucheduler@gmail.com
SMTP_PASSWORD=GMAIL_UYGULAMA_SIFRESINI_BURAYA_YAZ
SMTP_USE_TLS=1
SMTP_DEV_FALLBACK=0
```

`SMTP_PASSWORD` yerine Google'in verdigi 16 haneli uygulama sifresi yazilmalidir.

## 3. Sunucuyu Yeniden Baslat

`.env` sadece uygulama baslarken okunur. Bu nedenle `.env` degistikten sonra sunucu kapatilip tekrar baslatilmalidir.

```powershell
python app.py
```

`SMTP_DEV_FALLBACK=0` oldugu icin SMTP eksikse veya uygulama sifresi hataliysa sistem ekranda kod gostermek yerine hata verir.

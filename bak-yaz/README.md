# Bak & Yaz

İngilizce kelime hafıza oyunu. Kelimeye 6 saniye bak, kart kapanınca harfi harfine yaz.

Oyna: https://kayakaspa-hub.github.io/carkci/bak-yaz/

## Kurallar

- Kartta İngilizce bir kelime **6 saniye** görünür (sayaç ve halka geri sayar). Hazırsan karta dokunup erken kapatabilirsin.
- Kart kapanınca kaç harf olduğu yazar; alttaki kutulara klavyeyle kelimeyi yaz, **Kontrol Et**'e bas.
- Tek harf bile yanlışsa kutular kırmızı titrer, **1 can** gider ve kelime yeniden 6 saniye gösterilir.
- Her bölümde 5 can var. Canlar biterse doğru kelime gösterilir, **Tekrar Dene** ile bölüm baştan başlar.
- Doğru yazınca kelimenin altında Türkçe anlamı turuncu, onun altında İngilizce okunuşu hecelere ayrılmış olarak (o-rınç) çıkar; yanındaki 🔊 butonu önce İngilizce okunuşu, sonra Türkçe anlamı seslendirir (canlar bitince de görünür). Ses, telefonun kendi seslendirmesiyle çalışır; alttaki zıplayan okla sonraki bölüme geçilir.
- Yıldız: hatasız ve ipuçsuz 3, en çok 1 hata 2, daha fazlası 1. Puan kelime uzunluğuna göre artar.
- Altın: her doğru kelime +1, 3 yıldız +1 daha. **İpucu** (3 altın) bir harfi açar ve sabitler, **Geç** (2 altın) kelimeyi atlar.
- ↺ tuşu yazılanları temizler, ⌫ son harfi siler. Bilgisayarda fiziksel klavye ve Enter da çalışır.
- İlerleme telefonda kayıtlı kalır; açılışta "Baştan başla" ile sıfırlanır.

## Dosyalar

| Dosya | Görevi |
| --- | --- |
| `index.html` | Ekran düzeni ve stiller |
| `js/oyun.js` | Sayaç, kart, kutular, klavye, can, ipucu/geç, ses, kayıt |
| `js/kelimeler.js` | 100 bölümün kelimeleri, Türkçe anlamları ve okunuşları (kolaydan zora) |

Bölüm eklemek için `js/kelimeler.js` dosyasına `['KELIME', 'anlamı', 'o-ku-nu-şu']` satırı ekle (yalnız A-Z büyük harf).

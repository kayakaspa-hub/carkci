# Bak & Yaz

İngilizce kelime hafıza oyunu. Kelimeye 3 saniye bak, kart kapanınca harfi harfine yaz.

Oyna: https://kayakaspa-hub.github.io/carkci/bak-yaz/

## Bölümler

- 30 bölüm, her bölümde 8 kelime (toplam 240 kelime).
- 1. bölüm 6 harfli, 2. bölüm 7 harfli, 3. bölüm 8 harfli, 4. bölüm 9 harfli kelimeler.
- 5-30. bölümler: 10, 11, 12 ve 13 harfli kelimeler karışık.

## Kurallar

- Kartta İngilizce bir kelime **3 saniye** görünür; bu sırada ses yoktur, yalnızca halka ve sayaç geri sayar. Hazırsan karta dokunup erken kapatabilirsin.
- Kart kapanınca kaç harf olduğu yazar; alttaki kutulara kelimeyi yaz, **Kontrol Et**'e bas.
- Tek harf bile yanlışsa kutular kırmızı titrer, **1 can** gider ve kelime yeniden gösterilir.
- Her bölümde toplam **5 can** var (8 kelime boyunca). Canlar biterse doğru kelime gösterilir ve **bölüm baştan başlar**.
- Doğru yazınca kelimenin altında Türkçe anlamı turuncu, onun altında İngilizce okunuşu hecelere ayrılmış olarak (o-rınç) çıkar.
  - Sağ alt köşedeki 🔊 önce İngilizce okunuşu, sonra Türkçe anlamı seslendirir.
  - Sol alt köşedeki 📖 heceleme sayfasını açar: heceler sırayla parlayıp okunur, en sonda kelimenin tamamı İngilizce çalar. Bir heceye dokununca yalnız o okunur; "Yavaş" düğmesi daha yavaş okur. Altında "Hangi harf hangi sesi veriyor?" bölümü her hecenin harflerini açıklar: birlikte tek ses veren harfler mor, okunmayan harfler üstü çizili gösterilir.
- Bölüm bitince alttaki zıplayan okla sonraki bölüme geçilir.
- Yıldız: hatasız ve ipuçsuz 3, en çok 1 hata 2, daha fazlası 1. Puan kelime uzunluğuna göre artar.
- Altın: her doğru kelime +1, 3 yıldız +1 daha. **İpucu** (3 altın) bir harfi açar, **Geç** (2 altın) kelimeyi atlar.
- Seslendirme telefonun kendi metin okuma özelliğiyle çalışır.

## Dosyalar

| Dosya | Görevi |
| --- | --- |
| `index.html` | Ekran düzeni, stiller, heceleme sayfası |
| `js/oyun.js` | Sayaç, kart, kutular, klavye, can, ipucu/geç, ses, heceleme, kayıt |
| `js/kelimeler.js` | 30 bölüm × 8 kelime: `['KELIME', 'anlamı', 'o-ku-nu-şu']` |
| `js/heceler.js` | Hece açıklamaları (üretilir, elle düzenlenmez) |
| `tools/heceler.txt` | Her kelimenin İngilizce hecelere bölünüşü (`GAR\|DEN`) |
| `tools/hece-elle.txt` | Kurala uymayan heceler için elle yazılmış açıklamalar |
| `tools/hece-uret.py` | Kurallarla açıklamaları üretir: `python3 tools/hece-uret.py` |
| `manifest.webmanifest`, `icons/` | Ana ekrana ekleme ve logo |

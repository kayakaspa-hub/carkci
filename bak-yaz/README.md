# Bak & Yaz

İngilizce kelime hafıza oyunu. Kelimeye 3 saniye bak, kart kapanınca harfi harfine yaz.

Oyna: https://kayakaspa-hub.github.io/carkci/bak-yaz/

## Bölümler

- 30 bölüm, her bölümde 8 kelime (toplam 240 kelime).
- 1. bölüm 6 harfli, 2. bölüm 7 harfli, 3. bölüm 8 harfli, 4. bölüm 9 harfli kelimeler.
- 5-30. bölümler: 10, 11, 12 ve 13 harfli kelimeler karışık.
- Her bölümün içi kolaydan zora sıralı: hece sayısı, birlikte ses veren harfler ve okunmayan harflerden bir zorluk puanı hesaplanır.
- Telaffuz verisi CMU Pronouncing Dictionary'den gelir (sözlükte olmayan SANDCASTLE ve ONOMATOPOEIA için Cambridge Dictionary).

## Kurallar

- Kartta İngilizce bir kelime **3 saniye** görünür; bu sırada ses yoktur, yalnızca halka ve sayaç geri sayar. Hazırsan karta dokunup erken kapatabilirsin.
- Kart kapanınca kaç harf olduğu yazar; alttaki kutulara kelimeyi yaz, **Kontrol Et**'e bas.
- Tek harf bile yanlışsa kutular kırmızı titrer, **1 can** gider ve kelime yeniden gösterilir.
- Her bölümde toplam **5 can** var (8 kelime boyunca). Canlar biterse doğru kelime gösterilir ve **bölüm baştan başlar**.
- Doğru yazınca kelimenin altında Türkçe anlamı turuncu, onun altında İngilizce okunuşu hecelere ayrılmış olarak (o-rınç) çıkar.
  - Sağ alt köşedeki 🔊 önce İngilizce okunuşu, sonra Türkçe anlamı seslendirir.
  - Sol alt köşedeki 📖 ders sayfasını açar:
    - Kelime, Türkçe anlamı, IPA gösterimi ve vurgulu hece.
    - Hece kartları: üstte İngilizce harfler, ortada Türkçe yaklaşık okunuş, altta hecenin IPA'sı. Vurgulu hecede "VURGU" etiketi var. Karta dokununca yalnız o hece okunur.
    - "Hece hece": heceler sırayla parlayıp okunur, kartlar birleşir, sonra kelime İngilizce çalar. "Bütün kelime": yalnız İngilizce kelime. "Yavaş": daha yavaş okur, sonunda kelimeyi bir de normal hızda çalar.
    - "Hangi harf hangi sesi veriyor?": her hecenin harf-ses açıklaması; birlikte tek ses veren harfler mor, okunmayanlar üstü çizili.
    - "Kendini dene": heceleri sıraya koy, dinlediğin heceyi seç, eksik harfi tamamla, doğru okunuşu seç ve (telefon destekliyorsa) mikrofonla söyle. Mikrofon adımı yalnızca telefonun ses tanımasının kelimeyi anlayıp anlamadığını gösterir; telaffuz puanı değildir.
  - Türkçe okunuşlar yaklaşıktır; İngilizce sesleri birebir karşılamaz.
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
| `js/heceler.js` | Her kelimenin IPA'sı, vurgusu, zorluk puanı, heceleri ve açıklamaları (üretilir, elle düzenlenmez) |
| `tools/sozluk.py` | CMU Pronouncing Dictionary'den hece, IPA, vurgu ve Türkçe yaklaşık okunuş üretir |
| `tools/heceler.txt` | Her kelimenin İngilizce hecelere bölünüşü (`GAR\|DEN`) |
| `tools/hece-elle.txt` | Kurala uymayan heceler için elle yazılmış açıklamalar |
| `tools/hece-uret.py` | Hepsini üretir ve her bölümün içini kolaydan zora sıralar: `pip install cmudict && python3 tools/hece-uret.py` |
| `manifest.webmanifest`, `icons/` | Ana ekrana ekleme ve logo |

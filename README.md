# Kelime Sandığı

Temalı Türkçe çapraz kelime bulmacası. Birbirini kesen kapalı kelimeleri, alttaki karışık harflerle bul.

Oyna: https://kayakaspa-hub.github.io/carkci/

## Kurallar

- Üstte bölümün teması ve çapraz bulmaca gibi birbirini kesen 4-6 kapalı kelime var.
- Altta bütün kutuların harfleri karışık duruyor; kesişim kutusunun harfi bir kez bulunur, her taş bir kez kullanılır.
- Bir kutuya dokun, kelimesi seçilsin; harflere dokunarak doldur. Kesişim kutusuna tekrar dokununca yatay/dikey değişir. Dolu bir kutuya dokununca harf geri döner.
- Harfler konurken hiçbir ipucu verilmez. Geri bildirim **yalnızca kelime tamamlanınca** gelir:
  - **Yeşil:** doğru, kelime kilitlenir.
  - **Sarı:** yanlış, hangi harfin yanlış olduğu söylenmez; harfler geri döner ve **bir can gider**.
- Doğru bulunan kelimenin harfleri kilitlenir; kesişim harfleri onu kesen kelimeye ipucu olur. Kesen kelime yanlış çıkarsa bile kilitli harfler yerinde kalır.
- 3 can var. Canlar biterse bölüm baştan başlar. Yıldız sayısı = kalan can.
- Bölüm bitince altın kazanılır (10 + yıldız başına 5). Jokerler:
  - **Harf aç** (10 altın): seçili kelimede bir harfi açar ve sabitler.
  - **Kelime aç** (25 altın): seçili kelimeyi tamamen açar.
- **Karıştır:** alttaki harflerin yerini değiştirir.
- Bölüm bitince alttaki zıplayan ok bir sonraki bölüme geçirir.

## Dosyalar

| Dosya | Görevi |
| --- | --- |
| `index.html` | Ekran düzeni ve stiller |
| `js/game.js` | Oyun kuralları, ızgara, dokunma, can, jokerler, ses, ekran boyutu ayarı, ilerleme kaydı |
| `js/levels.js` | Izgaraya yerleşmiş bölümler (araç tarafından yazılır) |
| `tools/kelimeler.js` | 30 tema ve elle seçilmiş kelimeleri |
| `tools/izgara-uret.js` | Çapraz ızgara yerleştirici ve kontrol |

## Bölüm ekleme

`tools/kelimeler.js` dosyasına `{ tema: '...', kelimeler: ['...', ...] }` ekle (büyük harf, Türkçe karakterlerle), sonra `node tools/izgara-uret.js` çalıştır (`--goster` ile ızgaraları yazdırır).

Yerleştirici, kelimeleri ortak harflerinden kesiştirip tek parça bir çapraz bulmaca kurar (en çok 8 sütun, 10 satır; kelimeler yan yana yapışmaz). Binlerce deneme yapıp en sıkı yerleşimi seçer. Bir kelime ötekilere bağlanamıyorsa hangi kelimenin sorun çıkardığını söyler; o kelime aynı temadan başka bir kelimeyle değiştirilir.

## Yol haritası

- [x] 30 çapraz bölüm, 3 can, yeşil/sarı kelime geri bildirimi, jokerler, altın
- [ ] 200+ bölüm, bölüm paketleri (Mutfak, Spor, Tarih…), günlük bulmaca
- [ ] Maskot, ses ve görsel cila, ayarlar
- [ ] Capacitor ile Android, Play Store

Aynı repodaki diğer oyunlar: [İngilizce Telaffuz](bak-yaz/) (İngilizce okuma ve telaffuz eğitimi), [Su Ustası](su-ustasi/), [Takımyıldız](takimyildiz/).

Önceki denemeler (Çarkçı, Işık Ustası, Halka Çöz, Ebru Ustası) git geçmişinde duruyor.

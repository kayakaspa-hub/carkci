# Kelime Sandığı

Temalı Türkçe kelime bulmacası. Kapalı kutulardaki kelimeleri, alttaki karışık harflerle bul.

Oyna: https://kayakaspa-hub.github.io/carkci/

## Kurallar

- Üstte bölümün teması ve kapalı kutular halinde 4-6 kelime var.
- Altta bütün kelimelerin harfleri karışık duruyor; her harf taşı bir kez kullanılır.
- Bir kelimeye dokun, harflere dokunarak doldur. Dolu bir kutuya dokununca harf geri döner.
- Harfler konurken hiçbir ipucu verilmez. Geri bildirim **yalnızca kelime tamamlanınca** gelir:
  - **Yeşil:** doğru, kelime kilitlenir.
  - **Sarı:** yanlış, hangi harfin yanlış olduğu söylenmez; harfler geri döner ve **bir can gider**.
- Aynı uzunluktaki iki kelimeden hangisini hangi kutuya yazdığın önemli değil; temanın kelimesiyse kabul edilir.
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
| `js/game.js` | Oyun kuralları, dokunma, can, jokerler, ses, ekran boyutu ayarı, ilerleme kaydı |
| `js/levels.js` | 30 temalı bölüm (elle seçilmiş kelimeler) |
| `tools/kontrol.js` | Bölüm kontrolü: geçersiz harf, uzunluk, tekrar, ekrana sığma |

## Bölüm ekleme

`js/levels.js` dosyasına `{ tema: '...', kelimeler: ['...', ...] }` ekle (büyük harf, Türkçe karakterlerle), sonra `node tools/kontrol.js` çalıştır.

## Yol haritası

- [x] 30 bölüm, 3 can, yeşil/sarı kelime geri bildirimi, jokerler, altın
- [ ] 200+ bölüm, bölüm paketleri (Mutfak, Spor, Tarih…), günlük bulmaca
- [ ] Maskot, ses ve görsel cila, ayarlar
- [ ] Capacitor ile Android, Play Store

Önceki denemeler (Çarkçı, Işık Ustası, Halka Çöz, Ebru Ustası) git geçmişinde duruyor.

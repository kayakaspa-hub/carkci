# Takımyıldız

Gece göğünde aynı renkteki yıldızları düz çizgilerle bağladığınız bir bulmaca oyunu.

## Kurallar
- Yalnızca aynı renkteki yıldızlar bağlanır (sürükleyerek ya da iki yıldıza sırayla dokunarak).
- Çizgiler birbirini kesemez ve başka bir yıldızın üzerinden geçemez. Kurala uymayan çizgi reddedilir ve hata sayılır.
- Her rengin bütün yıldızları birbirine bağlanınca bölüm biter.
- Çizgiye dokunmak onu siler. Geri al, baştan ve ipucu düğmeleri vardır.
- Puan: hatasız ve ipucusuz ★★★, en fazla 2 hata ya da ipucu ★★, daha fazlası ★.

## Müzik ve açılış
- `js/muzik.js` bütün müziği WebAudio ile oyunun içinde üretir (ses dosyası yok): sürekli çalan yumuşak bir ambiyans,
  her bağlantıda farklı bir nota, renk tamamlanınca o renge özel akor ve bölüm sonunda kapanış melodisi.
  Notalar pentatonik diziden seçildiği için her zaman uyumludur. Menüden müzik ve sesler ayrı ayrı kapatılabilir.
- Her bölüm uzaktan yakınlaşarak açılır; yıldızlar tek tek belirir. Süre yıldız sayısına göre 1,5–3 saniyedir, dokununca atlanır.

## Bölümler
30 bölümün her biri bir takımyıldızın adını taşır; bölüm bitince o takımyıldızla ilgili kısa bir bilgi gösterilir.
Bölümler `tools/bolum-uret.js` ile üretilir ve her birinin çözülebilir olduğu doğrulanır:

```
node tools/bolum-uret.js
```

Üretici, 3. bölümden itibaren "her rengi en kısa çizgilerle bağlamak" yolunun kesişmeye yol açtığı yerleşimleri seçer;
yani akla ilk gelen bağlantı çoğu zaman işe yaramaz.

## Dosyalar
- `index.html` – ekranlar ve stil
- `js/geometri.js` – kesişme, yıldız engeli ve bağlılık kontrolleri (tarayıcı ve Node ortak)
- `js/bolumler.js` – üretilmiş bölüm verisi
- `js/muzik.js` – müzik ve sesler
- `js/oyun.js` – oyun ekranı, çizim, açılış ve kayıt

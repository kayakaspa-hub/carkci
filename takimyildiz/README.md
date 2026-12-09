# Takımyıldız

Gece göğünde aynı renkteki yıldızları düz çizgilerle bağladığınız bir bulmaca oyunu.

## Kurallar
- Yalnızca aynı renkteki yıldızlar bağlanır (sürükleyerek ya da iki yıldıza sırayla dokunarak).
- Zincirleme bağlama: bağlanan yıldız seçili kalır, bir sonraki yıldıza dokununca o da bağlanır. Renk tamamlanınca ya da boş yere dokununca seçim kalkar.
- Çizgiler birbirini kesemez ve başka bir yıldızın üzerinden geçemez. Kurala uymayan çizgi reddedilir ve hata sayılır.
- Her rengin bütün yıldızları birbirine bağlanınca bölüm biter.
- Çizgiye dokunmak onu siler. Geri al, baştan ve ipucu düğmeleri vardır.
- 31. bölümden itibaren bazı çizgiler baştan çizili gelir (sabit çizgi); silinemez, etrafından dolaşmak gerekir.
- Puan: hatasız ve ipucusuz ★★★, en fazla 2 hata ya da ipucu ★★, daha fazlası ★.

## Müzik ve açılış
- `js/muzik.js` bütün müziği WebAudio ile oyunun içinde üretir (ses dosyası yok): sürekli çalan yumuşak bir ambiyans,
  her bağlantıda farklı bir nota, renk tamamlanınca o renge özel akor ve bölüm sonunda kapanış melodisi.
  Notalar pentatonik diziden seçildiği için her zaman uyumludur. Menüden müzik ve sesler ayrı ayrı kapatılabilir.

## Gök haritası
- Bütün bölümler geniş bir gökyüzüne farklı boyutlarda kümeler olarak dağılır. Kümeler bir sağa bir sola kıvrılan bir yıldız tozu yoluyla sırayla bağlanır;
  1. bölüm haritanın altında, son bölüm en üstte. Gökyüzü koyu lacivert-siyahtır; arkada Samanyolu kuşağı, soluk bulutsular, uzak gökadalar,
  süzülüp belirip sönen küçük yıldızlar ve kayan yıldızlar vardır.
- Bir kümeye dokununca kamera oraya kayar ve bölüm ekranı kaplayana kadar yakınlaşır. Bölüm bitince düğme yoktur: kamera ağır ağır geri çekilir,
  takımyıldızın gerçek (basitleştirilmiş) çizimi, adı ve bilgisi belirir, sonra kamera yol boyunca bir sonraki kümeye süzülüp yeni bölümü başlatır.
  Ekrana dokunmak geçişi hızlandırır.
- Harita parmakla kaydırılır, iki parmakla yakınlaştırılır. Kilitli kümeler sisli ve soluk, sıradaki küme nabız gibi parlar.
- Gerçek takımyıldız çizimleri `js/sekiller.js` dosyasındaki yaklaşık gök koordinatlarından izdüşümle çizilir.

## Bölümler
60 bölümün her biri bir takımyıldızın adını taşır; bölüm bitince o takımyıldızla ilgili kısa bir bilgi gösterilir.
Bölümler `tools/bolum-uret.js` ile üretilir ve her birinin çözülebilir olduğu doğrulanır:

```
node tools/bolum-uret.js
```

31-60. bölümlerde 8 renk ve sabit çizgiler vardır. İlk 30 bölüm, kayıtların bozulmaması için aynı tohumlarla aynen üretilir.

Üretici, 3. bölümden itibaren "her rengi en kısa çizgilerle bağlamak" yolunun kesişmeye yol açtığı yerleşimleri seçer;
yani akla ilk gelen bağlantı çoğu zaman işe yaramaz.

## Dosyalar
- `index.html` – ekranlar ve stil
- `js/geometri.js` – kesişme, yıldız engeli ve bağlılık kontrolleri (tarayıcı ve Node ortak)
- `js/bolumler.js` – üretilmiş bölüm verisi
- `js/muzik.js` – müzik ve sesler
- `js/sekiller.js` – gerçek takımyıldız çizimleri
- `js/oyun.js` – gök haritası, kamera, oyun ekranı ve kayıt

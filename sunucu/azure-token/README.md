# Azure Speech belirteç sunucusu

İngilizce Telaffuz uygulamasının fonem düzeyindeki telaffuz değerlendirmesi (Microsoft Azure Speech, Pronunciation Assessment)
için kısa ömürlü belirteç verir. Azure anahtarı yalnızca bu Worker'ın sırlarında durur; uygulamaya, tarayıcıya ya da depoya girmez.

## Kurulum

1. **Azure:** portal.azure.com → "Speech services" kaynağı oluştur (ücretsiz F0 katmanı yeterli). "Keys and Endpoint" sayfasından
   **Key 1** ve **Location/Region** değerini al (ör. `westeurope`).
2. **Cloudflare:** dash.cloudflare.com → Workers & Pages → Create → Worker → adı `ingilizce-telaffuz-token`.
   "Edit code" ile `worker.js` içeriğini yapıştır → Deploy.
3. Worker → Settings → Variables and Secrets:
   - `AZURE_SPEECH_KEY` (Secret) = Azure Key 1
   - `AZURE_SPEECH_REGION` (Secret ya da Text) = bölge, ör. `westeurope`
4. Worker adresini (ör. `https://ingilizce-telaffuz-token.KULLANICI.workers.dev`) `bak-yaz/js/ayar.js` içindeki
   `tokenAdresi` alanına yaz.

Worker yalnızca `https://kayakaspa-hub.github.io` adresinden gelen isteklere belirteç verir.

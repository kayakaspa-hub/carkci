// İngilizce Telaffuz — Azure Speech belirteç (token) sunucusu (Cloudflare Worker).
// Uygulama Azure anahtarını hiç görmez: bu Worker anahtarla Azure'dan 10 dakikalık kısa ömürlü bir belirteç alır
// ve yalnızca izin verilen adresten (GitHub Pages) gelen isteklere verir.
// Gerekli Worker sırları: AZURE_SPEECH_KEY, AZURE_SPEECH_REGION (ör. westeurope)
// İsteğe bağlı değişken: IZINLI_KAYNAK (varsayılan https://kayakaspa-hub.github.io)

export default {
  async fetch(request, env) {
    const izinli = env.IZINLI_KAYNAK || 'https://kayakaspa-hub.github.io';
    const kaynak = request.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': izinli,
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin',
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (kaynak !== izinli) return new Response('İzin yok', { status: 403, headers: cors });
    if (!env.AZURE_SPEECH_KEY || !env.AZURE_SPEECH_REGION) return new Response('Sunucu ayarlanmamış', { status: 500, headers: cors });

    const yanit = await fetch(`https://${env.AZURE_SPEECH_REGION}.api.cognitive.microsoft.com/sts/v1.0/issueToken`, {
      method: 'POST',
      headers: { 'Ocp-Apim-Subscription-Key': env.AZURE_SPEECH_KEY, 'Content-Length': '0' },
    });
    if (!yanit.ok) return new Response('Azure belirteci alınamadı', { status: 502, headers: cors });
    const token = await yanit.text();
    return new Response(JSON.stringify({ token, region: env.AZURE_SPEECH_REGION }), {
      headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  },
};

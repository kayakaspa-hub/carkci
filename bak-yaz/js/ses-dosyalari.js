// .github/workflows/ingilizce-ses.yml tarafından üretilir: hangi seslerin ses dosyası var.
// Dosyalar ses/us/<kimlik>.mp3 ve ses/uk/<kimlik>.mp3 içindedir (Google Cloud Text-to-Speech ile üretilmiş yapay ses).
// Liste boşken uygulama tek tek sesleri çalmaz ve "ses kaydı hazırlanıyor" yazar.
window.SES_DOSYALARI = { us: [], uk: [] };

#!/usr/bin/env python3
"""index.html'deki CSS/JS bağlantılarına dosya içeriğinden kısa bir sürüm etiketi ekler (?v=abc123).
Böylece telefon tarayıcısı yeni sürümü yayından sonra eski önbellekteki dosyalarla karıştırmaz.
Herhangi bir css/ veya js/ dosyası değişince çalıştır: python3 tools/surum.py"""
import hashlib, os, re
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
yol = os.path.join(KOK, 'index.html')
html = open(yol, encoding='utf-8').read()
def damga(m):
    nitelik, dosya = m.group(1), m.group(2)
    h = hashlib.sha1(open(os.path.join(KOK, dosya), 'rb').read()).hexdigest()[:8]
    return f'{nitelik}="{dosya}?v={h}"'
yeni = re.sub(r'(src|href)="((?:js|css)/[^"?]+)(?:\?v=[0-9a-f]+)?"', damga, html)
open(yol, 'w', encoding='utf-8').write(yeni)
print(len(re.findall(r'\?v=', yeni)), 'bağlantı damgalandı')

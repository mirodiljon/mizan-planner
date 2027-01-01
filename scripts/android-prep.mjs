// cap sync'dan keyin: Android nusxasidagi CSP qatorini olib tashlaydi (Capacitor ko'prigi eski WebView'larda inline skript qo'shadi).
import { readFileSync, writeFileSync } from 'node:fs';
const p = new URL('../android/app/src/main/assets/public/index.html', import.meta.url);
const html = readFileSync(p, 'utf8');
const out = html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\s*/i, '');
writeFileSync(p, out);
console.log(out === html ? 'CSP topilmadi' : 'CSP olib tashlandi');

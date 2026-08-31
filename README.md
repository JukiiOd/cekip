# IP Lookup HTML

Website sederhana berbasis:
- `index.html`
- `style.css`
- `script.js`
- `api/lookup.js` (Vercel Serverless Function)

## Deploy ke Vercel

1. Upload folder ini ke GitHub, atau import langsung ke Vercel.
2. Deploy sebagai project biasa. Tidak perlu framework.
3. Opsional tetapi disarankan: buat Environment Variable:
   `PROXYCHECK_API_KEY=API_KEY_KAMU`
4. Redeploy.

`Cek IP Saya` menggunakan IP publik request yang diterima server.
Input manual melakukan lookup terhadap IP yang dimasukkan.

## Catatan

Geolocation IP merupakan perkiraan lokasi jaringan dan tidak sama dengan GPS.
Status `Bukan Vpn/Proxy` berarti provider tidak mendeteksi indikasi VPN/proxy,
bukan jaminan absolut bahwa koneksi tidak memakai teknologi penyamaran.

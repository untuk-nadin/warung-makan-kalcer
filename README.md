# Website Pesan Makanan (siap Vercel)

Situs statis (HTML/CSS/JS) tanpa build. Pesanan dikirim ke WhatsApp penjual dengan rincian lengkap.

## Ubah data toko & menu
Edit **config.js**: nama toko, alamat, nomor telepon, nomor WhatsApp (format 62…), jam buka, ongkir, dan daftar menu + harga.

## Deploy ke Vercel
**Cara 1 – Tanpa terminal:** unggah folder ini ke GitHub → vercel.com → *Add New Project* → pilih repo → *Deploy*
(Framework Preset: **Other**, Build Command & Output Directory dikosongkan).

**Cara 2 – CLI:**
```
npm i -g vercel
cd warung-online
vercel --prod
```

## Uji lokal
`python3 -m http.server 8000` → buka http://localhost:8000

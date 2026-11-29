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

---
# Panel Admin, Rekap Bulanan & Live Chat (Firebase)

Halaman admin: `https://alamat-anda.vercel.app/admin`

## Setup Firebase (gratis, sekali saja)
1. Buka https://console.firebase.google.com → **Add project** (nama bebas, Analytics boleh dimatikan).
2. **Build → Firestore Database → Create database** (mode *production*, pilih lokasi `asia-southeast2` Jakarta bila ada).
3. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable**.
   Lalu tab **Users → Add user**: isi email & kata sandi admin Anda.
4. **Project settings (ikon roda gigi) → Your apps → ikon web `</>`** → daftarkan app → salin objek `firebaseConfig`
   ke file **firebase-config.js** (ganti semua nilai `ISI_...`).
5. **Firestore → Rules**: salin isi file **firestore.rules**, ganti `GANTI_EMAIL_ADMIN@gmail.com` dengan email admin tadi, klik **Publish**.
6. **Authentication → Settings → Authorized domains → Add domain**: tambahkan domain Vercel Anda (mis. `warung-makan-kalcer.vercel.app`).
7. Komit semua file ke GitHub → Vercel otomatis deploy.

## Cara pakai
- **Pesanan**: pesanan pelanggan masuk otomatis (dengan bunyi notifikasi saat panel terbuka). Ubah status: baru → diproses → dikirim → selesai / batal. Tombol WA menghubungi pelanggan.
- **Rekap Bulanan**: pilih bulan; omzet dihitung dari pesanan berstatus **selesai**. Ada grafik per hari, menu terlaris, dan unduh CSV (bisa dibuka di Excel).
- **Live Chat**: tombol 💬 hijau muncul di pojok kiri bawah situs pelanggan; balas dari tab Live Chat di admin.

Catatan: jika Firebase belum diisi, situs tetap berjalan seperti sebelumnya (pesanan hanya lewat WhatsApp).

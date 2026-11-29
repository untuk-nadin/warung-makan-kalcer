// ====== EDIT FILE INI SAJA untuk mengganti data toko & menu ======
window.TOKO = {
  nama: "Warung makan fiqri",
  tagline: "Masakan rumahan, hangat & halal",
  alamat: "Jl. Balimatraman Rt 005/008 Manggarai Selatan Kec.Tebet",
  telepon: "0881024906829",          // nomor penjual (format lokal)
  whatsapp: "62881024906829",        // nomor WhatsApp format internasional tanpa + / spasi
  jam: "Setiap hari, 08.00 – 21.00 WIB",
  peta: "https://www.google.com/maps/place/Jl.+KH+Abdullah+Syafei+No.3,+RT.6%2FRW.1,+Manggarai+Sel.,+Kec.+Tebet,+Kota+Jakarta+Selatan,+Daerah+Khusus+Ibukota+Jakarta+12860/@-6.2232608,106.8481789,751m/data=!3m2!1e3!4b1!4m6!3m5!1s0x2e69f38e90c76e77:0x7485d3c733ac345f!8m2!3d-6.2232608!4d106.8481789!16s%2Fg%2F11fsmsvp56?entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D",
  ongkir: 0,                     // ongkos kirim (isi 0 jika gratis)
  gratisOngkirMin: 0           // gratis ongkir jika belanja ≥ nilai ini (0 = nonaktif)
};

window.MENU = [
  { id:1,  kategori:"Makanan", nama:"Nasi Goreng Spesial", harga:25000, emoji:"🍛", desc:"Telur, ayam suwir, kerupuk" },
  { id:2,  kategori:"Makanan", nama:"Ayam Bakar Madu",     harga:32000, emoji:"🍗", desc:"Nasi, lalapan, sambal" },
  { id:3,  kategori:"Makanan", nama:"Soto Ayam",           harga:22000, emoji:"🍲", desc:"Kuah bening, bihun, telur" },
  { id:4,  kategori:"Makanan", nama:"Rendang Daging",      harga:38000, emoji:"🥩", desc:"Nasi, daun singkong" },
  { id:5,  kategori:"Makanan", nama:"Mie Goreng Jawa",     harga:23000, emoji:"🍜", desc:"Bakmi, sayur, telur" },
  { id:6,  kategori:"Cemilan", nama:"Pisang Goreng",       harga:12000, emoji:"🍌", desc:"5 potong, taburan keju" },
  { id:7,  kategori:"Cemilan", nama:"Tahu Crispy",         harga:10000, emoji:"🧆", desc:"Sambal kecap" },
  { id:8,  kategori:"Cemilan", nama:"Risoles Mayo",        harga:15000, emoji:"🥟", desc:"3 buah isi ragout" },
  { id:9,  kategori:"Minuman", nama:"Es Teh Manis",        harga:5000,  emoji:"🧋", desc:"Segar & manis" },
  { id:10, kategori:"Minuman", nama:"Es Jeruk Peras",      harga:9000,  emoji:"🍊", desc:"Jeruk asli" },
  { id:11, kategori:"Minuman", nama:"Kopi Susu Gula Aren", harga:16000, emoji:"☕", desc:"Dingin / panas" },
  { id:12, kategori:"Minuman", nama:"Air Mineral",         harga:4000,  emoji:"💧", desc:"600 ml" }
];

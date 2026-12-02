# ScreenFit

Alat bantu sales dan teknisi untuk membuat gambaran kasar videowall LCD dan videotron pada foto ruangan. Fase 1 menyediakan fondasi aplikasi dan kalibrasi perspektif.

## Menjalankan aplikasi

```bash
npm install
npm run dev
npm run test
npm run build
```

Fase 1 tidak memerlukan kredensial backend. Salin `.env.example` menjadi `.env` jika integrasi backend diterapkan kelak.

## Kalibrasi

Unggah foto, tandai empat sudut bidang dinding searah jarum jam mulai kiri atas, lalu masukkan lebar dan tinggi sebenarnya dalam cm. Pegangan dapat digeser dengan mouse atau sentuhan; kontrol zoom membantu penyesuaian. Overlay produk mengikuti perspektif bidang dinding dan dapat dipindah di dalam batas dinding.

Hasil hanya gambaran kasar. Akurasi bergantung pada sudut foto dan ukuran referensi yang diinput. Sebaiknya foto diambil sejajar dinding.

## Keputusan Desain

- Foto diperkecil agar sisi terpanjang maksimum 2000 px untuk menjaga performa ponsel.
- Titik disimpan dalam urutan kiri atas, kanan atas, kanan bawah, kiri bawah; segi empat cekung, kolinear, atau salah urut ditolak.
- `src/data/products.json` memuat nilai placeholder untuk LCD 55 inci dan LED cabinet 500 × 500 mm. Ganti seluruh spesifikasi dengan data produk asli sebelum digunakan.
- State editor dan satu placement aktif disimpan di memori browser; penyimpanan persisten, auth, dan export belum diterapkan.
- Jarak pandang adalah estimasi berbasis pixel pitch: minimum 1× pitch dan nyaman 2,5–4× pitch; koefisien ada di `src/lib/specs/common.ts`.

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
- Di mode lokal, proyek disimpan di localStorage; dengan Supabase terkonfigurasi, aplikasi memakai Auth, database, dan Storage. Ikuti panduan konfigurasi sebelum menyalakan backend.
- Jarak pandang adalah estimasi berbasis pixel pitch: minimum 1× pitch dan nyaman 2,5–4× pitch; koefisien ada di `src/lib/specs/common.ts`.

## Fase 3: akun dan penyimpanan

Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dari project Supabase, lalu jalankan migrasi `supabase/migrations/202612020001_initial_schema.sql`. Buat akun melalui halaman login. Untuk memberi akses admin, ubah `profiles.role` menjadi `admin` melalui SQL Editor Supabase; jangan berikan hak tersebut dari client.

Tanpa konfigurasi Supabase, proyek disimpan di localStorage browser. PDF dibuka sebagai halaman siap-cetak, lalu pilih opsi Simpan sebagai PDF dari dialog cetak. PWA memakai manifest dan service worker ringan tanpa plugin build tambahan. Verifikasi isolasi RLS dua user memerlukan project Supabase aktif.

## Keputusan desain (Fase 3)

- Untuk menghindari dependensi tambahan saat registry npm tidak tersedia, ekspor PDF memakai dialog print bawaan browser dan PWA memakai service worker native.
- Foto proyek disimpan sebagai data URL di localStorage pada mode lokal; gunakan Supabase Storage untuk sinkronisasi akun.

Panduan konfigurasi backend tersedia di [doct/konfigurasi-supabase.md](doct/konfigurasi-supabase.md).

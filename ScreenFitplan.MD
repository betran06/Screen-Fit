# ScreenFit - Project Plan (untuk AI Agent)

> Dokumen ini adalah instruksi kerja untuk AI agent (Claude Code, Cursor, dll).
> Kerjakan **per fase, berurutan**. Jangan lompat fase. Setelah tiap fase selesai, jalankan checklist "Definition of Done" fase tersebut sebelum lanjut.

---

## 0. Aturan untuk Agent

1. Baca seluruh dokumen ini sebelum menulis kode.
2. Kerjakan satu fase pada satu waktu. Berhenti di akhir fase dan laporkan ringkasan: file yang dibuat, cara menjalankan, dan hal yang belum selesai.
3. Jangan menambah library di luar daftar tech stack tanpa alasan jelas. Jika perlu, sebutkan alasannya.
4. Semua kode memakai **TypeScript strict**. Tidak boleh `any` kecuali terpaksa dan diberi komentar.
5. Semua rumus perhitungan (geometri dan spesifikasi) harus berupa **pure function** di `src/lib/` dan **wajib punya unit test** (Vitest).
6. Jangan menaruh secret di client. Gunakan `.env` dengan prefix `VITE_` dan sediakan `.env.example`.
7. Bahasa antarmuka aplikasi: **Bahasa Indonesia**. Nama variabel, fungsi, dan komentar kode: **Bahasa Inggris**.
8. Jika ada keputusan ambigu, pilih opsi paling sederhana yang sesuai MVP dan catat di `README.md` bagian "Keputusan Desain".
9. Jangan membangun fitur dari bagian "Di Luar Scope MVP".

---

## 1. Konsep Produk

**Nama:** ScreenFit

**Tujuan:** Alat bantu sales dan teknisi untuk membuat **gambaran kasar** videowall (LCD) dan videotron (LED) pada foto ruangan client, sebelum masuk ke desain 3D yang lebih kompleks.

**Pengguna:** Sales dan teknisi (sering memakai ponsel di lapangan).

**Alur utama (MVP):**

1. Upload foto ruangan (kamera atau galeri).
2. Kalibrasi skala: user menandai 4 titik sudut bidang dinding pada foto, lalu mengisi ukuran asli dinding (lebar x tinggi).
3. Pilih produk dari katalog (videowall atau videotron).
4. Atur konfigurasi (jumlah kolom x baris modul). Ukuran total dihitung otomatis dari ukuran modul.
5. Posisikan produk pada dinding. Produk ditampilkan dengan perspektif sesuai dinding, bisa digeser, dan ukurannya mengikuti kelipatan modul.
6. Panel spesifikasi otomatis: dimensi total, resolusi, jumlah modul, berat, daya, jarak pandang.
7. Export hasil sebagai PNG atau PDF (foto overlay + spesifikasi).

**Di Luar Scope MVP (jangan dikerjakan):** desain 3D, deteksi dinding otomatis (AI), AR real-time, penawaran harga otomatis, konten video di layar.

**Batasan yang harus ditampilkan ke user:** hasil hanya gambaran kasar. Akurasi bergantung pada sudut foto dan ukuran referensi yang diinput. Sarankan foto diambil sejajar dinding. Tampilkan disclaimer ini di halaman editor dan di hasil export.

---

## 2. Tech Stack

| Bagian | Pilihan |
|---|---|
| Build tool | Vite |
| Framework | React 18 + TypeScript (strict) |
| Routing | React Router v6 |
| UI | Tailwind CSS + shadcn/ui |
| Canvas editor | react-konva (Konva.js) |
| Perspektif | Homography (implementasi sendiri, DLT) |
| State | Zustand |
| Data fetching | TanStack Query (opsional, hanya jika memakai Supabase) |
| Database, Auth, Storage | Supabase (ditambahkan di Fase 3) |
| Export | jsPDF + html-to-image |
| PWA | vite-plugin-pwa |
| Testing | Vitest |
| Deploy | Vercel / Netlify / Cloudflare Pages (static, dengan SPA fallback) |

**Strategi bertahap:** Fase 1 sampai 2 berjalan **tanpa backend** (data produk dari `products.json`, project disimpan di memori atau localStorage). Supabase baru dipasang di Fase 3.

---

## 3. Struktur Folder Target

```
screenfit/
├── public/
│   ├── products/              # gambar mockup produk
│   └── icons/                 # ikon PWA
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── routes/
│   │   ├── index.tsx          # definisi router
│   │   ├── LoginPage.tsx
│   │   ├── ProjectListPage.tsx
│   │   ├── EditorPage.tsx     # /projects/:id
│   │   └── CatalogPage.tsx
│   ├── components/
│   │   ├── editor/
│   │   │   ├── EditorCanvas.tsx
│   │   │   ├── CalibrationStep.tsx
│   │   │   ├── ProductOverlay.tsx
│   │   │   ├── Toolbar.tsx
│   │   │   └── SpecPanel.tsx
│   │   ├── catalog/
│   │   ├── layout/
│   │   │   └── AppShell.tsx
│   │   └── ui/                # komponen shadcn
│   ├── lib/
│   │   ├── geometry/
│   │   │   ├── homography.ts
│   │   │   └── scale.ts
│   │   ├── specs/
│   │   │   ├── videowall.ts
│   │   │   └── videotron.ts
│   │   ├── export/
│   │   │   ├── toPng.ts
│   │   │   └── toPdf.ts
│   │   ├── supabase/
│   │   │   └── client.ts
│   │   └── utils.ts
│   ├── hooks/
│   ├── store/
│   │   └── editorStore.ts
│   ├── data/
│   │   └── products.json
│   ├── types/
│   │   ├── product.ts
│   │   └── project.ts
│   ├── index.css
│   └── vite-env.d.ts
├── supabase/
│   └── migrations/
├── tests/
│   ├── homography.test.ts
│   └── specs.test.ts
├── index.html
├── vite.config.ts             # alias @/, plugin PWA, config Vitest
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.js
├── components.json
├── .env.example
├── package.json
└── README.md
```

Aturan struktur:
- Alias `@/` mengarah ke `src/` (atur di `vite.config.ts` dan `tsconfig.json`).
- `EditorPage` di-import dengan `React.lazy` agar Konva dan jsPDF tidak memperlambat halaman lain.
- Halaman yang butuh login dibungkus `ProtectedRoute` (mulai Fase 3).

---

## 4. Model Data

```ts
// src/types/product.ts
export type ProductType = 'videowall' | 'videotron';

export interface Product {
  id: string;
  type: ProductType;
  name: string;
  moduleWidthMm: number;     // dimensi luar modul, sudah termasuk bezel/frame
  moduleHeightMm: number;
  bezelMm?: number;          // khusus videowall: lebar bezel antar panel (info saja)
  pixelPitchMm?: number;     // khusus videotron
  moduleResolution: { w: number; h: number };
  weightKg: number;          // per modul
  powerW: number;            // daya maksimum per modul
  imageUrl?: string;
}

// src/types/project.ts
export interface Point { x: number; y: number }

export interface Placement {
  id: string;
  productId: string;
  cols: number;
  rows: number;
  // posisi pojok kiri-atas produk pada koordinat dinding (cm)
  positionCm: { x: number; y: number };
}

export interface Project {
  id: string;
  name: string;
  client?: string;
  photoUrl: string;          // object URL / URL storage
  wallCorners: [Point, Point, Point, Point]; // piksel foto: kiri-atas, kanan-atas, kanan-bawah, kiri-bawah
  wallSizeCm: { width: number; height: number };
  placements: Placement[];
  createdBy?: string;
  updatedAt: string;
}
```

---

## 5. Rumus yang Harus Diimplementasikan

Semua satuan internal: **milimeter** untuk produk, **sentimeter** untuk dinding. Buat helper konversi di `lib/geometry/scale.ts`.

### 5.1 Spesifikasi (videowall dan videotron)

Untuk konfigurasi `cols x rows`, `n = cols * rows`:

- Lebar total (mm) = `cols * moduleWidthMm`
- Tinggi total (mm) = `rows * moduleHeightMm`
- Resolusi total = `(cols * moduleResolution.w) x (rows * moduleResolution.h)`
- Jumlah modul = `n`
- Berat total (kg) = `n * weightKg`
- Daya maksimum (W) = `n * powerW`
- Luas (m2) = lebar total (m) * tinggi total (m)
- Rasio aspek = lebar total / tinggi total

**Jarak pandang (heuristik, konfigurasi di satu konstanta agar mudah diubah):**
- Pixel pitch efektif videowall (mm) = `moduleWidthMm / moduleResolution.w` (perkiraan, abaikan bezel)
- Jarak pandang minimum (m) ≈ `pixelPitchMm` (aturan 1 mm = 1 m)
- Jarak pandang nyaman (m) ≈ `pixelPitchMm * 2.5` sampai `pixelPitchMm * 4`
- Tampilkan sebagai rentang dan beri label "perkiraan".

### 5.2 Validasi

- Produk tidak boleh melewati batas dinding. Jika total ukuran lebih besar dari dinding, tampilkan peringatan dan jangan crash.
- `cols` dan `rows` bilangan bulat >= 1.
- Ukuran dinding > 0.

### 5.3 Homography (`lib/geometry/homography.ts`)

Tujuan: memetakan **koordinat dinding (cm)** ke **koordinat piksel foto**.

- Titik sumber: persegi panjang dinding `(0,0), (W,0), (W,H), (0,H)` dalam cm.
- Titik tujuan: 4 `wallCorners` pada foto (piksel).
- Hitung matriks 3x3 `H` dengan metode DLT (selesaikan sistem linear 8x8, `h33 = 1`). Implementasi sendiri tanpa library berat.
- Fungsi yang harus ada:
  - `computeHomography(src: Point[], dst: Point[]): Matrix3`
  - `applyHomography(H: Matrix3, p: Point): Point`
  - `invertHomography(H: Matrix3): Matrix3` (untuk drag di foto -> koordinat dinding)
- Untuk menggambar produk: ambil 4 pojok persegi produk dalam cm, proyeksikan dengan `applyHomography`, lalu gambar sebagai polygon (`Konva.Line` tertutup). Garis grid modul digambar dengan cara yang sama (proyeksikan tiap titik garis).
- Edge case: 4 titik kolinear atau urutan salah harus terdeteksi dan menampilkan error yang jelas.

---

## 6. Roadmap dan Task untuk Agent

### Fase 0 - Persiapan Data (manual oleh user)
Agent hanya menyiapkan **template** `src/data/products.json` berisi 2 produk contoh (1 videowall LCD 55", 1 videotron LED cabinet 500x500 mm) dengan nilai placeholder yang diberi komentar di README bahwa harus diganti dengan data asli.

### Fase 1 - Fondasi dan Kalibrasi

**Tasks:**
1. Inisialisasi project Vite + React + TypeScript, pasang dependency, atur alias `@/`, Tailwind, shadcn/ui, Vitest.
2. Buat router dengan halaman placeholder (`/projects`, `/projects/:id`, `/catalog`). `EditorPage` memakai `React.lazy`.
3. Buat `editorStore` (Zustand): foto, wallCorners, wallSizeCm, placements, produk terpilih, langkah aktif.
4. Implementasi upload foto (file input, mendukung kamera di ponsel via `accept="image/*"`).
5. Implementasi `CalibrationStep`: user klik 4 titik di foto, titik bisa digeser (ada zoom/pan), lalu mengisi lebar dan tinggi dinding (cm).
6. Implementasi `homography.ts` + `scale.ts` beserta test.
7. Di `EditorCanvas`, tampilkan foto dan overlay **kotak sederhana** berukuran sesuai input (cm) dengan perspektif benar.

**Definition of Done:**
- [x] `npm run dev`, `npm run build`, `npm run test` semua berhasil.
- [x] Kotak 100 x 50 cm pada dinding terkalibrasi tampil dengan perspektif yang sesuai dinding.
- [x] Test homography lulus: titik sudut dinding terpetakan tepat ke 4 titik foto, dan `invert(apply(p)) ≈ p`.
- [x] Bisa dipakai di layar ponsel (responsif, touch untuk titik kalibrasi).

### Fase 2 - Katalog, Konfigurasi, dan Spesifikasi

**Tasks:**
1. Implementasi `lib/specs/videowall.ts` dan `videotron.ts` sesuai bagian 5, beserta test dengan beberapa kasus (3x3, 1x1, 4x2, dan input tidak valid).
2. Halaman/komponen katalog: pilih produk dari `products.json`.
3. Kontrol konfigurasi `cols x rows` dan ukuran produk mengikuti kelipatan modul.
4. `ProductOverlay`: gambar produk dengan perspektif, grid modul terlihat, bisa digeser (drag di foto -> konversi ke koordinat dinding via inverse homography), dibatasi agar tidak keluar dinding.
5. `SpecPanel`: tampilkan seluruh spesifikasi dari bagian 5.1, termasuk peringatan jika melebihi dinding.
6. Dukungan lebih dari satu placement (opsional, jika tidak rumit; jika rumit, cukup satu placement dulu).

**Definition of Done:**
- [x] Mengubah `cols/rows` langsung memperbarui overlay dan panel spesifikasi.
- [x] Semua nilai spesifikasi cocok dengan perhitungan manual pada test.
- [x] Produk tidak bisa keluar dari batas dinding.

### Fase 3 - Export, Penyimpanan, Login

**Tasks:**
1. `toPng.ts`: export canvas (foto + overlay + disclaimer) ke PNG.
2. `toPdf.ts`: PDF 1 halaman berisi gambar hasil, nama project/client, tabel spesifikasi, tanggal, dan disclaimer.
3. Simpan project: mulai dari localStorage, lalu pindah ke Supabase (tabel `projects`, `products`, bucket storage untuk foto).
4. Supabase Auth (email/password), `ProtectedRoute`, Row Level Security agar user hanya melihat project miliknya.
5. Halaman daftar project (buka, duplikat, hapus).
6. Migrasi SQL di `supabase/migrations/`.
7. Katalog produk bisa dikelola (tambah/ubah) oleh user dengan role admin.
8. Konfigurasi PWA (`vite-plugin-pwa`), manifest, dan ikon.

**Definition of Done:**
- [ ] PNG dan PDF terunduh dan terbaca dengan benar, termasuk di ponsel.
- [x] Project tersimpan di localStorage dan bisa dibuka kembali dengan hasil yang sama (unit test repository).
- [ ] RLS teruji: user A tidak bisa membaca project user B.
- [ ] Aplikasi bisa di-install sebagai PWA (manifest, ikon, dan service worker native; perlu verifikasi instalasi di browser/perangkat).

### Fase 4 - Uji dan Poles

**Tasks:**
1. Uji dengan foto ruangan nyata dari sales/teknisi, catat selisih ukuran terhadap ukuran sebenarnya.
2. Perbaiki UX: panduan singkat pengambilan foto, tooltip kalibrasi, undo/redo sederhana.
3. Optimasi ukuran bundle (cek `vite build --report` atau analyzer) dan performa di ponsel.
4. Lengkapi `README.md`: cara setup, env, deploy, keputusan desain.

**Definition of Done:**
- [ ] Alur lengkap (foto -> kalibrasi -> produk -> export) bisa diselesaikan dalam kurang dari 3 menit oleh pengguna baru.
- [ ] README cukup untuk orang lain menjalankan project dari nol.

---

## 7. Environment Variable

`.env.example`:

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Akses lewat `import.meta.env`. Jangan pernah commit `.env`.

---

## 8. Perintah Setup Awal

```bash
npm create vite@latest screenfit -- --template react-ts
cd screenfit
npm i react-router-dom zustand react-konva konva jspdf html-to-image
npm i -D tailwindcss postcss autoprefixer vitest vite-plugin-pwa
# Fase 3:
npm i @supabase/supabase-js @tanstack/react-query
```

Lalu inisialisasi shadcn/ui sesuai dokumentasi resminya untuk Vite.

---

## 9. Risiko dan Mitigasi

| Risiko | Mitigasi |
|---|---|
| Akurasi skala dari foto 2D | Panduan foto, input referensi jelas, disclaimer di UI dan export |
| Perspektif tidak natural | Titik sudut bisa digeser halus dengan zoom, validasi urutan titik |
| Data produk tidak lengkap | Mulai dari 3-5 produk yang paling sering dijual, katalog bisa diedit |
| Performa canvas di ponsel | Batasi resolusi foto saat dimuat (misalnya sisi terpanjang 2000 px), lazy load editor |

---

## 10. Prompt Awal yang Disarankan untuk Agent

> Baca `ScreenFitplan.MD` sepenuhnya. Kerjakan **Fase 1** saja sesuai bagian 6, ikuti aturan di bagian 0, struktur folder di bagian 3, dan rumus di bagian 5. Setelah selesai, jalankan test dan build, lalu laporkan hasilnya beserta status checklist Definition of Done Fase 1. Jangan lanjut ke Fase 2 sebelum saya konfirmasi.

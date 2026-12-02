# Konfigurasi Supabase untuk ScreenFit

Panduan ini menghubungkan aplikasi ScreenFit ke project Supabase yang Anda miliki. Project Supabase, kredensial, dan pengujian akun harus disiapkan oleh pemilik project. Jangan kirim API key rahasia melalui chat atau commit ke Git.

## 1. Buat project dan ambil kredensial

1. Buat project baru di Dashboard Supabase dan tunggu sampai database siap.
2. Buka **Project Settings / API Keys** (atau dialog **Connect**) dan salin **Project URL** serta **Publishable key** (`sb_publishable_...`).
3. Di root repo, salin `.env.example` menjadi `.env`, lalu isi:

```dotenv
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
```

4. Simpan `.env`, hentikan lalu jalankan ulang `npm run dev` agar Vite membaca environment baru.

Jangan pernah gunakan `service_role` atau secret key pada variabel `VITE_*`. Variabel Vite dikirim ke browser; secret key melewati RLS dan dapat membuka seluruh data project.

## 2. Terapkan skema database dan Storage

Untuk setup awal repo ini, jalur paling sederhana adalah menjalankan migrasi satu kali melalui SQL Editor:

1. Buka **SQL Editor** di Dashboard Supabase dan buat query baru.
2. Buka `supabase/migrations/202612020001_initial_schema.sql` dari repo, salin seluruh isinya ke editor, lalu jalankan.
3. Pastikan query selesai tanpa error.

Untuk project yang migrasi awalnya sudah pernah dijalankan tetapi mendapat HTTP 403, jalankan juga migrasi tambahan `supabase/migrations/202612020002_authenticated_table_grants.sql` melalui SQL Editor. Migrasi ini hanya memberi privilege tabel minimum kepada role `authenticated`; RLS dan policy pemilik/admin tetap membatasi baris yang dapat diakses. Perintah GRANT dapat dijalankan ulang dengan aman dan tidak membuat policy duplikat.

Migrasi membuat tabel `profiles`, `products`, dan `projects`; trigger pembuatan profil; kebijakan RLS; bucket foto privat `project-photos`; kebijakan akses foto per user; serta dua produk contoh. Bucket membatasi ukuran file 20 MB dan tipe JPEG, PNG, atau WebP.

Jalankan migrasi hanya sekali pada project baru. Jika eksekusi gagal di tengah jalan, periksa error dan objek yang sudah terbentuk sebelum mencoba lagi karena beberapa `CREATE POLICY` tidak idempotent. Eksekusi melalui SQL Editor tidak mencatat migrasi ke history Supabase CLI. Jika project akan dikelola melalui CLI/CI, siapkan dan tautkan Supabase CLI terlebih dulu, lalu gunakan alur migration resmi secara konsisten.

## 3. Aktifkan Auth email/password

1. Pastikan provider **Email** aktif pada pengaturan Auth project.
2. Pada konfigurasi URL Auth, set **Site URL** ke alamat lokal Vite, biasanya `http://localhost:5173`, dan tambahkan URL itu ke daftar redirect yang diizinkan. Ganti/tambahkan URL deployment saat aplikasi dipasang di hosting.
3. Biarkan konfirmasi email aktif untuk penggunaan normal. Buat akun melalui halaman `/register` atau pilih Daftar pada `/login`; setelah mendaftar, buka email konfirmasi sebelum mencoba masuk. Untuk tes lokal sementara, konfirmasi email dapat dimatikan dari pengaturan provider, tetapi aktifkan kembali sebelum penggunaan nyata.

## 4. Berikan role admin

Role default semua akun baru adalah `member`. Setelah akun admin didaftarkan, ambil UUID user dari halaman daftar users di Dashboard, lalu jalankan di SQL Editor dengan UUID aktual:

```sql
update public.profiles
set role = 'admin'
where id = '<UUID_USER_ADMIN>';
```

Masuk ulang ke ScreenFit. Link **Admin** muncul pada navigasi untuk akun dengan role `admin`. Jangan membuat fitur client yang dapat menaikkan role; perubahan role hanya dilakukan oleh administrator database.

## 5. Verifikasi koneksi dan RLS

1. Jalankan `npm run dev`, masuk dengan akun, dan pastikan katalog memuat produk contoh.
2. Buat proyek dengan foto, simpan, muat ulang halaman, lalu buka proyek tersebut dari daftar proyek.
3. Daftarkan dua akun terpisah, **A** dan **B**. Buat satu proyek sebagai A dan catat ID/namanya.
4. Keluar, masuk sebagai B, lalu pastikan proyek A tidak muncul di daftar dan membuka URL proyek A tidak menampilkan datanya.
5. Kembali sebagai A dan pastikan proyek masih ada. Ulangi tes untuk file foto bila menguji Storage.

RLS membatasi tabel proyek berdasarkan `user_id = auth.uid()`. Respons kosong saat user B mencari proyek A adalah hasil yang diharapkan; jangan mengandalkan UI saja untuk keamanan, karena kontrol utama tetap kebijakan database.

## Pemecahan masalah

- **Aplikasi menyebut Supabase belum dikonfigurasi:** pastikan `.env` ada di root, `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY` tepat dan tidak kosong, lalu restart Vite.
- **Invalid API key/JWT:** pastikan URL dan API key berasal dari project Supabase yang sama. Gunakan `sb_publishable_...` atau legacy anon key; jangan gunakan `service_role` atau secret key di browser.
- **Login gagal setelah daftar:** cek status konfirmasi email, Site URL, redirect allow-list, email/password, dan pesan error dari Supabase.
- **Tabel/bucket tidak ditemukan:** pastikan seluruh migrasi berhasil dijalankan pada project yang URL-nya sama dengan `.env`.
- **Produk tidak bisa dikelola:** pastikan UUID akun sudah diberi role `admin`, kemudian keluar dan masuk kembali.
- **Foto gagal disimpan/dibuka:** pastikan bucket `project-photos` privat dan kebijakan Storage dari migrasi sudah aktif.

## Studi kasus: HTTP 403 setelah login

Kasus ini berguna saat aplikasi berhasil mendaftar dan login, trigger membuat baris profil, tetapi request REST untuk `profiles` atau `projects` gagal setelah autentikasi.

### Gejala

Contoh respons API:

```json
{
  "code": "42501",
  "hint": "Grant the required privileges to the current role with: GRANT SELECT ON public.profiles TO authenticated;",
  "message": "permission denied for table profiles"
}
```

Request proyek dapat menunjukkan pesan serupa untuk `public.projects`. Error ini menunjukkan privilege tabel PostgreSQL belum diberikan ke role API `authenticated`. Policy RLS tidak memberikan privilege tabel; keduanya harus aktif: GRANT mengizinkan operasi pada tabel, lalu RLS menentukan baris mana yang boleh diakses.

### Perbaikan grant

Pastikan SQL Editor terhubung ke project yang sama dengan `VITE_SUPABASE_URL`, kemudian jalankan:

```sql
grant usage on schema public to authenticated;
grant select on table public.profiles to authenticated;
grant select, insert, update, delete on table public.projects to authenticated;
grant select, insert, update, delete on table public.products to authenticated;
```

SQL ini juga tersedia sebagai `supabase/migrations/202612020002_authenticated_table_grants.sql`. `GRANT` dapat dijalankan berulang tanpa membuat policy duplikat atau menonaktifkan RLS.

Verifikasi privilege yang efektif:

```sql
select table_name, privilege_type
from information_schema.role_table_grants
where grantee = 'authenticated'
  and table_schema = 'public'
  and table_name in ('profiles', 'projects', 'products')
order by table_name, privilege_type;
```


Seharusnya terdapat `SELECT` untuk `profiles`, dan `SELECT`, `INSERT`, `UPDATE`, `DELETE` untuk `projects` serta `products`. Jika hasilnya kosong setelah GRANT, periksa kembali project/database yang dipilih di Dashboard.

### Periksa autentikasi dan RLS

- Setelah login, request REST yang membutuhkan user harus membawa `apikey` berisi publishable/anon key project dan `Authorization: Bearer <access_token_user>`.
- `42501` dengan pesan `permission denied for table ...` mengarah ke privilege PostgreSQL. Jangan mengatasi error ini dengan menonaktifkan RLS atau memberi key `service_role` kepada frontend.
- Policy proyek ScreenFit membatasi `SELECT`, `INSERT`, `UPDATE`, dan `DELETE` menggunakan `user_id = auth.uid()`. Karena itu grant CRUD tidak berarti user dapat mengakses proyek orang lain.
- Policy profil hanya mengizinkan user membaca profilnya sendiri (`id = auth.uid()`). Policy produk mengizinkan semua user terautentikasi membaca katalog, sedangkan perubahan dibatasi untuk role `admin`.

### Error `user_not_found`

Jika Auth mengembalikan `User from sub claim in JWT does not exist`, access token mengacu pada UUID user (`sub`) yang tidak ditemukan pada project yang menerima token. Periksa hal berikut:

1. Pastikan `VITE_SUPABASE_URL` dan API key berasal dari project yang sama.
2. Hapus entri `screenfit-auth-session` dari Local Storage browser untuk membuang sesi lama, lalu login ulang.
3. Pastikan user masih ada pada **Authentication / Users** di project tersebut. Jika user memang dihapus, daftarkan kembali.
4. Jangan menyalin atau membagikan access token, refresh token, publishable key, maupun secret key untuk debugging.

Client ScreenFit menyimpan sesi di Local Storage. Jika session tidak valid, login ulang akan memperoleh access token baru. Request data tidak boleh menggunakan anon key sebagai token Bearer pengganti access token user.

### Pelajaran debugging

Pisahkan empat lapisan saat menelusuri kegagalan: project URL/key, session/JWT user, privilege SQL `GRANT`, dan policy RLS. Periksa pesan JSON beserta `code`, `message`, dan `hint` sebelum mengubah database; pertahankan RLS dan ubah hanya lapisan yang terbukti bermasalah.
## Referensi resmi

- [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)
- [Database migrations dan Supabase CLI](https://supabase.com/docs/guides/local-development/database-migrations)
- [Password-based Auth](https://supabase.com/docs/guides/auth/passwords)
- [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Pengujian kebijakan RLS dengan pgTAP](https://supabase.com/docs/guides/database/postgres/testing-row-level-security)
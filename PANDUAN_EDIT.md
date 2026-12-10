# Panduan Mengisi Data & Foto Undangan Digital

Undangan ini sudah siap pakai dengan tema **Biru Denim, Soft Pink, dan Abu Silver** serta pembuka **3D Pepohonan & Dedaunan** yang interaktif.

## 1. Memasukkan Foto
Masukkan foto-foto ke dalam folder `assets/photos/` dengan nama file berikut (atau sesuaikan di `data.js`):
- `bride.jpg` — Foto Mempelai Wanita (saudara perempuan Anda)
- `groom.jpg` — Foto Mempelai Pria
- `gallery-1.jpg` s/d `gallery-6.jpg` — Foto-foto galeri / prewedding

## 2. Memasukkan Musik Latar (Opsional)
- Taruh file lagu berformat `.mp3` ke dalam folder `assets/music/` dengan nama `wedding-music.mp3`.
- Jika belum ada file MP3, undangan tetap akan memutar melodi lembut otomatis saat tombol **Buka Undangan** diklik.

## 3. Mengubah Data Mempelai, Tanggal, Lokasi & Rekening
Buka file **`data.js`** menggunakan Notepad / VS Code, lalu ubah:
- `bride` & `groom`: Nama lengkap, nama panggilan, nama orang tua, akun Instagram.
- `events`: Tanggal target countdown (`countdownTarget`), waktu & lokasi **Akad Nikah** dan **Resepsi**, serta link Google Maps.
- `loveStory`: Cerita perjalanan cinta (tahun, judul, deskripsi).
- `gifts`: Nomor rekening bank / e-wallet untuk Amplop Digital.

## 4. Mengirim Link ke Tamu Spesifik
Tambahkan `?to=Nama+Tamu` di akhir URL undangan agar nama tamu muncul otomatis di layar pembuka 3D!
Contoh:
- `https://domain-anda.com/?to=Bapak+Ahmad+dan+Keluarga`
- `https://domain-anda.com/?to=Nadia+Putri`

## 5. Agar Preview Gambar Muncul Saat Share di WhatsApp
1. Undangan harus sudah di-*upload* ke hosting HTTPS publik (misalnya Vercel, Netlify, GitHub Pages, atau Cloudflare Pages) karena WhatsApp tidak bisa membaca link `localhost`.
2. Buka `index.html`, lalu ganti `https://DOMAIN-ANDA.com/` pada tag `og:url`, `og:image`, `og:image:secure_url`, dan `twitter:image` dengan alamat website asli Anda (tetap arahkan ke `og-preview.jpg`, versi ringan dari `awal.png` agar cepat terbaca WhatsApp).


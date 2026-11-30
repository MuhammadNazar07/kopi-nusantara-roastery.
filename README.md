# Ruang Analisis Sepak Bola — Dashboard Statistik

Dashboard ini menampilkan jadwal/hasil, klasemen, dan lima pertandingan terakhir klub. Tidak membuat prediksi atau rekomendasi taruhan.

## Kenapa perlu backend kecil?
GitHub Pages hanya meng-host file statis. API token tidak aman jika diletakkan di `app.js`, karena file JavaScript dapat dilihat publik. Karena itu frontend tetap di GitHub Pages, sedangkan `worker.js` menjadi perantara aman di Cloudflare Workers.

## 1. Dapatkan akses API
1. Buat akun di https://www.football-data.org/ dan periksa kompetisi serta batas paket yang tersedia.
2. Salin API token dari akun. Jangan kirim token ke siapa pun dan jangan masukkan ke repository.

## 2. Pasang backend Cloudflare Worker
1. Masuk ke https://dash.cloudflare.com/ lalu buka Workers & Pages.
2. Buat Worker baru.
3. Salin isi file `worker.js` ke editor Worker, lalu deploy.
4. Di pengaturan Worker, buka Variables and Secrets. Tambahkan Secret bernama `FOOTBALL_DATA_TOKEN` dan isi dengan token API.
5. Tambahkan Variable bernama `ALLOWED_ORIGIN` dengan origin GitHub Pages kamu, misalnya `https://username.github.io` (tanpa path repository).
6. Simpan dan deploy ulang bila diminta.
7. Salin URL Worker, misalnya `https://nama-worker.nama-akun.workers.dev`.

Worker ini hanya meneruskan tiga jenis endpoint yang dibutuhkan dashboard. CORS dibatasi ke origin yang kamu isi pada `ALLOWED_ORIGIN` dan metode GET/OPTIONS.

## 3. Hubungkan frontend
1. Buka `app.js`.
2. Ganti nilai `API_BASE_URL` dengan URL Worker milikmu, tanpa garis miring di akhir.
3. Simpan perubahan.

## 4. Upload ke GitHub Pages
Upload `index.html`, `style.css`, dan `app.js` ke repository GitHub pada folder sumber Pages yang sama. `worker.js` dan README boleh disimpan di folder terpisah atau repository privat; jangan pernah mengunggah token.

Aktifkan/cek publikasi melalui Settings → Pages. GitHub Pages mencari `index.html` di root folder sumber publikasi. Setelah deploy, buka URL situsmu.

## 5. Uji
- Pilih kompetisi dan klik Perbarui data.
- Untuk riwayat klub, masukkan ID klub yang valid pada kolom Performa lima pertandingan klub.
- Jika muncul 403, periksa akses kompetisi pada paket API. Jika 429, batas permintaan API mungkin tercapai. Jika error CORS, sesuaikan `Access-Control-Allow-Origin` pada Worker.

## Catatan
- Kode memakai endpoint football-data.org v4: `/competitions/{code}/matches`, `/competitions/{code}/standings`, dan `/teams/{id}/matches`.
- Cakupan data, detail statistik, dan frekuensi pembaruan mengikuti paket penyedia API.
- Jangan menaruh API token pada HTML, CSS, JavaScript frontend, atau repository publik.

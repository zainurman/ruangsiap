# RuangSiap

Aplikasi statis untuk mencatat temuan inspeksi satu rumah dan mencetak laporan untuk developer. Dibuat dengan HTML, CSS, dan JavaScript tanpa proses build atau layanan backend.

## Upload ke GitHub dan aktifkan GitHub Pages

Cara paling mudah adalah mengunggah file lewat website GitHub:

1. Masuk ke [github.com](https://github.com) atau buat akun jika belum punya.
2. Klik tombol **+** di kanan atas, lalu pilih **New repository**.
3. Isi nama repository, misalnya `ruangsiap`, pilih **Public**, lalu klik **Create repository**.
4. Di halaman repository, pilih **Add file → Upload files**.
5. Dari komputer, unggah empat file proyek: `index.html`, `styles.css`, `app.js`, dan `README.md`. Pastikan `index.html` berada langsung di folder utama repository, bukan di dalam subfolder.
6. Isi pesan pada bagian **Commit changes**, lalu klik **Commit changes**.
7. Buka tab **Settings**, pilih **Pages** pada menu samping.
8. Di bagian **Build and deployment**, pilih **Deploy from a branch**. Pilih branch `main` dan folder `/(root)`, lalu klik **Save**.
9. Tunggu beberapa menit. Halaman **Settings → Pages** akan menampilkan alamat website, biasanya `https://NAMA-AKUN.github.io/NAMA-REPOSITORY/`.

Untuk memperbarui website nanti, buka repository, pilih **Add file → Upload files**, unggah file yang diperbarui dengan nama yang sama, lalu commit perubahan. GitHub Pages akan menerbitkan versi terbarunya. Jika hanya ingin mengedit satu file langsung dari browser, buka file tersebut di repository, klik ikon pensil (**Edit this file**), lalu simpan dengan **Commit changes**.

Jika ingin mengedit proyek dari komputer lain, unduh file dari repository atau gunakan **Code → Download ZIP**. Setelah diedit, unggah kembali file yang berubah dan commit.

## Alur penggunaan

1. Klik **Siap Inspeksi** pada halaman pembuka.
2. Isi alamat rumah dan informasi pemilik/developer.
3. Saat inspeksi, tambahkan tanggal, satu atau beberapa foto, dan keterangan untuk setiap temuan. Pilih beberapa foto sekaligus dari perangkat, atau gunakan kamera berulang kali untuk menambahkan foto satu per satu.
4. Ulangi langkah tersebut sampai semua temuan tercatat.
5. Pilih **Generate Laporan**. Dialog cetak browser akan terbuka.
6. Cetak laporan untuk diserahkan kepada developer. Developer dapat menulis action perbaikan dan due date pada ruang jawaban yang tersedia di setiap temuan.
7. Untuk menyimpan salinan digital, pilih **Save as PDF** pada dialog cetak browser.

## Catatan data

Aplikasi ini tidak memakai akun, server, atau database. Isian dan foto hanya berada sementara di halaman/browser saat dibuka dan akan hilang saat halaman dimuat ulang atau ditutup. Simpan laporan sebagai PDF sebelum meninggalkan halaman. Setiap foto dibatasi maksimal 10 MB.

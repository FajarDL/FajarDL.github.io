# B1 × B2 · Acuan visual Fajar

[C08 #49](https://github.com/FajarDL/FajarDL.github.io/issues/49) menyiapkan spesifikasi. [G10 #50](https://github.com/FajarDL/FajarDL.github.io/issues/50) menunggu C08 masuk ke develop dan penugasan Fajar. Setelah G10, [C09 #51](https://github.com/FajarDL/FajarDL.github.io/issues/51) menghubungkan data dan rute, lalu [I03 #52](https://github.com/FajarDL/FajarDL.github.io/issues/52) memeriksa hasil bersama Fajar.

## Melihat acuan

Buka [index.html](index.html) secara lokal dengan [profil.png](profil.png) di direktori yang sama. Coba lebar 390 dan 1440 px. Keduanya memperlihatkan halaman yang sama pada ukuran berbeda. Tidak ada editor pengunjung. Tautan eksternal membuka GitHub dan LinkedIn.

![Ilustrasi minat Fajar pada gim dan teknologi](profil.png)

## Arahan untuk Gemini

Baca [sistem desain](../../../DESIGN_SYSTEM.md), [konten](../../../CONTENT.md), [pembagian berkas](../OWNERSHIP.md) serta [rencana pengujian](../../../IMPLEMENTATION_PLAN.md). Gunakan branch terpisah dari develop terbaru setelah C08 terintegrasi. Siapkan hanya komponen dan gaya G10. Jangan menyalin HTML acuan ke halaman Astro atau menduplikasi data proyek.

- Susun profil dan kemampuan dalam dua kolom di desktop dan satu alur di ponsel. Tampilkan satu nama dan navigasi sederhana. Gunakan ilustrasi di bawah tautan profil. Fajar mengganti sumber gambar sendiri.
- HTML acuan menunjukkan tata letak. Untuk aplikasi, judul proyek menuju studi kasus lokal, tautan sumber terpisah dan tombol kembali menuju `#katalog-proyek`. Pertahankan empat slug dan data tambahan dari integrasi.
- Siapkan keadaan gambar hilang, data kosong, judul panjang, fokus keyboard, sentuhan dan minim gerak. Tunjukkan hasil komponen baru melalui uji lokal terisolasi. Jangan mengubah halaman aktif atau menambah rute uji publik.
- Kirim SHA, daftar ekspor dan props, bukti tampilan sebelum dan sesudah, hasil uji serta keterbatasan. Jangan melakukan merge atau deployment.

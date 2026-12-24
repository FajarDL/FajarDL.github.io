---
name: fajardl-design
description: "Gunakan saat mendesain, mengimplementasikan, atau meninjau UI portofolio FajarDL, terutama saat halaman terasa seperti template AI, kartu berulang, tata letak ponsel, tipografi, gerak, dan pratinjau Astro. Use for FajarDL visual design, redesign and UI review."
---

# Arah desain FajarDL

Tujuan utamanya agar orang mengenali Fajar dan ingin membuka satu karya. Pertahankan kesan ramah, sedikit pendiam saat baru bertemu, dan antusias saat membahas teknologi atau gim. Tunjukkan melalui satu detail yang spesifik dan bahasa yang wajar. Jangan karang kepribadian, kutipan, pencapaian, atau data.

Baca keputusan pengguna terbaru, PRD.md, CONTENT.md dan DESIGN_SYSTEM.md dari akar repo. Ikuti juga batas kepemilikan di docs/kolaborasi/OWNERSHIP.md. Untuk tugas review, tulis temuan dan usulan saja. Untuk perbaikan kecil, lakukan langkah yang relevan pada bagian yang disentuh. Jangan memperluasnya menjadi desain ulang seluruh situs.

## 1. Lihat hasil yang ada

Buka hasil build di browser. Lihat layar pertama pada 390 dan 1440 piksel sebelum menggulir. Catat apa yang mata lihat pertama, kedua dan ketiga, lalu tautan yang mengantar ke karya. Untuk konteks awal baca [catatan G04](references/g04.md).

- Tutup nama dan logo secara mental. Detail apa yang masih menghubungkan halaman ini dengan Fajar dan proyek yang benar-benar ia buat?
- Bandingkan luas, kontras dan posisi bukti karya dengan kontrol, status sistem dan dekorasi. Tunjuk satu elemen yang perlu diperkecil atau dikeluarkan dari alur baca utama.
- Jika menemukan masalah, catat lokasinya, akibat bagi pengunjung, dan perubahan yang bisa dibuktikan. Jangan menilai hanya dari kode atau hasil CI.

## 2. Tentukan komposisi sebelum menulis komponen

Untuk B1 × B2 komposisi sudah dipilih. Untuk rancangan lain yang belum dipilih, buat dua sketsa singkat yang berbeda dalam urutan baca, skala dan penggunaan ruang. Gunakan isi nyata. Pilih satu dengan membandingkan kejelasan identitas, kemudahan membuka proyek, dan kekhasan pada ponsel. Kerjakan pilihan itu sampai tuntas jika penugasan mencakup implementasi. Tidak perlu menunggu pilihan tambahan kecuali diminta Fajar.

Pertahankan batas produk. Situs gelap permanen, berbahasa Indonesia, tanpa hero konvensional atau tombol tema. Untuk B1 × B2 gunakan navigasi ringkas dan gambar statis yang dikelola Fajar. Modul adalah pengelompokan fungsi. Gunakan ruang kosong, perbedaan ukuran huruf, perataan dan garis pemisah untuk membedakannya. Gunakan kotak bila ada alasan, misalnya satu kelompok kontrol atau pratinjau yang berdiri sendiri. Jangan menyalin satu susunan modul ke semua halaman.

## 3. Bentuk identitas dari karya

- Beri nama Fajar, satu bukti karya dan jalan menuju detail prioritas pada layar awal. Posisi tombol harus tetap jelas saat efek dimatikan. Pada layar sempit dahulukan nama dan karya sebelum dekorasi atau pengaturan.
- Ambil satu ciri dari materi nyata. Misalnya, TimAI menghubungkan agen dengan penggunaan token. Gambarkan hubungan itu melalui satu potongan alur berlabel. Jangan mengarang grafik angka. Untuk BacaBaca, ritme paragraf dan lebar kolom dapat menjelaskan pengalaman membaca.
- Ambil inspirasi manhwa dari perbedaan ukuran panel, jeda antaradegan, atau cara detail terungkap saat menggulir. Pilih satu teknik yang membantu cerita. Pertahankan teks sebagai HTML dan jangan meniru tokoh atau adegan.
- Gunakan label teknis untuk informasi yang benar-benar teknis. Baca semua judul keras-keras. Ganti kalimat yang dapat ditempel di profil siapa pun dengan keputusan proyek yang konkret. Hapus pengulangan antara judul, tag, ringkasan, dan tombol.
- Periksa font yang sungguh dimuat dan tampil di browser. Periksa pemenggalan nama, panjang baris, serta kontras tautan pada keadaan normal dan fokus. Variasikan bobot dan ukuran sesuai fungsi. Jaga teks sekunder tetap terbaca.
- Uji tanpa gradien, cahaya, animasi dan WebGL. Jika hierarki runtuh, perbaiki susunan dahulu. Setiap gerakan perlu memberi orientasi, menunjukkan hubungan atau menanggapi tindakan. Pertahankan reduced motion dan akses keyboard.
- Pertahankan tautan studi kasus, pencarian, state saat kembali, label aksesibel, indikator fokus, terminal tertutup dan heatmap ringkas bila tersedia. Periksa juga data kosong dan tautan panjang. Jangan mengganti konten yang belum tersedia dengan angka atau status rekaan.

## 4. Uji dan perbaiki

Dari akar repo setelah dependensi dan Chromium Playwright tersedia, jalankan dua perintah berikut.

```sh
npm run build
node .agents/skills/fajardl-design/scripts/preview.mjs
```

Jalankan sebelum dan sesudah pada revisi yang dibandingkan. Skrip memakai dist lokal dan menulis PNG serta ringkasan JSON ke direktori sementara baru. CHROMIUM_PATH dapat menunjuk Chromium lokal. Hasilnya adalah bukti pengamatan. Jangan menjadikan hitungan panel atau deteksi otomatis sebagai syarat tunggal kelulusan.

Buka gambar hasilnya. Periksa 320, 360, 390, 768 dan 1440 piksel. Periksa pemotongan walau overflow-x disembunyikan, keterbacaan teks, dan ruang kosong antarmodul. Coba Tab, Enter, kembali dari detail, serta interaksi yang terdampak dengan sentuhan. Untuk efek baru, bandingkan mode gerak normal dengan minim gerak. Untuk perubahan kode, jalankan juga pengujian repo. Jika browser tidak tersedia, nyatakan bagian yang belum diuji.

## 5. Serahkan bukti

Sertakan hal berikut di HANDOFF atau PR.

- Revisi dan halaman yang diuji, dua gambar sebelum dan sesudah pada ukuran setara untuk desktop dan ponsel, serta satu tampilan setelah interaksi bila relevan.
- Hal yang paling terlihat di layar awal, isi khas Fajar yang mendukungnya, dan satu perubahan yang mengurangi persaingan visual.
- Temuan tersisa beserta lokasi dan dampaknya. Bedakan pengamatan, usulan dan hasil teruji. Jangan mengklaim persetujuan desain dari kelulusan tes teknis.

### Cara membaca laporan

- Skrip memakai mode minim gerak, memblokir permintaan HTTP eksternal, dan mencatat origin yang diblokir. Jika ada aset luar, periksa kembali di pratinjau yang memuat aset tersebut. Tidak ada data yang perlu diunggah ke layanan desain.
- Baca PNG berakhiran awal dan penuh bersama review.json. firstProject menunjukkan tautan proyek yang seluruh persegi pembatasnya berada di layar. Periksa sendiri bila ada elemen yang menutupi tautan. headingFont melaporkan daftar CSS, bukan jaminan font mana yang benar-benar dipakai.
- Kode keluar 1 menandakan kesalahan atau lebar dokumen melampaui viewport. Periksa juga daftar outside jika overflow disembunyikan. Status sukses tidak menjamin mutu visual.

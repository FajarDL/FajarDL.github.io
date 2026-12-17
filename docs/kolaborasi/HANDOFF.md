# Serah terima dan review

Salin bagian yang diperlukan ke Issue atau PR terkait. Jika agent tidak dapat membacanya, tempel blok yang sama di sesi penerima dengan tautan atau patch. Jangan memakai dokumen ini sebagai log bersama yang terus ditimpa.

## Antigravity ke ChatGPT

> Tinjau [ID] di FajarDL/FajarDL.github.io. Target develop, dasar [SHA], branch remote [nama], revisi [SHA], PR [URL]. Perubahan utama [ringkas]. Bukti [hasil uji, ukuran layar dan gambar]. Jangan ubah branch penulis. Bandingkan dengan kriteria TASKS.md.

Jika revisi masih lokal, ganti nama remote dan PR dengan patch, daftar file baru dan aset. Sertakan gambar langsung jika bukti hanya ada di Antigravity.

## ChatGPT ke Antigravity

> Tinjau [ID] pada [SHA remote atau PR]. Ambil revisi tersebut di direktori terpisah tanpa mengganggu pekerjaan aktif. Verifikasi SHA sebelum menguji. Baca instruksi repo. Jalankan alur [langkah] dan laporkan hasil beserta bukti. Jangan menyunting branch penulis atau menggabungkannya.

## Saat mengambil tugas

- ID, penulis, ID prasyarat dan bukti telah masuk develop
- SHA dasar, branch tugas, jalur yang akan diubah
- Perilaku yang harus bisa dicoba dan tes yang akan dijalankan
- Ketergantungan atau konflik aktif

## Saat meminta review

- ID dan status
- SHA dasar → SHA akhir, link PR atau lokasi patch
- Ringkasan perubahan dan jalur berkas
- Versi kontrak, dependensi baru dan perubahan yang memengaruhi agent lain
- Cara menjalankan, rute yang dicoba dan hasil yang diharapkan
- Perintah yang benar-benar dijalankan, hasil, lingkungan dan tes tertunda
- Bukti tampilan seluler dan desktop bila relevan
- Risiko, tindakan selanjutnya, pemilik tindakan dan cara membatalkan perubahan

## Contoh instruksi setelah C01, bukan laporan tes

> Gemini, tinjau PR C01 pada [SHA]. Baca src/contracts/ dan buka fixture TimAI. Pastikan kamu bisa membuat kartu, detail dan status kosong tanpa menyunting src/pages/ atau package.json. Sebutkan bidang yang masih kurang dan alasan visualnya. Jangan ubah file penulis. Mulai G02 setelah C01 dan G01 terintegrasi di develop.

## Ketika terhambat

> [ID] membutuhkan [perubahan] pada [jalur] milik [agent]. Bukti [reproduksi]. Dampak [fitur]. Usulan kompatibel [opsi]. Saya tetap mengerjakan [bagian independen]. Bisa dilanjutkan setelah [kriteria dan SHA].

## Hasil review

- Putusan SIAP, PERLU PERBAIKAN atau BELUM TERVERIFIKASI, beserta SHA yang ditinjau.
- Untuk setiap temuan tulis tingkat dampak, lokasi, cara reproduksi, harapan, hasil dan saran pengujian ulang. Pisahkan saran kosmetik dari penghambat integrasi.
- Review ChatGPT berfokus pada tipe, aksesibilitas, performa dan kestabilan efek. Review Gemini berfokus pada kelengkapan data visual, alur pengguna, pengalaman saat data kosong dan regresi UI. Keduanya memeriksa kriteria tugas.
- Jika hasil berbeda, ulangi pada SHA, lockfile, fixture dan ukuran layar yang sama. Laporkan keterbatasan lingkungan. Keputusan produk kembali kepada Fajar.

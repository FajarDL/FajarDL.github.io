# Catatan keputusan

**17 Desember 2026** · Riwayat produk yang telah disepakati ada di PRD.md. Rincian kolaborasi berikut adalah rancangan untuk pelaksanaan berikutnya. Belum ada branch, tugas GitHub, atau konfigurasi baru yang dibuat oleh paket ini.

| ID | Status | Keputusan dan alasan |
|---|---|---|
| D01 | Pilihan pemilik | ChatGPT dan Gemini bekerja pada repo FajarDL/FajarDL.github.io. Konteks masing-masing sesi harus dapat dipindahkan lewat teks dan revisi repo. |
| D02 | Rancangan | ChatGPT memegang integrasi teknis dan Gemini memegang antarmuka. Pembagian berdasarkan jalur file mencegah dua versi komponen. |
| D03 | Rancangan | Satu develop untuk integrasi dan branch pendek per ID. Setelah merge ke develop, gunakan SHA baru agar kedua sesi tidak memakai basis lama. |
| D04 | Rancangan | Alur TimAI menjadi tolok ukur awal untuk membuktikan integrasi sebelum efek lanjut. Fajar dapat memilih proyek lain tanpa mengubah pembagian kerja. |
| D05 | Pilihan pemilik | Deploy otomatis dari main setelah tes lulus. Pemilihan kapan kode masuk main terpisah dari eksekusi deploy. |
| D06 | Rancangan | Issue per tugas sebagai status tunggal. Bila akses tidak tersedia, gunakan blok serah terima dan patch dalam satu catatan milik Fajar. |
| D07 | Pilihan pemilik | ChatGPT di Work Mode melalui GitHub, Gemini di Google Antigravity. Gunakan revisi remote yang sama dan direktori kerja terpisah. |
| D08 | Rancangan | P00 mendahului 13 tugas. Memasang panduan pada develop lebih dulu membuat Gemini dapat membaca instruksi perannya sejak G01. |

## D09 · 24 Desember 2026 · Acuan sementara Fajar

Tampilan lama menempatkan dekorasi dan kontrol sebelum bukti kemampuan. Dari rancangan editorial, developer dan Meja Fajar, Fajar memilih komposisi B1 × B2 dengan gambar yang diganti pemilik melalui berkas. Keluarkan meja interaktif, 3D, kontrol grafis dan lencana dari alur aktif. Pertahankan navigasi studi kasus dan analitik produksi terpisah. Keputusan ini memperbarui spesifikasi visual 2.0 dan mempertahankan D01–D08 untuk koordinasi. [Urutan pekerjaan](TASKS.md) mencakup #49, #50, #51 dan #52. Lihat [acuan visual](c08/README.md). Keputusan rilis tetap terpisah pada [PR #44](https://github.com/FajarDL/FajarDL.github.io/pull/44).

## Menambah keputusan

Gunakan satu ID baru untuk tiap keputusan. Sertakan tanggal, siapa yang memutuskan, masalah nyata, pilihan yang dinilai, konsekuensi, ID tugas terdampak, dan tautan ke PR atau Issue. Tandai keputusan lama sebagai digantikan tanpa menghapus alasannya.

# ChatGPT Work Mode dan Gemini di Google Antigravity · 1.1

Fajar memakai ChatGPT dengan koneksi GitHub dan Gemini di Antigravity. ChatGPT melihat revisi remote. Perubahan lokal di komputer Fajar perlu dibagikan lewat commit yang sudah didorong ke GitHub atau lampiran patch. Gunakan MULAI-DI-SINI.md untuk persiapan P00 sebelum kedua sesi mulai bekerja paralel. Mulai C01 dan G01 dari SHA develop yang sama.

Rancangan kerja untuk spesifikasi 2.0 di [FajarDL/FajarDL.github.io](https://github.com/FajarDL/FajarDL.github.io/tree/24a2148a17abae6b2dada5fa16c123189373cad1). Acuan saat disusun adalah main pada 24a2148. Ambil revisi terkini saat mulai dan tinjau perbedaan. Branch portfolio-preview hanya menjadi referensi riwayat desain.

## Satu pekerjaan, satu penulis

- Fajar menerima desain, menentukan prioritas dan memutuskan perubahan produk. ChatGPT mengoordinasi integrasi teknis. Gemini bertanggung jawab atas hasil visual dan kenyamanan interaksi. Tidak ada agent yang otomatis berhak menggabungkan perubahan.
- Patuhi instruksi yang berlaku di repo. Spesifikasi produk tetap berlaku. MASTER_PROMPT.md adalah gambaran lengkap. Permintaan aktual menyebut agent dan ID yang akan dikerjakan. Jika ada pertentangan yang berdampak pada produk, ajukan satu pertanyaan spesifik kepada Fajar dan lanjutkan bagian independen.
- Gunakan [daftar tugas](docs/kolaborasi/TASKS.md), [kepemilikan](docs/kolaborasi/OWNERSHIP.md), [kontrak](docs/kolaborasi/CONTRACTS.md), [serah terima](docs/kolaborasi/HANDOFF.md) dan [keputusan](docs/kolaborasi/DECISIONS.md).
- Satu direktori kerja terpisah per agent. Satu branch singkat dan satu PR untuk tiap tugas implementasi. Hindari berganti branch di folder yang sedang dipakai agent lain. Jangan menyentuh perubahan lokal pemilik. Jangan force push.
- develop menampung integrasi. Buat branch tugas dari develop terbaru setelah prasyarat masuk. main untuk rilis. Jangan menggunakan portfolio-preview sebagai dasar. Jadwal sinkronisasi dan deploy hanya dijalankan di main. Tes PR tanpa rahasia produksi.

## Koordinasi yang tetap berfungsi di dua chat

1. Gunakan satu Issue per ID bila akses tersedia. Judul memuat ID dan pemilik, misalnya “[C02] ChatGPT · Katalog dan rute”. TASKS.md tetap sebagai urutan kerja. Status berjalan hanya di Issue agar kedua agent tidak menulis file status bersama. Jika Issues tidak tersedia, Fajar menyimpan satu daftar status dan membagikan blok HANDOFF.
2. Catat SHA awal, cakupan berkas, dependensi dan cara menguji. Agent memeriksa PR yang menyentuh berkas sama. Jika ada konflik, tentukan satu penulis sebelum menyunting. Status bergerak dari Siap ke Dikerjakan, kemudian Ditinjau dan Terintegrasi. Terhambat harus menyebut tindakan pembuka dan pemiliknya.
3. Setelah tes mandiri, pembuat menyertakan bukti dan SHA akhir di PR. Agent lain meninjau diff terhadap basis dan mencoba alur penerimaan. Komentar review menyebut SHA. Jika akun GitHub sama, jangan mengandalkan review tersebut sebagai persetujuan independen yang disyaratkan repo. Patuhi aturan branch.
4. Perbaikan dilakukan pemilik. Gabungkan satu PR pada satu waktu oleh pihak yang berwenang. Perbarui branch berikutnya dari develop, ulangi tes integrasi di revisi baru dan periksa bagian yang berubah. Jaga develop tetap dapat dibangun. Tandai Terintegrasi hanya setelah perubahan masuk dan pemeriksaan lulus.
5. Jika agent hanya bisa membaca, serahkan patch beserta aset dan SHA awal ke pemilik akses tulis. Tinjau di branch tugas yang bersih. Jika hasil tes tidak dapat dijalankan, sebutkan penyebab dan siapa yang harus menjalankannya. Jangan menandai tes lulus berdasarkan dugaan.

## Bila terjadi konflik

Bekukan penyuntingan hanya pada file yang berbenturan. Catat perubahan yang perlu dipertahankan dari kedua sisi. Pemilik file menyatukan perubahan pada branch tugas, meminta review ulang dan menjalankan tes regresi. Jangan memilih satu versi seluruh file secara membabi buta. Untuk kontrak, dahulukan penambahan kompatibel, migrasikan pemakai, kemudian hapus bentuk lama dalam PR terpisah. Eskalasi perubahan tujuan, biaya, data publik dan keputusan desain besar kepada Fajar.

## Rilis

Fajar memilih kapan kandidat develop masuk main melalui PR rilis. Sesudah merge yang sah, pengujian dan deployment berlangsung otomatis sesuai TECHNICAL_SPEC.md. Jika tes gagal, hentikan promosi. Jika produksi bermasalah, identifikasi SHA terakhir yang sehat, cek kelayakan data publik, lalu gunakan PR pemulihan dengan tes yang sama.

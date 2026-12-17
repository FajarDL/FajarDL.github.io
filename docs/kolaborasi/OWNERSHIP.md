# Kepemilikan berkas

Struktur berikut adalah usulan untuk repo yang belum memiliki aplikasi. Jika ada implementasi baru saat mulai, petakan struktur aktual sekali pada C01. Setiap jalur aktif mempunyai satu penulis. Review dilakukan lintas agent.

| Wilayah | Penulis | Batas kerja |
|---|---|---|
| package.json, lockfile, konfigurasi root, .github/, skrip build | ChatGPT | Satu package manager. Perubahan dependensi melalui permintaan bernama paket, alasan dan ID konsumen. |
| src/pages/, src/layouts/, src/contracts/, src/data/, src/lib/, src/integrations/ | ChatGPT | Rute, sumber data, fungsi, state, SEO dan adapter. Layout hanya menyediakan struktur dan slot. |
| src/ui/, src/styles/, src/scene/, public/visual/, docs/visual/ | Gemini | Komponen, CSS, token, ikon, animasi dan aset. Pengecualian hanya komponen sementara C01 yang diserahkan ke Gemini setelah integrasi. |
| tests/unit/, tests/e2e/, tests/fixtures/ | ChatGPT | Tes fungsi, integrasi lintas halaman, fixture publik yang dapat dipakai keduanya. |
| tests/visual/, tests/ui/ | Gemini | Tes komponen, interaksi, aksesibilitas dan perbandingan tampilan. Konfigurasi runner tetap milik ChatGPT. |
| .agents/skills/fajardl-design/, AGENTS.md, GEMINI.md | ChatGPT | Panduan desain bersama dan pemeriksaan teknis. Gemini memakai panduan ini untuk pekerjaan visual. |
| docs/kolaborasi/, panduan operasi | ChatGPT | Catat keputusan yang diterima. Status harian disimpan di Issue atau salinan Fajar. |
| Fakta profil, CV, pengalaman, sertifikasi dan rilis | Fajar | Penetapan fakta dan keputusan rilis. ChatGPT memasukkan konten yang sudah diberikan. |

## Batas integrasi

- C01 menyiapkan titik masuk halaman, adapter minimal, ikon bila diperlukan, import gaya dan komponen sementara agar setiap branch dapat dibangun. Tempatkan seluruh komponen yang akan diganti Gemini di src/ui/. G01 hanya menulis docs/visual/g01/. Mulai G02, ChatGPT hanya mengubah jalur teknis. Jangan membuat komponen produksi kedua yang bersaing.
- Sebelum G05, ChatGPT memastikan dependensi 3D yang disepakati tersedia dalam lockfile. Gemini tidak menjalankan instalasi yang menulis ulang lockfile pada branch visual. Keduanya menjalankan instalasi bersih dengan lockfile yang sama.
- Bila kedua pihak membutuhkan file yang sama, satu pihak membuat PR kontrak minimal. Pihak lain boleh menggunakan adapter lokal di area sendiri. Jangan memberi hak tulis bersama pada file itu.
- File yang belum dipetakan, termasuk aset baru di root, harus ditetapkan pemiliknya sebelum diedit. Jangan menyerahkan kode pelanggan, kredensial, atau informasi privat ke Issue dan PR publik.

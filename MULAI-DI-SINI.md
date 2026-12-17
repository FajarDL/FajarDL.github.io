# FajarDL · ChatGPT + Google Antigravity

Versi 1.1 • Panduan pemilik • 17 Desember 2026

Fajar memakai ChatGPT di Work Mode untuk arsitektur dan integrasi melalui GitHub. Gemini di Google Antigravity mengerjakan visual, interaksi dan grafis di komputer Fajar. GitHub menyimpan versi bersama. Tidak diperlukan sesi Codex CLI atau Gemini CLI.

## Persiapan satu kali · P00

Mulai dari ChatGPT. Lampirkan paket jika memakai sesi baru. Teks berikut merupakan penugasan untuk dikirim saat siap. Dokumen ini sendiri tidak menjalankan tindakan.

> Kerjakan P00 saja di FajarDL/FajarDL.github.io memakai paket FajarDL-Multi-Agent-v1.1.zip. Cek main dan develop terbaru. Jika belum ada, buat develop dari main. Buat branch chatgpt/p00-koordinasi dari develop. Tambahkan delapan dokumen paket sesuai struktur ZIP, tanpa memasukkan arsip. Pertahankan tujuh dokumen produk asli. Jika ada jalur yang sudah terisi berbeda, tampilkan perbedaan dan jangan timpa. Buat PR dokumentasi ke develop, periksa diff dan kembalikan URL PR. Jangan merge, coding atau deploy.

Tinjau PR dan gabungkan ke develop bila sudah cocok. Simpan SHA develop sesudah merge. Itulah basis awal kedua sesi. Jangan menggunakan SHA branch penulis jika berbeda dari hasil merge.

## Siapkan Antigravity

1. Buka repo lokal FajarDL/FajarDL.github.io di Antigravity. Jika belum ada, gunakan clone dari https://github.com/FajarDL/FajarDL.github.io.git. Jangan menggandakan folder yang sudah berisi pekerjaan aktif.
2. Minta Gemini mengambil referensi remote dan memeriksa origin/develop. Gunakan New worktree jika ditawarkan dan pilih basis develop terbaru. Jika pilihan itu tidak ada, gunakan folder kerja lokal yang bersih dan buat branch tugas dari origin/develop. Jangan menimpa perubahan lokal.
3. Pastikan folder yang dibuka adalah akar repo untuk revisi tersebut. Antigravity mengenali AGENTS.md dan GEMINI.md sebagai aturan proyek. Jangan menyalin aturan repo ke pengaturan global. Jika sesi mulai sebelum P00, buka ulang konteks proyek setelah berganti branch dan minta kedua dokumen dibaca.
4. Cocokkan SHA penuh dengan yang diberikan ChatGPT. Perbedaan SHA sebelum pekerjaan pertama berarti basis belum sinkron. Minta pemeriksaan sebelum menulis. Setelah pekerjaan dimulai, SHA terbaru kedua branch wajar berbeda.

## Putaran pertama · kirim bersamaan

Ganti [SHA] dengan revisi develop hasil P00. Jika ada batasan akses, minta patch berikut aset dan bukti uji. Kedua prompt ini memberi izin push hanya untuk branch tugas dan membuka PR ke develop.

### ChatGPT · C01

> Di FajarDL/FajarDL.github.io, baca AGENTS.md, MULTI_AGENT.md, dokumen produk dan docs/kolaborasi/. Tugasmu hanya C01. Cek develop pada [SHA]. Buat chatgpt/c01-fondasi dari revisi itu. Siapkan fondasi Astro, kontrak, fixture TimAI, komponen sementara dan pengujian sesuai TASKS.md. Hindari desain final dan area G01. Jalankan tes yang tersedia. Push hanya branch tugas dan buka PR ke develop jika akses memungkinkan. Laporkan SHA, pemeriksaan yang dijalankan dan blok HANDOFF untuk Gemini. Jangan merge atau deploy.

### Antigravity · G01

> Sebagai Gemini, baca AGENTS.md, GEMINI.md, MULTI_AGENT.md, dokumen produk serta docs/kolaborasi/. Kerjakan G01 saja. Pastikan repo FajarDL/FajarDL.github.io dan basis origin/develop pada [SHA]. Gunakan branch gemini/g01-konsep di worktree bersih. Buat mockup mandiri beranda dan detail TimAI API pada 390 dan 1440 piksel termasuk versi minim gerak. Gunakan bahasa Indonesia, mode gelap permanen, tanpa hero konvensional, avatar, foto atau menu gulir. Tunjukkan bagaimana pengunjung menemukan karya dan tahu harus menggulir. Simpan hanya di docs/visual/g01/. Jangan pasang dependensi. Pratinjau bila tersedia dan sertakan bukti. Push hanya branch tugas dan buka PR ke develop jika akses memungkinkan. Laporkan SHA remote, URL PR atau patch, dan blok HANDOFF untuk ChatGPT. Jangan merge atau deploy.

## Setelah masing-masing selesai

- Salin blok HANDOFF dari Antigravity ke ChatGPT untuk review G01, lalu dari ChatGPT ke Antigravity untuk review C01. Gunakan format dalam docs/kolaborasi/HANDOFF.md. Sesi tidak otomatis berjalan saat ada PR baru.
- Jika Git lokal dapat push tetapi Antigravity tidak dapat membuka PR, berikan nama branch remote dan SHA kepada ChatGPT untuk membantu menyiapkan PR. Perubahan lokal tanpa push perlu dilampirkan secara terpisah.
- Tinjau visual G01. Satukan PR yang lolos satu per satu ke develop dengan tes ulang terhadap perubahan gabungan. Jika kedua agent memakai satu akun GitHub, mintalah review teknis berbentuk catatan dan patuhi aturan persetujuan yang berlaku.
- Ambil SHA develop terbaru untuk C02 dan G02. Ikuti TASKS.md hingga R01. Tujuan pertama adalah membuka TimAI API dari beranda, memuat ulang URL detail lalu kembali ke daftar di ponsel dan desktop tanpa bergantung pada 3D.

## Prompt lanjutan

> Kerjakan hanya [ID] dari docs/kolaborasi/TASKS.md pada basis develop [SHA]. Verifikasi prasyarat dan batasi perubahan sesuai OWNERSHIP.md. Gunakan branch tugas yang ditentukan. Uji hasil dan laporkan revisi, bukti serta hambatan. Siapkan PR ke develop bila ditugaskan untuk push. Jangan merge atau deploy.

## Rujukan Antigravity

- [Aturan proyek](https://antigravity.google/docs/rules/)
- [Proyek dan folder kerja](https://antigravity.google/docs/projects/)

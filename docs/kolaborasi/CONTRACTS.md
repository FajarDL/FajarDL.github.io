# Kontrak integrasi v1

Kesepakatan awal yang diterjemahkan ChatGPT menjadi tipe dan fixture pada C01. Nama teknis boleh disempurnakan berdua sebelum dipakai. Satu definisi di src/contracts/ dipakai oleh kedua agent.

## Data dan rute

| Entitas | Bidang dan perilaku |
|---|---|
| Project | id stabil, slug, title, summary, repoUrl, categories[], technologies[], featured. Opsional demoUrl, image, alt, problem, solution, role, challenges, lessons. Tanpa CTA jika URL kosong. |
| Catalog | projects[], activeCategories[], activeTechnologies[], query dan hasil turunan. Pencarian tanpa membedakan kapitalisasi. Di dalam kelompok filter gunakan OR, antar kelompok dan teks gunakan AND. |
| Activity | status, fetchedAt, publicRepos, stars, languages[], recent[], calendar[]. Hari berisi tanggal ISO dan count. Data tidak tersedia dibedakan dari nol. |
| PublicVisits | visits, periodStart, periodEndExclusive, updatedAt dan estimated. Opsional jika belum ada data sah. Tujuh hari WIB penuh, tidak termasuk hari berjalan. UI tidak menerima data dasbor privat. |
| Preferences | qualityRequested = auto, high, medium atau low. qualityEffective = high, medium atau low. Simpan hanya pilihan pengguna. Hormati reduced motion dan ketersediaan WebGL. |

- Slug awal timai-api, si-rotasi, discord-bot dan bacabaca. Sumber, deskripsi dan nama repo mengikuti CONTENT.md. Setiap halaman detail di /projects/{slug}/ punya tautan kembali ke daftar.
- C01 menyediakan fixture dari TimAI API, daftar kosong, kondisi loading, kesalahan dan versi data lama. Gunakan fixture sintetis hanya di pengujian, tidak disertakan dalam rilis. C02 menambahkan empat proyek di data publik. C03 melengkapi fixture API.
- Hasil build menyajikan konten utama dalam HTML. Status ready, empty, stale dan unavailable diperlakukan terpisah. Tampilkan tanggal asli untuk data lama. Jangan merender ulang seluruh halaman saat interaksi lokal.

## Batas halaman, perilaku dan visual

1. ChatGPT membuat halaman Astro yang meneruskan data serializable ke komponen UI. C01 menetapkan nama ekspor dan props untuk beranda, detail, katalog, aktivitas, terminal dan kontrol grafis. Sediakan render dasar serta adapter contoh untuk pencarian, status dan perintah sebelum Gemini mulai menggunakannya.
2. Gemini mengembangkan markup dan tata letak berdasarkan tipe. Pertahankan tautan HTML pada kartu. Gunakan tombol untuk aksi. Jangan melewatkan callback JavaScript dari halaman statis ke komponen React yang dihidrasi. Adapter React mengambil fungsi dari modul client milik ChatGPT. Satu pemilik state per fungsi. Gunakan event browser bernama jika harus melintasi komponen terpisah.
3. ChatGPT menyimpan kategori, teknologi, teks pencarian, fokus dan posisi gulir saat membuka detail. Gemini memberikan id stabil pada kartu berdasarkan slug dan mengatur tampilan fokus. Kembalikan fokus ke kartu asal, atau ke judul daftar bila proyek tidak ada lagi.
4. Gemini mengukur kemampuan render dan menjalankan mode efektif. ChatGPT menyimpan pilihan manual dan penanda kunjungan secara lokal. Fallback statis mempertahankan tombol interaksi inti.

## Peristiwa lencana

Semua nama di bawah adalah peristiwa lokal di browser. Jangan kirimkan isinya ke analitik. ChatGPT memiliki reducer, deduplikasi dan penyimpanan. Gemini menampilkan hasil. Gunakan nama lencana di TECHNICAL_SPEC.md.

| Peristiwa | Pengirim | Kriteria |
|---|---|---|
| core:activate | Gemini | Aktivasi dengan klik, ketuk atau keyboard pada versi 3D maupun statis. |
| skill:open | Gemini | Tiga ID keahlian berbeda. |
| module:seen | Gemini | Semua ID modul yang benar-benar dirender. |
| project:view | ChatGPT | Satu detail sah untuk Pemburu Proyek. Semua slug tersedia untuk Kolektor. Cegah pemberian otomatis saat daftar kosong. |
| terminal:open | Gemini | Terminal terlihat melalui salah satu jalur masuk. |
| command:accepted | ChatGPT | Lima nama perintah valid yang berbeda. Jangan simpan argumen mentah. |
| session:return | ChatGPT | Sesi berikutnya setelah kunjungan sebelumnya. Refresh dalam sesi yang sama tidak dihitung. |

Kirim status lencana baru hanya satu kali per ID. Gemini menampilkan pemberitahuan singkat yang tidak menahan fokus. Jika penyimpanan tidak tersedia, gunakan state sesi tanpa menjanjikan persistensi.

## Contoh perubahan lintas agent

G03 memerlukan warna teknologi pada chip. Jika hanya untuk estetika, Gemini memetakan warna dari nama teknologi dalam src/styles/. Jika perlu data baru dari GitHub, ajukan field opsional melalui Issue kepada ChatGPT. Sertakan contoh nilai dan tampilan fallback. ChatGPT memperbarui tipe, fixture dan tes di PR kecil. Setelah masuk develop, Gemini menggunakannya.

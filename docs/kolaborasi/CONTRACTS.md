# Kontrak integrasi v1

Kesepakatan awal yang diterjemahkan ChatGPT menjadi tipe dan fixture pada C01. Nama teknis boleh disempurnakan berdua sebelum dipakai. Satu definisi di src/contracts/ dipakai oleh kedua agent.

## Data dan rute

| Entitas | Bidang dan perilaku |
|---|---|
| Project | id stabil, slug, title, summary, repoUrl, categories[], technologies[], featured. Opsional demoUrl, image, alt, problem, solution, role, challenges, lessons. Tanpa CTA jika URL kosong. |
| Catalog | projects[], activeCategories[], activeTechnologies[], query dan hasil turunan. Pencarian tanpa membedakan kapitalisasi. Di dalam kelompok filter gunakan OR, antar kelompok dan teks gunakan AND. |
| Activity | status, fetchedAt, publicRepos, stars, languages[], recent[], calendar[]. Hari berisi tanggal ISO dan count. Data tidak tersedia dibedakan dari nol. |
| PublicVisits | visits, periodStart, periodEndExclusive, updatedAt dan estimated. Opsional jika belum ada data sah. Tujuh hari WIB penuh, tidak termasuk hari berjalan. UI tidak menerima data dasbor privat. |
| Preferences | Props grafis lama diterima selama migrasi. Jangan pasang kontrol atau WebGL. Hapus kontrak lama hanya sesudah migrasi konsumen. |

- Slug awal timai-api, si-rotasi, discord-bot dan bacabaca. Sumber, deskripsi dan nama repo mengikuti CONTENT.md. Setiap halaman detail di /projects/{slug}/ punya tautan kembali ke daftar.
- C01 menyediakan fixture dari TimAI API, daftar kosong, kondisi loading, kesalahan dan versi data lama. Gunakan fixture sintetis hanya di pengujian, tidak disertakan dalam rilis. C02 menambahkan empat proyek di data publik. C03 melengkapi fixture API.
- Hasil build menyajikan konten utama dalam HTML. Status ready, empty, stale dan unavailable diperlakukan terpisah. Tampilkan tanggal asli untuk data lama. Jangan merender ulang seluruh halaman saat interaksi lokal.

## Batas halaman, perilaku dan visual

1. ChatGPT membuat halaman Astro yang meneruskan data serializable ke komponen UI. C01 menetapkan nama ekspor dan props untuk beranda, detail, katalog, aktivitas dan terminal. Sediakan render dasar serta adapter contoh untuk pencarian, status dan perintah sebelum Gemini mulai menggunakannya.
2. Gemini mengembangkan markup dan tata letak berdasarkan tipe. Pertahankan tautan HTML pada kartu. Gunakan tombol untuk aksi. Jangan melewatkan callback JavaScript dari halaman statis ke komponen React yang dihidrasi. Adapter React mengambil fungsi dari modul client milik ChatGPT. Satu pemilik state per fungsi. Gunakan event browser bernama jika harus melintasi komponen terpisah.
3. ChatGPT menyimpan kategori, teknologi, teks pencarian, fokus dan posisi gulir saat membuka detail. Gemini memberikan id stabil pada kartu berdasarkan slug dan mengatur tampilan fokus. Kembalikan fokus ke kartu asal, atau ke judul daftar bila proyek tidak ada lagi.
4. Gemini memastikan profil dan tautan proyek tetap terbaca jika gambar gagal dimuat. ChatGPT menguji navigasi tanpa JavaScript. Tidak ada kontrol kualitas grafis dalam alur baru.

## Migrasi B1 × B2

G10 memakai tipe yang ada. C09 memilih komponen baru saat menghubungkan halaman. Jangan mewajibkan lencana atau state grafis untuk membuka tautan dan terminal. Lepas pemicu, bantuan achievements dan pembacaan preferensi yang tidak dipakai tanpa menghapus data lokal lain. Uji pemulihan katalog, keyboard dan daftar kosong sebelum membersihkan adapter lama.

## Contoh perubahan lintas agent

G03 memerlukan warna teknologi pada chip. Jika hanya untuk estetika, Gemini memetakan warna dari nama teknologi dalam src/styles/. Jika perlu data baru dari GitHub, ajukan field opsional melalui Issue kepada ChatGPT. Sertakan contoh nilai dan tampilan fallback. ChatGPT memperbarui tipe, fixture dan tes di PR kecil. Setelah masuk develop, Gemini menggunakannya.

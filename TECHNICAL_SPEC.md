# Arsitektur teknis · FajarDL System

## Situs statis

Astro dan TypeScript menghasilkan beranda dan HTML per proyek melalui getStaticPaths. Gunakan React hanya untuk interaksi yang memerlukan state bersama, Tailwind CSS untuk tampilan, Lucide untuk ikon, CSS untuk transisi ringan. Beranda B1 × B2 tidak memuat mesin 3D atau koreografi gulir. Sediakan navigasi dan tautan HTML biasa. Bangun halaman detail dengan alamat direktori agar akses langsung dan refresh berfungsi di GitHub Pages. Tetapkan bahasa dokumen id, judul unik, deskripsi, canonical, metadata berbagi dan halaman 404.

## Data dan sinkronisasi

1. Simpan data terkurasi dalam src/data untuk profil, keahlian, proyek, pengalaman, sertifikasi, kontak dan pengaturan. Validasi skema, URL dan slug unik saat build.
2. GitHub Actions mengambil semua halaman repo publik milik FajarDL. Gunakan REST untuk metadata dan GraphQL contributionsCollection.contributionCalendar untuk tanggal dan jumlah kontribusi yang boleh terlihat di profil publik. Gunakan akses terbatas pada data publik. Jangan kirim kredensial atau respons mentah ke situs.
3. Buat daftar awal eksplisit berdasarkan empat repo di CONTENT.md. Selanjutnya terima repo publik bertopik portfolio. Topic featured hanya memberi sorotan untuk repo yang sudah lolos. Kecualikan repo situs, arsip, fork dan daftar pengecualian. Pengecualian manual selalu menang. Jangan otomatis mengubah topic milik pengguna.
4. Gabungkan metadata dengan narasi lokal berdasarkan ID repo dan slug. Prioritaskan teks kurasi Indonesia. Sediakan label kategori dan teknologi terpisah. Untuk proyek tanpa narasi gunakan data terverifikasi saja. Jangan menyalin README mentah ke halaman.
5. Simpan hanya data yang digunakan pada keluaran statis. Untuk produksi jalankan pada perubahan branch rilis, pemicu manual dan jadwal UTC 17 */6 * * * (00.17, 06.17, 12.17, 18.17 WIB). Jadwal merupakan target. Periksa status workflow jika data basi. Jadwal bergantung pada branch default dan dapat nonaktif setelah 60 hari tanpa aktivitas pada repo publik.
6. Jika daftar repo gagal atau tidak lengkap, batalkan penggantian rilis dan pertahankan situs terakhir. Jika data sah menunjukkan repo tidak lagi publik, keluarkan proyek termasuk halaman detail. Jika hanya heatmap gagal, gunakan salinan tervalidasi dengan tanggal aslinya atau sembunyikan grafik. Jangan mengganti kegagalan dengan angka nol. Pisahkan tes pull request dari deployment produksi.

## Aktivitas dan pencarian

Ringkas kalender kontribusi setelah daftar karya. Sertakan periode, sumber, legenda dan alternatif teks. Bedakan aktivitas akun dari jumlah proyek kurasi. Sembunyikan grafik jika sumber tidak tersedia.

Cari judul, deskripsi, kategori dan teknologi tanpa membedakan kapitalisasi. Gabungkan pencarian dengan kedua filter. Simpan filter kategori dan teknologi di URL bila sesuai. Simpan kueri pencarian hanya di state lokal. Tampilkan hasil kosong dengan tombol hapus filter.

## Terminal opsional

Terminal tertutup saat masuk, pintasan lama dan kendali kecil tetap dapat diakses. Esc menutup dan mengembalikan fokus. Abaikan pintasan ketika mengetik di bidang lain. Gunakan perintah lokal yang didukung kecuali achievements. Hapus pengiriman peristiwa lencana. Tidak ada evaluasi kode, akses shell atau unggah.

## Statistik publik dan privat

- Pasang satu beacon Cloudflare Web Analytics khusus hostname produksi. Lacak kunjungan halaman secara konsisten termasuk saat transisi. Validasi satu tayangan per navigasi, tanpa penghitungan ganda saat hidrasi. Batasi skrip pada situs produksi. Beri keterangan privasi ringkas.
- Dasbor akun privat menampilkan rincian kunjungan, tayangan, halaman populer, sumber, perangkat dan performa sesuai ketersediaan. Jangan buat tautan berbagi publik. Hindari pengiriman perintah terminal, isi pencarian, dan lencana. Jaga teks pencarian di memori atau riwayat lokal, di luar URL.
- B1 × B2 menyembunyikan penghitung kunjungan publik. Jaga isolasi analitik produksi dan jangan mengubah konfigurasi layanan.

- Saat sinkronisasi, periksa skema dan akses Analytics GraphQL untuk data Web Analytics akun terkait. Periksa dukungan metrik visits pada kelompok data RUM (kandidat rumPageloadEventsAdaptiveGroups), cakupan situs, batas rentang dan sampling. Uji terhadap dasbor dengan situs, periode dan zona waktu sama. Pecah permintaan menjadi interval tanpa tumpang tindih bila perlu. Jangan mengasumsikan ketersediaan metrik atau menggantinya dengan hitungan tayangan.
- Di job tepercaya, baca dengan token terbatas dari secret Actions. Izinkan hanya nilai agregat, rentang, waktu pengambilan dan status estimasi masuk ke artefak publik. Dilarang memuat token baca akun, log mentah, respons penuh atau identitas pengunjung di klien. Jika API belum tersedia, laporkan hambatan tanpa menampilkan angka rekaan. Jangan mengaktifkan pelacak kedua tanpa persetujuan.
- Konfigurasi yang perlu disiapkan untuk produksi meliputi identitas situs Cloudflare, konfigurasi beacon dan akses baca untuk job terkait. Dokumentasikan nama variabel tanpa nilainya. Tidak ada kebutuhan server aplikasi yang berjalan terus-menerus.

## SEO dan akses langsung

Hasilkan HTML bermakna di setiap URL. Tetapkan lang=id, judul dan ringkasan unik, satu H1, canonical absolut konsisten, Open Graph dan kartu sosial dengan gambar abstrak tanpa wajah. Pastikan URL gambar mengembalikan aset valid. Buat robots.txt dan sitemap.xml berisi hanya URL produksi kanonis yang terbit. Sediakan halaman 404 dengan tautan kembali dan noindex untuk pratinjau. Jangan masukkan parameter filter ke sitemap.

Gunakan JSON-LD Person pada beranda dengan nama dan sameAs GitHub serta LinkedIn. Pada detail, gunakan CreativeWork atau SoftwareSourceCode sesuai bukti dengan tautan ke repo dan relasi pembuat yang dapat dipertanggungjawabkan. Jangan menambahkan rating, gelar, afiliasi, sertifikat atau relasi penulis tanpa bukti. Uji hasil build dengan JavaScript dimatikan.

## Pipeline produksi

- Pisahkan alur pull request, push main, jadwal enam jam dan workflow_dispatch. Pull request hanya memvalidasi dengan fixture publik, tanpa secret produksi atau izin deploy. Konfigurasikan Pages memakai GitHub Actions saat implementasi diizinkan.
- Untuk main, gunakan lockfile dan runtime yang dipatok. Validasi skema, tipe, lint, Vitest, build statis, Playwright terhadap hasil build dan pemeriksaan hasil SEO. Promosikan artefak yang sudah diuji melalui job Pages khusus setelah semuanya lulus. Fajar memutuskan kapan PR rilis boleh masuk ke main. Setelah merge yang disetujui, alur otomatis yang ada tetap berlaku. Pisahkan izin baca dari izin deploy. Batasi akses produksi pada main.
- Untuk jadwal dan pemicu manual produksi, gunakan revisi main terkini. Sinkronkan dan terbitkan ulang ketika data berubah dengan gerbang uji yang sama. Cegah deployment bersamaan atau rilis lama menimpa rilis baru. Jangan memicu loop commit. Jika seluruh metadata gagal, pertahankan situs aktif dan laporkan kegagalan. Siapkan data awal berbasis empat proyek untuk pratinjau luring.
- Periksa respons beranda, satu URL detail, sitemap dan aset sesudah rilis. Catat SHA dan hasilnya. Jika bermasalah, pilih rilis terakhir yang teruji, cek kelayakan data publik terkini lalu jalankan kembali validasi dan deployment lewat alur pemulihan terdokumentasi.

## Dokumentasi rujukan

- [Rute Astro](https://docs.astro.build/en/guides/routing/)
- [GitHub Pages dan Actions](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [Jadwal GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)
- [Kalender kontribusi GitHub](https://docs.github.com/en/graphql/reference/users)
- [Pemasangan Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/get-started/)
- [Definisi kunjungan Cloudflare](https://developers.cloudflare.com/web-analytics/data-metrics/high-level-metrics/)
- [Batas Analytics GraphQL](https://developers.cloudflare.com/analytics/graphql-api/limits/)

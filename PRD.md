# FajarDL System · Rencana produk
Spesifikasi final 2.0 • 17 Desember 2026 • Mulai dari MASTER_PROMPT.md untuk implementasi.

## Tujuan

Pengunjung segera mengenali Fajar Daya Lutfiana sebagai generalis teknologi, tertarik menggulir halaman, lalu bisa menilai karya dan menghubungi Fajar. Personal branding menjadi prioritas, dengan peluang karier dan kolaborasi sebagai manfaat tambahan.

## Keputusan Fajar

- Situs berbahasa Indonesia, ramah dan semi-formal. Beranda modular dan halaman tersendiri untuk setiap proyek. Tidak ada hero konvensional, avatar, foto pribadi, menu yang hanya memindahkan posisi gulir, tombol tema, suara, atau blog.
- Sistem interaktif bernuansa simulasi dan manhwa. Mode gelap permanen, objek 3D abstrak, gulir imersif, kursor khusus ringan, indikator vertikal, pembuka adaptif, transisi antarlaman, delapan pencapaian dan terminal simulasi.
- Tahap 06, nomor 1–5. Sinkronisasi hibrida, dasbor GitHub lengkap, kalender kontribusi, filter kategori serta teknologi, dan pencarian.
- Tahap 06, nomor 6–10. Terminal lewat pintasan dan tombol tersembunyi, semua pencapaian, GitHub + LinkedIn + email, pembaruan terjadwal setiap enam jam, statistik kunjungan aktif sebagai target rilis.
- Playground simulasi terpisah ditunda ke fase kedua. CV menyusul. Jangan menampilkan tautan kosong atau menciptakan data pengganti.

## Alur utama

1. Buka beranda. Nama, identitas dan cuplikan karya terlihat secepat mungkin. Ada petunjuk visual konten berikutnya.
2. Telusuri minat dan keahlian, cari proyek, gabungkan filter. Buka studi kasus melalui URL yang dapat dibagikan.
3. Kembali dengan pencarian, filter dan posisi gulir terjaga. Lanjutkan ke pengalaman dan kontak.
4. Jika tertarik, lihat aktivitas GitHub atau temukan terminal dan pencapaian. Semua karya tetap dapat dibuka tanpa interaksi tambahan.

## Keputusan arsitektur dan rilis

| Pilihan | Ketentuan |
|---|---|
| 1A | Astro, TypeScript, React untuk komponen interaktif, Tailwind CSS, Three.js, GSAP dengan ScrollTrigger, Motion sesuai kebutuhan, Lucide. GitHub REST dan GraphQL, Cloudflare Web Analytics, GitHub Actions dan Pages, Vitest serta Playwright. |
| 2C | Publikasikan satu angka kunjungan agregat. Dasbor lengkap hanya untuk pemilik. Dasbor aktivitas GitHub tetap publik. |
| 3C | Kualitas grafis otomatis disertai kontrol manual. |
| 4B | SEO lengkap untuk beranda dan semua halaman detail. |
| 5A | Setiap perubahan yang masuk ke main memicu pengujian dan rilis otomatis bila lulus. |
| 6B | Agent bebas menyempurnakan komposisi, gerak, bentuk inti dan detail antarmuka selama persyaratan utama dan identitas Fajar tetap utuh. |

## Batas interpretasi

Nama lengkap, bahasa, identitas, fitur, stack dan batas publikasi di atas sudah dipilih. Contoh teks, urutan, warna rinci, pintasan, periode tujuh hari untuk statistik dan target performa merupakan pilihan awal yang bisa ditingkatkan. Laporkan perubahan dan alasannya. Data pribadi dan pencapaian harus bersumber dari pemilik atau bukti publik yang relevan.

Rilis pertama mencakup semua fitur Tahap 01–07 kecuali konten yang belum tersedia dan Playground. Jika akses layanan belum tersedia, laporkan integrasi tertunda secara spesifik. Jangan menganggap implementasi lokal sebagai bukti rilis produksi.

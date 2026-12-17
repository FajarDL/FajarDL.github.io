# Implementasi dan uji penerimaan

Kerjakan bertahap. Tahap ini merupakan rencana untuk agent berikutnya.

1. Periksa branch, aset, perintah build dan aturan repo. Catat kekurangan sumber. Buat model konten dan keluaran HTML untuk beranda serta empat detail awal.
2. Prioritaskan satu alur lengkap dari ikhtisar ke studi kasus dan kembali. Uji refresh URL detail, tombol kembali, pemulihan posisi gulir dan tautan sumber. Pastikan situs dapat dibaca meski efek gagal.
3. Tambahkan sinkronisasi, dasbor, pencarian dan filter. Uji repo baru bertopik portfolio, featured saja, repo privat, diarsipkan, metadata kosong, hasil kosong, API gagal, respons parsial dan kalender tidak tersedia. Jangan ubah repo asli untuk pengujian.
4. Tambahkan Hybrid Core dan transisi secara bertahap. Uji kunjungan pertama, refresh, sesi berikutnya, perangkat sentuh, reduced motion, WebGL mati dan penyimpanan diblokir.
5. Uji kedua cara membuka terminal, Esc, fokus keyboard, perintah tak dikenal, delapan lencana dan persistensi. Uji tautan GitHub dan LinkedIn. Hindari tombol mati untuk email atau CV.
6. Uji build produksi, tautan dan tampilan pada lebar 360, 768, 1280 serta 1920 piksel. Verifikasi opsi tanpa animasi, kontras teks, indikator fokus dan navigasi sentuh. Catat hasil aktual. Target usulan LCP ≤ 2,5 dtk, CLS ≤ 0,1 dan INP ≤ 200 md di persentil ke-75 saat data lapangan tersedia. Pisahkan hasil laboratorium dari data lapangan.
7. Konfigurasikan alur rilis otomatis ke Pages. Simulasikan pengujian gagal dan pastikan tidak terjadi deploy. Uji rilis sukses pada lingkungan yang diizinkan. Untuk layanan eksternal, catat bagian yang masih memerlukan akses, dan jangan mengklaim aktif sebelum diuji.

## Matriks penerimaan tambahan

| Area | Bukti kelulusan |
|---|---|
| Grafik | Keempat pilihan bisa dipilih dan bertahan setelah refresh. Kehilangan WebGL, perangkat sentuh dan pengaturan minim gerak tidak menghilangkan fungsi utama. |
| SEO | Setiap URL punya HTML, canonical, OG, JSON-LD dan judul yang benar. Sitemap cocok dengan daftar URL publik. Akses langsung dan 404 diuji. |
| Privasi | Uji bahwa file publik tidak memuat token baca maupun rincian dasbor privat. Bandingkan hasil 7 hari dengan angka dasbor. Blokir beacon dan pastikan halaman tetap berfungsi. |
| Sinkronisasi | Fixture Vitest menguji seleksi, duplikasi, pergantian nama, zona waktu, data kosong dan kegagalan API. Verifikasi jadwal dan jalur manual selain push. |
| Interaksi | Playwright memverifikasi pembuka adaptif, interaksi dengan keyboard dan sentuhan, pencarian + filter, navigasi pulang, terminal, pencapaian dan kontrol kualitas. |
| Performa | Target median tiga uji Lighthouse produksi per profil seluler dan desktop minimal 90 untuk performa serta 95 untuk aksesibilitas, praktik terbaik dan SEO. Catat perangkat dan mode. Sasaran desktop mendekati 60 fps dan gerak seluler stabil. |
| Rilis | Simpan SHA, status tes, tautan pratinjau atau cara membuka lokal, hasil pemeriksaan setelah deploy dan petunjuk pemulihan. Catat tes yang tidak dijalankan. |

## Yang masih perlu disediakan

Email publik dan CV, rincian organisasi serta sertifikasi, tingkat keterampilan dan kontribusi pribadi tiap proyek. Sembunyikan hanya konten yang belum tersedia. Siapkan pengaturan Cloudflare milik Fajar dan uji akses metrik kunjungan. Jika belum tersedia, tandai integrasi tertunda. Gunakan fixture hanya untuk pengujian.

## Bentuk laporan akhir

Sebutkan lokasi branch dan pratinjau, fitur yang selesai, hasil perintah pemeriksaan, tangkapan tampilan desktop dan seluler, panduan memperbarui konten, serta keterbatasan. Bedakan status siap ditinjau, siap rilis dan sudah tayang.

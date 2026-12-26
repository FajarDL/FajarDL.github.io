# Rencana implementasi B1 × B2

| Tugas | Penulis | Hasil dan urutan |
|---|---|---|
| C08 | ChatGPT | Spesifikasi, keputusan D09, paket acuan dan pembagian tugas. Dokumentasi saja |
| G10 | Gemini | Setelah C08, buat komponen dan gaya terisolasi dengan data contoh terverifikasi. Uji lokal tanpa mengganti jalur produksi |
| C09 | ChatGPT | Setelah G10, hubungkan beranda dan detail, sesuaikan integrasi serta tes lama yang terdampak |
| I03 | ChatGPT dan Gemini | Setelah C09, cek ulang hasil terintegrasi dan serahkan bukti untuk keputusan Fajar |

Gunakan branch singkat dari develop terbaru per tugas serta satu penulis per berkas. Lihat docs/kolaborasi/TASKS.md. Jangan menimpa pekerjaan G04B lama. R01 tetap ditangani terpisah.

## Kontrak peralihan

G10 menyediakan komponen baru di src/ui dengan ekspor yang dapat menerima props beranda saat ini dan slot/konten detail. Buat gaya berskala komponen. Tunjukkan di lingkungan lokal melalui fixture atau halaman uji sementara yang tidak ikut commit. Dokumentasikan nama komponen dan cara pemakaian. C09 memilih komponen itu dari src/pages, menyesuaikan layout dan logika yang dimilikinya. Jika komponen perlu diubah, Gemini memperbaiki melalui tugas visual. Jangan membangun halaman produksi kedua. Hapus pemuatan fitur lama dari alur aktif. Audit ketergantungan sebelum membersihkan berkas yang masih dipakai.

## Cara menguji

- Node 24 dan npm ci dari lockfile. Pada perubahan aplikasi jalankan npm run verify serta npm run test:e2e dengan Chromium Playwright. Catat hasil Portfolio PR / verify untuk SHA yang dinilai, termasuk simulasi rilis tanpa rahasia. Jangan menyatakan hijau jika tes belum berjalan.
- Periksa dist/index.html, empat studi kasus, 404, metadata, sitemap dan noindex pratinjau. Uji beranda → TimAI → refresh → kembali ke #katalog-proyek. Jangan hilangkan query, filter, fokus atau posisi baca.
- Uji akses keyboard dan sentuhan, fokus terminal dan Esc, prefers-reduced-motion, JavaScript mati, penyimpanan diblokir, daftar kosong, GitHub gagal, gambar gagal dan nama panjang. Tidak ada unggah, aktivasi analitik di pratinjau, WebGL atau lencana aktif.
- Inventaris tes desk, home, integration, interactions, routes, site serta G05–G09. Pindahkan jaminan yang masih relevan ke alur baru. Untuk tes fitur pensiun, catat pengganti dan alasan. Jangan melewati suite atau menonaktifkan CI.
- Gunakan matriks layar DESIGN_SYSTEM.md. Catat ukuran aset dan JS yang dimuat sebelum/sesudah. Bandingkan tiga uji Lighthouse pada lingkungan setara, target median performa 90 dan aksesibilitas, praktik terbaik serta SEO 95. Pisahkan dampak noindex pratinjau dari pemeriksaan produksi.

## Penyerahan

Cantumkan SHA awal/akhir, file berubah, perintah, hasil, batas uji, bukti visual dan langkah pemulihan per PR. Evaluasi privat setelah integrasi. Rilis memerlukan keputusan Fajar terpisah.

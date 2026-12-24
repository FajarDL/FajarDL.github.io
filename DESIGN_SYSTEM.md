# Portofolio Fajar Daya Lutfiana · B1 × B2

Acuan visual 24 Desember 2026 · D09 · C08 → G10 → C09 → I03

Dalam satu layar, pengunjung perlu mengenali Fajar, memahami apa yang ia buat dan menemukan contoh karyanya. Pertahankan keterbacaan B1 dan sentuhan personal B2. [Acuan HTML mandiri](docs/kolaborasi/c08/index.html) memperlihatkan komposisi. Untuk tautan, perilaku dan urutan implementasi ikuti dokumen ini. Situs saat ini masih memakai desain lama.

## Hal pertama yang dilihat pengunjung

| Area | Layar lebar | Ponsel |
|---|---|---|
| Identitas | Kiri, satu H1 dua baris. Nama lengkap, Software Developer, pengantar, minat belajar, GitHub dan LinkedIn | Satu alur. Ringkas paragraf tanpa mengubah klaim. Tampilkan tautan Proyek sebelum ilustrasi |
| Keahlian | Kanan atas sejajar nama. Tiga baris, ikon garis, bukti kemampuan dan teknologi | Susun teknologi di bawah penjelasan. Hindari pemotongan label |
| Karya | TimAI API sebagai sorotan, tiga tautan ringkas, lalu aktivitas GitHub | Urutan sama. Singkirkan diagram jika mengurangi ruang baca |
| Navigasi | Keahlian, Proyek, Kontak di kanan atas | Tiga tautan ringkas yang dapat membungkus. Hindari menu kosong atau kolom kedua |

Nama lengkap muncul sekali pada beranda. Tanpa logo matahari, pengulangan FajarDL, header besar, avatar otomatis, sidebar duplikat, hero layar penuh atau pengubah tema. Kontak mengarah ke kelompok GitHub dan LinkedIn. Semua target dapat dijangkau dengan Tab. Pastikan fokus tidak tertutup.

## Ukuran dan warna

- Gunakan lebar isi maksimum 1160 px dengan margin otomatis. Titik awal CSS dari acuan adalah 91% lebar layar, kolom profil 40%, jarak 7%, dan sisa ruang untuk karya. Di bawah atau tepat 760 px gunakan satu kolom selebar 89%. Ubah ambang bila teks bertabrakan. Jangan membuat dua area gulir vertikal.
- Warna dasar `#0A0E10`, utama `#F7F7F4`, sekunder `#BDC6C7`, aksen mint `#86F5D2`, garis dekoratif `#303A3D`. Warna hangat cukup pada ilustrasi. Fokus terlihat jelas dengan garis mint dan jarak dari elemen.
- DM Sans lokal 400/700. Nama 48–78 px di desktop dan 42–58 px di ponsel. Judul bagian 30–41 px, isi 16–18 px, label teknis monospace 14–15 px. Gunakan rem, tinggi baris nyaman dan pemenggalan aman untuk URL panjang. Utamakan ruang kosong dan garis tipis antarbaris.
- Tanpa pembuka animasi, partikel, kursor khusus, WebGL, kontrol grafis, panel pencapaian atau statistik pengunjung di beranda. Respons fokus, ketuk dan hover cukup halus. Hormati prefers-reduced-motion. Isi utama bisa digunakan tanpa JavaScript.

## Identitas yang dapat diganti Fajar

Gunakan ilustrasi gim dan jaringan dari [profil.png](docs/kolaborasi/c08/profil.png), di bawah tautan sosial. Ini ilustrasi minat, wajahnya tidak mewakili identitas pemilik. Di situs Astro, Gemini menempatkan satu salinan di `public/visual/profil.png`. Tampilkan melalui `/visual/profil.png` dengan ruang 4∶3, object-fit contain, lebar maksimum kolom dan tinggi maksimum 380 px. Di ponsel batasi hingga 185 px atau pindahkan setelah karya jika menggeser keahlian terlalu jauh. Dekorasi memakai alt kosong. Bila gambar tidak tersedia, tautan dan konten tetap terbaca.

Fajar mengganti PNG di sumber dengan nama yang sama melalui alur branch dan PR. Gunakan hanya gambar yang memang boleh dilihat publik. Acuan asli 1448 × 1086. Pertimbangkan optimasi ukuran saat implementasi dan catat selisih byte. Jangan menambahkan pemilih berkas, unggah, simpan, unduh aset, panel admin atau kontrol edit di halaman. Tidak ada layanan tulis baru.

## Keahlian yang bisa dibuktikan

| Bidang | Kalimat | Teknologi | Tujuan |
|---|---|---|---|
| AI & Otomasi | Menghubungkan bot Discord dengan Gemini. | Python · Gemini | /projects/discord-bot/ |
| Backend | Membangun API untuk mengelola agen AI. | Laravel · PHP | /projects/timai-api/ |
| Frontend | Merancang antarmuka web yang responsif. | React · TypeScript | /projects/si-rotasi/ atau /projects/bacabaca/ |

Gunakan data yang benar-benar tersedia. Jangan tampilkan tautan yang kehilangan tujuan. Keamanan siber disebut sebagai bidang yang dipelajari. Hindari persentase kemahiran, testimoni, riwayat kerja dan angka yang belum dikonfirmasi.

## Dari beranda ke karya

1. Pertahankan `#katalog-proyek` untuk tautan Proyek dan tujuan kembali. Taruh TimAI API di awal. Gunakan pertanyaan “Berapa biaya tiap agen AI?” dan keterangan “TimAI mencatat penggunaan token dan estimasi biaya per agen.” Diagram tiga jalur ke satu basis data hanya ilustrasi dan boleh dihilangkan.
2. Judul karya membuka studi kasus lokal. Tautan sumber GitHub diberi label terpisah. Mockup statis hanya memperagakan komposisi dan tautan repo. Pada aplikasi, pertahankan keempat slug, proyek tambahan hasil sinkronisasi dan URL yang telah dibagikan.
3. Ringkas Bot Discord, SI-ROTASI dan BacaBaca menjadi baris judul dan ringkasan. Jika pencarian dan filter diperlukan, sediakan dalam satu panel sekunder yang dapat dilipat. Pertahankan hasil, fokus, posisi baca dan kondisi kosong saat kembali.
4. Detail memakai tipografi dan warna yang sama. Urutan minimum mencakup kembali ke katalog, judul, masalah, solusi, teknologi dan sumber. Uji URL langsung, refresh dan kembali.
5. Heatmap ringkas setelah karya, dengan padanan teks bila ada data. Sembunyikan jika data tidak tersedia. Terminal lokal tetap tertutup dan dapat ditemukan lewat kendali kecil yang dapat diakses keyboard maupun sentuhan. Esc memulihkan fokus. Hapus perintah lencana beserta petunjuknya. Tidak ada shell atau eksekusi bebas.

## Bukti penerimaan

Pada 320, 360, 390, 768, 1280, 1440 dan 1920 px, cek ukuran teks, urutan baca dan luapan horizontal. Uji zoom 200%, fokus, sentuhan, minim gerak, gambar hilang, aset lambat, data kosong dan judul panjang. Lampirkan sebelum/sesudah 390 dan 1440 px dengan ukuran viewport setara dan SHA. Bedakan hasil uji nyata dari target. Syarat integrasi ada di IMPLEMENTATION_PLAN.md.

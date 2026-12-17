import type { Project } from '../contracts'
import { timai } from './timai'

export const projects: Project[] = [
  {
    ...timai,
    problem:
      'Saat beberapa agen AI memakai model berbeda, riwayat prompt saja belum menjelaskan berapa banyak token yang dipakai setiap agen.',
    solution:
      'TimAI mengelompokkan agen berdasarkan ruang kerja. Setiap eksekusi menyimpan riwayat prompt, jumlah token, serta estimasi biaya sehingga penggunaan bisa ditinjau per agen.',
  },
  {
    id: 'pj-matkul',
    slug: 'si-rotasi',
    title: 'SI-ROTASI',
    repoUrl: 'https://github.com/FajarDL/pj-matkul',
    summary:
      'Aplikasi untuk membagi dan menjadwalkan giliran penanggung jawab mata kuliah.',
    categories: ['Web', 'Pendidikan'],
    technologies: ['React', 'TypeScript', 'Tailwind CSS'],
    featured: false,
    problem:
      'Koordinator kelas perlu membagi giliran untuk beberapa mata kuliah dan menjelaskan kepada mahasiswa kapan mereka bertugas.',
    solution:
      'SI-ROTASI menyatukan pengacakan giliran dan penyusunan jadwal dalam satu aplikasi web. Koordinator bisa meninjau pembagian tugas sebelum membagikan jadwal.',
  },
  {
    id: 'bot-qna-matkul-discord',
    slug: 'discord-bot',
    title: 'Bot Tanya Jawab Discord',
    repoUrl: 'https://github.com/FajarDL/bot-qna-matkul-discord',
    summary:
      'Bot berbasis Gemini untuk membahas materi kuliah, meringkas bahan belajar, dan membantu menelusuri kesalahan kode.',
    categories: ['AI', 'Pendidikan'],
    technologies: ['Python', 'Gemini', 'Discord'],
    featured: false,
    problem:
      'Saat belajar bersama di Discord, mahasiswa sering perlu membahas konsep, memeriksa potongan kode, atau merangkum materi tanpa meninggalkan diskusi.',
    solution:
      'Mahasiswa dapat memakai perintah /tanya atau menyebut bot di percakapan. Bot meneruskan pertanyaan ke Gemini dan menampilkan penjelasan di kanal diskusi.',
  },
  {
    id: 'BacaBaca',
    slug: 'bacabaca',
    title: 'BacaBaca',
    repoUrl: 'https://github.com/FajarDL/BacaBaca',
    summary:
      'Ruang baca digital dengan pilihan tema dan tipografi untuk membaca dengan nyaman.',
    categories: ['Web', 'Membaca'],
    technologies: ['React', 'TypeScript', 'Tailwind CSS'],
    featured: false,
    problem:
      'Tampilan yang nyaman pada siang hari bisa terasa terlalu terang saat membaca di ruangan redup.',
    solution:
      'Pembaca dapat memilih tampilan kertas hangat, tema siang atau tema malam, lalu menyesuaikan tipografi dengan kebiasaan membaca mereka.',
  },
]

export const projectPath = (project: Project) =>
  '/projects/' + project.slug + '/'

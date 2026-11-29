'use client'

import { createContext, useContext, useEffect, useState, useTransition } from 'react'
import { logoutLearner, resetLearnerProgress, saveLearnerProgress } from '../actions'
const karieraLogo = '/kariera/kariera-logo.jpg'
const cvPklImage = '/kariera/reference-cv-pkl.jpg'
const cvKerjaImage = '/kariera/reference-cv-kerja.png'

type Screen =
  | 'home'
  | 'identity'
  | 'menu'
  | 'materials'
  | 'lesson'
  | 'pretest'
  | 'references'
  | 'guide'
  | 'posttest'
  | 'check'
  | 'revise'
  | 'complete'
  | 'exit'
type LessonPhase = 'intro' | 'content' | 'activity' | 'quiz' | 'result'
type IdentityData = {
  name: string
  className: string
  major: string
  school: string
}
type IconName =
  | 'home'
  | 'grid'
  | 'book'
  | 'file'
  | 'target'
  | 'help'
  | 'exit'
  | 'arrow'
  | 'back'
  | 'check'
  | 'play'
  | 'image'
  | 'briefcase'
  | 'spark'
  | 'upload'
  | 'clock'
  | 'expand'
  | 'close'
  | 'lock'

const iconPaths: Record<IconName, React.ReactNode> = {
  home: (
    <>
      <path d="m3 11 9-8 9 8" />
      <path d="M5 10v10h14V10M9 20v-6h6v6" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="3" y="14" width="7" height="7" rx="2" />
      <rect x="14" y="14" width="7" height="7" rx="2" />
    </>
  ),
  book: (
    <>
      <path d="M4 5a2 2 0 0 1 2-2h5v17H6a2 2 0 0 0-2 2Z" />
      <path d="M20 5a2 2 0 0 0-2-2h-5v17h5a2 2 0 0 1 2 2Z" />
    </>
  ),
  file: (
    <>
      <path d="M6 2h8l4 4v16H6Z" />
      <path d="M14 2v5h5M9 12h6M9 16h6" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.8.5-1 1-1 1.7M12 17h.01" />
    </>
  ),
  exit: (
    <>
      <path d="M10 4H4v16h6M14 8l4 4-4 4M8 12h10" />
    </>
  ),
  arrow: (
    <>
      <path d="M5 12h14M14 7l5 5-5 5" />
    </>
  ),
  back: (
    <>
      <path d="M19 12H5m5-5-5 5 5 5" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  play: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m10 8 6 4-6 4Z" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8" cy="9" r="2" />
      <path d="m3 17 5-5 4 3 3-2 6 5" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" />
    </>
  ),
  spark: (
    <>
      <path d="m12 3 1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5Z" />
      <path d="m19 15 .7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7Z" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4m-4 4 4-4 4 4M5 20h14" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  expand: (
    <>
      <path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" />
      <path d="m3 8 6-6m12 6-6-6M3 16l6 6m12-6-6 6" />
    </>
  ),
  close: (
    <>
      <path d="m6 6 12 12M18 6 6 18" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
    </>
  ),
}
function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name]}
    </svg>
  )
}
const StorageNamespaceContext = createContext('')

function useStored<T>(key: string, initial: T) {
  const namespace = useContext(StorageNamespaceContext)
  const storageKey = namespace ? `${namespace}:${key}` : key
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      return saved ? JSON.parse(saved) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(value))
      window.dispatchEvent(new Event('kariera-progress-changed'))
    } catch {
      /* Storage is optional. */
    }
  }, [storageKey, value])
  return [value, setValue] as const
}

type Lesson = {
  title: string
  goal: string
  pages: { title: string; text: string; points: string[]; visual: IconName }[]
  activity: {
    title: string
    scenario: string
    prompts: string[]
    discussion: string[]
  }
  quiz: { question: string; options: string[]; correct: number }[]
}
const lessons: Lesson[] = [
  {
    title: 'Mengenal CV dan Kegunaannya',
    goal: 'Menjelaskan pengertian, fungsi, tujuan, dan pentingnya CV untuk PKL maupun pekerjaan.',
    pages: [
      {
        title: 'Apa itu CV?',
        text: 'CV adalah dokumen ringkas berisi identitas, pendidikan, pengalaman, dan keterampilan yang mewakili dirimu sebelum sekolah atau perusahaan mengenalmu.',
        points: [
          'Profil diri profesional',
          'Ringkas, jelas, dan sesuai tujuan',
          'Diperbarui seiring pengalaman',
        ],
        visual: 'file',
      },
      {
        title: 'CV, surat lamaran, dan portofolio',
        text: 'Ketiganya memiliki fungsi berbeda dan saling melengkapi saat kamu mencari kesempatan.',
        points: [
          'CV: ringkasan kompetensi',
          'Surat lamaran: maksud dan ketertarikan',
          'Portofolio: bukti karya nyata',
        ],
        visual: 'book',
      },
      {
        title: 'Fungsi dan tujuan CV',
        text: 'CV menjadi bahan seleksi awal, dasar pertanyaan wawancara, dan cara meyakinkan pembaca bahwa kamu cocok dengan kesempatan yang dituju.',
        points: ['Memperkenalkan diri', 'Menyampaikan kompetensi', 'Menunjukkan kecocokan'],
        visual: 'target',
      },
      {
        title: 'Penting untuk PKL dan kerja',
        text: 'CV PKL menonjolkan jurusan dan kesiapan belajar, sedangkan CV kerja menonjolkan kemampuan yang siap digunakan.',
        points: [
          'PKL: potensi dan kegiatan sekolah',
          'Kerja: pengalaman dan hasil',
          'Selalu jujur dan relevan',
        ],
        visual: 'briefcase',
      },
    ],
    activity: {
      title: 'Dua Siswa, Dua Kesempatan',
      scenario:
        'Rina, siswi Akuntansi, akan mendaftar PKL di kantor akuntan. Dimas, siswa Teknik Komputer dan Jaringan, ingin melamar pekerjaan sebagai teknisi jaringan. Keduanya membutuhkan CV, tetapi tujuan dan pembaca CV mereka berbeda.',
      prompts: [
        'Untuk apa CV dibutuhkan Rina dan Dimas, serta apa perbedaannya?',
        'Informasi apa yang paling ingin diketahui pembaca pada masing-masing kasus?',
        'Apa risiko jika Dimas menulis kemampuan mengelola server secara berlebihan?',
      ],
      discussion: [
        'CV Rina perlu menunjukkan jurusan, keterampilan dasar akuntansi, kegiatan sekolah, dan kesiapan belajar selama PKL.',
        'CV Dimas perlu menunjukkan kemampuan teknis jaringan, pengalaman praktik, sertifikat, dan hasil yang siap digunakan dalam pekerjaan.',
        'Kemampuan yang dilebihkan dapat diketahui saat wawancara atau uji keterampilan sehingga mengurangi kepercayaan dan peluang diterima.',
      ],
    },
    quiz: [
      {
        question:
          'Sebuah perusahaan ingin mengenal kandidat sebelum wawancara. Dokumen mana yang paling tepat digunakan untuk melihat ringkasan pendidikan, pengalaman, dan keterampilannya?',
        options: ['Portofolio karya', 'Curriculum Vitae', 'Surat izin sekolah', 'Kontrak kerja'],
        correct: 1,
      },
      {
        question:
          'Rani mengirim CV, surat lamaran, dan portofolio. Pernyataan yang paling tepat mengenai ketiganya adalah...',
        options: [
          'Ketiganya berisi informasi yang sama',
          'Portofolio hanya memuat data kontak',
          'CV menggantikan seluruh dokumen',
          'CV merangkum kompetensi, surat lamaran menjelaskan motivasi, dan portofolio menunjukkan karya',
        ],
        correct: 3,
      },
      {
        question:
          'Dimas melamar teknisi jaringan. Informasi yang paling relevan ditonjolkan dalam CV adalah...',
        options: [
          'Praktik konfigurasi jaringan dan sertifikat teknis',
          'Hobi menonton film',
          'Data lengkap orang tua',
          'Alasan membutuhkan pekerjaan',
        ],
        correct: 0,
      },
      {
        question: 'Apa risiko utama jika Dimas melebihkan kemampuan mengelola server?',
        options: [
          'CV terlihat lebih menarik',
          'Ia otomatis diterima',
          'Ketidaksesuaian dapat diketahui saat tes dan mengurangi kepercayaan',
          'Perusahaan akan mengabaikan wawancara',
        ],
        correct: 2,
      },
      {
        question: 'Rina mendaftar PKL akuntansi. Fokus CV yang paling sesuai adalah...',
        options: [
          'Seluruh aktivitas pribadi',
          'Jurusan, keterampilan dasar, proyek sekolah, dan kesiapan belajar',
          'Pengalaman teknisi jaringan',
          'Informasi yang sama dengan semua pelamar',
        ],
        correct: 1,
      },
    ],
  },
  {
    title: 'Isi dan Bagian-Bagian CV',
    goal: 'Mengidentifikasi bagian CV serta memilih dan memprioritaskan informasi yang relevan.',
    pages: [
      {
        title: 'Bagian utama CV',
        text: 'Bagian CV mencakup identitas dan kontak, deskripsi diri, pendidikan, pengalaman, keterampilan, serta sertifikat atau kegiatan relevan.',
        points: ['Kontak profesional', 'Pendidikan dan pengalaman', 'Hard skill dan soft skill'],
        visual: 'file',
      },
      {
        title: 'Wajib dan opsional',
        text: 'Identitas, deskripsi diri, pendidikan, dan keterampilan wajib ada. Pengalaman dan sertifikat bersifat opsional tetapi perlu ditonjolkan bila relevan.',
        points: ['Wajib: informasi inti', 'Opsional: bukti pendukung', 'Urutan mengikuti tujuan'],
        visual: 'check',
      },
      {
        title: 'Pilih informasi sesuai tujuan',
        text: 'Setiap informasi harus membantu pembaca menilai kecocokanmu dengan PKL atau pekerjaan yang dituju.',
        points: ['Utamakan relevansi', 'Gunakan bukti', 'Hapus informasi pengganggu'],
        visual: 'target',
      },
      {
        title: 'Data yang perlu dihindari',
        text: 'Jangan mencantumkan NIK, kartu keluarga, data orang tua, alamat lengkap, atau informasi sensitif yang tidak diminta.',
        points: ['Lindungi data pribadi', 'Gunakan email profesional', 'Nomor HP harus aktif'],
        visual: 'help',
      },
    ],
    activity: {
      title: 'CV Bagas',
      scenario:
        'Bagas, siswa Teknik Kendaraan Ringan, membuat CV untuk PKL. CV-nya memuat email dengan nama panggilan, alamat lengkap, NIK, nomor kartu keluarga, data orang tua, dan hobi yang tidak relevan. Ia belum mencantumkan deskripsi diri, keterampilan, maupun kegiatan yang mendukung PKL.',
      prompts: [
        'Bagian penting apa yang belum lengkap dalam CV Bagas?',
        'Informasi mana yang perlu dihapus dan mengapa?',
        'Apa yang perlu diperbaiki pada informasi kontaknya?',
        'Bagaimana urutan bagian CV yang sebaiknya digunakan?',
      ],
      discussion: [
        'Bagas perlu menambahkan deskripsi diri, pendidikan, keterampilan, serta kegiatan atau pengalaman yang relevan.',
        'NIK, nomor kartu keluarga, data orang tua, alamat lengkap yang tidak diminta, dan hobi tidak relevan perlu dihapus untuk melindungi privasi.',
        'Gunakan email profesional dan nomor HP aktif.',
        'Urutan yang dapat digunakan: identitas dan kontak → deskripsi diri → pendidikan → keterampilan → pengalaman atau kegiatan → sertifikat.',
      ],
    },
    quiz: [
      {
        question:
          'Bagas mencantumkan NIK, data orang tua, dan hobi tidak relevan tetapi tidak menulis deskripsi diri. Prioritas perbaikannya adalah...',
        options: [
          'Menambah alamat rumah lengkap',
          'Mempertahankan semua data agar terlihat lengkap',
          'Menghapus data sensitif dan menambahkan deskripsi diri yang relevan',
          'Mengganti warna CV',
        ],
        correct: 2,
      },
      {
        question:
          'Untuk CV siswa yang belum memiliki pengalaman kerja, urutan yang paling logis adalah...',
        options: [
          'Identitas → deskripsi diri → pendidikan → keterampilan → kegiatan relevan',
          'Hobi → data keluarga → identitas',
          'Sertifikat → NIK → pendidikan',
          'Pengalaman → warna favorit → kontak',
        ],
        correct: 0,
      },
      {
        question: 'Informasi mana yang paling tidak tepat dicantumkan tanpa permintaan khusus?',
        options: ['Nomor HP aktif', 'Email profesional', 'Jurusan sekolah', 'Nomor kartu keluarga'],
        correct: 3,
      },
      {
        question: 'Mengapa pengalaman organisasi bersifat opsional tetapi tetap penting?',
        options: [
          'Karena wajib menggantikan pendidikan',
          'Karena dapat menjadi bukti kompetensi jika relevan dengan tujuan',
          'Karena membuat CV lebih panjang',
          'Karena memuat data pribadi',
        ],
        correct: 1,
      },
      {
        question:
          'Kontak Bagas memakai email nama panggilan yang kurang pantas. Tindakan terbaik adalah...',
        options: [
          'Menghapus semua kontak',
          'Menambahkan dua alamat rumah',
          'Menggunakan email profesional dan memastikan nomor HP aktif',
          'Menggantinya dengan akun teman',
        ],
        correct: 2,
      },
    ],
  },
  {
    title: 'Memilih Format CV',
    goal: 'Memilih format yang sesuai, mengenali CV ramah ATS, dan menamai file dengan benar.',
    pages: [
      {
        title: 'Tiga jenis format CV',
        text: 'Format kronologis menonjolkan urutan waktu, fungsional menonjolkan skill, dan kombinasi menggabungkan keduanya.',
        points: [
          'Kronologis: riwayat terbaru',
          'Fungsional: keterampilan',
          'Kombinasi: cocok untuk siswa SMK',
        ],
        visual: 'file',
      },
      {
        title: 'Format PKL dan kerja',
        text: 'CV PKL mengutamakan kesiapan belajar dan proyek sekolah. CV kerja mengutamakan pengalaman, hasil konkret, dan skill sesuai lowongan.',
        points: [
          'PKL: jurusan dan proyek',
          'Kerja: kontribusi dan hasil',
          'Sesuaikan tiap kesempatan',
        ],
        visual: 'briefcase',
      },
      {
        title: 'CV ramah ATS',
        text: 'Gunakan satu kolom, judul bagian jelas, font umum, gambar secukupnya, kata kunci jujur, dan PDF berbasis teks.',
        points: ['Struktur sederhana', 'Kata kunci relevan', 'Mudah dibaca sistem'],
        visual: 'target',
      },
      {
        title: 'Panjang dan nama file',
        text: 'CV siswa idealnya satu halaman, maksimal dua bila perlu. Simpan PDF berukuran ringan dengan nama yang mudah dikenali.',
        points: ['Satu halaman ideal', 'PDF berbasis teks', 'CV_Nama_Jurusan.pdf'],
        visual: 'check',
      },
    ],
    activity: {
      title: 'Alya dan Rafi',
      scenario:
        'Alya mendaftar PKL di studio animasi. CV-nya memakai dua kolom, banyak ikon, grafik keterampilan, berukuran 6 MB, dan nama file kurang rapi. Rafi memiliki pengalaman PKL di bengkel resmi dan melamar kerja melalui portal yang menggunakan ATS.',
      prompts: [
        'Format CV apa yang sesuai untuk Alya dan Rafi?',
        'Apa yang perlu diperbaiki agar CV Alya ramah ATS?',
        'Informasi apa yang perlu ditonjolkan Rafi?',
        'Buat contoh nama file yang tepat untuk keduanya.',
      ],
      discussion: [
        'Alya dapat memakai format fungsional atau kombinasi sederhana yang menonjolkan keterampilan dan proyek.',
        'CV Alya perlu dibuat satu kolom, mengurangi ikon dan grafik, menggunakan font umum, serta disimpan sebagai PDF berbasis teks berukuran ringan.',
        'Rafi dapat memakai format kronologis atau kombinasi dengan pengalaman PKL di bagian atas.',
        'Contoh nama file: CV_Alya_Animasi.pdf dan CV_Rafi_TeknikKendaraan.pdf.',
      ],
    },
    quiz: [
      {
        question:
          'Alya belum punya pengalaman kerja tetapi memiliki banyak proyek desain. Format yang paling tepat adalah...',
        options: [
          'Kronologis panjang',
          'Fungsional atau kombinasi sederhana',
          'Dua kolom penuh grafik',
          'Tanpa bagian keterampilan',
        ],
        correct: 1,
      },
      {
        question:
          'Rafi punya pengalaman PKL di bengkel dan melamar melalui portal ATS. Susunan terbaik adalah...',
        options: [
          'Grafik skill di bagian atas',
          'Foto besar dan ikon dekoratif',
          'Hobi sebelum pengalaman',
          'Format kronologis atau kombinasi dengan pengalaman PKL ditonjolkan',
        ],
        correct: 3,
      },
      {
        question: 'Manakah ciri CV yang paling ramah ATS?',
        options: [
          'Satu kolom, judul bagian jelas, dan PDF berbasis teks',
          'Banyak tabel dan grafik',
          'Informasi utama dalam gambar',
          'Ikon tanpa label',
        ],
        correct: 0,
      },
      {
        question: 'CV Alya berukuran 6 MB dan penuh ikon. Perbaikan paling lengkap adalah...',
        options: [
          'Menghapus nama file',
          'Menambah grafik keterampilan',
          'Menyederhanakan desain, mengurangi aset, dan mengekspor PDF ringan berbasis teks',
          'Mengubah seluruh teks menjadi gambar',
        ],
        correct: 2,
      },
      {
        question: 'Nama file yang paling profesional adalah...',
        options: ['fix-final-baru.pdf', 'CV_Alya_Animasi.pdf', 'dokumen1.pdf', 'cvpunyaalya.pdf'],
        correct: 1,
      },
    ],
  },
  {
    title: 'Desain dan Tata Letak CV',
    goal: 'Menerapkan desain yang rapi, konsisten, dan mudah dibaca.',
    pages: [
      {
        title: 'Desain membantu pembaca',
        text: 'Tujuan desain CV adalah membantu informasi penting ditemukan cepat, bukan sekadar membuatnya penuh hiasan.',
        points: ['Sederhana', 'Rapi', 'Konsisten'],
        visual: 'image',
      },
      {
        title: 'Hierarki dan susunan',
        text: 'Gunakan judul bagian jelas, isi rata kiri, poin singkat, dan ruang kosong yang cukup.',
        points: ['Urutan logis', 'Rata kiri', 'Ruang kosong seimbang'],
        visual: 'file',
      },
      {
        title: 'Huruf, warna, dan margin',
        text: 'Gunakan satu atau dua font, isi 10–12 pt, maksimal dua warna aksen, kontras baik, dan margin sekitar 2 cm.',
        points: ['Nama 16–20 pt', 'Judul 12–14 pt', 'Isi 10–12 pt'],
        visual: 'spark',
      },
      {
        title: 'Uji keterbacaan',
        text: 'Periksa konsistensi tanggal, bullet, kapital, dan perataan. Uji lewat tampilan kecil, HP, atau minta teman membaca sepuluh detik.',
        points: ['Hindari paragraf panjang', 'Kurangi ikon', 'Periksa typo'],
        visual: 'check',
      },
    ],
    activity: {
      title: 'Dua Pilihan CV',
      scenario:
        'Nisa membandingkan dua desain. CV A menggunakan banyak jenis huruf, banyak warna dan ikon, ukuran isi kecil, serta jarak yang tidak konsisten. CV B menggunakan Calibri 11 pt, satu warna aksen, margin sekitar 2 cm, judul bagian jelas, dan poin-poin singkat.',
      prompts: [
        'CV mana yang lebih sesuai untuk PKL atau melamar kerja? Jelaskan alasannya.',
        'Sebutkan minimal tiga perbaikan yang perlu dilakukan pada CV A.',
        'Bagaimana cara menguji apakah sebuah CV mudah dibaca?',
      ],
      discussion: [
        'CV B lebih sesuai karena rapi, konsisten, memiliki hierarki jelas, dan mudah dibaca.',
        'CV A perlu mengurangi jenis huruf dan warna, memperbesar ukuran isi, menyamakan jarak, mengurangi ikon, dan merapikan perataan.',
        'Uji keterbacaan dengan mengecilkan tampilan, membuka CV di HP, mencetak hitam-putih, atau meminta teman menemukan informasi penting dalam sepuluh detik.',
      ],
    },
    quiz: [
      {
        question:
          'CV A memakai lima font, banyak warna, dan ukuran teks 8 pt. Masalah paling mendasar adalah...',
        options: [
          'Tidak menggunakan foto',
          'Terlalu sedikit informasi',
          'Hierarki dan keterbacaan terganggu',
          'Margin terlalu lebar',
        ],
        correct: 2,
      },
      {
        question: 'Kombinasi desain yang paling tepat untuk CV siswa adalah...',
        options: [
          'Satu–dua font, satu warna aksen, dan ruang kosong konsisten',
          'Empat font dan warna neon',
          'Semua teks berukuran sama',
          'Paragraf panjang tanpa bullet',
        ],
        correct: 0,
      },
      {
        question: 'Cara paling efektif menguji keterbacaan CV adalah...',
        options: [
          'Menambah ikon',
          'Mengganti seluruh warna',
          'Memperkecil semua teks',
          'Membuka di HP dan meminta teman menemukan informasi penting dalam 10 detik',
        ],
        correct: 3,
      },
      {
        question:
          'Nama ditulis 18 pt, judul bagian 13 pt, dan isi 11 pt. Pengaturan ini menunjukkan...',
        options: [
          'Penggunaan font berlebihan',
          'Hierarki ukuran yang jelas',
          'CV tidak ramah ATS',
          'Margin tidak konsisten',
        ],
        correct: 1,
      },
      {
        question:
          'CV tetap harus terbaca saat dicetak hitam-putih. Prinsip yang harus diperhatikan adalah...',
        options: ['Jumlah halaman', 'Bentuk ikon', 'Kontras teks dan latar', 'Foto profil'],
        correct: 2,
      },
    ],
  },
  {
    title: 'Cara Menulis Deskripsi Diri',
    goal: 'Menulis deskripsi diri 40–60 kata yang singkat, jelas, dan sesuai tujuan.',
    pages: [
      {
        title: 'Apa itu deskripsi diri?',
        text: 'Deskripsi diri adalah ringkasan dua sampai empat kalimat di bagian atas CV, sekitar 40–60 kata.',
        points: ['Siapa aku', 'Apa kekuatanku', 'Apa yang kucari'],
        visual: 'file',
      },
      {
        title: 'Rumus tiga langkah',
        text: 'Sebutkan status dan jurusanmu, dua atau tiga kekuatan dengan bukti, lalu kesempatan yang dicari dan kontribusimu.',
        points: ['Siapa aku', 'Kekuatanku + bukti', 'Tujuanku'],
        visual: 'target',
      },
      {
        title: 'Tips menulis',
        text: 'Gunakan kalimat aktif, singkat, dan berbukti. Hindari klise, alasan tidak relevan, dan kesalahan ejaan.',
        points: ['Tulis spesifik', 'Berikan bukti', 'Periksa ejaan'],
        visual: 'check',
      },
      {
        title: 'Sesuaikan dengan tujuan',
        text: 'Baca kebutuhan PKL atau lowongan, tandai kata kunci, lalu cocokkan secara jujur dengan pengalaman dan skillmu.',
        points: ['Baca persyaratan', 'Tandai kata kunci', 'Jangan mengarang'],
        visual: 'spark',
      },
    ],
    activity: {
      title: 'Deskripsi Diri Nisa',
      scenario:
        'Nisa memiliki kemampuan desain Canva dan editing video, menjadi admin media sosial OSIS, serta pernah mengikuti lomba poster. Ia ingin mendaftar PKL sebagai content creator. Draf A: ‘Saya orang yang kreatif, pekerja keras, dan ingin mencari pengalaman.’ Draf B: ‘Siswi SMK yang terampil menggunakan Canva dan editing video, berpengalaman mengelola media sosial OSIS, dan ingin mengembangkan kemampuan sebagai content creator melalui PKL.’',
      prompts: [
        'Draf mana yang lebih tepat untuk CV Nisa?',
        'Apa kelemahan draf yang kurang tepat?',
        'Tuliskan deskripsi diri versimu dengan rumus siapa aku, kekuatanku, dan tujuanku.',
      ],
      discussion: [
        'Draf B lebih tepat karena memuat identitas, keterampilan, bukti pengalaman, dan tujuan yang relevan.',
        'Draf A terlalu umum, menggunakan klise tanpa bukti, dan belum menjelaskan tujuan secara spesifik.',
        'Jawaban siswa sebaiknya terdiri dari 40–60 kata, singkat, jujur, dan mengikuti tiga langkah: siapa aku, kekuatanku disertai bukti, dan tujuanku.',
      ],
    },
    quiz: [
      {
        question: 'Manakah pembuka deskripsi diri yang paling tepat untuk Nisa?',
        options: [
          'Saya orang biasa yang ingin mencoba',
          'Siswi Multimedia yang terampil Canva dan editing video',
          'Saya membutuhkan PKL untuk lulus',
          'Saya menyukai banyak hal',
        ],
        correct: 1,
      },
      {
        question:
          'Deskripsi diri menyebut ‘pekerja keras dan kreatif’ tanpa contoh. Perbaikan terbaik adalah...',
        options: [
          'Menghapus tujuan PKL',
          'Menambah lebih banyak kata sifat',
          'Menulisnya dengan huruf kapital',
          'Menambahkan bukti seperti pengalaman mengelola media sosial OSIS',
        ],
        correct: 3,
      },
      {
        question: 'Urutan rumus tiga langkah yang benar adalah...',
        options: [
          'Siapa aku → kekuatanku dan bukti → tujuanku',
          'Tujuan → hobi → data keluarga',
          'Kekuatan → gaji → tujuan',
          'Nama → alamat → alasan pribadi',
        ],
        correct: 0,
      },
      {
        question: 'Nisa melamar PKL content creator. Kalimat tujuan yang paling relevan adalah...',
        options: [
          'Ingin mencoba pekerjaan apa saja',
          'Ingin mendapatkan nilai sekolah',
          'Ingin mengembangkan kemampuan produksi konten dan berkontribusi pada media sosial perusahaan',
          'Ingin bekerja dekat rumah',
        ],
        correct: 2,
      },
      {
        question: 'Mengapa deskripsi diri perlu disesuaikan dengan lowongan?',
        options: [
          'Agar semua CV memiliki isi sama',
          'Agar kecocokan nyata antara kebutuhan dan kompetensi terlihat',
          'Agar deskripsi menjadi lebih panjang',
          'Agar dapat menambahkan kemampuan yang belum dimiliki',
        ],
        correct: 1,
      },
    ],
  },
  {
    title: 'Menulis Pengalaman dan Skill',
    goal: 'Menggali pengalaman relevan serta menulis pencapaian, hard skill, dan soft skill secara efektif.',
    pages: [
      {
        title: 'Pengalaman tidak harus pekerjaan',
        text: 'Gali pengalaman dari PKL, organisasi, lomba, proyek jurusan, praktik, usaha kecil, kegiatan sukarela, pelatihan, dan sertifikat.',
        points: ['Pilih 3–5 kegiatan', 'Utamakan relevansi', 'Gunakan pengalaman nyata'],
        visual: 'briefcase',
      },
      {
        title: 'Rumus menulis pengalaman',
        text: 'Tulis Peran – Organisasi | Periode, lalu 2–4 poin dengan rumus kata kerja aksi + kegiatan + hasil yang akurat.',
        points: ['Mengelola', 'Merancang', 'Mengoordinasikan'],
        visual: 'spark',
      },
      {
        title: 'Pencapaian dan sertifikat',
        text: 'Cantumkan nama prestasi atau sertifikat, penyelenggara, dan tahun hanya jika mendukung tujuan CV.',
        points: ['Nama pencapaian', 'Penyelenggara', 'Tahun'],
        visual: 'check',
      },
      {
        title: 'Hard skill dan soft skill',
        text: 'Kelompokkan skill teknis dan interpersonal, beri tingkat dasar/menengah/mahir, dan buktikan soft skill melalui pengalaman.',
        points: ['6–10 skill relevan', 'Tingkat kemampuan jujur', 'Soft skill berbukti'],
        visual: 'target',
      },
    ],
    activity: {
      title: 'Bongkar Pengalaman Fajar',
      scenario:
        'Fajar belum pernah bekerja, tetapi pernah menjadi koordinator perlengkapan class meeting, membantu usaha fotokopi keluarga, dan membuat proyek instalasi jaringan sekolah. Di CV, ia hanya menulis ‘aktif di sekolah’ dan ‘bisa komputer’ tanpa menjelaskan tugas atau hasilnya.',
      prompts: [
        'Pengalaman mana yang paling relevan untuk PKL teknisi jaringan?',
        'Bagaimana mengubah kalimat ‘aktif di sekolah’ menjadi poin pengalaman yang kuat?',
        'Hard skill dan soft skill apa yang dapat dibuktikan dari pengalaman Fajar?',
      ],
      discussion: [
        'Proyek instalasi jaringan paling relevan, lalu pengalaman membantu usaha fotokopi dapat dipakai untuk menunjukkan pelayanan dan ketelitian.',
        'Contoh yang lebih kuat: ‘Mengoordinasikan distribusi perlengkapan untuk 8 kelas sehingga seluruh pertandingan dimulai sesuai jadwal.’',
        'Hard skill-nya meliputi instalasi jaringan dan penggunaan komputer; soft skill-nya meliputi koordinasi, komunikasi, tanggung jawab, dan ketelitian.',
      ],
    },
    quiz: [
      {
        question:
          'Andi menjadi panitia dan mengelola daftar 120 peserta. Penulisan pengalaman yang paling kuat adalah...',
        options: [
          'Saya pernah menjadi panitia',
          'Panitia kegiatan sekolah',
          'Mengelola dan memverifikasi data 120 peserta sehingga registrasi berjalan tertib',
          'Suka membantu acara',
        ],
        correct: 2,
      },
      {
        question: 'Pengalaman mana yang paling relevan untuk PKL administrasi?',
        options: [
          'Merekap absensi dan mengelola dokumen organisasi',
          'Menonton film setiap akhir pekan',
          'Mengikuti semua akun media sosial',
          'Mencantumkan seluruh hobi',
        ],
        correct: 0,
      },
      {
        question: 'Informasi sertifikat yang lengkap terdiri dari...',
        options: [
          'Warna, ikon, dan ukuran',
          'Nama teman dan sekolah',
          'Foto dan alamat',
          'Nama sertifikat, penyelenggara, dan tahun',
        ],
        correct: 3,
      },
      {
        question: 'Bukti soft skill komunikasi yang paling meyakinkan adalah...',
        options: [
          'Menulis ‘komunikatif’ tanpa contoh',
          'Mengoordinasikan informasi untuk lima divisi saat kegiatan sekolah',
          'Menggunakan Microsoft Excel',
          'Memiliki sertifikat desain',
        ],
        correct: 1,
      },
      {
        question: 'Bagaimana menulis tingkat hard skill secara jujur?',
        options: [
          'Mengaku mahir pada semua aplikasi',
          'Tidak mencantumkan skill',
          'Kelompokkan skill relevan dan beri tingkat dasar, menengah, atau mahir sesuai kemampuan',
          'Menyalin daftar skill orang lain',
        ],
        correct: 2,
      },
    ],
  },
]
type LearningExtra = {
  why: string
  example: string
  remember: string
  funFact: string
}
const learningExtras: LearningExtra[][] = [
  [
    {
      why: 'CV bekerja seperti trailer film: pembaca belum melihat seluruh kemampuanmu, tetapi perlu mendapat gambaran yang cukup untuk ingin mengenalmu lebih lanjut.',
      example:
        'Siswa RPL dapat menampilkan proyek aplikasi kasir sekolah sebagai bukti kemampuan, meskipun belum pernah bekerja secara formal.',
      remember:
        'CV bukan riwayat hidup selengkap-lengkapnya; CV adalah pilihan informasi yang paling relevan.',
      funFact:
        'Perekrut sering melakukan pemindaian awal dalam hitungan detik, jadi informasi utama harus mudah ditemukan.',
    },
    {
      why: 'Ketiga dokumen menjawab pertanyaan berbeda: siapa kamu, mengapa kamu tertarik, dan apa bukti kemampuanmu.',
      example:
        'Untuk PKL desain, CV merangkum skill, surat lamaran menjelaskan motivasi, dan portofolio memperlihatkan poster atau video buatanmu.',
      remember: 'CV menceritakan kompetensi; portofolio membuktikannya.',
      funFact:
        'Tidak semua pekerjaan membutuhkan portofolio, tetapi proyek sekolah tetap dapat menjadi bukti kerja yang kuat.',
    },
    {
      why: 'CV membantu pembaca mengambil keputusan awal secara cepat sekaligus menyiapkan topik yang akan digali saat wawancara.',
      example:
        'Poin ‘mengelola data 120 peserta’ dapat memancing pertanyaan tentang ketelitian dan cara mengatasi data ganda.',
      remember: 'Setiap klaim dalam CV sebaiknya siap kamu jelaskan ketika wawancara.',
      funFact:
        'CV yang baik bukan yang paling panjang, melainkan yang membuat kecocokan kandidat terlihat jelas.',
    },
    {
      why: 'Tujuan yang berbeda membutuhkan penekanan berbeda. PKL menilai potensi belajar, sedangkan pekerjaan menilai kesiapan memberi kontribusi.',
      example:
        'CV PKL dapat menonjolkan praktik bengkel sekolah; CV kerja menambahkan hasil seperti jumlah kendaraan yang pernah ditangani.',
      remember:
        'Satu CV dasar boleh sama, tetapi fokusnya perlu disesuaikan untuk setiap kesempatan.',
      funFact:
        'Mengirim CV yang sama ke semua tempat sering membuat informasi penting justru tenggelam.',
    },
  ],
  [
    {
      why: 'Bagian CV membentuk jalur baca. Urutan yang rapi membantu pembaca menemukan kontak, kompetensi, dan bukti pengalaman tanpa menebak.',
      example:
        'Untuk siswa, pendidikan dan proyek relevan dapat ditempatkan sebelum pengalaman kerja karena itulah bukti terkuatnya.',
      remember: 'Susunan bagian mengikuti kekuatan kandidat dan kebutuhan tujuan.',
      funFact:
        'Judul bagian sederhana seperti ‘Pendidikan’ lebih mudah dipahami manusia maupun sistem ATS.',
    },
    {
      why: 'Bagian wajib memberi konteks dasar, sedangkan bagian opsional menambah bukti jika memang relevan.',
      example:
        'Sertifikat barista penting untuk melamar di kafe, tetapi tidak perlu diprioritaskan untuk posisi teknisi jaringan.',
      remember: 'Opsional bukan berarti harus selalu dimasukkan.',
      funFact:
        'CV satu halaman memaksa kita memilih informasi terbaik, bukan sekadar mengecilkan semua tulisan.',
    },
    {
      why: 'Relevansi membuat CV terasa dibuat khusus, bukan hasil salin-tempel. Pembaca dapat langsung menghubungkan pengalamanmu dengan kebutuhannya.',
      example:
        'Untuk administrasi, pengalaman merekap absensi lebih kuat daripada daftar hobi yang tidak berhubungan.',
      remember: 'Tanyakan: apakah informasi ini membantu pembaca menilai kecocokanku?',
      funFact:
        'Pengalaman kecil yang relevan sering lebih bernilai daripada pengalaman besar yang tidak berkaitan.',
    },
    {
      why: 'CV dapat berpindah tangan atau tersimpan lama. Data yang terlalu sensitif meningkatkan risiko penyalahgunaan identitas.',
      example:
        'Cukup tulis kota domisili; alamat rumah lengkap, NIK, dan nomor kartu keluarga tidak perlu dicantumkan kecuali diminta resmi.',
      remember: 'Profesional tidak berarti membuka seluruh data pribadi.',
      funFact:
        'Foto KTP dan dokumen keluarga bukan bagian CV dan sebaiknya tidak dikirim pada tahap awal seleksi.',
    },
  ],
  [
    {
      why: 'Format mengatur informasi mana yang terlihat lebih dahulu. Pilihan format harus membantu kekuatanmu muncul, bukan mengikuti tren desain.',
      example:
        'Siswa dengan banyak proyek memakai kombinasi; kandidat dengan pengalaman stabil dapat memakai kronologis.',
      remember: 'Pilih format berdasarkan isi yang kamu miliki.',
      funFact:
        'Format yang cantik tetapi menyembunyikan informasi penting tetap merupakan format yang buruk.',
    },
    {
      why: 'Pembaca CV PKL mencari potensi dan kesiapan dibimbing, sementara pembaca CV kerja mencari bukti kontribusi yang dapat segera digunakan.',
      example:
        'Proyek membuat animasi sekolah cocok untuk PKL; pengalaman menyelesaikan 12 konten klien cocok untuk pekerjaan.',
      remember: 'Ubah urutan dan kata kunci, bukan mengarang pengalaman baru.',
      funFact: 'Dua CV milik orang yang sama bisa berbeda fokus tanpa menjadi tidak jujur.',
    },
    {
      why: 'ATS membaca struktur dan kata, bukan mengagumi dekorasi. Informasi yang berada di gambar atau grafik dapat terlewat.',
      example:
        'Tulis ‘Microsoft Excel tingkat menengah’ sebagai teks, bukan grafik batang tanpa label.',
      remember: 'Sederhana, berbasis teks, dan memakai judul jelas adalah kombinasi aman.',
      funFact:
        'Tes cepat ATS: coba blok dan salin teks PDF. Jika tidak bisa, sistem mungkin kesulitan membacanya.',
    },
    {
      why: 'Nama file adalah kesan pertama sebelum dokumen dibuka. Ukuran yang ringan juga memudahkan pengiriman dan penyimpanan.',
      example: 'Gunakan CV_Nadia_RPL.pdf, bukan revisi_final_fix_baru2.pdf.',
      remember:
        'Simpan PDF berbasis teks dan buka ulang untuk memastikan tampilannya tidak berubah.',
      funFact:
        'Nama file profesional membantu perekrut menemukan dokumenmu di antara banyak lampiran.',
    },
  ],
  [
    {
      why: 'Desain adalah alat navigasi visual. Ruang kosong, perataan, dan kontras membantu mata bergerak dari nama menuju bukti kompetensi.',
      example:
        'Nama besar, judul bagian jelas, lalu bullet singkat lebih efektif daripada satu halaman penuh paragraf.',
      remember:
        'Desain harus mempercepat pemahaman, bukan meminta perhatian untuk dirinya sendiri.',
      funFact: 'Ruang kosong bukan ruang terbuang; ia membantu informasi penting bernapas.',
    },
    {
      why: 'Hierarki menunjukkan mana informasi utama, pendukung, dan detail. Tanpanya, semua teks terasa memiliki tingkat kepentingan yang sama.',
      example: 'Gunakan urutan nama posisi, organisasi, periode, lalu 2–4 bullet pencapaian.',
      remember: 'Konsistenkan posisi tanggal, gaya bullet, dan jarak antarbagian.',
      funFact:
        'Perataan kiri umumnya lebih cepat dipindai karena mata selalu kembali ke titik awal yang sama.',
    },
    {
      why: 'Ukuran dan kontras menentukan keterbacaan di layar maupun cetak. Terlalu banyak font dan warna membuat pembaca cepat lelah.',
      example:
        'Poppins untuk judul dan Arial untuk isi boleh digunakan, tetapi jangan menambahkan tiga font dekoratif lain.',
      remember: 'Gunakan maksimal dua font dan dua warna aksen dengan kontras yang cukup.',
      funFact: 'CV yang bagus tetap terbaca ketika dicetak hitam-putih.',
    },
    {
      why: 'Kita sering terlalu familiar dengan tulisan sendiri sehingga typo dan susunan janggal tidak terlihat.',
      example:
        'Minta teman mencari kontak, jurusan, dan skill utama dalam sepuluh detik; jika sulit, hierarkinya perlu diperbaiki.',
      remember: 'Periksa isi, tampilan HP, hasil PDF, dan ejaan sebelum mengirim.',
      funFact:
        'Membaca teks dari bawah ke atas dapat membantu menemukan typo karena otak tidak fokus pada alur cerita.',
    },
  ],
  [
    {
      why: 'Deskripsi diri adalah ringkasan nilai utama kandidat. Bagian ini membantu pembaca memahami arah CV sebelum melihat detail.',
      example:
        '‘Siswa Akuntansi yang teliti, terbiasa mengolah data Excel, dan mencari PKL administrasi’ lebih jelas daripada ‘saya pekerja keras’.',
      remember: 'Jawab tiga hal: siapa kamu, apa bukti kekuatanmu, dan kesempatan apa yang dicari.',
      funFact: 'Deskripsi diri bukan slogan motivasi; setiap kata harus menambah informasi.',
    },
    {
      why: 'Rumus tiga langkah mencegah deskripsi menjadi terlalu umum dan memastikan ada hubungan antara kemampuan dengan tujuan.',
      example:
        'Status: siswa DKV; bukti: mengelola konten OSIS; tujuan: berkontribusi sebagai content creator.',
      remember: 'Kekuatan tanpa bukti hanya terdengar seperti klaim.',
      funFact: 'Satu contoh konkret dapat lebih meyakinkan daripada lima kata sifat.',
    },
    {
      why: 'Kalimat aktif membuat kontribusimu terdengar jelas. Kata kerja seperti merancang, mengelola, dan memverifikasi menunjukkan tindakan.',
      example:
        'Ganti ‘bertanggung jawab pada media sosial’ menjadi ‘merancang dan menjadwalkan 12 konten media sosial OSIS’.',
      remember: 'Hindari klise yang tidak bisa dibuktikan.',
      funFact:
        'Membaca deskripsi dengan suara keras membantu menemukan kalimat yang terlalu panjang atau kaku.',
    },
    {
      why: 'Kata kunci membantu pembaca dan ATS melihat kecocokan, tetapi hanya boleh digunakan jika sesuai kemampuan nyata.',
      example:
        'Jika lowongan meminta Canva dan editing video, tampilkan pengalaman yang membuktikan kedua skill tersebut.',
      remember: 'Sesuaikan, jangan melebih-lebihkan.',
      funFact:
        'Kata kunci paling berguna biasanya muncul berulang pada deskripsi tugas dan persyaratan lowongan.',
    },
  ],
  [
    {
      why: 'Pengalaman adalah situasi ketika kamu menggunakan kemampuan untuk menghasilkan sesuatu, jadi tidak terbatas pada pekerjaan bergaji.',
      example:
        'Proyek sekolah, kepanitiaan, membantu usaha keluarga, dan kegiatan sukarela dapat menjadi pengalaman relevan.',
      remember: 'Cari kegiatan yang menunjukkan tindakan, tanggung jawab, dan hasil.',
      funFact:
        'Banyak siswa sebenarnya punya pengalaman, tetapi menyebutnya hanya ‘tugas sekolah’ sehingga nilainya tidak terlihat.',
    },
    {
      why: 'Rumus aksi + kegiatan + hasil mengubah daftar tugas menjadi bukti kontribusi yang mudah dibayangkan.',
      example:
        '‘Memverifikasi data 120 peserta sehingga registrasi selesai tepat waktu’ lebih kuat daripada ‘mengurus peserta’.',
      remember: 'Gunakan angka jika akurat, tetapi hasil kualitatif juga boleh.',
      funFact:
        'Angka kecil yang jujur lebih kuat daripada angka besar yang tidak dapat dijelaskan.',
    },
    {
      why: 'Prestasi dan sertifikat memperkuat kompetensi jika sumber, waktu, dan kaitannya jelas.',
      example:
        'Sertifikat Microsoft Office 2025 relevan untuk administrasi; sertifikat lomba futsal dapat mendukung disiplin tetapi bukan skill utama.',
      remember: 'Cantumkan nama, penyelenggara, dan tahun.',
      funFact: 'Sertifikat kedaluwarsa atau tidak relevan sebaiknya tidak memenuhi halaman CV.',
    },
    {
      why: 'Hard skill menjelaskan apa yang dapat kamu kerjakan; soft skill menjelaskan bagaimana kamu bekerja bersama orang lain.',
      example:
        'Excel adalah hard skill, sedangkan ketelitian dibuktikan lewat pengalaman memeriksa ratusan baris data.',
      remember: 'Daftar skill harus relevan, jujur, dan memiliki bukti.',
      funFact:
        'Menulis ‘komunikatif’ lebih lemah daripada menunjukkan pengalaman mempresentasikan proyek kepada tiga kelas.',
    },
  ],
]
const quizInsights: string[][] = [
  [
    'CV memang dirancang sebagai ringkasan profil, pendidikan, pengalaman, dan keterampilan sebelum tahap wawancara.',
    'Ketiga dokumen saling melengkapi: CV merangkum, surat lamaran menjelaskan motivasi, dan portofolio memberi bukti karya.',
    'Praktik konfigurasi dan sertifikat teknis langsung menunjukkan kecocokan Dimas dengan tugas teknisi jaringan.',
    'Klaim berlebihan mudah terbongkar saat tes atau wawancara dan dapat merusak kepercayaan.',
    'Untuk PKL, jurusan, keterampilan dasar, proyek sekolah, dan kesiapan belajar adalah bukti potensi yang paling relevan.',
  ],
  [
    'Prioritas pertama adalah melindungi data pribadi sekaligus menambahkan informasi profesional yang benar-benar dibutuhkan.',
    'Urutan tersebut membawa pembaca dari identitas menuju bukti kompetensi secara logis.',
    'Nomor kartu keluarga adalah data sensitif dan tidak membantu penilaian kompetensi kandidat.',
    'Pengalaman organisasi dapat menjadi bukti komunikasi, koordinasi, atau tanggung jawab jika terkait dengan tujuan.',
    'Email profesional dan nomor aktif membuat kandidat mudah dihubungi sekaligus memberi kesan serius.',
  ],
  [
    'Format fungsional atau kombinasi membantu proyek dan keterampilan Alya tampil lebih kuat daripada riwayat kerja yang belum ada.',
    'Pengalaman PKL adalah bukti terkuat Rafi sehingga perlu ditempatkan pada area yang cepat terlihat.',
    'ATS lebih mudah membaca teks satu kolom dengan judul bagian yang jelas dan file PDF berbasis teks.',
    'Penyederhanaan aset dan ekspor PDF berbasis teks memperbaiki ukuran file sekaligus keterbacaan ATS.',
    'Nama file yang memuat jenis dokumen, nama, dan bidang mudah dikenali serta terlihat profesional.',
  ],
  [
    'Terlalu banyak font, warna, dan teks kecil merusak hierarki sehingga informasi penting sulit dipindai.',
    'Satu–dua font, warna terbatas, dan ruang kosong konsisten menjaga tampilan rapi tanpa terasa membosankan.',
    'Tes di HP dan pemindaian sepuluh detik menunjukkan apakah informasi utama benar-benar mudah ditemukan.',
    'Perbedaan ukuran nama, judul, dan isi menciptakan hierarki visual yang membantu pembaca.',
    'Kontras memastikan teks tetap terbaca meski warna aksen hilang saat dicetak hitam-putih.',
  ],
  [
    'Pembuka tersebut langsung menyebut status dan keterampilan relevan, bukan sekadar kata sifat umum.',
    'Bukti pengalaman mengelola media sosial membuat klaim kreatif dan pekerja keras menjadi lebih meyakinkan.',
    'Urutan identitas, bukti kekuatan, lalu tujuan menghasilkan deskripsi yang lengkap tetapi tetap ringkas.',
    'Tujuan itu spesifik pada posisi dan menunjukkan keinginan belajar sekaligus kontribusi.',
    'Penyesuaian membuat hubungan antara kebutuhan lowongan dan kompetensi nyata kandidat terlihat jelas.',
  ],
  [
    'Kalimat tersebut memakai kata kerja aksi, menyebut skala pekerjaan, dan menjelaskan hasilnya.',
    'Pengelolaan absensi dan dokumen langsung berkaitan dengan tanggung jawab administrasi.',
    'Nama sertifikat, penyelenggara, dan tahun membuat pencapaian dapat dipahami serta diverifikasi.',
    'Koordinasi lima divisi adalah situasi nyata yang membuktikan kemampuan komunikasi.',
    'Tingkat dasar, menengah, atau mahir harus mencerminkan kemampuan yang benar-benar dapat didemonstrasikan.',
  ],
]
const testQuestions = [
  {
    question:
      'Raka akan mendaftar PKL. Perusahaan meminta satu dokumen yang dapat memberi gambaran cepat tentang profil, pendidikan, pengalaman, dan keterampilannya. Dokumen apa yang harus disiapkan Raka?',
    options: ['Curriculum Vitae', 'Surat izin kegiatan', 'Daftar nilai saja', 'Kontrak kerja'],
    correct: 0,
  },
  {
    question:
      'Sinta mengirim CV yang berisi seluruh cerita pribadi sejak SD, tetapi informasi skill dan proyeknya sulit ditemukan. Perbaikan yang paling tepat adalah...',
    options: [
      'Menambah cerita pribadi agar CV semakin lengkap',
      'Meringkas CV dan menonjolkan informasi yang relevan dengan posisi',
      'Menghapus semua pengalaman dan hanya menyisakan nama',
      'Mengganti CV dengan surat perjanjian kerja',
    ],
    correct: 1,
  },
  {
    question:
      'Bagas menulis nama, email profesional, nomor HP aktif, NIK, nomor kartu keluarga, dan alamat rumah lengkap. Informasi mana yang sebaiknya dihapus pada tahap awal lamaran?',
    options: [
      'Nama dan kota domisili',
      'Email profesional dan nomor HP',
      'NIK, nomor kartu keluarga, dan alamat lengkap',
      'Jurusan dan nama sekolah',
    ],
    correct: 2,
  },
  {
    question:
      'Dewi belum pernah bekerja, tetapi memiliki proyek desain kemasan, menjadi admin media sosial kelas, dan mengikuti pelatihan Canva. Susunan CV yang paling membantu Dewi adalah...',
    options: [
      'Data keluarga → hobi → foto → alamat lengkap',
      'Identitas → deskripsi diri → pendidikan → proyek dan skill relevan',
      'Pengalaman kerja kosong → informasi pribadi → warna favorit',
      'Sertifikat → NIK → seluruh kegiatan tanpa seleksi',
    ],
    correct: 1,
  },
  {
    question:
      'Sebuah portal rekrutmen menggunakan ATS. CV mana yang memiliki peluang paling baik untuk terbaca sistem?',
    options: [
      'CV dua kolom dengan seluruh informasi berada di dalam gambar',
      'CV penuh grafik skill tanpa label teks',
      'CV satu kolom, judul bagian jelas, dan PDF berbasis teks',
      'CV dengan banyak ikon dekoratif dan tabel bertingkat',
    ],
    correct: 2,
  },
  {
    question: 'Nisa melamar PKL sebagai content creator. Deskripsi diri mana yang paling kuat?',
    options: [
      'Saya kreatif, baik, rajin, dan menyukai banyak hal.',
      'Siswi Multimedia yang terampil Canva dan editing video, berpengalaman mengelola media sosial OSIS, dan ingin berkontribusi dalam produksi konten.',
      'Saya membutuhkan PKL agar dapat lulus sekolah tepat waktu.',
      'Saya belum punya pengalaman tetapi ingin mencoba pekerjaan apa saja.',
    ],
    correct: 1,
  },
  {
    question:
      'Andi memverifikasi data 120 peserta saat menjadi panitia. Penulisan pengalaman mana yang paling menunjukkan kontribusinya?',
    options: [
      'Pernah menjadi panitia kegiatan sekolah',
      'Membantu teman ketika acara berlangsung',
      'Mengelola dan memverifikasi data 120 peserta sehingga registrasi berjalan tertib',
      'Bertanggung jawab atas berbagai hal dalam acara',
    ],
    correct: 2,
  },
  {
    question:
      'Budi melamar PKL administrasi. Ia menguasai Excel, pernah merekap absensi, dan juga memenangkan lomba futsal. Informasi mana yang sebaiknya mendapat ruang paling besar?',
    options: [
      'Kemampuan Excel dan pengalaman merekap absensi',
      'Daftar seluruh pertandingan futsal yang pernah ditonton',
      'Data lengkap anggota keluarga',
      'Semua hobi agar CV terlihat panjang',
    ],
    correct: 0,
  },
  {
    question:
      'Temanmu tidak dapat menemukan nomor kontak dan skill utama dalam sepuluh detik karena font kecil, warna terlalu banyak, dan jarak tidak konsisten. Langkah revisi terbaik adalah...',
    options: [
      'Menambah ikon dan warna agar halaman lebih ramai',
      'Merapikan hierarki, memperbesar teks isi, membatasi warna, dan menyamakan jarak',
      'Mengubah seluruh teks menjadi gambar',
      'Mengecilkan margin dan font agar lebih banyak informasi masuk',
    ],
    correct: 1,
  },
  {
    question:
      'CV final sudah selesai ditulis. Urutan pemeriksaan mana yang paling aman sebelum dikirim?',
    options: [
      'Kirim dulu, lalu periksa jika perusahaan membalas',
      'Periksa relevansi isi, ejaan, keterbacaan, tampilan PDF, nama file, lalu revisi',
      'Tambahkan seluruh data pribadi agar tidak ada informasi yang kurang',
      'Ubah semua bullet menjadi paragraf panjang agar terlihat formal',
    ],
    correct: 1,
  },
] as const
const testInsights = [
  'CV adalah dokumen ringkas yang memperkenalkan profil, pendidikan, pengalaman, dan keterampilan sebelum kandidat masuk ke tahap seleksi berikutnya.',
  'CV perlu dipilih dan diringkas sesuai tujuan. Cerita yang tidak relevan justru menyulitkan pembaca menemukan kekuatan utama kandidat.',
  'NIK, nomor kartu keluarga, dan alamat lengkap merupakan data sensitif yang tidak dibutuhkan untuk menilai kompetensi pada tahap awal.',
  'Saat pengalaman kerja belum ada, proyek, pendidikan, kegiatan, dan skill relevan menjadi bukti utama yang perlu disusun secara logis.',
  'ATS lebih mudah membaca struktur satu kolom, judul bagian yang jelas, dan teks yang dapat diseleksi daripada informasi di dalam gambar.',
  'Deskripsi Nisa menyebut status, skill, bukti pengalaman, dan tujuan posisi sehingga jauh lebih spesifik dan meyakinkan.',
  'Poin pengalaman yang kuat memakai kata kerja aksi, skala pekerjaan, dan hasil sehingga kontribusi kandidat dapat dibayangkan.',
  'Untuk PKL administrasi, Excel dan pengalaman merekap data paling langsung menunjukkan kecocokan dengan tugas yang akan dikerjakan.',
  'Hierarki, ukuran teks, warna terbatas, dan jarak konsisten membuat informasi penting cepat ditemukan tanpa menghilangkan isi relevan.',
  'Pemeriksaan akhir harus mencakup isi, ejaan, keterbacaan, file PDF, dan nama file agar kesalahan kecil tidak merusak kesan profesional.',
]
const menuItems: {
  screen: Screen
  title: string
  desc: string
  icon: IconName
  tag: string
}[] = [
  {
    screen: 'pretest',
    title: 'Pretest Diagnostik',
    desc: 'Ukur pengetahuan awalmu tentang CV.',
    icon: 'target',
    tag: 'Opsional',
  },
  {
    screen: 'materials',
    title: 'Materi Pembelajaran',
    desc: 'Pilih satu dari enam materi interaktif.',
    icon: 'book',
    tag: '6 materi',
  },
  {
    screen: 'references',
    title: 'Referensi',
    desc: 'Contoh CV, video, dan infografis.',
    icon: 'file',
    tag: 'Buka kapan saja',
  },
  {
    screen: 'guide',
    title: 'Panduan Evaluasi',
    desc: 'Pelajari cara memakai modul dan kuis.',
    icon: 'help',
    tag: 'Petunjuk',
  },
  {
    screen: 'posttest',
    title: 'Evaluasi Akhir',
    desc: 'Ukur perkembangan setelah belajar.',
    icon: 'spark',
    tag: 'Opsional',
  },
  {
    screen: 'exit',
    title: 'Keluar',
    desc: 'Akhiri sesi pembelajaran Kariera.',
    icon: 'exit',
    tag: 'Tutup sesi',
  },
]

function Progress({ value }: { value: number }) {
  return (
    <div
      className="progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
    >
      <i style={{ width: `${value}%` }} />
    </div>
  )
}
function App() {
  const [screen, setScreen] = useStored<Screen>('kariera-slide-screen', 'home')
  const [completed, setCompleted] = useStored<number[]>('kariera-slide-completed', [])
  const [scores, setScores] = useStored<Record<number, number>>('kariera-slide-scores', {})
  const [tests, setTests] = useStored<{
    pre: number | null
    post: number | null
  }>('kariera-slide-tests', { pre: null, post: null })
  const [identity, setIdentity] = useStored<IdentityData>('kariera-identity', {
    name: '',
    className: '',
    major: '',
    school: '',
  })
  const [activities, setActivities] = useStored<number[]>('kariera-completed-activities', [])
  const [lessonIndex, setLessonIndex] = useStored('kariera-current-lesson', 0)
  const [phase, setPhase] = useStored<LessonPhase>('kariera-current-lesson-phase', 'intro')
  const [contentPage, setContentPage] = useStored('kariera-current-content-page', 0)
  const [lastLearningScreen, setLastLearningScreen] = useStored<Screen>(
    'kariera-last-learning-screen',
    'materials',
  )
  const [exitConfirm, setExitConfirm] = useState(false)
  const identityComplete = Boolean(identity.name.trim() && identity.school.trim())
  useEffect(() => {
    if (
      screen === 'materials' ||
      screen === 'lesson' ||
      screen === 'check' ||
      screen === 'revise' ||
      screen === 'posttest' ||
      screen === 'complete'
    )
      setLastLearningScreen(screen)
  }, [screen, setLastLearningScreen])
  const navigate = (next: Screen) => {
    if (next === 'exit' && screen !== 'complete' && (completed.length > 0 || tests.pre !== null)) {
      setExitConfirm(true)
      return
    }
    setScreen(next)
  }
  const openLesson = (index: number) => {
    setLessonIndex(index)
    setPhase('intro')
    setContentPage(0)
    setScreen('lesson')
  }
  const finishLesson = (score: number) => {
    setScores({ ...scores, [lessonIndex]: score })
    if (score >= 80 && !completed.includes(lessonIndex))
      setCompleted([...completed, lessonIndex].sort())
  }
  const progress = Math.round((completed.length / 6) * 100)
  const xp =
    (tests.pre !== null ? 50 : 0) +
    activities.length * 30 +
    Object.keys(scores).length * 40 +
    completed.length * 110 +
    (tests.post !== null ? 100 : 0)
  const resumeJourney = () => {
    if (!identityComplete) {
      setScreen('identity')
      return
    }
    if (tests.pre === null) {
      setScreen('pretest')
      return
    }
    if (completed.length === 6) {
      setScreen(
        lastLearningScreen === 'complete' ||
          lastLearningScreen === 'posttest' ||
          lastLearningScreen === 'revise' ||
          lastLearningScreen === 'check'
          ? lastLearningScreen
          : 'check',
      )
      return
    }
    setScreen(lastLearningScreen === 'lesson' ? 'lesson' : 'materials')
  }
  return (
    <div className="app">
      {screen !== 'home' && screen !== 'identity' && screen !== 'pretest' && (
        <Header screen={screen} progress={progress} xp={xp} navigate={navigate} />
      )}
      {(screen === 'identity' || screen === 'pretest') && (
        <button
          className="floating-back"
          onClick={() =>
            setScreen(screen === 'identity' ? 'home' : tests.pre !== null ? 'home' : 'identity')
          }
        >
          <Icon name="back" size={18} />
          <span>Kembali</span>
        </button>
      )}
      <main
        key={screen}
        className={`viewport screen-${screen} ${
          screen === 'home' || screen === 'identity' || screen === 'pretest' ? 'home-viewport' : ''
        }`}
      >
        {screen === 'home' && (
          <Home
            start={resumeJourney}
            identityComplete={identityComplete}
            learnerName={identity.name}
            pretestScore={tests.pre}
            completed={completed.length}
            progress={progress}
            xp={xp}
            viewPretest={() => setScreen('pretest')}
          />
        )}
        {screen === 'identity' && (
          <IdentityForm
            identity={identity}
            setIdentity={setIdentity}
            done={() => navigate('pretest')}
          />
        )}
        {screen === 'menu' && (
          <MainMenu
            learnerName={identity.name}
            progress={progress}
            xp={xp}
            tests={tests}
            completed={completed}
            choose={navigate}
          />
        )}
        {screen === 'materials' && (
          <Materials
            learnerName={identity.name}
            completed={completed}
            scores={scores}
            open={openLesson}
          />
        )}
        {screen === 'lesson' && (
          <LessonPlayer
            lesson={lessons[lessonIndex]}
            index={lessonIndex}
            phase={phase}
            setPhase={setPhase}
            contentPage={contentPage}
            setContentPage={setContentPage}
            savedScore={scores[lessonIndex]}
            finish={finishLesson}
            completeActivity={() => {
              if (!activities.includes(lessonIndex))
                setActivities([...activities, lessonIndex].sort())
            }}
            nextLesson={() => (lessonIndex < 5 ? openLesson(lessonIndex + 1) : navigate('check'))}
            menu={() => navigate('materials')}
          />
        )}
        {screen === 'pretest' && (
          <Test
            learnerName={identity.name}
            mode="pre"
            previous={tests}
            finish={(score) => setTests({ ...tests, pre: score })}
            done={() => navigate('materials')}
          />
        )}
        {screen === 'posttest' && (
          <Test
            learnerName={identity.name}
            mode="post"
            previous={tests}
            finish={(score) => setTests({ ...tests, post: score })}
            done={() => navigate('complete')}
            skip={() => navigate('complete')}
          />
        )}
        {screen === 'references' && <References />}
        {screen === 'guide' && <Guide />}
        {screen === 'check' && (
          <CvCheck revise={() => navigate('revise')} complete={() => navigate('posttest')} />
        )}
        {screen === 'revise' && <Revision back={() => navigate('check')} />}
        {screen === 'complete' && (
          <Complete
            learnerName={identity.name}
            completed={completed.length}
            tests={tests}
            menu={() => navigate('materials')}
            exit={() => setScreen('exit')}
          />
        )}
        {screen === 'exit' && <ExitScreen home={() => setScreen('home')} />}
      </main>
      {exitConfirm && (
        <ConfirmExit
          cancel={() => setExitConfirm(false)}
          confirm={() => {
            setExitConfirm(false)
            setScreen('exit')
          }}
        />
      )}
    </div>
  )
}
function Header({
  screen,
  progress,
  xp,
  navigate,
}: {
  screen: Screen
  progress: number
  xp: number
  navigate: (s: Screen) => void
}) {
  return (
    <header className="topbar">
      <button className="brand" onClick={() => navigate('home')}>
        <span className="logo-crop">
          <img src={karieraLogo} alt="" />
        </span>
        <span>
          Kariera<small>CAREER QUEST</small>
        </span>
      </button>
      <nav>
        <button onClick={() => navigate('home')}>
          <Icon name="home" />
          Beranda
        </button>
        <button
          className={screen === 'materials' ? 'active' : ''}
          onClick={() => navigate('materials')}
        >
          <Icon name="grid" />
          Menu Materi
        </button>
        <button onClick={() => navigate('references')}>
          <Icon name="file" />
          Referensi
        </button>
        <button className="exit-nav" onClick={() => navigate('exit')}>
          <Icon name="exit" />
          Tutup Sesi
        </button>
      </nav>
      <div className="header-stats">
        <div className="header-xp">
          <span>
            <Icon name="spark" size={14} />
          </span>
          <div>
            <small>XP</small>
            <b>{xp}</b>
          </div>
        </div>
        <div className="header-learning">
          <span>
            Progress <b>{progress}%</b>
          </span>
          <Progress value={progress} />
        </div>
      </div>
    </header>
  )
}
function Home({
  start,
  identityComplete,
  learnerName,
  pretestScore,
  completed,
  progress,
  xp,
  viewPretest,
}: {
  start: () => void
  identityComplete: boolean
  learnerName: string
  pretestScore: number | null
  completed: number
  progress: number
  xp: number
  viewPretest: () => void
}) {
  const stage = !identityComplete
    ? 'Belum mengisi identitas'
    : pretestScore === null
      ? 'Identitas tersimpan • Pre-Test belum selesai'
      : completed === 6
        ? 'Seluruh materi selesai • Tahap akhir'
        : completed > 0
          ? `Sedang belajar • ${completed}/6 materi selesai`
          : 'Pre-Test selesai • Siap mulai Materi 1'
  const actionLabel = !identityComplete
    ? 'Mulai & Isi Identitas'
    : pretestScore === null
      ? 'Lanjut ke Pre-Test'
      : completed === 6
        ? 'Lanjutkan Tahap Akhir'
        : completed > 0
          ? 'Lanjutkan Belajar'
          : 'Mulai Materi 1'
  return (
    <section className={`home-slide ${identityComplete ? 'returning-home' : ''}`}>
      <div className="home-copy">
        {identityComplete && (
          <div className="returning-player">
            <span>{learnerName.trim().charAt(0).toUpperCase()}</span>
            <div>
              <small>AKUN BERHASIL DIPULIHKAN</small>
              <b>Selamat Datang Kembali, {learnerName}! 👋</b>
              <p>
                Senang melihatmu kembali! Yuk, lanjutkan perjalanan belajarmu dari progres terakhir.
              </p>
            </div>
            <em>Data tersimpan</em>
          </div>
        )}
        <h1 className="home-title">
          Siapkan kariermu.
          <br />
          <span className="fg-inline-italic">Bangun CV-mu.</span>
        </h1>
        <p>
          Pelajari cara membuat CV untuk PKL dan pekerjaan pertama melalui materi singkat,
          aktivitas, dan evaluasi.
        </p>
        {identityComplete && (
          <div className="home-learning-status">
            <header>
              <div>
                <small>STATUS PERJALANAN</small>
                <b>{stage}</b>
              </div>
              <span>{progress}%</span>
            </header>
            <Progress value={progress} />
            <footer>
              <span>
                <Icon name="spark" size={15} /> {xp} XP
              </span>
              {pretestScore !== null && (
                <button onClick={viewPretest}>
                  <Icon name="target" size={15} />
                  Lihat Hasil Pre-Test ({pretestScore})
                </button>
              )}
            </footer>
          </div>
        )}
        <button className="primary-button home-resume-button" onClick={start}>
          {actionLabel} <Icon name="arrow" size={19} />
        </button>
      </div>
      <div className="hero-visual">
        <div className="cv-card">
          <header>
            <span>NP</span>
            <div>
              <b>Nadia Putri</b>
              <small>Siswa Rekayasa Perangkat Lunak</small>
            </div>
          </header>
          <b>PROFIL</b>
          <i />
          <i />
          <b>PENGALAMAN</b>
          <i />
          <i />
          <b>SKILL</b>
          <div>
            <span>Figma</span>
            <span>HTML</span>
            <span>Teliti</span>
          </div>
        </div>
        <div className="career-badge">
          <Icon name="briefcase" />
          <b>Siap menuju dunia kerja</b>
        </div>
      </div>
      <button className="home-logo" onClick={start}>
        <img src={karieraLogo} alt="Kariera" />
      </button>
    </section>
  )
}
function IdentityForm({
  identity,
  setIdentity,
  done,
}: {
  identity: IdentityData
  setIdentity: (value: IdentityData) => void
  done: () => void
}) {
  const [showError, setShowError] = useState(false)
  const fields = [
    ['name', 'Nama lengkap'],
    ['school', 'Asal sekolah'],
  ] as const
  const submit = () => {
    if (fields.some(([key]) => !identity[key].trim())) {
      setShowError(true)
      window.setTimeout(() => setShowError(false), 2600)
      return
    }
    done()
  }
  return (
    <section className="identity-slide">
      <div className="identity-card">
        <aside className="identity-mission">
          <div className="mission-logo">
            <img src={karieraLogo} alt="Kariera" />
          </div>
          <span>PROFILE SETUP</span>
          <h2>Siapkan profil pemainmu</h2>
          <p>
            Identitasmu akan dipakai untuk menyapa perjalanan belajar dan menuliskan nama pada
            sertifikat.
          </p>
          <div className="mission-route">
            <div className="active">
              <b>1</b>
              <span>
                Isi Identitas<small>Sedang dikerjakan</small>
              </span>
            </div>
            <i />
            <div>
              <b>2</b>
              <span>
                Pretest<small>Cek kemampuan awal</small>
              </span>
            </div>
            <i />
            <div>
              <b>3</b>
              <span>
                Menu Materi<small>Mulai petualangan</small>
              </span>
            </div>
          </div>
          <em>
            <Icon name="spark" size={16} /> Progresmu tersimpan otomatis
          </em>
        </aside>
        <div className="identity-form-panel">
          <header>
            <span className="eyebrow">KENALAN DULU</span>
            <h1>Isi Identitasmu</h1>
            <p>Tulis namamu dengan benar karena akan dipakai pada sertifikat.</p>
          </header>
          <div className="identity-grid">
            {fields.map(([key, label]) => (
              <label key={key}>
                <span>{label}</span>
                <input
                  className={showError && !identity[key].trim() ? 'invalid' : ''}
                  value={identity[key]}
                  onChange={(event) => {
                    setIdentity({ ...identity, [key]: event.target.value })
                    setShowError(false)
                  }}
                  placeholder="Tulis di sini..."
                />
              </label>
            ))}
          </div>
          <button className="identity-next" onClick={submit}>
            Lanjut
          </button>
        </div>
      </div>
      {showError && (
        <div className="identity-alert" role="alert">
          <span>!</span>
          <b>Mohon lengkapi semua kolom</b>
        </div>
      )}
    </section>
  )
}
function MainMenu({
  learnerName,
  progress,
  xp,
  tests,
  completed,
  choose,
}: {
  learnerName: string
  progress: number
  xp: number
  tests: { pre: number | null; post: number | null }
  completed: number[]
  choose: (s: Screen) => void
}) {
  const rank =
    xp >= 1000
      ? 'CV Champion'
      : xp >= 600
        ? 'Career Explorer'
        : xp >= 250
          ? 'Skill Builder'
          : 'CV Rookie'
  return (
    <Slide
      title={`Halo, ${learnerName || 'Siswa'}!`}
      eyebrow="PILIH JALUR BELAJARMU"
      subtitle="Kamu bebas memilih materi atau membuka referensi kapan saja."
      meta={`${completed.length}/6 materi selesai`}
    >
      <div className="menu-grid">
        {menuItems.map((item, i) => (
          <button
            key={item.screen}
            className={item.screen === 'exit' ? 'danger-card' : ''}
            onClick={() => choose(item.screen)}
          >
            <span className="menu-icon">
              <Icon name={item.icon} size={24} />
            </span>
            <div>
              <small>{item.tag}</small>
              <b>{item.title}</b>
              <p>{item.desc}</p>
            </div>
            <Icon name="arrow" />
          </button>
        ))}
      </div>
      <div className="dashboard-metrics">
        <article className="xp-metric">
          <span>
            <Icon name="spark" size={20} />
          </span>
          <div>
            <small>EXPERIENCE POINTS</small>
            <b>{xp} XP</b>
            <p>Hadiah dari aktivitas dan tantangan yang kamu selesaikan.</p>
            <em>Badge: {rank}</em>
          </div>
        </article>
        <article className="learning-metric">
          <div>
            <small>PROGRESS BELAJAR</small>
            <b>{progress}% selesai</b>
            <p>{completed.length} dari 6 materi sudah kamu tuntaskan.</p>
          </div>
          <Progress value={progress} />
        </article>
        <article className="score-metric">
          <span>
            Pre-Test <b>{tests.pre ?? '—'}</b>
          </span>
          <span>
            Post Test <b>{tests.post ?? '—'}</b>
          </span>
        </article>
      </div>
    </Slide>
  )
}
function Materials({
  learnerName,
  completed,
  scores,
  open,
}: {
  learnerName: string
  completed: number[]
  scores: Record<number, number>
  open: (n: number) => void
}) {
  const nextLesson = lessons.findIndex((_, index) => !completed.includes(index))
  const recommended = nextLesson === -1 ? 5 : nextLesson
  const progress = Math.round((completed.length / lessons.length) * 100)
  const lessonLabels = [
    'Kenalan dengan CV',
    'Susun isi penting',
    'Pilih format terbaik',
    'Rapikan tampilan',
    'Tulis profil diri',
    'Buktikan pengalaman',
  ]
  return (
    <Slide
      className="materials-hub"
      title="Menu Materi"
      eyebrow="PETA BELAJAR CV"
      subtitle={`Hai, ${learnerName || 'Siswa'}! Selesaikan setiap quest dan kumpulkan nilai minimal 80.`}
      meta={`${completed.length}/6 selesai`}
    >
      <div className="materials-overview">
        <div className="journey-progress">
          <span style={{ '--progress': `${progress}%` } as React.CSSProperties}>
            <b>{progress}%</b>
          </span>
          <div>
            <small>PROGRES PERJALANAN</small>
            <b>
              {completed.length === 6
                ? 'Semua materi selesai!'
                : `${6 - completed.length} quest lagi menuju CV siap pakai`}
            </b>
            <div className="journey-bar">
              <i style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
        <button className="continue-quest" onClick={() => open(recommended)}>
          <span>
            <Icon name={completed.length === 6 ? 'check' : 'play'} size={19} />
          </span>
          <div>
            <small>{completed.length === 6 ? 'ULANGI QUEST' : 'REKOMENDASI UNTUKMU'}</small>
            <b>Materi {recommended + 1}</b>
          </div>
          <Icon name="arrow" size={18} />
        </button>
      </div>
      <div className="lesson-grid quest-grid">
        {lessons.map((lesson, i) => {
          const isDone = completed.includes(i)
          const isUnlocked = isDone || i === 0 || completed.includes(i - 1)
          return (
            <button
              key={lesson.title}
              className={`${isDone ? 'done' : ''} ${
                i === recommended && isUnlocked ? 'recommended' : ''
              } ${isUnlocked ? '' : 'locked'}`}
              onClick={() => isUnlocked && open(i)}
              disabled={!isUnlocked}
            >
              <header>
                <span className="quest-number">
                  {isDone ? (
                    <Icon name="check" size={18} />
                  ) : isUnlocked ? (
                    String(i + 1).padStart(2, '0')
                  ) : (
                    <Icon name="lock" size={17} />
                  )}
                </span>
                <div>
                  <small>QUEST {i + 1} • 10–15 MENIT</small>
                  <b>{lessonLabels[i]}</b>
                </div>
                <span className="quest-icon">
                  <Icon name={isUnlocked ? lesson.pages[0].visual : 'lock'} size={20} />
                </span>
              </header>
              <div className="quest-copy">
                <b>{lesson.title}</b>
                <p>
                  {isUnlocked
                    ? lesson.goal
                    : `Selesaikan Materi ${i} dengan nilai minimal 80 untuk membuka quest ini.`}
                </p>
              </div>
              <footer>
                <span>
                  {isDone
                    ? 'Selesai'
                    : !isUnlocked
                      ? 'Terkunci'
                      : i === recommended
                        ? 'Lanjutkan di sini'
                        : 'Siap dibuka'}
                </span>
                <em>
                  {!isUnlocked ? (
                    <>
                      <Icon name="lock" size={14} /> Belum terbuka
                    </>
                  ) : scores[i] !== undefined ? (
                    <>
                      Skor <b>{scores[i]}</b>
                      <Icon name="arrow" size={15} />
                    </>
                  ) : (
                    <>
                      Mulai <Icon name="arrow" size={15} />
                    </>
                  )}
                </em>
              </footer>
            </button>
          )
        })}
      </div>
    </Slide>
  )
}
function Slide({
  title,
  eyebrow,
  subtitle,
  meta,
  className = '',
  children,
}: {
  title: string
  eyebrow?: string
  subtitle?: string
  meta?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <section className={`slide ${className}`}>
      <div className="game-decor" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <header className="slide-heading">
        <div className="heading-rank">
          <span>QUEST</span>
          <b>CV</b>
        </div>
        <div>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {meta && <span className="meta-pill">{meta}</span>}
      </header>
      <div className="slide-content">{children}</div>
    </section>
  )
}
function LessonPlayer({
  lesson,
  index,
  phase,
  setPhase,
  contentPage,
  setContentPage,
  savedScore,
  finish,
  completeActivity,
  nextLesson,
  menu,
}: {
  lesson: Lesson
  index: number
  phase: LessonPhase
  setPhase: (p: LessonPhase) => void
  contentPage: number
  setContentPage: (n: number) => void
  savedScore?: number
  finish: (n: number) => void
  completeActivity: () => void
  nextLesson: () => void
  menu: () => void
}) {
  if (phase === 'intro')
    return (
      <Slide
        className="lesson-slide lesson-intro-slide"
        title={lesson.title}
        eyebrow={`MATERI ${index + 1} DARI 6`}
        subtitle={lesson.goal}
        meta="± 15 menit"
      >
        <div className="intro-panel">
          <div className="lesson-number">0{index + 1}</div>
          <div>
            <h2>Tujuan pembelajaran</h2>
            <p>Setelah materi ini, kamu mampu {lesson.goal.toLowerCase()}</p>
            <div className="route">
              <span className="active">Pembuka</span>
              <i />
              <span>Pembahasan</span>
              <i />
              <span>Studi Kasus</span>
              <i />
              <span>Kuis</span>
            </div>
          </div>
          <button className="primary-button" onClick={() => setPhase('content')}>
            Mulai Materi <Icon name="arrow" />
          </button>
        </div>
      </Slide>
    )
  if (phase === 'content') {
    const page = lesson.pages[contentPage]
    const extra = learningExtras[index][contentPage]
    return (
      <Slide
        key={`content-${contentPage}`}
        className="lesson-slide lesson-content-slide"
        title={page.title}
        eyebrow={`MATERI ${index + 1} • HALAMAN ${contentPage + 1} DARI ${lesson.pages.length}`}
        meta={`${Math.round(((contentPage + 1) / lesson.pages.length) * 100)}% materi`}
      >
        <div className="content-layout">
          <div className="visual-panel">
            <div className="visual-icon">
              <Icon name={page.visual} size={58} />
            </div>
            <small>KONSEP KUNCI</small>
            <b>{page.points[0]}</b>
            <div className="visual-concept-map">
              {page.points.map((point, pointIndex) => (
                <span key={point}>
                  <i>{pointIndex + 1}</i>
                  {point}
                </span>
              ))}
            </div>
          </div>
          <div className="learning-copy">
            <p>{page.text}</p>
            <div className="point-list">
              {page.points.map((point, i) => (
                <span key={point}>
                  <b>0{i + 1}</b>
                  {point}
                </span>
              ))}
            </div>
            <div className="deep-dive-grid">
              <article>
                <span>
                  <Icon name="help" size={16} />
                </span>
                <div>
                  <small>KENAPA PENTING?</small>
                  <p>{extra.why}</p>
                </div>
              </article>
              <article>
                <span>
                  <Icon name="briefcase" size={16} />
                </span>
                <div>
                  <small>CONTOH NYATA</small>
                  <p>{extra.example}</p>
                </div>
              </article>
              <article className="remember-card">
                <span>
                  <Icon name="target" size={16} />
                </span>
                <div>
                  <small>INGAT INI</small>
                  <p>{extra.remember}</p>
                </div>
              </article>
              <article className="fun-card">
                <span>
                  <Icon name="spark" size={16} />
                </span>
                <div>
                  <small>FUN FACT</small>
                  <p>{extra.funFact}</p>
                </div>
              </article>
            </div>
          </div>
        </div>
        <NavRow
          back={() => (contentPage ? setContentPage(contentPage - 1) : setPhase('intro'))}
          next={() =>
            contentPage < lesson.pages.length - 1
              ? setContentPage(contentPage + 1)
              : setPhase('activity')
          }
          nextLabel={contentPage < lesson.pages.length - 1 ? 'Selanjutnya' : 'Buka Studi Kasus'}
        />
      </Slide>
    )
  }
  if (phase === 'activity')
    return (
      <Activity
        lesson={lesson}
        index={index}
        back={() => setPhase('content')}
        done={() => {
          completeActivity()
          setPhase('quiz')
        }}
      />
    )
  if (phase === 'quiz')
    return (
      <Quiz
        lesson={lesson}
        index={index}
        saved={savedScore}
        finish={(score) => {
          finish(score)
          setPhase('result')
        }}
        back={() => setPhase('activity')}
      />
    )
  const score = savedScore ?? 0
  return (
    <Slide
      className="lesson-slide lesson-result-slide"
      title={score >= 80 ? 'Evaluasi selesai!' : 'Yuk, coba sekali lagi'}
      eyebrow={`HASIL MATERI ${index + 1}`}
      subtitle={
        score >= 80
          ? 'Kamu sudah mencapai nilai minimal 80.'
          : 'Nilaimu belum mencapai 80. Baca umpan balik dan coba lagi.'
      }
      meta={`${score}/100`}
    >
      <div className={`result-panel ${score >= 80 ? 'pass' : 'fail'}`}>
        <span>
          <Icon name={score >= 80 ? 'check' : 'help'} size={38} />
        </span>
        <strong>{score}</strong>
        <small>SKOR EVALUASI</small>
        <div className="result-actions">
          <button
            className="secondary-button"
            onClick={() => {
              setContentPage(0)
              setPhase('content')
            }}
          >
            Ulangi Materi
          </button>
          <button className="secondary-button" onClick={menu}>
            Menu Materi
          </button>
          <button
            className="primary-button"
            onClick={score >= 80 ? nextLesson : () => setPhase('quiz')}
          >
            {score >= 80
              ? index === 5
                ? 'Lanjut ke Uji Praktik'
                : 'Materi Berikutnya'
              : 'Ulangi Kuis'}{' '}
            <Icon name="arrow" />
          </button>
        </div>
      </div>
    </Slide>
  )
}
function Activity({
  lesson,
  index,
  back,
  done,
}: {
  lesson: Lesson
  index: number
  back: () => void
  done: () => void
}) {
  const [notes, setNotes] = useStored(`kariera-case-${index}-notes`, '')
  const [revealed, setRevealed] = useStored(`kariera-case-${index}-revealed`, false)
  const [clues, setClues] = useStored<boolean[]>(
    `kariera-case-${index}-clues`,
    Array(lesson.activity.prompts.length).fill(false),
  )
  const clueCount = clues.filter(Boolean).length
  const investigationProgress = Math.round((clueCount / lesson.activity.prompts.length) * 100)
  return (
    <Slide
      className="lesson-slide case-slide case-game-slide"
      title="Case Detective"
      eyebrow={`MATERI ${index + 1} • MISI STUDI KASUS`}
      subtitle={`Bantu Kariera memecahkan kasus “${lesson.activity.title}” dengan membuka petunjuk dan menyusun keputusanmu.`}
      meta={`${clueCount}/${lesson.activity.prompts.length} petunjuk`}
    >
      <div className={`case-layout case-game ${revealed ? 'complete' : ''}`}>
        <article className="case-story mission-board">
          <header>
            <span className="case-character">
              <Icon name="help" size={25} />
            </span>
            <div>
              <small>CASE FILE 0{index + 1}</small>
              <b>{lesson.activity.title}</b>
              <p>Aku butuh bantuanmu. Cari informasi penting sebelum mengambil keputusan.</p>
            </div>
          </header>
          <div className="mission-progress">
            <span>
              Investigasi <b>{investigationProgress}%</b>
            </span>
            <div>
              <i style={{ width: `${investigationProgress}%` }} />
            </div>
          </div>
          <div className="case-scenario">
            <span>
              <Icon name="briefcase" size={17} />
            </span>
            <div>
              <small>SITUASI</small>
              <p>{lesson.activity.scenario}</p>
            </div>
          </div>
          <div className="clue-list">
            <span className="clue-title">
              Buka semua kartu petunjuk
              <small>Klik untuk menandai poin yang sudah kamu pikirkan.</small>
            </span>
            {lesson.activity.prompts.map((prompt, promptIndex) => (
              <button
                className={clues[promptIndex] ? 'found' : ''}
                key={prompt}
                onClick={() =>
                  setClues(
                    clues.map((value, clueIndex) => (clueIndex === promptIndex ? !value : value)),
                  )
                }
              >
                <span>
                  {clues[promptIndex] ? <Icon name="check" size={16} /> : promptIndex + 1}
                </span>
                <p>{prompt}</p>
                <small>{clues[promptIndex] ? 'DITEMUKAN' : 'BUKA'}</small>
              </button>
            ))}
          </div>
        </article>
        <article className={`case-response detective-pad ${revealed ? 'is-revealed' : ''}`}>
          {revealed ? (
            <>
              <div className="case-complete-banner">
                <span>
                  <Icon name="spark" size={23} />
                </span>
                <div>
                  <small>MISI TERPECAHKAN</small>
                  <b>Analisis terbuka!</b>
                  <p>+30 XP untuk studi kasus ini</p>
                </div>
              </div>
              <div className="discussion-list">
                {lesson.activity.discussion.map((item, i) => (
                  <div key={item}>
                    <span>
                      <Icon name="check" size={15} />
                    </span>
                    <p>
                      <b>{i + 1}.</b> {item}
                    </p>
                  </div>
                ))}
              </div>
              <small>
                Jawabanmu tidak harus sama persis. Yang penting, alasanmu relevan, logis, dan tetap
                jujur.
              </small>
            </>
          ) : (
            <>
              <div className="detective-pad-head">
                <span>
                  <Icon name="file" size={21} />
                </span>
                <div>
                  <small>PAPAN KEPUTUSAN</small>
                  <b>Susun analisismu</b>
                </div>
              </div>
              {clueCount < lesson.activity.prompts.length ? (
                <div className="pad-locked">
                  <span>
                    <Icon name="lock" size={24} />
                  </span>
                  <b>Papan masih terkunci</b>
                  <p>
                    Buka semua kartu petunjuk di sebelah kiri agar kamu tidak melewatkan informasi
                    penting.
                  </p>
                  <small>{lesson.activity.prompts.length - clueCount} petunjuk lagi</small>
                </div>
              ) : (
                <div className="pad-open">
                  <label htmlFor={`case-notes-${index}`}>
                    Keputusan versimu
                    <span>{notes.trim().length}/20 karakter minimum</span>
                  </label>
                  <textarea
                    id={`case-notes-${index}`}
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Contoh: Menurutku, langkah yang paling tepat adalah... karena..."
                  />
                  <div className="writing-tip">
                    <Icon name="spark" size={15} />
                    <span>Gunakan pola: keputusan + alasan + bukti dari kasus.</span>
                  </div>
                </div>
              )}
            </>
          )}
        </article>
      </div>
      <NavRow
        back={back}
        next={revealed ? done : () => setRevealed(true)}
        nextLabel={revealed ? 'Ambil XP & Lanjut Kuis' : 'Pecahkan Kasus'}
        disabled={
          !revealed && (clueCount < lesson.activity.prompts.length || notes.trim().length < 20)
        }
      />
    </Slide>
  )
}
function Quiz({
  lesson,
  index,
  saved,
  finish,
  back,
}: {
  lesson: Lesson
  index: number
  saved?: number
  finish: (n: number) => void
  back: () => void
}) {
  const [q, setQ] = useStored(`kariera-lesson-${index}-quiz-question`, 0)
  const [answers, setAnswers] = useStored<(number | null)[]>(
    `kariera-lesson-${index}-quiz-answers`,
    Array(lesson.quiz.length).fill(null),
  )
  const [revealed, setRevealed] = useStored<boolean[]>(
    `kariera-lesson-${index}-quiz-feedback`,
    Array(lesson.quiz.length).fill(false),
  )
  const picked = answers[q]
  const choose = (value: number) =>
    setAnswers(answers.map((answer, answerIndex) => (answerIndex === q ? value : answer)))
  const next = () => {
    if (picked === null) return
    if (!revealed[q]) {
      setRevealed(revealed.map((value, answerIndex) => (answerIndex === q ? true : value)))
      return
    }
    if (q < lesson.quiz.length - 1) {
      setQ(q + 1)
      return
    }
    finish(
      Math.round(
        (answers.reduce<number>(
          (total, answer, answerIndex) =>
            total + (answer === lesson.quiz[answerIndex].correct ? 1 : 0),
          0,
        ) /
          lesson.quiz.length) *
          100,
      ),
    )
  }
  return (
    <Slide
      key={`quiz-${q}`}
      className="lesson-slide quiz-slide"
      title="Tantangan Kariera"
      eyebrow={`MATERI ${index + 1} • KUIS`}
      meta={`Soal ${q + 1}/${lesson.quiz.length}`}
    >
      <div className="quiz-arena">
        <div className="quiz-status">
          <span>
            <Icon name="spark" size={17} /> Pertanyaan {q + 1}
          </span>
          <div>
            {lesson.quiz.map((_, dotIndex) => (
              <i
                className={dotIndex < q ? 'done' : dotIndex === q ? 'active' : ''}
                key={dotIndex}
              />
            ))}
          </div>
          <b>Target 80</b>
        </div>
        <div className="quiz-question">
          <span>?</span>
          <h2>{lesson.quiz[q].question}</h2>
        </div>
        <Options
          options={lesson.quiz[q].options}
          picked={picked}
          answer={revealed[q] ? lesson.quiz[q].correct : null}
          choose={choose}
        />
        {revealed[q] ? (
          <div
            className={`answer-feedback ${picked === lesson.quiz[q].correct ? 'correct' : 'wrong'}`}
          >
            <span>
              <Icon name={picked === lesson.quiz[q].correct ? 'check' : 'help'} size={19} />
            </span>
            <div>
              <b>
                {picked === lesson.quiz[q].correct
                  ? 'Tepat! Logikamu sudah nyambung.'
                  : 'Belum tepat, tapi sekarang kamu tahu alasannya.'}
              </b>
              <p>{quizInsights[index][q]}</p>
              {picked !== lesson.quiz[q].correct && (
                <small>
                  Jawaban yang tepat:{' '}
                  <strong>{lesson.quiz[q].options[lesson.quiz[q].correct]}</strong>
                </small>
              )}
            </div>
          </div>
        ) : (
          <div className="quiz-note">
            <Icon name="target" />
            <span>Pilih jawaban paling masuk akal, lalu cek untuk melihat pembahasannya.</span>
          </div>
        )}
      </div>
      <NavRow
        back={q === 0 ? back : () => setQ(q - 1)}
        next={next}
        nextLabel={
          !revealed[q]
            ? 'Cek Jawaban'
            : q === lesson.quiz.length - 1
              ? 'Lihat Hasil'
              : 'Soal Berikutnya'
        }
        disabled={picked === null}
      />
      {saved !== undefined && (
        <small className="saved-note">Skor tersimpan sebelumnya: {saved}/100</small>
      )}
    </Slide>
  )
}
function Options({
  options,
  picked,
  answer,
  choose,
}: {
  options: string[]
  picked: number | null
  answer: number | null
  choose: (n: number) => void
}) {
  return (
    <div className="options">
      {options.map((option, i) => (
        <button
          key={option}
          disabled={answer !== null}
          className={`${picked === i ? 'selected' : ''} ${
            answer !== null && i === answer ? 'correct' : ''
          } ${answer !== null && picked === i && i !== answer ? 'wrong' : ''}`}
          onClick={() => choose(i)}
        >
          <span>{String.fromCharCode(65 + i)}</span>
          {option}
        </button>
      ))}
    </div>
  )
}
function NavRow({
  back,
  next,
  nextLabel,
  disabled = false,
}: {
  back: () => void
  next: () => void
  nextLabel: string
  disabled?: boolean
}) {
  return (
    <div className="nav-row">
      <button className="text-button" onClick={back}>
        <Icon name="back" />
        Kembali
      </button>
      <button className="primary-button" disabled={disabled} onClick={next}>
        {nextLabel}
        <Icon name="arrow" />
      </button>
    </div>
  )
}
function Test({
  learnerName,
  mode,
  previous,
  finish,
  done,
  skip,
}: {
  learnerName: string
  mode: 'pre' | 'post'
  previous: { pre: number | null; post: number | null }
  finish: (n: number) => void
  done: () => void
  skip?: () => void
}) {
  const savedResult = mode === 'pre' ? previous.pre : previous.post
  const [started, setStarted] = useStored(`kariera-${mode}-started`, savedResult !== null)
  const [q, setQ] = useStored(`kariera-${mode}-question`, 0)
  const [answers, setAnswers] = useStored<(number | null)[]>(
    `kariera-${mode}-answers`,
    Array(testQuestions.length).fill(null),
  )
  const [testRevealed, setTestRevealed] = useStored<boolean[]>(
    `kariera-${mode}-feedback`,
    Array(testQuestions.length).fill(false),
  )
  const [result, setResult] = useState<number | null>(savedResult)
  const picked = answers[q]
  const choose = (value: number) =>
    setAnswers(answers.map((answer, index) => (index === q ? value : answer)))
  const next = () => {
    if (picked === null) return
    if (mode === 'post' && !testRevealed[q]) {
      setTestRevealed(testRevealed.map((value, answerIndex) => (answerIndex === q ? true : value)))
      return
    }
    if (q < testQuestions.length - 1) {
      setQ(q + 1)
      return
    }
    const score =
      answers.reduce<number>(
        (total, answer, index) => total + (answer === testQuestions[index].correct ? 1 : 0),
        0,
      ) * 10
    setResult(score)
    finish(score)
  }
  if (!started && mode === 'pre')
    return (
      <section className="pretest-briefing">
        <div className="briefing-orbit" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="briefing-card">
          <div className="briefing-profile">
            <span className="briefing-avatar">
              {(learnerName || 'S').trim().charAt(0).toUpperCase()}
            </span>
            <div>
              <small>PLAYER TERDETEKSI</small>
              <b>{learnerName || 'Siswa Kariera'}</b>
              <p>Profil siap. Tinggal cek bekal awalmu sebelum masuk ke dunia CV.</p>
            </div>
          </div>
          <div className="briefing-copy">
            <span className="briefing-kicker">
              <Icon name="spark" size={16} /> QUEST PERTAMA
            </span>
            <h1>
              Oke, kita mulai dari <em>level kamu</em> dulu.
            </h1>
            <p>
              Ini bukan ujian yang bikin tegang. Pilih jawaban yang paling kamu tahu, biar Kariera
              bisa melihat titik awalmu.
            </p>
            <div className="briefing-stats">
              <article>
                <strong>10</strong>
                <span>checkpoint singkat</span>
              </article>
              <article>
                <strong>1</strong>
                <span>soal per layar</span>
              </article>
              <article>
                <strong>0</strong>
                <span>risiko gagal</span>
              </article>
            </div>
            <button className="briefing-start" onClick={() => setStarted(true)}>
              <span>
                <Icon name="play" size={20} />
              </span>
              <b>Yuk, mulai pretest</b>
              <Icon name="arrow" size={20} />
            </button>
            <small className="briefing-note">Tenang, hasilnya cuma jadi peta awal belajarmu.</small>
          </div>
        </div>
      </section>
    )
  if (!started)
    return (
      <Slide
        title="Post Test"
        eyebrow="OPSIONAL • 10 SOAL"
        subtitle="Ukur perkembanganmu setelah mempelajari materi."
      >
        <div className="test-intro">
          <span>
            <Icon name="target" size={48} />
          </span>
          <h2>Siap melihat perkembanganmu?</h2>
          <p>Jawab soal berdasarkan enam materi yang sudah kamu pelajari.</p>
          <div>
            <button className="primary-button" onClick={() => setStarted(true)}>
              Mulai Post Test <Icon name="arrow" />
            </button>
            <button className="secondary-button" onClick={skip ?? done}>
              Lewati dulu
            </button>
          </div>
        </div>
      </Slide>
    )
  if (result !== null && mode === 'pre') {
    const feedback =
      result >= 80
        ? {
            level: 'Fondasi kuat',
            title: 'Kamu sudah punya bekal yang bagus!',
            description:
              'Pemahaman awalmu tentang CV sudah cukup matang. Sekarang waktunya mempertajam detail dan mengubah pengetahuan itu menjadi CV yang benar-benar siap dipakai.',
            tone: 'high',
            focus: [
              'Perkuat penulisan pengalaman dengan hasil konkret.',
              'Pastikan desain CV tetap rapi dan ramah ATS.',
              'Gunakan materi sebagai checklist penyempurnaan.',
            ],
          }
        : result >= 50
          ? {
              level: 'Bekal berkembang',
              title: 'Dasarnya sudah ada, tinggal dirapikan.',
              description:
                'Kamu sudah mengenali beberapa bagian penting CV. Ada beberapa konsep yang perlu diperkuat supaya kamu makin yakin saat menyusun CV untuk PKL atau kerja.',
              tone: 'mid',
              focus: [
                'Kenali fungsi dan susunan bagian CV.',
                'Latih memilih informasi yang paling relevan.',
                'Pelajari cara menulis profil dan pengalaman.',
              ],
            }
          : {
              level: 'Mulai dari dasar',
              title: 'Santai, ini justru titik awal yang pas.',
              description:
                'Skor ini bukan tanda gagal. Kariera sekarang tahu bagian mana yang perlu dikenalkan lebih dulu agar kamu bisa belajar dengan urut dan tidak bingung.',
              tone: 'start',
              focus: [
                'Mulai dari fungsi dan bagian utama CV.',
                'Bedakan informasi penting dan data sensitif.',
                'Ikuti materi secara bertahap dari Materi 1.',
              ],
            }
    return (
      <section className={`pretest-result-screen ${feedback.tone}`}>
        <div className="result-confetti" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="pretest-result-card">
          <aside className="pretest-result-score">
            <span className="result-kicker">PRETEST SELESAI</span>
            <div
              className="score-orbit"
              style={{
                background: `conic-gradient(#9fb2ff ${result}%, rgba(255,255,255,.13) 0)`,
              }}
            >
              <div>
                <strong>{result}</strong>
                <span>/100</span>
              </div>
            </div>
            <b>{feedback.level}</b>
            <div className="pretest-answer-counts">
              <span>
                <Icon name="check" size={15} />
                <b>{result / 10}</b> benar
              </span>
              <span>
                <Icon name="close" size={15} />
                <b>{10 - result / 10}</b> belum tepat
              </span>
            </div>
            <div className="score-message">
              <Icon name="spark" size={17} />
              <span>Ini peta awal, bukan nilai kelulusan.</span>
            </div>
          </aside>
          <div className="pretest-result-feedback">
            <span className="result-player">
              <i>{(learnerName || 'S').trim().charAt(0).toUpperCase()}</i>
              <span>
                <small>HASIL UNTUK</small>
                <b>{learnerName || 'Siswa Kariera'}</b>
              </span>
            </span>
            <h1>{feedback.title}</h1>
            <p>{feedback.description}</p>
            <div className="result-focus">
              <header>
                <Icon name="target" size={18} />
                <div>
                  <small>REKOMENDASI BELAJAR</small>
                  <b>Fokus berikutnya untukmu</b>
                </div>
              </header>
              {feedback.focus.map((item, index) => (
                <div key={item}>
                  <span>{index + 1}</span>
                  <p>{item}</p>
                </div>
              ))}
            </div>
            <div className="after-pretest-route">
              <header>
                <span>
                  <Icon name="arrow" size={17} />
                </span>
                <div>
                  <small>SETELAH INI KE MANA?</small>
                  <b>Ini perjalananmu sampai CV siap dipakai</b>
                </div>
              </header>
              <div className="route-steps">
                <article className="active">
                  <span>
                    <Icon name="book" size={17} />
                  </span>
                  <div>
                    <small>LANGKAH 1</small>
                    <b>Pelajari 6 materi</b>
                    <p>Mulai dari dasar CV sampai menulis pengalaman.</p>
                  </div>
                </article>
                <i />
                <article>
                  <span>
                    <Icon name="target" size={17} />
                  </span>
                  <div>
                    <small>LANGKAH 2</small>
                    <b>Selesaikan kuis</b>
                    <p>Raih minimal 80 di setiap materi.</p>
                  </div>
                </article>
                <i />
                <article>
                  <span>
                    <Icon name="file" size={17} />
                  </span>
                  <div>
                    <small>LANGKAH 3</small>
                    <b>Praktik dan revisi</b>
                    <p>Periksa CV-mu dengan checklist Kariera.</p>
                  </div>
                </article>
                <i />
                <article>
                  <span>
                    <Icon name="spark" size={17} />
                  </span>
                  <div>
                    <small>FINISH</small>
                    <b>Post Test & sertifikat</b>
                    <p>Lihat perkembangan dan selesaikan perjalananmu.</p>
                  </div>
                </article>
              </div>
            </div>
            <button className="result-continue" onClick={done}>
              <span>
                <Icon name="book" size={19} />
              </span>
              <b>Mulai belajar</b>
              <Icon name="arrow" size={20} />
            </button>
            <small className="result-reassurance">
              Materi Kariera akan membantumu selangkah demi selangkah.
            </small>
          </div>
        </div>
      </section>
    )
  }
  if (result !== null)
    return (
      <Slide title="Hasil Post Test" eyebrow="HASIL OTOMATIS">
        <div className="test-result">
          <div className="test-score-summary">
            <article>
              <strong>{result}</strong>
              <small>Nilai total</small>
            </article>
            <article>
              <strong>
                {result / 10}
                <em>/10</em>
              </strong>
              <small>Jawaban benar</small>
            </article>
          </div>
          {mode === 'post' && previous.pre !== null && (
            <div className="comparison">
              <span>
                Pretest <b>{previous.pre}</b>
              </span>
              <Icon name="arrow" />
              <span>
                Post-test <b>{result}</b>
              </span>
            </div>
          )}
          <p>Terima kasih, {learnerName || 'Siswa'}. Semua jawabanmu sudah dihitung.</p>
          <button className="primary-button" onClick={done}>
            Lihat Sertifikat <Icon name="arrow" />
          </button>
        </div>
      </Slide>
    )
  if (mode === 'pre')
    return (
      <section className="pretest-game">
        <div className="pretest-game-top">
          <div className="pretest-player">
            <span>{(learnerName || 'S').trim().charAt(0).toUpperCase()}</span>
            <div>
              <small>PLAYER</small>
              <b>{learnerName || 'Siswa'}</b>
            </div>
          </div>
          <div className="pretest-level">
            <span>CHECKPOINT {String(q + 1).padStart(2, '0')}</span>
            <div>
              {testQuestions.map((_, index) => (
                <i className={index < q ? 'done' : index === q ? 'active' : ''} key={index} />
              ))}
            </div>
            <b>
              {q + 1}/{testQuestions.length}
            </b>
          </div>
        </div>
        <div className="pretest-game-card" key={q}>
          <div className="question-badge">
            <span>Q</span>
            <div>
              <small>PILIH YANG PALING MASUK AKAL</small>
              <b>Level {q + 1}</b>
            </div>
          </div>
          <h1>{testQuestions[q].question}</h1>
          <Options
            options={[...testQuestions[q].options]}
            picked={picked}
            answer={null}
            choose={choose}
          />
          <div className={`pretest-choice-status ${picked !== null ? 'ready' : ''}`}>
            <Icon name={picked !== null ? 'check' : 'target'} size={17} />
            <span>
              {picked !== null
                ? `Pilihan ${String.fromCharCode(65 + picked)} siap. Masih bisa diganti sebelum lanjut.`
                : 'Belum yakin? Pilih jawaban yang paling mendekati menurutmu.'}
            </span>
          </div>
        </div>
        <div className="pretest-game-nav">
          <button onClick={q ? () => setQ(q - 1) : () => setStarted(false)}>
            <Icon name="back" /> {q ? 'Soal sebelumnya' : 'Kembali'}
          </button>
          <button className="primary-button" disabled={picked === null} onClick={next}>
            {q === testQuestions.length - 1 ? 'Buka hasil' : 'Lanjut checkpoint'}{' '}
            <Icon name="arrow" />
          </button>
        </div>
      </section>
    )
  return (
    <Slide
      className="test-question-slide"
      title="Evaluasi Akhir"
      eyebrow="EVALUASI PEMAHAMAN"
      meta={`Soal ${q + 1}/${testQuestions.length}`}
    >
      <div className="test-question-card" key={q}>
        <div className="test-question-progress">
          <span>
            Soal {q + 1} dari {testQuestions.length}
          </span>
          <b>{(q + 1) * 10}%</b>
          <Progress value={(q + 1) * 10} />
        </div>
        <h2>{testQuestions[q].question}</h2>
        <Options
          options={[...testQuestions[q].options]}
          picked={picked}
          answer={testRevealed[q] ? testQuestions[q].correct : null}
          choose={choose}
        />
        {testRevealed[q] && (
          <div
            className={`answer-feedback ${
              picked === testQuestions[q].correct ? 'correct' : 'wrong'
            }`}
          >
            <span>
              <Icon name={picked === testQuestions[q].correct ? 'check' : 'help'} size={19} />
            </span>
            <div>
              <b>
                {picked === testQuestions[q].correct
                  ? 'Jawabanmu tepat.'
                  : 'Masih kurang tepat, cek penjelasannya.'}
              </b>
              <p>{testInsights[q]}</p>
              {picked !== testQuestions[q].correct && (
                <small>
                  Jawaban tepat:{' '}
                  <strong>{testQuestions[q].options[testQuestions[q].correct]}</strong>
                </small>
              )}
            </div>
          </div>
        )}
      </div>
      <NavRow
        back={q ? () => setQ(q - 1) : () => setStarted(false)}
        next={next}
        nextLabel={
          !testRevealed[q]
            ? 'Cek Jawaban'
            : q === testQuestions.length - 1
              ? 'Lihat Hasil'
              : 'Soal Berikutnya'
        }
        disabled={picked === null}
      />
    </Slide>
  )
}
function References() {
  const items = [
    {
      title: 'Contoh CV PKL',
      description:
        'Pelajari cara menampilkan identitas, pendidikan, kegiatan, dan keterampilan dasar.',
      image: cvPklImage,
      icon: 'file' as IconName,
      tips: [
        'Tampilkan jurusan dan kompetensi dasar',
        'Pilih kegiatan atau proyek sekolah yang relevan',
        'Gunakan kontak profesional dan aman',
      ],
    },
    {
      title: 'Contoh CV Kerja',
      description:
        'Amati CV ATS yang menonjolkan pengalaman, hasil kerja, dan kompetensi profesional.',
      image: cvKerjaImage,
      icon: 'briefcase' as IconName,
      tips: [
        'Dahulukan pengalaman yang paling relevan',
        'Gunakan kata kerja aksi dan hasil konkret',
        'Pakai struktur sederhana yang ramah ATS',
      ],
    },
  ]
  const [detail, setDetail] = useState<number | null>(null)
  const [zoomed, setZoomed] = useState(false)
  useEffect(() => {
    if (!zoomed) return
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setZoomed(false)
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [zoomed])
  if (detail !== null) {
    const item = items[detail]
    return (
      <>
        <Slide
          className="reference-cv-slide"
          title={item.title}
          eyebrow={`REFERENSI ${detail + 1} DARI 2`}
          subtitle={item.description}
        >
          <div className="cv-reference-viewer">
            <button
              className="cv-image-shell"
              onClick={() => setZoomed(true)}
              aria-label={`Perbesar ${item.title}`}
            >
              <img src={item.image} alt={item.title} />
              <span className="zoom-hint">
                <Icon name="expand" size={17} /> Lihat full
              </span>
            </button>
            <aside>
              <span className="case-label">YANG PERLU DIAMATI</span>
              <h2>{detail === 0 ? 'Fokus kesiapan PKL' : 'Fokus kesiapan kerja'}</h2>
              <div className="reference-tips">
                {item.tips.map((tip, index) => (
                  <div key={tip}>
                    <span>{index + 1}</span>
                    <p>{tip}</p>
                  </div>
                ))}
              </div>
              <p className="privacy-note">
                Gunakan contoh ini sebagai bahan analisis. Sesuaikan isi CV dengan data dan
                pengalamanmu sendiri.
              </p>
              <button className="open-full-cv" onClick={() => setZoomed(true)}>
                <Icon name="expand" size={18} /> Perbesar CV
              </button>
            </aside>
          </div>
          <NavRow
            back={() => setDetail(null)}
            next={() => setDetail(detail === 0 ? 1 : 0)}
            nextLabel={detail === 0 ? 'Lihat CV Kerja' : 'Lihat CV PKL'}
          />
        </Slide>
        {zoomed && (
          <div
            className="cv-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`${item.title} ukuran penuh`}
            onClick={() => setZoomed(false)}
          >
            <div className="cv-lightbox-toolbar">
              <div>
                <small>MODE FULL VIEW</small>
                <b>{item.title}</b>
              </div>
              <button onClick={() => setZoomed(false)} aria-label="Tutup tampilan penuh">
                <Icon name="close" size={22} />
              </button>
            </div>
            <div className="cv-lightbox-canvas" onClick={(event) => event.stopPropagation()}>
              <img src={item.image} alt={item.title} />
            </div>
            <span className="cv-lightbox-note">Tekan Esc atau klik area gelap untuk menutup</span>
          </div>
        )}
      </>
    )
  }
  return (
    <Slide
      className="reference-menu-slide"
      title="Referensi CV"
      eyebrow="DUA CONTOH UTAMA"
      subtitle="Pilih contoh CV yang ingin kamu pelajari."
    >
      <div className="cv-reference-grid">
        {items.map((item, index) => (
          <button key={item.title} onClick={() => setDetail(index)}>
            <div className="cv-thumb">
              <img src={item.image} alt="" />
            </div>
            <div className="cv-card-copy">
              <span>
                <Icon name={item.icon} />
              </span>
              <small>REFERENSI 0{index + 1}</small>
              <b>{item.title}</b>
              <p>{item.description}</p>
              <em>
                Buka contoh <Icon name="arrow" size={16} />
              </em>
            </div>
          </button>
        ))}
      </div>
    </Slide>
  )
}
function Guide() {
  const pages = [
    ['Pilih materi', 'Buka Menu Utama, lalu pilih materi sesuai kebutuhanmu.', 'grid'],
    ['Pelajari setiap slide', 'Baca satu fokus materi lalu gunakan Selanjutnya.', 'book'],
    ['Kerjakan aktivitas', 'Pilih jawaban dan baca umpan balik sebelum lanjut.', 'target'],
    ['Ikuti evaluasi', 'Selesaikan kuis dan lihat skor pemahamanmu.', 'spark'],
    ['Periksa dan revisi', 'Centang checklist lalu perbaiki poin yang belum terpenuhi.', 'check'],
  ] as const
  const [page, setPage] = useState(0)
  return (
    <Slide
      title={pages[page][0]}
      eyebrow={`PANDUAN ${page + 1} DARI ${pages.length}`}
      subtitle={pages[page][1]}
    >
      <div className="guide-panel">
        <span>
          <Icon name={pages[page][2]} size={72} />
        </span>
        <div className="guide-dots">
          {pages.map((_, i) => (
            <button
              aria-label={`Panduan ${i + 1}`}
              className={page === i ? 'active' : ''}
              onClick={() => setPage(i)}
              key={i}
            />
          ))}
        </div>
      </div>
      <NavRow
        back={() => (page ? setPage(page - 1) : setPage(0))}
        next={() => (page < pages.length - 1 ? setPage(page + 1) : setPage(0))}
        nextLabel={page < pages.length - 1 ? 'Selanjutnya' : 'Ulangi Panduan'}
      />
    </Slide>
  )
}
const checks = [
  'Informasi penting sudah lengkap',
  'Isi sesuai tujuan PKL atau pekerjaan',
  'Deskripsi diri jelas dan spesifik',
  'Pendidikan dan pengalaman ditulis tepat',
  'Keterampilan relevan sudah dicantumkan',
  'Desain rapi dan konsisten',
  'Ejaan dan keterbacaan sudah diperiksa',
]
function CvCheck({ revise, complete }: { revise: () => void; complete: () => void }) {
  const [done, setDone] = useStored<boolean[]>(
    'kariera-final-checks',
    Array(checks.length).fill(false),
  )
  const [note, setNote] = useStored('kariera-revision-note', '')
  const [file, setFile] = useState('')
  const count = done.filter(Boolean).length
  return (
    <Slide
      title="Uji Praktik CV"
      eyebrow="SESUAI FLOWCHART"
      subtitle="Periksa dan finalisasi CV-mu sebelum mengikuti Post Test."
      meta={`${count}/${checks.length} diperiksa`}
    >
      <div className="check-layout">
        <div className="check-list">
          {checks.map((item, i) => (
            <label className={done[i] ? 'done' : ''} key={item}>
              <input
                type="checkbox"
                checked={done[i]}
                onChange={() => setDone(done.map((v, n) => (n === i ? !v : v)))}
              />
              <span>
                <Icon name="check" />
              </span>
              {item}
            </label>
          ))}
        </div>
        <aside className="check-tools">
          <label>
            Catatan revisi
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Tuliskan hal yang masih perlu diperbaiki..."
            />
          </label>
          <label className="upload">
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setFile(e.target.files?.[0]?.name ?? '')}
            />
            <Icon name="upload" />
            <span>{file || 'Unggah CV PDF (opsional)'}</span>
          </label>
          <small>File hanya dipilih di perangkat dan tidak dianalisis atau dikirim.</small>
        </aside>
      </div>
      <div className="decision">
        <b>Apakah CV kamu sudah layak digunakan?</b>
        <div>
          <button className="secondary-button" onClick={revise}>
            Belum, Revisi CV
          </button>
          <button className="primary-button" disabled={count < checks.length} onClick={complete}>
            Lanjut ke Post Test <Icon name="arrow" />
          </button>
        </div>
      </div>
    </Slide>
  )
}
function Revision({ back }: { back: () => void }) {
  const [items, setItems] = useStored<boolean[]>('kariera-revisions', Array(4).fill(false))
  const tips = [
    'Perjelas tujuan pada deskripsi diri.',
    'Tambahkan hasil terukur pada pengalaman.',
    'Pilih skill yang relevan dengan tujuan.',
    'Rapikan font, jarak, warna, dan typo.',
  ]
  return (
    <Slide
      title="Revisi CV"
      eyebrow="PERBAIKI SESUAI SARAN"
      subtitle="Tandai setiap perbaikan setelah kamu menerapkannya pada CV."
    >
      <div className="revision-panel">
        {tips.map((tip, i) => (
          <label className={items[i] ? 'done' : ''} key={tip}>
            <input
              type="checkbox"
              checked={items[i]}
              onChange={() => setItems(items.map((v, n) => (n === i ? !v : v)))}
            />
            <span>{items[i] ? <Icon name="check" /> : i + 1}</span>
            <div>
              <b>{tip}</b>
              <small>
                {
                  [
                    'Buka kembali Materi 1 dan 2.',
                    'Lihat Materi 4 untuk rumus aksi + tugas + hasil.',
                    'Bandingkan dengan kebutuhan PKL atau lowongan.',
                    'Buka Materi 3 dan checklist Referensi.',
                  ][i]
                }
              </small>
            </div>
          </label>
        ))}
      </div>
      <NavRow back={back} next={back} nextLabel="Periksa CV Lagi" />
    </Slide>
  )
}
function Complete({
  learnerName,
  completed,
  tests,
  menu,
  exit,
}: {
  learnerName: string
  completed: number
  tests: { pre: number | null; post: number | null }
  menu: () => void
  exit: () => void
}) {
  return (
    <Slide
      title="Sertifikat Penyelesaian"
      eyebrow="KARIERA"
      subtitle="Diberikan setelah menyelesaikan materi, kuis, uji praktik, dan Post Test."
    >
      <div className="complete-panel certificate-panel">
        <span>
          <Icon name="spark" size={48} />
        </span>
        <small>DIBERIKAN KEPADA</small>
        <h2>{learnerName || 'Siswa Kariera'}</h2>
        <p>
          Telah menyelesaikan pembelajaran Pengembangan CV untuk Persiapan Memasuki Dunia Kerja.
        </p>
        <div className="summary">
          <article>
            <b>{completed}/6</b>
            <small>Materi selesai</small>
          </article>
          <article>
            <b>{tests.post ?? '—'}</b>
            <small>Nilai Post Test</small>
          </article>
          <article>
            <b>Siap</b>
            <small>Status CV</small>
          </article>
        </div>
        <div>
          <button className="secondary-button" onClick={menu}>
            Kembali ke Menu Materi
          </button>
          <button className="primary-button" onClick={exit}>
            Selesai <Icon name="exit" />
          </button>
        </div>
      </div>
    </Slide>
  )
}
function ExitScreen({ home }: { home: () => void }) {
  return (
    <section className="exit-screen">
      <span>
        <Icon name="check" size={44} />
      </span>
      <h1>Sesi pembelajaran selesai</h1>
      <p>Progresmu tetap tersimpan di perangkat ini. Sampai jumpa di sesi Kariera berikutnya.</p>
      <button className="primary-button" onClick={home}>
        Buka Kembali Kariera
      </button>
    </section>
  )
}
function ConfirmExit({ cancel, confirm }: { cancel: () => void; confirm: () => void }) {
  return (
    <div className="dialog-backdrop">
      <div className="dialog">
        <span>
          <Icon name="exit" />
        </span>
        <h2>Keluar dari sesi?</h2>
        <p>Progres tersimpan, tetapi alur belajar yang sedang dibuka akan ditutup.</p>
        <div>
          <button className="secondary-button" onClick={cancel}>
            Lanjut Belajar
          </button>
          <button className="danger-button" onClick={confirm}>
            Ya, Keluar
          </button>
        </div>
      </div>
    </div>
  )
}

type LearnerAccount = {
  id: string
  name: string
  school: string
  xp: number
  badge: string
  learningProgress: number
  lastMaterial: number
}

const collectSnapshot = (namespace: string) => {
  const prefix = `${namespace}:`
  const snapshot: Record<string, unknown> = {}
  for (let index = 0; index < localStorage.length; index += 1) {
    const storageKey = localStorage.key(index)
    if (!storageKey?.startsWith(prefix)) continue
    try {
      snapshot[storageKey.slice(prefix.length)] = JSON.parse(
        localStorage.getItem(storageKey) ?? 'null',
      )
    } catch {
      /* Ignore malformed legacy entries. */
    }
  }
  return snapshot
}

function AccountControls({
  learner,
  onSave,
}: {
  learner: LearnerAccount
  onSave: () => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const [confirm, setConfirm] = useState<'logout' | 'reset' | null>(null)
  const [message, setMessage] = useState('')
  const [pending, startTransition] = useTransition()

  const runLogout = () =>
    startTransition(async () => {
      await onSave()
      const result = await logoutLearner()
      if (!result.success) {
        setMessage(result.error)
        return
      }
      setConfirm(null)
      window.location.reload()
    })

  const runReset = () =>
    startTransition(async () => {
      const result = await resetLearnerProgress()
      if (!result.success) {
        setMessage(result.error)
        return
      }
      const prefix = `${learner.id}:`
      Object.keys(localStorage)
        .filter((key) => key.startsWith(prefix))
        .forEach((key) => localStorage.removeItem(key))
      window.location.reload()
    })

  return (
    <>
      <button className="account-trigger" onClick={() => setOpen(!open)}>
        <span>{learner.name.charAt(0).toUpperCase()}</span>
        <div>
          <small>AKUN</small>
          <b>{learner.name}</b>
        </div>
        <Icon name="arrow" size={16} />
      </button>
      {open && (
        <aside className="account-popover">
          <header>
            <span>{learner.name.charAt(0).toUpperCase()}</span>
            <div>
              <small>PELAJAR KARIERA</small>
              <b>{learner.name}</b>
              <p>{learner.school}</p>
            </div>
          </header>
          <div className="account-summary">
            <span>
              <b>{learner.xp}</b>
              <small>XP tersimpan</small>
            </span>
            <span>
              <b>{learner.learningProgress}%</b>
              <small>Progress</small>
            </span>
          </div>
          <button className="account-reset" onClick={() => setConfirm('reset')}>
            <Icon name="target" size={17} />
            Reset Progress
          </button>
          <button className="account-logout" onClick={() => setConfirm('logout')}>
            <Icon name="exit" size={17} />
            Logout
          </button>
        </aside>
      )}
      {confirm && (
        <div className="account-dialog-backdrop">
          <div className="account-dialog">
            <span>
              <Icon name={confirm === 'logout' ? 'exit' : 'target'} size={25} />
            </span>
            <h2>{confirm === 'logout' ? 'Logout dari akun?' : 'Reset seluruh progress?'}</h2>
            <p>
              {confirm === 'logout'
                ? 'Akun dan progress tetap aman. Kamu perlu login kembali untuk mengaksesnya.'
                : 'Nilai, XP, badge, jawaban, dan progress materi akan kembali ke awal. Identitas akun tetap tersimpan.'}
            </p>
            {message && <small>{message}</small>}
            <div>
              <button onClick={() => setConfirm(null)} disabled={pending}>
                Batal
              </button>
              <button
                className={confirm === 'logout' ? 'confirm-logout' : 'confirm-reset'}
                onClick={confirm === 'logout' ? runLogout : runReset}
                disabled={pending}
              >
                {pending ? 'Memproses...' : confirm === 'logout' ? 'Ya, Logout' : 'Ya, Reset'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default function KarieraApp({
  learner,
  initialSnapshot,
}: {
  learner: LearnerAccount
  initialSnapshot: Record<string, unknown>
}) {
  const [ready, setReady] = useState(false)
  const [, startSaving] = useTransition()

  useEffect(() => {
    const namespace = learner.id
    const authEvent = sessionStorage.getItem('kariera-auth-event')
    for (const [key, value] of Object.entries(initialSnapshot)) {
      localStorage.setItem(`${namespace}:${key}`, JSON.stringify(value))
    }
    localStorage.setItem(
      `${namespace}:kariera-identity`,
      JSON.stringify({
        className: '',
        major: '',
        name: learner.name,
        school: learner.school,
      }),
    )
    if (authEvent === 'login')
      localStorage.setItem(`${namespace}:kariera-slide-screen`, JSON.stringify('home'))
    if (authEvent === 'register' && !initialSnapshot['kariera-slide-screen'])
      localStorage.setItem(`${namespace}:kariera-slide-screen`, JSON.stringify('pretest'))
    sessionStorage.removeItem('kariera-auth-event')
    setReady(true)
  }, [initialSnapshot, learner.id, learner.name, learner.school])

  useEffect(() => {
    if (!ready) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const sync = () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        const snapshot = collectSnapshot(learner.id)
        startSaving(async () => {
          await saveLearnerProgress(snapshot)
        })
      }, 900)
    }
    window.addEventListener('kariera-progress-changed', sync)
    return () => {
      window.removeEventListener('kariera-progress-changed', sync)
      clearTimeout(timer)
    }
  }, [learner.id, ready])

  const saveNow = async () => {
    await saveLearnerProgress(collectSnapshot(learner.id))
  }

  if (!ready)
    return (
      <main className="account-loading">
        <span>
          <Icon name="spark" size={28} />
        </span>
        <h1>Menyiapkan perjalananmu...</h1>
        <p>Progress akun sedang dipulihkan dengan aman.</p>
      </main>
    )

  return (
    <StorageNamespaceContext.Provider value={learner.id}>
      <AccountControls learner={learner} onSave={saveNow} />
      <App />
    </StorageNamespaceContext.Provider>
  )
}

export type SimType = 'coulomb' | 'circuit' | 'magnet' | 'generator' | 'energy';

export interface MissionData {
  id: number;
  code: string;
  title: string;
  location: string;
  artefact: string;
  pos: { x: number; z: number };
  summary: string;
  simType: SimType;
  question: {
    prompt: string;
    options: string[];
    correct: number;
    explainOk: string;
    explainErr: string;
  };
  calc: {
    prompt: string;
    answer: number;
    tolerance: number;
    unit: string;
    explainOk: string;
    explainErr: string;
  };
}

export const MISSIONS: MissionData[] = [
  {
    id: 1,
    code: 'Misi 1',
    title: 'Menjinakkan Muatan Liar Sungai & Danau',
    location: 'Sungai & Danau Indonesia',
    artefact: 'Artefak Elektroskop & Coulomb',
    pos: { x: -16, z: 12 },
    summary:
      'Listrik statis terjadi karena perpindahan muatan (elektron) akibat gesekan. Muatan sejenis tolak-menolak, berbeda tarik-menarik. Gaya Coulomb: Fc = k·(q1·q2)/r² dan kuat medan listrik: E = k·Q/r².',
    simType: 'coulomb',
    question: {
      prompt:
        'Dua muatan listrik q1 dan q2 terpisah pada jarak r. Jika jarak kedua muatan diperbesar menjadi 2 kali semula (dengan muatan tetap), bagaimana besar gaya listriknya?',
      options: [
        'Menjadi 1/4 kali gaya semula (berbanding terbalik dengan kuadrat jarak)',
        'Menjadi 2 kali gaya semula',
        'Menjadi 1/2 kali gaya semula',
        'Tetap sama karena muatan tidak berubah',
      ],
      correct: 0,
      explainOk:
        'Tepat! Menurut hukum Coulomb, gaya listrik berbanding terbalik dengan kuadrat jarak (F ∝ 1/r²), sehingga jarak 2r membuat gaya menjadi 1/2² = 1/4 kali semula.',
      explainErr:
        'Ingat hubungan F ∝ 1/r² pada hukum Coulomb: jika jarak digandakan (2r), penyebutnya dikuadratkan menjadi 4.',
    },
    calc: {
      prompt:
        'Hitung kuat arus listrik (I) dalam Ampere jika muatan q = 12 C mengalir melalui penghantar selama t = 4 detik! (Rumus: I = q / t — tulis angka saja, misal 3)',
      answer: 3,
      tolerance: 0.01,
      unit: 'A',
      explainOk: 'Benar! I = q / t = 12 C / 4 s = 3 Ampere.',
      explainErr: 'Gunakan rumus I = q / t dengan q = 12 coulomb dan t = 4 detik.',
    },
  },
  {
    id: 2,
    code: 'Misi 2',
    title: 'Rangkaian Pintar Stasiun Pengelolaan Sampah',
    location: 'Tempat Pembuangan & Pengelolaan Sampah',
    artefact: 'Artefak Rangkaian & Hukum Ohm',
    pos: { x: 16, z: 12 },
    summary:
      'Arus konvensional mengalir dari kutub positif ke negatif (berlawanan dengan gerak elektron). Hukum Ohm: V = I·R. Rangkaian paralel menjaga jalur lain tetap menyala jika satu cabang terputus; daya listrik: P = V·I.',
    simType: 'circuit',
    question: {
      prompt:
        'Mengapa instalasi penerangan rumah umumnya menggunakan rangkaian paralel dibanding rangkaian seri?',
      options: [
        'Jika satu lampu padam atau jalur terputus, arus tetap mengalir ke cabang lain sehingga lampu lain tetap menyala',
        'Karena pada rangkaian paralel kuat arus di setiap cabang selalu sama besar',
        'Karena rangkaian paralel tidak membutuhkan sumber tegangan',
        'Karena hambatan total rangkaian paralel selalu lebih besar dari tiap hambatan',
      ],
      correct: 0,
      explainOk:
        'Benar! Rangkaian paralel memiliki percabangan sehingga jika satu cabang terputus, lampu pada cabang lain tetap menyala.',
      explainErr:
        'Perhatikan sifat percabangan rangkaian paralel saat satu bagian padam atau terputus.',
    },
    calc: {
      prompt:
        'Sebuah lampu bertuliskan 12 W dihubungkan ke sumber tegangan 6 V. Berapakah kuat arus listrik (I) dalam Ampere? (Rumus: P = V × I — tulis angka saja, misal 2)',
      answer: 2,
      tolerance: 0.01,
      unit: 'A',
      explainOk: 'Tepat! Dari P = V × I, maka I = P / V = 12 W / 6 V = 2 Ampere.',
      explainErr: 'Gunakan rumus P = V × I, sehingga I = P / V.',
    },
  },
  {
    id: 3,
    code: 'Misi 3',
    title: 'Penyelamatan Terumbu Karang dari Limbah Logam',
    location: 'Terumbu Karang & Laut Dalam',
    artefact: 'Artefak Magnet & Elektromagnet',
    pos: { x: -18, z: -14 },
    summary:
      'Kutub senama magnet saling tolak, berbeda saling tarik; garis gaya terapat berada di kutub. Kawat berarus menimbulkan medan magnet (Oersted) dan makin kuat pada kumparan/solenoid. Memilah sampah logam mendukung SDG 11 & 12.',
    simType: 'magnet',
    question: {
      prompt:
        'Apa yang terjadi pada jarum kompas di dekat kawat lurus ketika kawat tersebut dialiri arus listrik (percobaan Oersted)?',
      options: [
        'Jarum kompas menyimpang karena arus listrik menimbulkan medan magnet di sekitar kawat',
        'Jarum kompas selalu menunjuk ke bawah karena gravitasi',
        'Jarum kompas meleleh karena hambatan kawat',
        'Tidak ada pengaruh apa pun karena listrik dan magnet tidak berkaitan',
      ],
      correct: 0,
      explainOk:
        'Benar! Oersted (1820) menemukan bahwa arus listrik yang mengalir pada kawat menimbulkan medan magnet sehingga memengaruhi jarum kompas.',
      explainErr:
        'Ingat temuan Hans Christian Oersted tentang hubungan arus listrik dan medan magnet di sekitar kawat.',
    },
    calc: {
      prompt:
        'Hitung besar gaya Lorentz (F) dalam Newton jika arus I = 2 A mengalir tegak lurus (sin 90° = 1) pada kawat sepanjang L = 3 m di dalam medan magnet B = 0,5 T! (F = I·L·B·sin θ — tulis angka saja)',
      answer: 3,
      tolerance: 0.01,
      unit: 'N',
      explainOk: 'Tepat! F = 2 A × 3 m × 0,5 T × sin 90° = 3 Newton.',
      explainErr: 'Kalikan I × L × B × sin(90°), dengan sin 90° = 1.',
    },
  },
  {
    id: 4,
    code: 'Misi 4',
    title: 'Menyalakan Turbin Gua Bawah Laut & Kapal',
    location: 'Gua Bawah Laut & Bangkai Kapal',
    artefact: 'Artefak Induksi Faraday & Generator',
    pos: { x: 18, z: -14 },
    summary:
      'Induksi elektromagnetik (Faraday & hukum Lenz): perubahan fluks magnetik pada kumparan menimbulkan GGL induksi (E = -N·ΔΦ/Δt). Generator mengubah energi gerak (mekanik) menjadi energi listrik menggunakan rotor, stator, dan slip ring.',
    simType: 'generator',
    question: {
      prompt: 'Bagaimana prinsip kerja generator listrik dalam mengubah energi?',
      options: [
        'Mengubah energi gerak (mekanik) menjadi energi listrik melalui induksi elektromagnetik',
        'Mengubah energi listrik menjadi energi kimia di dalam baterai',
        'Menciptakan energi listrik baru tanpa sumber energi gerak',
        'Mengubah panas matahari langsung lewat efek photovoltaic',
      ],
      correct: 0,
      explainOk:
        'Benar! Generator mengubah energi gerak menjadi energi listrik berdasarkan induksi elektromagnetik (hukum Faraday).',
      explainErr:
        'Ingat: generator tidak membuat energi dari ketiadaan, melainkan mengubah bentuk energi gerak menjadi listrik.',
    },
    calc: {
      prompt:
        'Menurut hukum Faraday, jika jumlah lilitan kumparan N = 50 dan laju perubahan fluks magnetik (ΔΦ/Δt) = 0,2 Wb/s, berapa besar GGL induksi (|E|) dalam Volt? (|E| = N · ΔΦ/Δt — tulis angka saja)',
      answer: 10,
      tolerance: 0.01,
      unit: 'V',
      explainOk: 'Tepat! |E| = 50 × 0,2 = 10 Volt.',
      explainErr: 'Kalikan jumlah lilitan (N = 50) dengan laju perubahan fluks (0,2 Wb/s).',
    },
  },
  {
    id: 5,
    code: 'Misi 5',
    title: 'Energi Bersih Pesisir Masa Depan Indonesia',
    location: 'Pantai & Pesisir Indonesia',
    artefact: 'Artefak Energi Terbarukan Nusantara',
    pos: { x: 0, z: -24 },
    summary:
      'Energi alternatif/terbarukan seperti angin (PLTB) dan cahaya matahari (sel surya dengan efek photovoltaic pada semikonduktor tipe-N dan tipe-P) ramah lingkungan. PLTN memanfaatkan panas reaksi fisi inti uranium untuk uap pemutar turbin.',
    simType: 'energy',
    question: {
      prompt:
        'Bagaimana sel surya (solar cell / photovoltaic) menghasilkan arus listrik saat terkena cahaya matahari?',
      options: [
        'Energi foton cahaya matahari membebaskan elektron pada sambungan semikonduktor tipe-N dan tipe-P',
        'Cahaya matahari memanaskan air untuk memutar slip ring generator',
        'Cahaya matahari menggesekkan kain wol dengan kaca',
        'Sel surya membakar uranium di dalam reaktor',
      ],
      correct: 0,
      explainOk:
        'Luar biasa! Efek photovoltaic terjadi ketika foton cahaya matahari membebaskan elektron pada semikonduktor tipe-N dan tipe-P sehingga mengalirkan arus listrik.',
      explainErr:
        'Perhatikan mekanisme efek photovoltaic pada bahan semikonduktor tipe-N dan tipe-P saat terkena cahaya.',
    },
    calc: {
      prompt:
        'Sebuah lampu 24 W dinyalakan selama 10 detik. Berapa besar energi listrik (E) yang digunakan dalam satuan Joule? (Rumus: P = E / t → E = P × t — tulis angka saja)',
      answer: 240,
      tolerance: 0.01,
      unit: 'J',
      explainOk: 'Tepat! E = P × t = 24 W × 10 s = 240 Joule.',
      explainErr: 'Gunakan rumus E = P × t dengan P = 24 watt dan t = 10 detik.',
    },
  },
];

export const CHEST_POS = { x: 0, z: -16 };

export function getZoneName(x: number, z: number): string {
  if (z > 6 && x < 0) return 'Sungai & Danau Indonesia';
  if (z > 6 && x >= 0) return 'Tempat Pembuangan & Pengelolaan Sampah';
  if (z <= 6 && z > -10 && x < 0) return 'Terumbu Karang & Laut Dalam';
  if (z <= 6 && z > -10 && x >= 0) return 'Gua Bawah Laut & Bangkai Kapal';
  return 'Pantai & Pesisir Menuju Masa Depan';
}

import {
  User,
  Karyawan,
  Jabatan,
  UnitKerja,
  AbsensiRecord,
  IzinRecord,
  CutiRecord,
  UserSettings,
  LogAktivitas,
  NotificationItem
} from '../types';

export const INITIAL_JABATAN: Jabatan[] = [
  { id: 'jab-01', namaJabatan: 'Ketua Pengadilan Tinggi Agama', tingkat: 'Eselon I.b', tunjangan: 25000000 },
  { id: 'jab-02', namaJabatan: 'Wakil Ketua Pengadilan Tinggi Agama', tingkat: 'Eselon II.a', tunjangan: 20000000 },
  { id: 'jab-03', namaJabatan: 'Hakim Tinggi', tingkat: 'Fungsional', tunjangan: 17500000 },
  { id: 'jab-04', namaJabatan: 'Panitera', tingkat: 'Eselon II.b', tunjangan: 15000000 },
  { id: 'jab-05', namaJabatan: 'Sekretaris', tingkat: 'Eselon II.b', tunjangan: 15000000 },
  { id: 'jab-06', namaJabatan: 'Panitera Muda Hukum', tingkat: 'Eselon III.a', tunjangan: 9000000 },
  { id: 'jab-07', namaJabatan: 'Kasubag Kepegawaian & TI', tingkat: 'Eselon IV.a', tunjangan: 6000000 },
  { id: 'jab-08', namaJabatan: 'Pranata Komputer Ahli Muda', tingkat: 'Fungsional', tunjangan: 5000000 },
  { id: 'jab-09', namaJabatan: 'Analis Perencanaan & Evaluasi', tingkat: 'Pelaksana', tunjangan: 3500000 },
  { id: 'jab-10', namaJabatan: 'Pengelola Administrasi Keuangan', tingkat: 'Pelaksana', tunjangan: 3200000 }
];

export const INITIAL_UNIT_KERJA: UnitKerja[] = [
  { id: 'unit-01', namaUnit: 'Pimpinan & Majelis Hakim', kodeUnit: 'PMH' },
  { id: 'unit-02', namaUnit: 'Kepaniteraan', kodeUnit: 'KPN' },
  { id: 'unit-03', namaUnit: 'Kesekretariatan', kodeUnit: 'KSK' },
  { id: 'unit-04', namaUnit: 'Subbag Kepegawaian, Organisasi & TI', kodeUnit: 'KTI' },
  { id: 'unit-05', namaUnit: 'Subbag Perencanaan, IT & Pelaporan', kodeUnit: 'PPL' },
  { id: 'unit-06', namaUnit: 'Subbag Keuangan & Pelaporan', kodeUnit: 'KUP' },
  { id: 'unit-07', namaUnit: 'Subbag Tata Usaha & Rumah Tangga', kodeUnit: 'TURT' }
];

export const INITIAL_KARYAWAN: Karyawan[] = [
  {
    id: 'karyawan-01',
    userId: 'user-01',
    nip: '19680315 199403 1 001',
    namaLengkap: 'Dr. H. Ahmad Syarifuddin, S.H., M.H.',
    jabatanId: 'jab-01',
    namaJabatan: 'Ketua Pengadilan Tinggi Agama',
    unitKerjaId: 'unit-01',
    namaUnitKerja: 'Pimpinan & Majelis Hakim',
    email: 'ahmad.syarifuddin@mahkamahagung.go.id',
    noHp: '081234567890',
    alamat: 'Jl. Pengadilan No. 12, Kompleks Pejabat PTA',
    statusKepegawaian: 'PNS',
    fotoProfil: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&auto=format&fit=crop&q=80',
    tanggalMasuk: '1994-03-01'
  },
  {
    id: 'karyawan-02',
    userId: 'user-02',
    nip: '19750820 199903 2 002',
    namaLengkap: 'Hj. Siti Rahmah, S.Ag., M.H.',
    jabatanId: 'jab-07',
    namaJabatan: 'Kasubag Kepegawaian & TI',
    unitKerjaId: 'unit-04',
    namaUnitKerja: 'Subbag Kepegawaian, Organisasi & TI',
    email: 'siti.rahmah@pta.go.id',
    noHp: '081398765432',
    alamat: 'Jl. Melati Indah No. 45, Kompleks Dosen & Pegawai',
    statusKepegawaian: 'PNS',
    fotoProfil: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    tanggalMasuk: '1999-03-01'
  }
];

export const INITIAL_USERS: User[] = [
  {
    id: 'user-01',
    username: 'kepalakantor',
    email: 'ahmad.syarifuddin@mahkamahagung.go.id',
    role: 'Kepala Kantor',
    karyawanId: 'karyawan-01',
    createdAt: '2025-01-01T00:00:00Z',
    status: 'Aktif'
  },
  {
    id: 'user-02',
    username: 'adminhrd',
    email: 'siti.rahmah@pta.go.id',
    role: 'Admin',
    karyawanId: 'karyawan-02',
    createdAt: '2025-01-01T00:00:00Z',
    status: 'Aktif'
  }
];

const todayStr = new Date().toISOString().split('T')[0];

export const INITIAL_ABSENSI: AbsensiRecord[] = [
  {
    id: 'abs-01',
    karyawanId: 'karyawan-01',
    namaKaryawan: 'Dr. H. Ahmad Syarifuddin, S.H., M.H.',
    nip: '19680315 199403 1 001',
    unitKerja: 'Pimpinan & Majelis Hakim',
    tanggal: todayStr,
    jamMasuk: '07:45:12',
    jamKeluar: null,
    status: 'Hadir',
    lokasi: 'Gedung Utama PTA (Presensi GPS)',
    catatan: 'Hadir tepat waktu'
  },
  {
    id: 'abs-02',
    karyawanId: 'karyawan-02',
    namaKaryawan: 'Hj. Siti Rahmah, S.Ag., M.H.',
    nip: '19750820 199903 2 002',
    unitKerja: 'Subbag Kepegawaian, Organisasi & TI',
    tanggal: todayStr,
    jamMasuk: '07:52:00',
    jamKeluar: null,
    status: 'Hadir',
    lokasi: 'Gedung Kantor PTA',
    catatan: 'Hadir tepat waktu'
  }
];

export const INITIAL_IZIN: IzinRecord[] = [];

export const INITIAL_CUTI: CutiRecord[] = [];

export const INITIAL_SETTINGS: Record<string, UserSettings> = {
  'user-01': {
    userId: 'user-01',
    bahasa: 'id',
    tema: 'light',
    notifikasiEmail: true,
    notifikasiAbsen: true,
    notifikasiPersetujuan: true
  },
  'user-02': {
    userId: 'user-02',
    bahasa: 'id',
    tema: 'light',
    notifikasiEmail: true,
    notifikasiAbsen: true,
    notifikasiPersetujuan: true
  }
};

export const INITIAL_LOGS: LogAktivitas[] = [
  {
    id: 'log-01',
    userId: 'user-02',
    namaUser: 'Hj. Siti Rahmah, S.Ag., M.H.',
    role: 'Admin',
    aktivitas: 'Inisialisasi Sistem Kepegawaian PTA',
    ipAddress: '180.252.112.10',
    timestamp: `${todayStr} 08:00:00`
  },
  {
    id: 'log-02',
    userId: 'user-01',
    namaUser: 'Dr. H. Ahmad Syarifuddin, S.H., M.H.',
    role: 'Kepala Kantor',
    aktivitas: 'Login Akun Ketua PTA',
    ipAddress: '180.252.112.01',
    timestamp: `${todayStr} 07:45:00`
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-01',
    title: 'Sistem Kepegawaian Siap',
    message: 'SIMPEG PTA telah diinisialisasi. Tambahkan data pegawai melalui menu Data Pegawai.',
    timestamp: 'Baru saja',
    read: false,
    type: 'info'
  }
];

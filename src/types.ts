export type UserRole = 'Karyawan' | 'Admin' | 'Kepala Kantor';

export type KepegawaianStatus = 'PNS' | 'PPPK' | 'Honorer' | 'CPNS';

export type AbsensiStatus = 'Hadir' | 'Terlambat' | 'Tidak Hadir' | 'Izin' | 'Cuti';

export type PersetujuanStatus = 'Menunggu' | 'Disetujui' | 'Ditolak';

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  karyawanId: string;
  createdAt: string;
  status: 'Aktif' | 'Nonaktif';
}

export interface Jabatan {
  id: string;
  namaJabatan: string;
  tingkat: string;
  tunjangan: number;
}

export interface UnitKerja {
  id: string;
  namaUnit: string;
  kodeUnit: string;
  kepalaUnitId?: string;
}

export interface Karyawan {
  id: string;
  userId: string;
  nip: string;
  namaLengkap: string;
  jabatanId: string;
  namaJabatan?: string;
  unitKerjaId: string;
  namaUnitKerja?: string;
  email: string;
  noHp: string;
  alamat: string;
  statusKepegawaian: KepegawaianStatus;
  fotoProfil: string;
  tanggalMasuk: string;
}

export interface AbsensiRecord {
  id: string;
  karyawanId: string;
  namaKaryawan?: string;
  nip?: string;
  unitKerja?: string;
  tanggal: string; // YYYY-MM-DD
  jamMasuk: string | null; // HH:mm:ss
  jamKeluar: string | null; // HH:mm:ss
  status: AbsensiStatus;
  lokasi?: string;
  catatan?: string;
}

export interface IzinRecord {
  id: string;
  karyawanId: string;
  namaKaryawan?: string;
  nip?: string;
  unitKerja?: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  alasan: string;
  buktiFile?: string; // Base64 or filename
  status: PersetujuanStatus;
  disetujuiOleh?: string;
  catatanPersetujuan?: string;
  tanggalPersetujuan?: string;
  createdAt: string;
}

export interface CutiRecord {
  id: string;
  karyawanId: string;
  namaKaryawan?: string;
  nip?: string;
  unitKerja?: string;
  jenisCuti: 'Cuti Tahunan' | 'Cuti Sakit' | 'Cuti Melahirkan' | 'Cuti Alasan Penting' | 'Cuti Besar';
  tanggalMulai: string;
  tanggalSelesai: string;
  jumlahHari: number;
  alasan: string;
  status: PersetujuanStatus;
  disetujuiOleh?: string;
  catatanPersetujuan?: string;
  tanggalPersetujuan?: string;
  createdAt: string;
}

export interface UserSettings {
  userId: string;
  bahasa: 'id' | 'en';
  tema: 'light' | 'dark';
  notifikasiEmail: boolean;
  notifikasiAbsen: boolean;
  notifikasiPersetujuan: boolean;
}

export interface LogAktivitas {
  id: string;
  userId: string;
  namaUser: string;
  role: UserRole;
  aktivitas: string;
  ipAddress: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'info' | 'warning' | 'success' | 'danger';
}

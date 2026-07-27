import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_KARYAWAN,
  INITIAL_USERS,
  INITIAL_ABSENSI,
  INITIAL_IZIN,
  INITIAL_CUTI,
  INITIAL_JABATAN,
  INITIAL_UNIT_KERJA,
  INITIAL_SETTINGS,
  INITIAL_LOGS,
  INITIAL_NOTIFICATIONS
} from './src/data/mockData';
import {
  User,
  Karyawan,
  AbsensiRecord,
  IzinRecord,
  CutiRecord,
  LogAktivitas
} from './src/types';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // In-Memory Database collections
  let users: User[] = [...INITIAL_USERS];
  let karyawanList: Karyawan[] = [...INITIAL_KARYAWAN];
  let absensiList: AbsensiRecord[] = [...INITIAL_ABSENSI];
  let izinList: IzinRecord[] = [...INITIAL_IZIN];
  let cutiList: CutiRecord[] = [...INITIAL_CUTI];
  let jabatanList = [...INITIAL_JABATAN];
  let unitKerjaList = [...INITIAL_UNIT_KERJA];
  let logsList: LogAktivitas[] = [...INITIAL_LOGS];
  let notificationsList = [...INITIAL_NOTIFICATIONS];
  let settingsMap = { ...INITIAL_SETTINGS };

  // Helper log function
  const addLog = (userId: string, namaUser: string, role: any, aktivitas: string) => {
    const today = new Date();
    const timeStr = today.toTimeString().split(' ')[0];
    const dateStr = today.toISOString().split('T')[0];
    const newLog: LogAktivitas = {
      id: `log-${Date.now()}`,
      userId,
      namaUser,
      role,
      aktivitas,
      ipAddress: '180.252.112.01',
      timestamp: `${dateStr} ${timeStr}`
    };
    logsList.unshift(newLog);
  };

  // ==========================================
  // API ENDPOINTS
  // ==========================================

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'SIMPEG Pengadilan Tinggi Agama API' });
  });

  // Auth: Login
  app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    const cleanUsername = (username || '').trim().toLowerCase();
    
    // Demo accounts match or fallback
    let foundUser = users.find(u => u.username.toLowerCase() === cleanUsername);

    // Support aliases: 'admin' for Admin HRD, 'ketua' for Kepala Kantor
    if (!foundUser) {
      if (cleanUsername === 'admin') {
        foundUser = users.find(u => u.role === 'Admin');
      } else if (cleanUsername === 'ketua') {
        foundUser = users.find(u => u.role === 'Kepala Kantor');
      }
    }
    
    if (!foundUser) {
      return res.status(401).json({ success: false, message: 'Username atau password salah' });
    }

    const employee = karyawanList.find(k => k.id === foundUser.karyawanId || k.userId === foundUser.id) || {
      id: foundUser.karyawanId,
      userId: foundUser.id,
      nip: '19800101 200501 1 001',
      namaLengkap: foundUser.username.toUpperCase(),
      jabatanId: 'jab-08',
      namaJabatan: foundUser.role,
      unitKerjaId: 'unit-04',
      namaUnitKerja: 'Subbag Kepegawaian & TI',
      email: foundUser.email,
      noHp: '081234567890',
      alamat: 'Kantor Pengadilan Tinggi Agama',
      statusKepegawaian: 'PNS' as const,
      fotoProfil: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      tanggalMasuk: '2020-01-01'
    };

    addLog(foundUser.id, employee.namaLengkap, foundUser.role, 'Login ke sistem berhasil');

    res.json({
      success: true,
      token: `simpeg_jwt_${foundUser.id}_${Date.now()}`,
      user: foundUser,
      employee
    });
  });

  // Auth: Change password
  app.post('/api/auth/change-password', (req, res) => {
    const { userId, oldPassword, newPassword } = req.body;
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
    }

    if (!oldPassword || oldPassword.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Password lama wajib diisi' });
    }

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Password baru minimal 6 karakter' });
    }

    const user = users[userIndex];
    const emp = karyawanList.find(k => k.id === user.karyawanId);
    addLog(user.id, emp?.namaLengkap || user.username, user.role, 'Memperbarui password akun');

    res.json({ success: true, message: 'Password berhasil diperbarui!' });
  });

  // Employee CRUD
  app.get('/api/karyawan', (req, res) => {
    res.json({ success: true, data: karyawanList });
  });

  app.post('/api/karyawan', (req, res) => {
    const newKaryawanData = req.body;
    const newId = `karyawan-${Date.now()}`;
    const newUserId = `user-${Date.now()}`;

    const newEmp: Karyawan = {
      id: newId,
      userId: newUserId,
      nip: newKaryawanData.nip || '19900101 202001 1 999',
      namaLengkap: newKaryawanData.namaLengkap || 'Pegawai Baru',
      jabatanId: newKaryawanData.jabatanId || 'jab-08',
      namaJabatan: newKaryawanData.namaJabatan || 'Staff Operasional',
      unitKerjaId: newKaryawanData.unitKerjaId || 'unit-04',
      namaUnitKerja: newKaryawanData.namaUnitKerja || 'Subbag Kepegawaian, Organisasi & TI',
      email: newKaryawanData.email || 'pegawai@pta.go.id',
      noHp: newKaryawanData.noHp || '081200000000',
      alamat: newKaryawanData.alamat || 'Jl. Kantor PTA',
      statusKepegawaian: newKaryawanData.statusKepegawaian || 'PNS',
      fotoProfil: newKaryawanData.fotoProfil || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      tanggalMasuk: newKaryawanData.tanggalMasuk || new Date().toISOString().split('T')[0]
    };

    const newUser: User = {
      id: newUserId,
      username: newKaryawanData.username || `pegawai_${Date.now()}`,
      email: newEmp.email,
      role: newKaryawanData.role || 'Karyawan',
      karyawanId: newId,
      createdAt: new Date().toISOString(),
      status: 'Aktif'
    };

    karyawanList.unshift(newEmp);
    users.push(newUser);

    addLog('system', 'Admin HRD', 'Admin', `Menambahkan pegawai baru: ${newEmp.namaLengkap} (NIP: ${newEmp.nip})`);

    res.status(201).json({ success: true, data: newEmp });
  });

  app.put('/api/karyawan/:id', (req, res) => {
    const { id } = req.params;
    const index = karyawanList.findIndex(k => k.id === id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Pegawai tidak ditemukan' });
    }

    karyawanList[index] = { ...karyawanList[index], ...req.body };
    addLog('system', 'Admin HRD', 'Admin', `Memperbarui data pegawai: ${karyawanList[index].namaLengkap}`);

    res.json({ success: true, data: karyawanList[index] });
  });

  app.delete('/api/karyawan/:id', (req, res) => {
    const { id } = req.params;
    const target = karyawanList.find(k => k.id === id);
    karyawanList = karyawanList.filter(k => k.id !== id);
    
    if (target) {
      addLog('system', 'Admin HRD', 'Admin', `Menghapus data pegawai: ${target.namaLengkap}`);
    }

    res.json({ success: true, message: 'Pegawai berhasil dihapus' });
  });

  // Absensi
  app.get('/api/absensi', (req, res) => {
    res.json({ success: true, data: absensiList });
  });

  app.post('/api/absensi/absen-masuk', (req, res) => {
    const { karyawanId, lokasi, catatan } = req.body;
    const emp = karyawanList.find(k => k.id === karyawanId);
    if (!emp) {
      return res.status(404).json({ success: false, message: 'Data pegawai tidak ditemukan' });
    }

    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().split(' ')[0];

    // Check existing
    const existing = absensiList.find(a => a.karyawanId === karyawanId && a.tanggal === todayStr);
    if (existing && existing.jamMasuk) {
      return res.status(400).json({ success: false, message: 'Anda sudah melakukan Absen Masuk hari ini!' });
    }

    // Attendance Rule: > 08:00 is Terlambat
    const hour = now.getHours();
    const minute = now.getMinutes();
    const isLate = hour > 8 || (hour === 8 && minute > 0);
    const status = isLate ? 'Terlambat' : 'Hadir';

    const newRecord: AbsensiRecord = {
      id: `abs-${Date.now()}`,
      karyawanId: emp.id,
      namaKaryawan: emp.namaLengkap,
      nip: emp.nip,
      unitKerja: emp.namaUnitKerja,
      tanggal: todayStr,
      jamMasuk: timeStr,
      jamKeluar: null,
      status,
      lokasi: lokasi || 'Kantor Pengadilan Tinggi Agama (GPS Validated)',
      catatan: catatan || (isLate ? 'Hadir dengan Keterlambatan' : 'Hadir Tepat Waktu')
    };

    if (existing) {
      Object.assign(existing, newRecord);
    } else {
      absensiList.unshift(newRecord);
    }

    addLog(emp.userId, emp.namaLengkap, 'Karyawan', `Presensi Masuk jam ${timeStr} WIB (${status})`);

    res.json({ success: true, data: newRecord, message: `Absen Masuk Berhasil! Status: ${status}` });
  });

  app.post('/api/absensi/absen-keluar', (req, res) => {
    const { karyawanId } = req.body;
    const emp = karyawanList.find(k => k.id === karyawanId);
    if (!emp) {
      return res.status(404).json({ success: false, message: 'Data pegawai tidak ditemukan' });
    }

    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().split(' ')[0];

    const record = absensiList.find(a => a.karyawanId === karyawanId && a.tanggal === todayStr);
    if (!record) {
      return res.status(400).json({ success: false, message: 'Anda belum melakukan Absen Masuk hari ini!' });
    }

    if (record.jamKeluar) {
      return res.status(400).json({ success: false, message: 'Anda sudah melakukan Absen Keluar hari ini!' });
    }

    record.jamKeluar = timeStr;
    addLog(emp.userId, emp.namaLengkap, 'Karyawan', `Presensi Keluar jam ${timeStr} WIB`);

    res.json({ success: true, data: record, message: 'Absen Keluar Berhasil! Terima kasih atas kerja keras Anda.' });
  });

  // Izin
  app.get('/api/izin', (req, res) => {
    res.json({ success: true, data: izinList });
  });

  app.post('/api/izin', (req, res) => {
    const { karyawanId, tanggalMulai, tanggalSelesai, alasan, buktiFile } = req.body;
    const emp = karyawanList.find(k => k.id === karyawanId);
    if (!emp) {
      return res.status(404).json({ success: false, message: 'Pegawai tidak ditemukan' });
    }

    const newIzin: IzinRecord = {
      id: `izn-${Date.now()}`,
      karyawanId: emp.id,
      namaKaryawan: emp.namaLengkap,
      nip: emp.nip,
      unitKerja: emp.namaUnitKerja,
      tanggalMulai,
      tanggalSelesai,
      alasan,
      buktiFile,
      status: 'Menunggu',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };

    izinList.unshift(newIzin);
    notificationsList.unshift({
      id: `notif-${Date.now()}`,
      title: 'Permohonan Izin Baru',
      message: `${emp.namaLengkap} mengajukan izin (${tanggalMulai} s/d ${tanggalSelesai})`,
      timestamp: 'Baru saja',
      read: false,
      type: 'info'
    });

    addLog(emp.userId, emp.namaLengkap, 'Karyawan', `Mengajukan Permohonan Izin: ${alasan}`);

    res.status(201).json({ success: true, data: newIzin, message: 'Pengajuan izin berhasil dikirim!' });
  });

  app.put('/api/izin/:id/approve', (req, res) => {
    const { id } = req.params;
    const { disetujuiOleh, catatan } = req.body;
    const index = izinList.findIndex(i => i.id === id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Izin tidak ditemukan' });
    }

    izinList[index].status = 'Disetujui';
    izinList[index].disetujuiOleh = disetujuiOleh || 'Kepala Kantor PTA';
    izinList[index].catatanPersetujuan = catatan || 'Disetujui';
    izinList[index].tanggalPersetujuan = new Date().toISOString().replace('T', ' ').substring(0, 19);

    addLog('system', disetujuiOleh || 'Kepala Kantor', 'Kepala Kantor', `Menyetujui izin untuk ${izinList[index].namaKaryawan}`);

    res.json({ success: true, data: izinList[index], message: 'Permohonan Izin Disetujui' });
  });

  app.put('/api/izin/:id/reject', (req, res) => {
    const { id } = req.params;
    const { disetujuiOleh, catatan } = req.body;
    const index = izinList.findIndex(i => i.id === id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Izin tidak ditemukan' });
    }

    izinList[index].status = 'Ditolak';
    izinList[index].disetujuiOleh = disetujuiOleh || 'Kepala Kantor PTA';
    izinList[index].catatanPersetujuan = catatan || 'Ditolak dengan pertimbangan kedinasan';
    izinList[index].tanggalPersetujuan = new Date().toISOString().replace('T', ' ').substring(0, 19);

    addLog('system', disetujuiOleh || 'Kepala Kantor', 'Kepala Kantor', `Menolak izin untuk ${izinList[index].namaKaryawan}`);

    res.json({ success: true, data: izinList[index], message: 'Permohonan Izin Ditolak' });
  });

  // Cuti
  app.get('/api/cuti', (req, res) => {
    res.json({ success: true, data: cutiList });
  });

  app.post('/api/cuti', (req, res) => {
    const { karyawanId, jenisCuti, tanggalMulai, tanggalSelesai, jumlahHari, alasan } = req.body;
    const emp = karyawanList.find(k => k.id === karyawanId);
    if (!emp) {
      return res.status(404).json({ success: false, message: 'Pegawai tidak ditemukan' });
    }

    const newCuti: CutiRecord = {
      id: `cut-${Date.now()}`,
      karyawanId: emp.id,
      namaKaryawan: emp.namaLengkap,
      nip: emp.nip,
      unitKerja: emp.namaUnitKerja,
      jenisCuti: jenisCuti || 'Cuti Tahunan',
      tanggalMulai,
      tanggalSelesai,
      jumlahHari: Number(jumlahHari) || 1,
      alasan,
      status: 'Menunggu',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };

    cutiList.unshift(newCuti);
    notificationsList.unshift({
      id: `notif-${Date.now()}`,
      title: 'Permohonan Cuti Baru',
      message: `${emp.namaLengkap} mengajukan ${jenisCuti} (${jumlahHari} Hari)`,
      timestamp: 'Baru saja',
      read: false,
      type: 'info'
    });

    addLog(emp.userId, emp.namaLengkap, 'Karyawan', `Mengajukan ${jenisCuti} selama ${jumlahHari} hari`);

    res.status(201).json({ success: true, data: newCuti, message: 'Pengajuan cuti berhasil dikirim!' });
  });

  app.put('/api/cuti/:id/approve', (req, res) => {
    const { id } = req.params;
    const { disetujuiOleh, catatan } = req.body;
    const index = cutiList.findIndex(c => c.id === id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Cuti tidak ditemukan' });
    }

    cutiList[index].status = 'Disetujui';
    cutiList[index].disetujuiOleh = disetujuiOleh || 'Kepala Kantor PTA';
    cutiList[index].catatanPersetujuan = catatan || 'Disetujui';
    cutiList[index].tanggalPersetujuan = new Date().toISOString().replace('T', ' ').substring(0, 19);

    addLog('system', disetujuiOleh || 'Kepala Kantor', 'Kepala Kantor', `Menyetujui cuti untuk ${cutiList[index].namaKaryawan}`);

    res.json({ success: true, data: cutiList[index], message: 'Permohonan Cuti Disetujui' });
  });

  app.put('/api/cuti/:id/reject', (req, res) => {
    const { id } = req.params;
    const { disetujuiOleh, catatan } = req.body;
    const index = cutiList.findIndex(c => c.id === id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Cuti tidak ditemukan' });
    }

    cutiList[index].status = 'Ditolak';
    cutiList[index].disetujuiOleh = disetujuiOleh || 'Kepala Kantor PTA';
    cutiList[index].catatanPersetujuan = catatan || 'Ditolak karena kepentingan dinas mendesak';
    cutiList[index].tanggalPersetujuan = new Date().toISOString().replace('T', ' ').substring(0, 19);

    addLog('system', disetujuiOleh || 'Kepala Kantor', 'Kepala Kantor', `Menolak cuti untuk ${cutiList[index].namaKaryawan}`);

    res.json({ success: true, data: cutiList[index], message: 'Permohonan Cuti Ditolak' });
  });

  // Reference tables: Jabatan & Unit Kerja
  app.get('/api/jabatan', (req, res) => {
    res.json({ success: true, data: jabatanList });
  });

  app.get('/api/unit-kerja', (req, res) => {
    res.json({ success: true, data: unitKerjaList });
  });

  // Logs & Notifications
  app.get('/api/logs', (req, res) => {
    res.json({ success: true, data: logsList });
  });

  app.get('/api/notifications', (req, res) => {
    res.json({ success: true, data: notificationsList });
  });

  // Serve Vite in development mode
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[SIMPEG PTA Server] Running at http://localhost:${PORT}`);
  });
}

startServer();

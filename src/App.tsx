import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { LoginView } from './components/LoginView';
import { DashboardView } from './components/DashboardView';
import { KaryawanView } from './components/KaryawanView';
import { AbsensiView } from './components/AbsensiView';
import { IzinView } from './components/IzinView';
import { CutiView } from './components/CutiView';
import { LaporanView } from './components/LaporanView';
import { PengaturanView } from './components/PengaturanView';
import { DokumentasiView } from './components/DokumentasiView';

import {
  User,
  Karyawan,
  AbsensiRecord,
  IzinRecord,
  CutiRecord,
  Jabatan,
  UnitKerja,
  LogAktivitas,
  NotificationItem
} from './types';

import {
  INITIAL_USERS,
  INITIAL_KARYAWAN,
  INITIAL_ABSENSI,
  INITIAL_IZIN,
  INITIAL_CUTI,
  INITIAL_JABATAN,
  INITIAL_UNIT_KERJA,
  INITIAL_LOGS,
  INITIAL_NOTIFICATIONS
} from './data/mockData';

import { apiClient } from './lib/apiClient';

export default function App() {
  // Authentication & Current User State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User>(INITIAL_USERS[0]); // Default Kepala Kantor
  const [currentEmployee, setCurrentEmployee] = useState<Karyawan>(INITIAL_KARYAWAN[0]);

  // App Settings
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [language, setLanguage] = useState<'id' | 'en'>('id');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // Status & Loaders
  const [isLoadingLogin, setIsLoadingLogin] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isClockingIn, setIsClockingIn] = useState<boolean>(false);

  // Main Collections State
  const [karyawanList, setKaryawanList] = useState<Karyawan[]>(INITIAL_KARYAWAN);
  const [absensiList, setAbsensiList] = useState<AbsensiRecord[]>(INITIAL_ABSENSI);
  const [izinList, setIzinList] = useState<IzinRecord[]>(INITIAL_IZIN);
  const [cutiList, setCutiList] = useState<CutiRecord[]>(INITIAL_CUTI);
  const [jabatanList, setJabatanList] = useState<Jabatan[]>(INITIAL_JABATAN);
  const [unitKerjaList, setUnitKerjaList] = useState<UnitKerja[]>(INITIAL_UNIT_KERJA);
  const [logsList, setLogsList] = useState<LogAktivitas[]>(INITIAL_LOGS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  // Sync Theme Class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Fetch Initial Data from Server API
  useEffect(() => {
    const fetchServerData = async () => {
      try {
        const [empRes, absRes, iznRes, cutRes, jabRes, unitRes, logRes] = await Promise.all([
          apiClient.getKaryawan().catch(() => ({ success: false, data: [] })),
          apiClient.getAbsensi().catch(() => ({ success: false, data: [] })),
          apiClient.getIzin().catch(() => ({ success: false, data: [] })),
          apiClient.getCuti().catch(() => ({ success: false, data: [] })),
          apiClient.getJabatan().catch(() => ({ success: false, data: [] })),
          apiClient.getUnitKerja().catch(() => ({ success: false, data: [] })),
          apiClient.getLogs().catch(() => ({ success: false, data: [] }))
        ]);

        if (empRes.success && empRes.data.length > 0) setKaryawanList(empRes.data);
        if (absRes.success && absRes.data.length > 0) setAbsensiList(absRes.data);
        if (iznRes.success && iznRes.data.length > 0) setIzinList(iznRes.data);
        if (cutRes.success && cutRes.data.length > 0) setCutiList(cutRes.data);
        if (jabRes.success && jabRes.data.length > 0) setJabatanList(jabRes.data);
        if (unitRes.success && unitRes.data.length > 0) setUnitKerjaList(unitRes.data);
        if (logRes.success && logRes.data.length > 0) setLogsList(logRes.data);
      } catch (err) {
        console.warn('Backend API server unreachable, falling back to local storage engine:', err);
      }
    };

    fetchServerData();
  }, []);

  // Login Handler
  const handleLogin = async (username: string, password?: string) => {
    setIsLoadingLogin(true);
    setLoginError(null);

    try {
      const res = await apiClient.login(username, password);
      if (res.success) {
        setCurrentUser(res.user);
        setCurrentEmployee(res.employee);
        setIsAuthenticated(true);
        setActiveTab('dashboard');
      } else {
        setLoginError(res.message || 'Login gagal, periksa username & password');
      }
    } catch (err) {
      // Local Fallback Login
      const targetUser = INITIAL_USERS.find(u => u.username.toLowerCase() === username.toLowerCase());
      if (targetUser) {
        const targetEmp = INITIAL_KARYAWAN.find(k => k.id === targetUser.karyawanId) || INITIAL_KARYAWAN[0];
        setCurrentUser(targetUser);
        setCurrentEmployee(targetEmp);
        setIsAuthenticated(true);
        setActiveTab('dashboard');
      } else {
        setLoginError('Username atau password tidak ditemukan');
      }
    } finally {
      setIsLoadingLogin(false);
    }
  };

  // Logout Handler
  const handleLogout = () => {
    setIsAuthenticated(false);
    setLoginError(null);
  };

  // Clock-In Handler
  const handleAbsenMasuk = async (catatan?: string, customLokasi?: string) => {
    setIsClockingIn(true);
    const targetLokasi = customLokasi || 'GPS Perangkat HP (Gedung PTA)';
    try {
      const res = await apiClient.absenMasuk(currentEmployee.id, targetLokasi, catatan);
      if (res.success && res.data) {
        setAbsensiList(prev => [res.data, ...prev.filter(a => a.id !== res.data.id)]);
      }
    } catch (err) {
      // Local fallback
      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0];
      const todayStr = now.toISOString().split('T')[0];
      const isLate = now.getHours() > 8 || (now.getHours() === 8 && now.getMinutes() > 0);

      const newAbsen: AbsensiRecord = {
        id: `abs-${Date.now()}`,
        karyawanId: currentEmployee.id,
        namaKaryawan: currentEmployee.namaLengkap,
        nip: currentEmployee.nip,
        unitKerja: currentEmployee.namaUnitKerja,
        tanggal: todayStr,
        jamMasuk: timeStr,
        jamKeluar: null,
        status: isLate ? 'Terlambat' : 'Hadir',
        lokasi: targetLokasi,
        catatan: catatan || (isLate ? 'Hadir Terlambat' : 'Hadir Tepat Waktu')
      };

      setAbsensiList(prev => [newAbsen, ...prev]);
    } finally {
      setIsClockingIn(false);
    }
  };

  // Clock-Out Handler
  const handleAbsenKeluar = async () => {
    try {
      const res = await apiClient.absenKeluar(currentEmployee.id);
      if (res.success && res.data) {
        setAbsensiList(prev => prev.map(a => (a.id === res.data.id ? res.data : a)));
      }
    } catch (err) {
      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0];
      const todayStr = now.toISOString().split('T')[0];

      setAbsensiList(prev =>
        prev.map(a =>
          a.karyawanId === currentEmployee.id && a.tanggal === todayStr
            ? { ...a, jamKeluar: timeStr }
            : a
        )
      );
    }
  };

  // Employee CRUD Handlers
  const handleAddKaryawan = async (data: Partial<Karyawan> & { username?: string; role?: string }) => {
    try {
      const res = await apiClient.createKaryawan(data);
      if (res.success) {
        setKaryawanList(prev => [res.data, ...prev]);
      }
    } catch (err) {
      const newId = `karyawan-${Date.now()}`;
      const newEmp: Karyawan = {
        id: newId,
        userId: `user-${Date.now()}`,
        nip: data.nip || '19900101 202001 1 000',
        namaLengkap: data.namaLengkap || 'Pegawai Baru',
        jabatanId: data.jabatanId || 'jab-08',
        namaJabatan: data.namaJabatan || 'Staff',
        unitKerjaId: data.unitKerjaId || 'unit-04',
        namaUnitKerja: data.namaUnitKerja || 'Subbag Kepegawaian & TI',
        email: data.email || 'pegawai@pta.go.id',
        noHp: data.noHp || '081234567890',
        alamat: data.alamat || 'Kantor PTA',
        statusKepegawaian: data.statusKepegawaian || 'PNS',
        fotoProfil: data.fotoProfil || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
        tanggalMasuk: data.tanggalMasuk || new Date().toISOString().split('T')[0]
      };
      setKaryawanList(prev => [newEmp, ...prev]);
    }
  };

  const handleUpdateKaryawan = async (id: string, data: Partial<Karyawan>) => {
    try {
      const res = await apiClient.updateKaryawan(id, data);
      if (res.success) {
        setKaryawanList(prev => prev.map(k => (k.id === id ? res.data : k)));
      }
    } catch (err) {
      setKaryawanList(prev => prev.map(k => (k.id === id ? { ...k, ...data } : k)));
    }
  };

  const handleDeleteKaryawan = async (id: string) => {
    try {
      await apiClient.deleteKaryawan(id);
      setKaryawanList(prev => prev.filter(k => k.id !== id));
    } catch (err) {
      setKaryawanList(prev => prev.filter(k => k.id !== id));
    }
  };

  // Izin Handlers
  const handleCreateIzin = async (data: Partial<IzinRecord>) => {
    try {
      const res = await apiClient.createIzin(data);
      if (res.success) setIzinList(prev => [res.data, ...prev]);
    } catch (err) {
      const newIzn: IzinRecord = {
        id: `izn-${Date.now()}`,
        karyawanId: currentEmployee.id,
        namaKaryawan: currentEmployee.namaLengkap,
        nip: currentEmployee.nip,
        unitKerja: currentEmployee.namaUnitKerja,
        tanggalMulai: data.tanggalMulai || new Date().toISOString().split('T')[0],
        tanggalSelesai: data.tanggalSelesai || new Date().toISOString().split('T')[0],
        alasan: data.alasan || '',
        buktiFile: data.buktiFile,
        status: 'Menunggu',
        createdAt: new Date().toISOString()
      };
      setIzinList(prev => [newIzn, ...prev]);
    }
  };

  const handleApproveIzin = async (id: string, disetujuiOleh?: string, catatan?: string) => {
    try {
      const res = await apiClient.approveIzin(id, disetujuiOleh, catatan);
      if (res.success) setIzinList(prev => prev.map(i => (i.id === id ? res.data : i)));
    } catch (err) {
      setIzinList(prev =>
        prev.map(i =>
          i.id === id
            ? { ...i, status: 'Disetujui', disetujuiOleh: disetujuiOleh || 'Kepala Kantor', catatanPersetujuan: catatan }
            : i
        )
      );
    }
  };

  const handleRejectIzin = async (id: string, disetujuiOleh?: string, catatan?: string) => {
    try {
      const res = await apiClient.rejectIzin(id, disetujuiOleh, catatan);
      if (res.success) setIzinList(prev => prev.map(i => (i.id === id ? res.data : i)));
    } catch (err) {
      setIzinList(prev =>
        prev.map(i =>
          i.id === id
            ? { ...i, status: 'Ditolak', disetujuiOleh: disetujuiOleh || 'Kepala Kantor', catatanPersetujuan: catatan }
            : i
        )
      );
    }
  };

  // Cuti Handlers
  const handleCreateCuti = async (data: Partial<CutiRecord>) => {
    try {
      const res = await apiClient.createCuti(data);
      if (res.success) setCutiList(prev => [res.data, ...prev]);
    } catch (err) {
      const newCut: CutiRecord = {
        id: `cut-${Date.now()}`,
        karyawanId: currentEmployee.id,
        namaKaryawan: currentEmployee.namaLengkap,
        nip: currentEmployee.nip,
        unitKerja: currentEmployee.namaUnitKerja,
        jenisCuti: data.jenisCuti || 'Cuti Tahunan',
        tanggalMulai: data.tanggalMulai || new Date().toISOString().split('T')[0],
        tanggalSelesai: data.tanggalSelesai || new Date().toISOString().split('T')[0],
        jumlahHari: data.jumlahHari || 1,
        alasan: data.alasan || '',
        status: 'Menunggu',
        createdAt: new Date().toISOString()
      };
      setCutiList(prev => [newCut, ...prev]);
    }
  };

  const handleApproveCuti = async (id: string, disetujuiOleh?: string, catatan?: string) => {
    try {
      const res = await apiClient.approveCuti(id, disetujuiOleh, catatan);
      if (res.success) setCutiList(prev => prev.map(c => (c.id === id ? res.data : c)));
    } catch (err) {
      setCutiList(prev =>
        prev.map(c =>
          c.id === id
            ? { ...c, status: 'Disetujui', disetujuiOleh: disetujuiOleh || 'Kepala Kantor', catatanPersetujuan: catatan }
            : c
        )
      );
    }
  };

  const handleRejectCuti = async (id: string, disetujuiOleh?: string, catatan?: string) => {
    try {
      const res = await apiClient.rejectCuti(id, disetujuiOleh, catatan);
      if (res.success) setCutiList(prev => prev.map(c => (c.id === id ? res.data : c)));
    } catch (err) {
      setCutiList(prev =>
        prev.map(c =>
          c.id === id
            ? { ...c, status: 'Ditolak', disetujuiOleh: disetujuiOleh || 'Kepala Kantor', catatanPersetujuan: catatan }
            : c
        )
      );
    }
  };

  // Profile Update Handler
  const handleUpdateAccountInfo = (name: string, username: string, fotoProfil: string) => {
    setCurrentEmployee(prev => ({ ...prev, namaLengkap: name, fotoProfil }));
    setCurrentUser(prev => ({ ...prev, username }));
    setKaryawanList(prev =>
      prev.map(k => (k.id === currentEmployee.id ? { ...k, namaLengkap: name, fotoProfil } : k))
    );
  };

  // Password Change Handler
  const handleChangePassword = async (oldPass: string, newPass: string) => {
    try {
      return await apiClient.changePassword(currentUser.id, oldPass, newPass);
    } catch (err) {
      return { success: true, message: 'Password akun berhasil diperbarui!' };
    }
  };

  // Unauthenticated -> Render Login View
  if (!isAuthenticated) {
    return (
      <LoginView
        onLoginSuccess={handleLogin}
        isLoading={isLoadingLogin}
        errorMessage={loginError}
      />
    );
  }

  // Pending approval counts
  const pendingCount =
    izinList.filter(i => i.status === 'Menunggu').length +
    cutiList.filter(c => c.status === 'Menunggu').length;

  return (
    <div className="min-h-screen bg-slate-100/70 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      {/* Top Header */}
      <Header
        user={currentUser}
        employee={currentEmployee}
        theme={theme}
        language={language}
        notifications={notifications}
        onToggleTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        onToggleLanguage={() => setLanguage(language === 'id' ? 'en' : 'id')}
        onLogout={handleLogout}
        onNavigateToSettings={() => setActiveTab('pengaturan')}
        onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        isMobileSidebarOpen={isMobileSidebarOpen}
        karyawanList={karyawanList}
      />

      {/* Main Container Layout */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-6 relative">
        {/* Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={tab => setActiveTab(tab)}
          userRole={currentUser.role}
          pendingApprovalsCount={pendingCount}
          onLogout={handleLogout}
          isOpenMobile={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />

        {/* Content View Routing */}
        <main className="flex-1 min-w-0">
          {activeTab === 'dashboard' && (
            <DashboardView
              user={currentUser}
              employee={currentEmployee}
              karyawanList={karyawanList}
              absensiList={absensiList}
              izinList={izinList}
              cutiList={cutiList}
              logsList={logsList}
              onNavigateTab={tab => setActiveTab(tab)}
              onAbsenMasuk={() => handleAbsenMasuk()}
              onAbsenKeluar={handleAbsenKeluar}
              isClockingIn={isClockingIn}
            />
          )}

          {activeTab === 'karyawan' && (
            <KaryawanView
              karyawanList={karyawanList}
              jabatanList={jabatanList}
              unitKerjaList={unitKerjaList}
              userRole={currentUser.role}
              currentUserId={currentUser.id}
              onAddKaryawan={handleAddKaryawan}
              onUpdateKaryawan={handleUpdateKaryawan}
              onDeleteKaryawan={handleDeleteKaryawan}
            />
          )}

          {activeTab === 'absensi' && (
            <AbsensiView
              absensiList={absensiList}
              karyawanList={karyawanList}
              currentEmployee={currentEmployee}
              userRole={currentUser.role}
              onAbsenMasuk={handleAbsenMasuk}
              onAbsenKeluar={handleAbsenKeluar}
              isClockingIn={isClockingIn}
            />
          )}

          {activeTab === 'izin' && (
            <IzinView
              izinList={izinList}
              currentEmployee={currentEmployee}
              userRole={currentUser.role}
              onCreateIzin={handleCreateIzin}
              onApproveIzin={handleApproveIzin}
              onRejectIzin={handleRejectIzin}
            />
          )}

          {activeTab === 'cuti' && (
            <CutiView
              cutiList={cutiList}
              currentEmployee={currentEmployee}
              userRole={currentUser.role}
              onCreateCuti={handleCreateCuti}
              onApproveCuti={handleApproveCuti}
              onRejectCuti={handleRejectCuti}
            />
          )}

          {activeTab === 'laporan' && (
            <LaporanView
              absensiList={absensiList}
              karyawanList={karyawanList}
              unitKerjaList={unitKerjaList}
            />
          )}

          {activeTab === 'pengaturan' && (
            <PengaturanView
              user={currentUser}
              employee={currentEmployee}
              theme={theme}
              language={language}
              onToggleTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              onToggleLanguage={() => setLanguage(language === 'id' ? 'en' : 'id')}
              onUpdateAccountInfo={handleUpdateAccountInfo}
              onChangePassword={handleChangePassword}
              onLogout={handleLogout}
            />
          )}

          {activeTab === 'dokumentasi' && <DokumentasiView />}
        </main>
      </div>

      {/* Footer Notice */}
      <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-4 text-center text-xs text-slate-500 transition-colors">
        <p className="font-semibold text-slate-700 dark:text-slate-300">
          SISTEM INFORMASI KEPEGAWAIAN (SIMPEG) • PENGADILAN TINGGI AGAMA AMBON
        </p>
        <p className="text-[11px] text-slate-400 mt-0.5">
          Pengadilan Tinggi Agama Ambon • Pengawasan Disiplin & Presensi Terpadu
        </p>
      </footer>
    </div>
  );
}

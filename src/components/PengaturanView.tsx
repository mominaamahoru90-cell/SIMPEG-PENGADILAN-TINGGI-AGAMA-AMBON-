import React, { useState } from 'react';
import {
  Settings,
  User,
  KeyRound,
  Image as ImageIcon,
  Globe,
  Sun,
  Moon,
  Bell,
  LogOut,
  CheckCircle2,
  Lock,
  Upload,
  ShieldCheck
} from 'lucide-react';
import { User as UserType, Karyawan } from '../types';

interface PengaturanViewProps {
  user: UserType;
  employee: Karyawan;
  theme: 'light' | 'dark';
  language: 'id' | 'en';
  onToggleTheme: () => void;
  onToggleLanguage: () => void;
  onUpdateAccountInfo: (name: string, username: string, fotoProfil: string) => void;
  onChangePassword: (oldPassword: string, newPassword: string) => Promise<{ success: boolean; message: string }>;
  onLogout: () => void;
}

export const PengaturanView: React.FC<PengaturanViewProps> = ({
  user,
  employee,
  theme,
  language,
  onToggleTheme,
  onToggleLanguage,
  onUpdateAccountInfo,
  onChangePassword,
  onLogout
}) => {
  const [namaLengkap, setNamaLengkap] = useState(employee.namaLengkap);
  const [username, setUsername] = useState(user.username);
  const [fotoProfil, setFotoProfil] = useState(employee.fotoProfil);

  // Password fields
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<{ success?: boolean; message?: string } | null>(null);

  // Notification toggles
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifAbsen, setNotifAbsen] = useState(true);

  // Saved feedback
  const [profileSaved, setProfileSaved] = useState(false);

  // Device Gallery photo picker
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFotoProfil(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateAccountInfo(namaLengkap, username, fotoProfil);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordStatus({ success: false, message: 'Konfirmasi password baru tidak cocok!' });
      return;
    }
    const res = await onChangePassword(oldPassword, newPassword);
    setPasswordStatus(res);
    if (res.success) {
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 flex items-center space-x-2">
          <Settings className="w-6 h-6 text-emerald-700 dark:text-emerald-400" />
          <span>PENGATURAN AKUN & SISTEM</span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Kelola profil pribadi, username, kata sandi, preferensi bahasa, dan tema
        </p>
      </div>

      {/* 1 & 2 & 4. Profile Photo, Name, Username Settings */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
        <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <User className="w-4 h-4 text-emerald-600" />
          <span>PROFIL PEGAWAI & AKUN LOGIN</span>
        </h3>

        {profileSaved && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Perubahan profil dan username berhasil disimpan!</span>
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4">
          {/* Foto Profil with device gallery picker */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
              Foto Profil (Unggah Dari Galeri Perangkat)
            </label>
            <div className="flex items-center space-x-4">
              <img
                src={fotoProfil}
                alt={namaLengkap}
                className="w-20 h-20 rounded-2xl object-cover border-2 border-emerald-600 shadow-md"
              />
              <label className="px-4 py-2.5 bg-emerald-50 dark:bg-slate-800 border border-emerald-200 dark:border-slate-700 rounded-xl text-xs font-bold text-emerald-800 dark:text-emerald-400 hover:bg-emerald-100 transition cursor-pointer flex items-center space-x-2">
                <ImageIcon className="w-4 h-4 text-emerald-600" />
                <span>Pilih Foto dari Galeri</span>
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Ganti Nama Lengkap
              </label>
              <input
                type="text"
                value={namaLengkap}
                onChange={e => setNamaLengkap(e.target.value)}
                required
                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Ganti Username
              </label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-amber-300 font-extrabold text-xs shadow-md transition"
          >
            Simpan Perubahan Profil
          </button>
        </form>
      </div>

      {/* 3. Password Change Section with mandatory old password check */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
        <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <KeyRound className="w-4 h-4 text-amber-500" />
          <span>GANTI PASSWORD AKUN</span>
        </h3>

        {passwordStatus && (
          <div
            className={`p-3.5 rounded-xl text-xs font-bold flex items-center space-x-2 ${
              passwordStatus.success
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{passwordStatus.message}</span>
          </div>
        )}

        <form onSubmit={handleChangePasswordSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Password Lama (Wajib Diisi)
            </label>
            <input
              type="password"
              value={oldPassword}
              onChange={e => setOldPassword(e.target.value)}
              required
              placeholder="Masukkan password lama saat ini"
              className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Password Baru
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                required
                placeholder="Minimal 6 karakter"
                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Konfirmasi Password Baru
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                required
                placeholder="Ulangi password baru"
                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs shadow-md transition"
          >
            Update Password Sekarang
          </button>
        </form>
      </div>

      {/* 5, 6, 7. Language, Theme, Notification Settings */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
        <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <Globe className="w-4 h-4 text-emerald-600" />
          <span>PREFERENSI BAHASA & TEMA TAMPILAN</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Language Switch */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Bahasa Aplikasi</p>
              <p className="text-[11px] text-slate-500">Pilih Bahasa Indonesia atau Inggris</p>
            </div>
            <button
              onClick={onToggleLanguage}
              className="px-3 py-1.5 rounded-xl bg-emerald-800 text-amber-300 text-xs font-bold"
            >
              {language === 'id' ? 'Bahasa Indonesia' : 'English'}
            </button>
          </div>

          {/* Theme Switch */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Tema Tampilan</p>
              <p className="text-[11px] text-slate-500">Light Mode atau Dark Mode</p>
            </div>
            <button
              onClick={onToggleTheme}
              className="p-2 rounded-xl bg-slate-900 text-amber-300 text-xs font-bold flex items-center space-x-1"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              <span className="capitalize">{theme} Mode</span>
            </button>
          </div>
        </div>

        {/* Notifications Toggles */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
          <p className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center space-x-2">
            <Bell className="w-4 h-4 text-amber-500" />
            <span>Pengaturan Notifikasi Sistem</span>
          </p>

          <div className="flex items-center justify-between text-xs">
            <span>Notifikasi Pengingat Absen Masuk & Keluar</span>
            <input
              type="checkbox"
              checked={notifAbsen}
              onChange={() => setNotifAbsen(!notifAbsen)}
              className="w-4 h-4 accent-emerald-600"
            />
          </div>

          <div className="flex items-center justify-between text-xs">
            <span>Notifikasi Persetujuan Izin & Cuti via Email</span>
            <input
              type="checkbox"
              checked={notifEmail}
              onChange={() => setNotifEmail(!notifEmail)}
              className="w-4 h-4 accent-emerald-600"
            />
          </div>
        </div>
      </div>

      {/* 8. Logout Button */}
      <div className="p-6 rounded-3xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/50 flex items-center justify-between">
        <div>
          <h4 className="font-bold text-sm text-rose-900 dark:text-rose-300">Keluar dari Sesi Aplikasi</h4>
          <p className="text-xs text-rose-700 dark:text-rose-400">Akhiri sesi penggunaan SIMPEG PTA secara aman</p>
        </div>

        <button
          onClick={onLogout}
          className="px-5 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-extrabold text-xs shadow-md transition flex items-center space-x-2"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout Sistem</span>
        </button>
      </div>
    </div>
  );
};

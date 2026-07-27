import React, { useState, useEffect } from 'react';
import {
  Bell,
  Sun,
  Moon,
  Globe,
  User as UserIcon,
  LogOut,
  ShieldCheck,
  Building2,
  Clock,
  Menu,
  X,
  Search
} from 'lucide-react';
import { User, Karyawan, NotificationItem } from '../types';

interface HeaderProps {
  user: User;
  employee: Karyawan;
  theme: 'light' | 'dark';
  language: 'id' | 'en';
  notifications: NotificationItem[];
  onToggleTheme: () => void;
  onToggleLanguage: () => void;
  onLogout: () => void;
  onNavigateToSettings: () => void;
  onToggleMobileSidebar: () => void;
  isMobileSidebarOpen: boolean;
  karyawanList?: Karyawan[];
}

export const Header: React.FC<HeaderProps> = ({
  user,
  employee,
  theme,
  language,
  notifications,
  onToggleTheme,
  onToggleLanguage,
  onLogout,
  onNavigateToSettings,
  onToggleMobileSidebar,
  isMobileSidebarOpen,
  karyawanList = []
}) => {
  const [time, setTime] = useState<string>('');
  const [dateStr, setDateStr] = useState<string>('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Quick Search States
  const [showQuickSearch, setShowQuickSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('id-ID', { hour12: false }) + ' WIB');
      setDateStr(
        now.toLocaleDateString('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        })
      );
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  const filteredKaryawan = karyawanList.filter(k => 
    k.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
    k.nip.includes(searchQuery) ||
    k.namaJabatan.toLowerCase().includes(searchQuery.toLowerCase()) ||
    k.namaUnit.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 md:px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 shadow-xs transition-colors duration-200">
      {/* Left: Mobile sidebar toggle & Branding crest */}
      <div className="flex items-center space-x-3">
        <button
          onClick={onToggleMobileSidebar}
          className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 rounded-lg lg:hidden hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none"
          title="Buka Menu Navigasi"
        >
          {isMobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <div className="flex items-center space-x-3">
          {/* Official Crest Badge Logo */}
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-blue-600 shadow-sm text-white font-bold text-base">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm md:text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight">
              SIMPEG PTA
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block font-medium">
              Pengadilan Tinggi Agama Ambon
            </p>
          </div>
        </div>
      </div>

      {/* Middle: Live Server Clock */}
      <div className="hidden md:flex items-center space-x-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 px-3.5 py-1.5 rounded-lg text-slate-700 dark:text-slate-200">
        <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
        <div className="text-xs">
          <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100 mr-2">{time}</span>
          <span className="text-slate-500 dark:text-slate-400 hidden lg:inline border-l border-slate-200 dark:border-slate-700 pl-2">{dateStr}</span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-2">
        {/* Quick Search SIMPEG PTA Ambon */}
        <button
          onClick={() => setShowQuickSearch(true)}
          className="flex items-center space-x-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition"
          title="Pencarian Cepat SIMPEG PTA Ambon"
        >
          <Search className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span className="hidden sm:inline text-[11px] font-semibold">Cari NIP / Nama</span>
        </button>

        {/* Language Switcher */}
        <button
          onClick={onToggleLanguage}
          className="flex items-center space-x-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition"
          title="Ubah Bahasa / Switch Language"
        >
          <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span className="uppercase text-[11px] font-bold">{language}</span>
        </button>

        {/* Theme Toggle */}
        <button
          onClick={onToggleTheme}
          className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition"
          title={theme === 'light' ? 'Mode Gelap' : 'Mode Terang'}
        >
          {theme === 'light' ? (
            <Moon className="w-4 h-4 text-slate-600" />
          ) : (
            <Sun className="w-4 h-4 text-amber-400" />
          )}
        </button>

        {/* Notification Bell Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition"
            title="Notifikasi"
          >
            <Bell className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-4 h-4 px-1 text-[10px] font-bold text-white bg-red-600 rounded-full">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 md:w-88 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 overflow-hidden text-slate-800 dark:text-slate-100">
              <div className="p-3 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
                <span className="font-bold text-xs uppercase tracking-wider">Notifikasi Sistem</span>
                <span className="text-[10px] bg-blue-600 px-2 py-0.5 rounded-full font-bold">{notifications.length} Baru</span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {notifications.length === 0 ? (
                  <p className="p-4 text-center text-xs text-slate-500">Tidak ada notifikasi baru.</p>
                ) : (
                  notifications.map(n => (
                    <div key={n.id} className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                      <p className="font-bold text-xs text-slate-900 dark:text-slate-100">{n.title}</p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{n.message}</p>
                      <span className="text-[9px] text-slate-400 font-mono mt-1 block">{n.timestamp}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Pill & Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center space-x-2.5 p-1 pl-1.5 pr-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition"
          >
            <img
              src={employee.fotoProfil}
              alt={employee.namaLengkap}
              className="w-7 h-7 rounded-md object-cover border border-slate-300 dark:border-slate-600"
            />
            <div className="text-left hidden sm:block">
              <p className="text-xs font-bold leading-none text-slate-800 dark:text-slate-100 truncate max-w-[120px]">
                {employee.namaLengkap}
              </p>
              <div className="flex items-center space-x-1 mt-0.5">
                <ShieldCheck className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase">
                  {user.role}
                </span>
              </div>
            </div>
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 overflow-hidden text-slate-800 dark:text-slate-100">
              <div className="p-3.5 bg-slate-900 text-white border-b border-slate-800">
                <p className="font-bold text-xs truncate">{employee.namaLengkap}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">NIP: {employee.nip}</p>
                <span className="inline-block mt-1.5 px-2 py-0.5 text-[10px] font-semibold bg-blue-600 text-white rounded-md">
                  {employee.namaJabatan}
                </span>
              </div>
              <div className="p-1.5">
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    onNavigateToSettings();
                  }}
                  className="w-full text-left px-3 py-2 text-xs font-medium rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center space-x-2 transition"
                >
                  <UserIcon className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span>Pengaturan Profil & Akun</span>
                </button>
                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    onLogout();
                  }}
                  className="w-full text-left px-3 py-2 text-xs font-semibold rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center space-x-2 transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar dari Sistem</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Pencarian Cepat Kepegawaian SIMPEG */}
      {showQuickSearch && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/70 backdrop-blur-sm p-4 pt-20">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Search className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Pencarian Cepat SIMPEG PTA Ambon</h3>
              </div>
              <button
                onClick={() => setShowQuickSearch(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Ketik NIP, Nama Pegawai, atau Jabatan..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 space-y-1">
              {filteredKaryawan.length === 0 ? (
                <p className="p-4 text-center text-xs text-slate-500">Tidak ada hasil pencarian pegawai.</p>
              ) : (
                filteredKaryawan.map(k => (
                  <div key={k.id} className="p-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{k.nama}</p>
                      <p className="text-[10px] text-slate-500 font-mono">NIP: {k.nip}</p>
                      <p className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold">{k.namaJabatan} • {k.namaUnit}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${k.statusAktif ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-100 text-rose-800'}`}>
                      {k.statusAktif ? 'Aktif' : 'Non-Aktif'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

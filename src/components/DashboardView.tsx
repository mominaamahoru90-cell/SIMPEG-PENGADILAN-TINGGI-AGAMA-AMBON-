import React, { useState, useEffect } from 'react';
import {
  Users,
  Clock,
  AlertTriangle,
  FileCheck,
  CalendarCheck,
  Building,
  CheckCircle2,
  XCircle,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Activity,
  MapPin,
  Navigation
} from 'lucide-react';
import {
  User,
  Karyawan,
  AbsensiRecord,
  IzinRecord,
  CutiRecord,
  LogAktivitas
} from '../types';

interface DashboardViewProps {
  user: User;
  employee: Karyawan;
  karyawanList: Karyawan[];
  absensiList: AbsensiRecord[];
  izinList: IzinRecord[];
  cutiList: CutiRecord[];
  logsList: LogAktivitas[];
  onNavigateTab: (tab: string) => void;
  onAbsenMasuk: (catatan?: string, customLokasi?: string) => void;
  onAbsenKeluar: () => void;
  isClockingIn: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  employee,
  karyawanList,
  absensiList,
  izinList,
  cutiList,
  logsList,
  onNavigateTab,
  onAbsenMasuk,
  onAbsenKeluar,
  isClockingIn
}) => {
  const [detectedLocation, setDetectedLocation] = useState<string>('Lokasi Tempat...');
  const [isLocating, setIsLocating] = useState<boolean>(true);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          let placeName = 'Gedung Pengadilan Tinggi Agama';

          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
              { headers: { 'User-Agent': 'SIMPEG-PTA-App' } }
            );
            if (res.ok) {
              const data = await res.json();
              const addr = data.address || {};
              const poi = addr.amenity || addr.building || addr.office || addr.public_building || '';
              const road = addr.road || addr.pedestrian || addr.suburb || addr.neighbourhood || '';
              const district = addr.city_district || addr.district || addr.city || addr.town || '';
              const parts = [poi, road, district].filter(Boolean);
              if (parts.length > 0) {
                placeName = parts.join(', ');
              } else if (data.display_name) {
                placeName = data.display_name.split(',').slice(0, 2).join(',');
              }
            }
          } catch (e) {
            // Fallback
          }

          setDetectedLocation(placeName);
          setIsLocating(false);
        },
        () => {
          setDetectedLocation('Gedung Pengadilan Tinggi Agama');
          setIsLocating(false);
        },
        { timeout: 8000 }
      );
    } else {
      setDetectedLocation('Gedung Pengadilan Tinggi Agama');
      setIsLocating(false);
    }
  }, []);

  const todayStr = new Date().toISOString().split('T')[0];

  // Calculated Stats
  const totalEmployees = karyawanList.length;
  const todayAbsensi = absensiList.filter(a => a.tanggal === todayStr);
  const totalHadir = todayAbsensi.filter(a => a.status === 'Hadir').length;
  const totalTerlambat = todayAbsensi.filter(a => a.status === 'Terlambat').length;
  const todayIzinCount = izinList.filter(i => i.status === 'Disetujui' && i.tanggalMulai <= todayStr && i.tanggalSelesai >= todayStr).length;
  const todayCutiCount = cutiList.filter(c => c.status === 'Disetujui' && c.tanggalMulai <= todayStr && c.tanggalSelesai >= todayStr).length;
  
  const pendingIzin = izinList.filter(i => i.status === 'Menunggu');
  const pendingCuti = cutiList.filter(c => c.status === 'Menunggu');
  const totalPending = pendingIzin.length + pendingCuti.length;

  // Check current user attendance status today
  const myAbsenToday = absensiList.find(a => a.karyawanId === employee.id && a.tanggal === todayStr);

  return (
    <div className="space-y-6">
      {/* Welcome Banner Card */}
      <div className="p-6 md:p-7 rounded-2xl bg-slate-900 text-white shadow-sm relative overflow-hidden border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-blue-400 mb-1.5 text-[11px] font-bold uppercase tracking-wider">
              <Building className="w-4 h-4 text-blue-400" />
              <span>SISTEM INFORMASI KEPEGAWAIAN (SIMPEG) • PTA HUKUM & DISIPLIN</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              Selamat Datang, {employee.namaLengkap}
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl font-normal">
              {employee.namaJabatan} • {employee.namaUnitKerja} (NIP: {employee.nip})
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {user.role === 'Kepala Kantor' || user.role === 'Admin' ? (
              <button
                onClick={() => onNavigateTab('izin')}
                className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm transition flex items-center space-x-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Verifikasi Izin & Cuti ({totalPending})</span>
              </button>
            ) : null}
            <button
              onClick={() => onNavigateTab('absensi')}
              className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 shadow-sm transition flex items-center space-x-2"
            >
              <Clock className="w-4 h-4 text-blue-400" />
              <span>Menu Absensi Real-Time</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top 4 Metric Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Pegawai */}
        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-sm transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Total Pegawai
              </p>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                {totalEmployees} <span className="text-xs font-normal text-slate-500">Orang</span>
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
            <span>Status PNS / PPPK</span>
            <span className="font-bold text-blue-600 dark:text-blue-400">100% Terdata</span>
          </div>
        </div>

        {/* Hadir Hari Ini */}
        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-sm transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Hadir Hari Ini
              </p>
              <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                {totalHadir} <span className="text-xs font-normal text-slate-500">Pegawai</span>
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
            <span>Tepat Waktu</span>
            <span className="font-bold text-emerald-600">{totalHadir} Orang</span>
          </div>
        </div>

        {/* Terlambat Hari Ini */}
        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-sm transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Terlambat (&gt;08:00)
              </p>
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                {totalTerlambat} <span className="text-xs font-normal text-slate-500">Pegawai</span>
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
            <span>Disiplin Pegawai</span>
            <span className="font-bold text-amber-600">Catatan Disiplin</span>
          </div>
        </div>

        {/* Izin / Cuti */}
        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-sm transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Izin & Cuti Aktif
              </p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
                {todayIzinCount + todayCutiCount} <span className="text-xs font-normal text-slate-500">Orang</span>
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
              <CalendarCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
            <span>Pending Persetujuan</span>
            <span className="font-bold text-amber-600">{totalPending} Berkas</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Real-Time Attendance Card & Disciplinary Monitoring */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real-time Clock-In / Clock-Out Widget for current employee */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center space-x-2">
                <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Presensi Hari Ini</span>
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                Jam Kerja 08:00
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 mb-5 text-center">
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">STATUS PRESENSI SAYA</p>
              {myAbsenToday ? (
                <div className="mt-2">
                  <span
                    className={`inline-block px-3 py-1 rounded-md text-xs font-bold ${
                      myAbsenToday.status === 'Hadir'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'
                    }`}
                  >
                    {myAbsenToday.status.toUpperCase()}
                  </span>
                  <p className="text-xs text-slate-600 dark:text-slate-300 font-mono mt-2">
                    Masuk: {myAbsenToday.jamMasuk} | Keluar: {myAbsenToday.jamKeluar || '--:--:--'}
                  </p>
                </div>
              ) : (
                <div className="mt-2">
                  <span className="inline-block px-3 py-1 rounded-md text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
                    BELUM ABSEN HARI INI
                  </span>
                  <p className="text-[11px] text-slate-500 mt-1">Silakan klik Absen Masuk sebelum pukul 08:00 WIB</p>
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <button
                onClick={() => onAbsenMasuk('Hadir via Dashboard', detectedLocation)}
                disabled={isClockingIn || (myAbsenToday && myAbsenToday.jamMasuk !== null)}
                className="w-full py-2.5 px-4 rounded-lg font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>ABSEN MASUK (HADIR)</span>
              </button>

              <button
                onClick={onAbsenKeluar}
                disabled={!myAbsenToday || (myAbsenToday && myAbsenToday.jamKeluar !== null)}
                className="w-full py-2.5 px-4 rounded-lg font-bold text-xs bg-slate-800 hover:bg-slate-700 text-white shadow-xs transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                <Clock className="w-4 h-4" />
                <span>ABSEN KELUAR</span>
              </button>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
            <span className="flex items-center space-x-1">
              <MapPin className="w-3.5 h-3.5 text-rose-500" />
              <span>Lokasi HP:</span>
            </span>
            <span className="font-semibold text-blue-600 dark:text-blue-400 text-right truncate">
              {isLocating ? 'Mendeteksi...' : detectedLocation}
            </span>
          </div>
        </div>

        {/* Disciplinary & Presence Oversight Widget */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>MONITORING KEHADIRAN PEGAWAI HARI INI</span>
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Pengawasan langsung oleh Kepala Kantor & Subbag Kepegawaian</p>
            </div>
            <button
              onClick={() => onNavigateTab('absensi')}
              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center space-x-1"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase text-[10px] tracking-wider font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3 font-semibold">Pegawai</th>
                  <th className="p-3 font-semibold">Unit Kerja</th>
                  <th className="p-3 font-semibold">Jam Masuk</th>
                  <th className="p-3 font-semibold">Status Disiplin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {todayAbsensi.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-6 text-center text-slate-400 italic">
                      Belum ada catatan presensi hari ini.
                    </td>
                  </tr>
                ) : (
                  todayAbsensi.slice(0, 5).map(a => (
                    <tr key={a.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition">
                      <td className="p-3 font-semibold text-slate-800 dark:text-slate-100">
                        {a.namaKaryawan}
                        <div className="text-[10px] text-slate-400 font-normal">NIP: {a.nip}</div>
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-300">{a.unitKerja}</td>
                      <td className="p-3 font-mono font-semibold">{a.jamMasuk || '-'}</td>
                      <td className="p-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold ${
                            a.status === 'Hadir'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800'
                              : 'bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800'
                          }`}
                        >
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Activity Logs Feed */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
              LOG AKTIVITAS SISTEM TERKINI
            </h3>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 rounded-md border border-blue-200 dark:border-blue-800">
            REAL-TIME LOG
          </span>
        </div>

        <div className="space-y-2.5">
          {logsList.slice(0, 4).map(log => (
            <div
              key={log.id}
              className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center justify-between"
            >
              <div className="flex items-start space-x-3">
                <div className="w-7 h-7 rounded-md bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold text-xs">
                  {log.namaUser ? log.namaUser.charAt(0) : 'U'}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {log.namaUser} <span className="text-[10px] font-normal text-slate-400">({log.role})</span>
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{log.aktivitas}</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono font-semibold text-slate-400">{log.timestamp}</span>
                <div className="text-[10px] text-slate-400">IP: {log.ipAddress}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

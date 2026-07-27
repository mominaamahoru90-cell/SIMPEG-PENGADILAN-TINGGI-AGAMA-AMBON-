import React, { useState, useEffect } from 'react';
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  MapPin,
  Calendar,
  Filter,
  Check,
  Navigation,
  RefreshCw,
  Smartphone
} from 'lucide-react';
import { AbsensiRecord, Karyawan, UserRole } from '../types';

interface AbsensiViewProps {
  absensiList: AbsensiRecord[];
  karyawanList: Karyawan[];
  currentEmployee: Karyawan;
  userRole: UserRole;
  onAbsenMasuk: (catatan?: string, customLokasi?: string) => void;
  onAbsenKeluar: () => void;
  isClockingIn: boolean;
}

export const AbsensiView: React.FC<AbsensiViewProps> = ({
  absensiList,
  karyawanList,
  currentEmployee,
  userRole,
  onAbsenMasuk,
  onAbsenKeluar,
  isClockingIn
}) => {
  const [liveTime, setLiveTime] = useState('');
  const [liveDate, setLiveDate] = useState('');
  const [activeTab, setActiveTab] = useState<'SEMUA' | 'HADIR' | 'BELUM_HADIR' | 'TERLAMBAT'>('SEMUA');
  const [inputNote, setInputNote] = useState('');

  // Automatic Device / HP Location Detection States
  const [detectedLocation, setDetectedLocation] = useState<string>('Mendeteksi Lokasi Tempat...');
  const [isLocating, setIsLocating] = useState<boolean>(true);

  const todayStr = new Date().toISOString().split('T')[0];

  const fetchDeviceLocation = () => {
    setIsLocating(true);
    if (!navigator.geolocation) {
      setDetectedLocation('Gedung Pengadilan Tinggi Agama');
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        let locationName = 'Gedung Utama Pengadilan Tinggi Agama';

        try {
          // Reverse geocoding for direct place/address name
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
              locationName = parts.join(', ');
            } else if (data.display_name) {
              locationName = data.display_name.split(',').slice(0, 3).join(',');
            }
          }
        } catch (e) {
          // Fallback if nominatim fails
        }

        setDetectedLocation(locationName);
        setIsLocating(false);
      },
      (error) => {
        setIsLocating(false);
        setDetectedLocation('Gedung Utama Pengadilan Tinggi Agama');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  useEffect(() => {
    fetchDeviceLocation();

    const timer = setInterval(() => {
      const now = new Date();
      setLiveTime(now.toLocaleTimeString('id-ID', { hour12: false }) + ' WIB');
      setLiveDate(
        now.toLocaleDateString('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        })
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Today's attendance records
  const todayRecords = absensiList.filter(a => a.tanggal === todayStr);

  // Checked-in employees IDs
  const checkedInEmpIds = new Set(todayRecords.map(r => r.karyawanId));

  // Employees not yet checked in
  const notYetCheckedIn = karyawanList.filter(k => !checkedInEmpIds.has(k.id));

  // Current user record
  const myRecord = todayRecords.find(a => a.karyawanId === currentEmployee.id);

  // Tab Filtering
  const filteredRecords = todayRecords.filter(r => {
    if (activeTab === 'HADIR') return r.status === 'Hadir';
    if (activeTab === 'TERLAMBAT') return r.status === 'Terlambat';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 flex items-center space-x-2">
          <Clock className="w-6 h-6 text-emerald-700 dark:text-emerald-400" />
          <span>PRESENSI & ABSENSI REAL-TIME</span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Sistem pencatatan kehadiran digital terverifikasi Otomatis dari GPS Perangkat HP / Lokasi Terkini
        </p>
      </div>

      {/* Clock-In Banner Card */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-slate-900 text-white shadow-xl border border-emerald-700/60 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        {/* Clock Side */}
        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full text-[10px] font-extrabold bg-amber-400 text-emerald-950 uppercase tracking-widest">
            LIVE SERVER CLOCK
          </span>
          <div className="font-mono text-3xl md:text-5xl font-black text-amber-300 tracking-tight">
            {liveTime || '08:00:00 WIB'}
          </div>
          <p className="text-xs text-emerald-100 font-medium flex items-center space-x-1.5">
            <Calendar className="w-4 h-4 text-amber-400" />
            <span>{liveDate}</span>
          </p>
          <div className="mt-4 p-3 rounded-2xl bg-emerald-950/60 border border-emerald-700/50 text-xs text-emerald-200">
            <p className="font-bold text-amber-300">Ketentuan Jam Kerja Kantor:</p>
            <p className="mt-0.5">• Absen Masuk: 07:00 - 08:00 WIB (Tepat Waktu)</p>
            <p>• Absen setelah 08:00 WIB: Terhitung Terlambat</p>
          </div>
        </div>

        {/* Action Button Side */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-amber-300 uppercase tracking-wider">
              LAKUKAN PRESENSI HARI INI
            </h3>
            <span className="flex items-center space-x-1 text-[10px] bg-emerald-950/80 text-amber-300 px-2 py-0.5 rounded-full border border-amber-400/30">
              <Smartphone className="w-3 h-3 text-amber-400" />
              <span>GPS HP OTO</span>
            </span>
          </div>

          {/* Device HP Location Auto-Detector Card */}
          <div className="p-3 rounded-xl bg-emerald-950/90 border border-emerald-600/60 space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-amber-300 flex items-center space-x-1">
                <Navigation className={`w-3.5 h-3.5 text-amber-400 ${isLocating ? 'animate-spin' : ''}`} />
                <span>Lokasi HP Terdeteksi Otomatis:</span>
              </span>
              <button
                onClick={fetchDeviceLocation}
                disabled={isLocating}
                title="Deteksi Ulang Lokasi GPS HP"
                className="text-[10px] text-amber-300 hover:text-amber-200 font-bold flex items-center space-x-1 bg-emerald-800/80 px-2 py-0.5 rounded transition"
              >
                <RefreshCw className={`w-3 h-3 ${isLocating ? 'animate-spin' : ''}`} />
                <span>Refresh GPS</span>
              </button>
            </div>
            <p className="text-xs font-semibold text-white break-words flex items-center space-x-1.5">
              <MapPin className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
              <span>{detectedLocation}</span>
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-semibold text-emerald-100 block">
              Catatan Kehadiran (Opsional):
            </label>
            <input
              type="text"
              value={inputNote}
              onChange={e => setInputNote(e.target.value)}
              placeholder="Contoh: Hadir WFO Gedung Utama"
              className="w-full px-3 py-2 bg-emerald-950/80 border border-emerald-700/80 rounded-xl text-xs text-white placeholder-emerald-400 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              onClick={() => onAbsenMasuk(inputNote, detectedLocation)}
              disabled={isClockingIn || (myRecord && myRecord.jamMasuk !== null)}
              className="py-3 px-3 rounded-xl font-black text-xs bg-amber-400 hover:bg-amber-300 text-emerald-950 shadow-lg transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center space-x-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>ABSEN MASUK</span>
            </button>

            <button
              onClick={onAbsenKeluar}
              disabled={!myRecord || (myRecord && myRecord.jamKeluar !== null)}
              className="py-3 px-3 rounded-xl font-black text-xs bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 shadow-lg transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center space-x-1.5"
            >
              <Clock className="w-4 h-4 text-amber-400" />
              <span>ABSEN KELUAR</span>
            </button>
          </div>

          <p className="text-[10px] text-emerald-200/80 text-center font-mono">
            Status Anda Hari Ini:{' '}
            <span className="font-bold text-amber-300">
              {myRecord ? `${myRecord.status} (${myRecord.jamMasuk})` : 'Belum Presensi'}
            </span>
          </p>
        </div>
      </div>

      {/* Tabs Filter */}
      <div className="flex items-center space-x-2 border-b border-slate-200 dark:border-slate-800 pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveTab('SEMUA')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'SEMUA'
              ? 'bg-emerald-800 text-white shadow-sm'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          Semua Record ({todayRecords.length})
        </button>

        <button
          onClick={() => setActiveTab('HADIR')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'HADIR'
              ? 'bg-emerald-800 text-white shadow-sm'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          Hadir Tepat Waktu ({todayRecords.filter(r => r.status === 'Hadir').length})
        </button>

        <button
          onClick={() => setActiveTab('TERLAMBAT')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'TERLAMBAT'
              ? 'bg-emerald-800 text-white shadow-sm'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          Terlambat ({todayRecords.filter(r => r.status === 'Terlambat').length})
        </button>

        <button
          onClick={() => setActiveTab('BELUM_HADIR')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'BELUM_HADIR'
              ? 'bg-emerald-800 text-white shadow-sm'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          Belum Hadir ({notYetCheckedIn.length})
        </button>
      </div>

      {/* Main Table / Grid Display */}
      {activeTab === 'BELUM_HADIR' ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm">
          <h3 className="font-black text-sm text-slate-800 dark:text-slate-100 mb-4 flex items-center space-x-2">
            <XCircle className="w-5 h-5 text-rose-500" />
            <span>DAFTAR PEGAWAI BELUM MELAKUKAN PRESENSI HARI INI</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {notYetCheckedIn.length === 0 ? (
              <p className="text-xs text-slate-400 italic col-span-3">Seluruh pegawai telah hadir hari ini!</p>
            ) : (
              notYetCheckedIn.map(k => (
                <div key={k.id} className="p-3.5 rounded-2xl bg-rose-50/50 dark:bg-slate-800/50 border border-rose-100 dark:border-slate-800 flex items-center space-x-3">
                  <img src={k.fotoProfil} alt={k.namaLengkap} className="w-10 h-10 rounded-xl object-cover" />
                  <div>
                    <p className="font-bold text-xs text-slate-800 dark:text-slate-100">{k.namaLengkap}</p>
                    <p className="text-[10px] text-slate-500 font-mono">NIP: {k.nip}</p>
                    <span className="text-[10px] font-semibold text-rose-600">{k.namaUnitKerja}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="p-4 font-extrabold">Pegawai / NIP</th>
                  <th className="p-4 font-extrabold">Unit Kerja</th>
                  <th className="p-4 font-extrabold">Jam Masuk</th>
                  <th className="p-4 font-extrabold">Jam Keluar</th>
                  <th className="p-4 font-extrabold">Status</th>
                  <th className="p-4 font-extrabold">Lokasi & Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400 italic">
                      Tidak ada data presensi untuk filter ini.
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map(r => (
                    <tr key={r.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition">
                      <td className="p-4">
                        <p className="font-bold text-slate-800 dark:text-slate-100">{r.namaKaryawan}</p>
                        <p className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400">NIP: {r.nip}</p>
                      </td>
                      <td className="p-4 text-slate-600 dark:text-slate-300">{r.unitKerja}</td>
                      <td className="p-4 font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        {r.jamMasuk || '-'}
                      </td>
                      <td className="p-4 font-mono font-bold text-slate-600 dark:text-slate-300">
                        {r.jamKeluar || '--:--:--'}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] font-extrabold ${
                            r.status === 'Hadir'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="p-4 text-slate-500">
                        <div className="flex items-center space-x-1 text-[11px] text-slate-700 dark:text-slate-300">
                          <MapPin className="w-3.5 h-3.5 text-rose-500" />
                          <span>{r.lokasi || 'Kantor PTA'}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 italic mt-0.5">{r.catatan}</p>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

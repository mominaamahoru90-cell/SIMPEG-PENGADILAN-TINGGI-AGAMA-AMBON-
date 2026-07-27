import React, { useState } from 'react';
import {
  FileBarChart,
  Printer,
  Download,
  Filter,
  Calendar,
  Building,
  CheckCircle2,
  AlertTriangle,
  FileText
} from 'lucide-react';
import { AbsensiRecord, Karyawan, UnitKerja } from '../types';

interface LaporanViewProps {
  absensiList: AbsensiRecord[];
  karyawanList: Karyawan[];
  unitKerjaList: UnitKerja[];
}

export const LaporanView: React.FC<LaporanViewProps> = ({
  absensiList,
  karyawanList,
  unitKerjaList
}) => {
  const [periodeFilter, setPeriodeFilter] = useState<'HARIAN' | 'MINGGUAN' | 'BULANAN'>('HARIAN');
  const [selectedUnit, setSelectedUnit] = useState('ALL');

  // Stats calculation
  const totalRecords = absensiList.length;
  const totalHadir = absensiList.filter(a => a.status === 'Hadir').length;
  const totalTerlambat = absensiList.filter(a => a.status === 'Terlambat').length;
  const tingkatKehadiran = totalRecords > 0 ? Math.round((totalHadir / totalRecords) * 100) : 100;

  // CSV Export Generator
  const handleExportCSV = () => {
    const headers = ['ID', 'NIP', 'Nama Pegawai', 'Unit Kerja', 'Tanggal', 'Jam Masuk', 'Jam Keluar', 'Status', 'Catatan'];
    const rows = absensiList.map(a => [
      a.id,
      `"${a.nip || ''}"`,
      `"${a.namaKaryawan || ''}"`,
      `"${a.unitKerja || ''}"`,
      a.tanggal,
      a.jamMasuk || '',
      a.jamKeluar || '',
      a.status,
      `"${a.catatan || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_Kehadiran_SIMPEG_PTA_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Print Window Trigger
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 flex items-center space-x-2">
            <FileBarChart className="w-6 h-6 text-emerald-700 dark:text-emerald-400" />
            <span>LAPORAN KEPEGAWAIAN & REKAP DISIPLIN</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Rekapitulasi resmi tingkat kedisiplinan dan absensi Kantor Pengadilan Tinggi Agama
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handlePrint}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs shadow-md transition flex items-center space-x-2"
          >
            <Printer className="w-4 h-4 text-amber-400" />
            <span>Cetak PDF</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-amber-300 font-extrabold text-xs shadow-md transition flex items-center space-x-2"
          >
            <Download className="w-4 h-4 text-amber-400" />
            <span>Export Excel / CSV</span>
          </button>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
            Tingkat Kedisiplinan Tepat Waktu
          </p>
          <p className="text-3xl font-black text-emerald-700 dark:text-emerald-400 mt-1">
            {tingkatKehadiran}%
          </p>
          <p className="text-[10px] text-slate-500 mt-1">Sesuai jam kerja kantor (08:00 WIB)</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
            Total Record Presensi
          </p>
          <p className="text-3xl font-black text-slate-800 dark:text-slate-100 mt-1">
            {totalRecords} <span className="text-xs font-normal text-slate-500">Pencatatan</span>
          </p>
          <p className="text-[10px] text-slate-500 mt-1">Tercatat di server SIMPEG</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
            Catatan Keterlambatan
          </p>
          <p className="text-3xl font-black text-amber-600 dark:text-amber-400 mt-1">
            {totalTerlambat} <span className="text-xs font-normal text-slate-500">Kejadian</span>
          </p>
          <p className="text-[10px] text-slate-500 mt-1">Peringatan otomatis oleh sistem</p>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setPeriodeFilter('HARIAN')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              periodeFilter === 'HARIAN'
                ? 'bg-emerald-800 text-amber-300'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            Laporan Harian
          </button>
          <button
            onClick={() => setPeriodeFilter('MINGGUAN')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              periodeFilter === 'MINGGUAN'
                ? 'bg-emerald-800 text-amber-300'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            Laporan Mingguan
          </button>
          <button
            onClick={() => setPeriodeFilter('BULANAN')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              periodeFilter === 'BULANAN'
                ? 'bg-emerald-800 text-amber-300'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            Laporan Bulanan
          </button>
        </div>

        <select
          value={selectedUnit}
          onChange={e => setSelectedUnit(e.target.value)}
          className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-100 outline-none"
        >
          <option value="ALL">Semua Unit Kerja Kantor</option>
          {unitKerjaList.map(u => (
            <option key={u.id} value={u.namaUnit}>
              {u.namaUnit}
            </option>
          ))}
        </select>
      </div>

      {/* Printable Report Table Container */}
      <div id="printable-report" className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4 mb-4 text-center">
          <h3 className="font-black text-base text-slate-800 dark:text-slate-100 uppercase tracking-tight">
            PENGADILAN TINGGI AGAMA AMBON
          </h3>
          <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
            REKAPITULASI KEHADIRAN & DISIPLIN KERJA PEGAWAI
          </p>
          <p className="text-[10px] text-slate-400 font-mono mt-0.5">
            Periode: {periodeFilter} • Dicetak Tanggal: {new Date().toLocaleDateString('id-ID')}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="p-3 font-extrabold">Nama & NIP Pegawai</th>
                <th className="p-3 font-extrabold">Unit Kerja</th>
                <th className="p-3 font-extrabold">Tanggal</th>
                <th className="p-3 font-extrabold">Jam Masuk</th>
                <th className="p-3 font-extrabold">Jam Keluar</th>
                <th className="p-3 font-extrabold">Status Disiplin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {absensiList.map(a => (
                <tr key={a.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition">
                  <td className="p-3 font-bold text-slate-800 dark:text-slate-100">
                    {a.namaKaryawan}
                    <div className="text-[10px] text-slate-400 font-mono">NIP: {a.nip}</div>
                  </td>
                  <td className="p-3 text-slate-600 dark:text-slate-300">{a.unitKerja}</td>
                  <td className="p-3 font-mono">{a.tanggal}</td>
                  <td className="p-3 font-mono font-bold text-emerald-700 dark:text-emerald-400">{a.jamMasuk || '-'}</td>
                  <td className="p-3 font-mono text-slate-500">{a.jamKeluar || '-'}</td>
                  <td className="p-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                        a.status === 'Hadir'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      }`}
                    >
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

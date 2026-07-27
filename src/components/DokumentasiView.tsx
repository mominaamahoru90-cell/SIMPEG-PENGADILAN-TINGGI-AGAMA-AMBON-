import React, { useState } from 'react';
import {
  Database,
  GitCommit,
  Server,
  ArrowRight
} from 'lucide-react';

export const DokumentasiView: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'API' | 'FLOWCHART'>('API');

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 flex items-center space-x-2">
            <Database className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <span>ARSITEKTUR & DOKUMENTASI TEKNIS</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Spesifikasi Endpoint REST API dan Flowchart Sistem SIMPEG PTA
          </p>
        </div>
      </div>

      {/* Sub tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          onClick={() => setActiveSubTab('API')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
            activeSubTab === 'API'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          <Server className="w-4 h-4 text-white" />
          <span>REST API Endpoints</span>
        </button>

        <button
          onClick={() => setActiveSubTab('FLOWCHART')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
            activeSubTab === 'FLOWCHART'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          <GitCommit className="w-4 h-4 text-white" />
          <span>Flowchart Sistem</span>
        </button>
      </div>

      {/* Tab: API Specs */}
      {activeSubTab === 'API' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3">
            RESTFUL API ENDPOINTS SPECIFICATION
          </h3>

          <div className="space-y-3 text-xs font-mono">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <span className="px-2 py-0.5 rounded font-extrabold bg-blue-100 text-blue-900 mr-2">POST</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">/api/auth/login</span>
              </div>
              <span className="text-[10px] text-slate-400 font-sans">Login User & Autentikasi JWT</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <span className="px-2 py-0.5 rounded font-extrabold bg-emerald-100 text-emerald-900 mr-2">GET</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">/api/karyawan</span>
              </div>
              <span className="text-[10px] text-slate-400 font-sans">Mendapatkan Seluruh Data Pegawai</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <span className="px-2 py-0.5 rounded font-extrabold bg-blue-100 text-blue-900 mr-2">POST</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">/api/absensi/absen-masuk</span>
              </div>
              <span className="text-[10px] text-slate-400 font-sans">Clock-In Presence dengan Aturan 08:00 WIB</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <span className="px-2 py-0.5 rounded font-extrabold bg-amber-100 text-amber-900 mr-2">PUT</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">/api/izin/:id/approve</span>
              </div>
              <span className="text-[10px] text-slate-400 font-sans">Persetujuan Izin oleh Kepala Kantor</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Flowchart */}
      {activeSubTab === 'FLOWCHART' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-6">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3">
            FLOWCHART ALUR KERJA SISTEM KEPEGAWAIAN
          </h3>

          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center w-full">
              <p className="font-bold text-xs text-slate-900 dark:text-slate-100">1. LOGIN AKUN</p>
              <p className="text-[10px] text-slate-500 mt-1">Username & Password Verifikasi Role</p>
            </div>

            <ArrowRight className="w-5 h-5 text-blue-600 hidden md:block flex-shrink-0" />

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center w-full">
              <p className="font-bold text-xs text-slate-900 dark:text-slate-100">2. ABSENSI / IZIN</p>
              <p className="text-[10px] text-slate-500 mt-1">Absen Real-Time atau Input Berkas Cuti</p>
            </div>

            <ArrowRight className="w-5 h-5 text-blue-600 hidden md:block flex-shrink-0" />

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center w-full">
              <p className="font-bold text-xs text-slate-900 dark:text-slate-100">3. VERIFIKASI PIMPINAN</p>
              <p className="text-[10px] text-slate-500 mt-1">Kepala Kantor Setujui / Tolak Permohonan</p>
            </div>

            <ArrowRight className="w-5 h-5 text-blue-600 hidden md:block flex-shrink-0" />

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center w-full">
              <p className="font-bold text-xs text-slate-900 dark:text-slate-100">4. REKAP & LAPORAN</p>
              <p className="text-[10px] text-slate-500 mt-1">Export PDF / Excel Disiplin Bulanan</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

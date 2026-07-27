import React, { useState } from 'react';
import {
  FileCheck,
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  Upload,
  X,
  FileText,
  ShieldCheck
} from 'lucide-react';
import { IzinRecord, Karyawan, UserRole } from '../types';

interface IzinViewProps {
  izinList: IzinRecord[];
  currentEmployee: Karyawan;
  userRole: UserRole;
  onCreateIzin: (data: Partial<IzinRecord>) => void;
  onApproveIzin: (id: string, disetujuiOleh?: string, catatan?: string) => void;
  onRejectIzin: (id: string, disetujuiOleh?: string, catatan?: string) => void;
}

export const IzinView: React.FC<IzinViewProps> = ({
  izinList,
  currentEmployee,
  userRole,
  onCreateIzin,
  onApproveIzin,
  onRejectIzin
}) => {
  const [showFormModal, setShowFormModal] = useState(false);
  const [formData, setFormData] = useState({
    tanggalMulai: new Date().toISOString().split('T')[0],
    tanggalSelesai: new Date().toISOString().split('T')[0],
    alasan: '',
    buktiFile: ''
  });

  // Approval Modal
  const [selectedRecord, setSelectedRecord] = useState<IzinRecord | null>(null);
  const [approvalAction, setApprovalAction] = useState<'APPROVE' | 'REJECT' | null>(null);
  const [catatanPersetujuan, setCatatanPersetujuan] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, buktiFile: file.name }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateIzin({
      karyawanId: currentEmployee.id,
      ...formData
    });
    setShowFormModal(false);
  };

  const handleConfirmApproval = () => {
    if (!selectedRecord || !approvalAction) return;

    if (approvalAction === 'APPROVE') {
      onApproveIzin(selectedRecord.id, currentEmployee.namaLengkap, catatanPersetujuan);
    } else {
      onRejectIzin(selectedRecord.id, currentEmployee.namaLengkap, catatanPersetujuan);
    }

    setSelectedRecord(null);
    setApprovalAction(null);
    setCatatanPersetujuan('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 flex items-center space-x-2">
            <FileCheck className="w-6 h-6 text-emerald-700 dark:text-emerald-400" />
            <span>PENGAJUAN IZIN KEHADIRAN</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pengajuan izin dinas luar, pemeriksaan kesehatan, atau hal mendesak instansi
          </p>
        </div>

        <button
          onClick={() => setShowFormModal(true)}
          className="px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-amber-300 font-extrabold text-xs shadow-md transition flex items-center space-x-2"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>Buat Pengajuan Izin Baru</span>
        </button>
      </div>

      {/* List Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="p-4 font-extrabold">Pegawai Pemohon</th>
                <th className="p-4 font-extrabold">Tanggal Izin</th>
                <th className="p-4 font-extrabold">Alasan Kedinasan/Pribadi</th>
                <th className="p-4 font-extrabold">Bukti Lampiran</th>
                <th className="p-4 font-extrabold">Status Approval</th>
                <th className="p-4 font-extrabold">Tindakan / Catatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {izinList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400 italic">
                    Belum ada data pengajuan izin.
                  </td>
                </tr>
              ) : (
                izinList.map(izn => (
                  <tr key={izn.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition">
                    <td className="p-4">
                      <p className="font-bold text-slate-800 dark:text-slate-100">{izn.namaKaryawan}</p>
                      <p className="text-[10px] text-slate-400 font-mono">NIP: {izn.nip}</p>
                      <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                        {izn.unitKerja}
                      </span>
                    </td>
                    <td className="p-4 font-mono font-semibold text-slate-700 dark:text-slate-200">
                      {izn.tanggalMulai} s/d {izn.tanggalSelesai}
                    </td>
                    <td className="p-4 max-w-xs text-slate-700 dark:text-slate-300">
                      {izn.alasan}
                    </td>
                    <td className="p-4">
                      {izn.buktiFile ? (
                        <span className="inline-flex items-center space-x-1 text-[10px] font-bold px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg">
                          <FileText className="w-3.5 h-3.5 text-amber-500" />
                          <span className="truncate max-w-[100px]">{izn.buktiFile}</span>
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400 italic">Tanpa Lampiran</span>
                      )}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-[10px] font-extrabold ${
                          izn.status === 'Disetujui'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : izn.status === 'Ditolak'
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {izn.status}
                      </span>
                    </td>
                    <td className="p-4">
                      {userRole === 'Kepala Kantor' || userRole === 'Admin' ? (
                        izn.status === 'Menunggu' ? (
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => {
                                setSelectedRecord(izn);
                                setApprovalAction('APPROVE');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white font-bold text-[10px] hover:bg-emerald-800 transition"
                            >
                              Setujui
                            </button>
                            <button
                              onClick={() => {
                                setSelectedRecord(izn);
                                setApprovalAction('REJECT');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-rose-700 text-white font-bold text-[10px] hover:bg-rose-800 transition"
                            >
                              Tolak
                            </button>
                          </div>
                        ) : (
                          <div className="text-[10px] text-slate-500">
                            <p className="font-bold">{izn.disetujuiOleh}</p>
                            <p className="italic">{izn.catatanPersetujuan}</p>
                          </div>
                        )
                      ) : (
                        <span className="text-[10px] text-slate-400">
                          {izn.catatanPersetujuan || '-'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Request Form Modal */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">
                FORM PENGAJUAN IZIN PEGAWAI
              </h3>
              <button onClick={() => setShowFormModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Tanggal Mulai
                  </label>
                  <input
                    type="date"
                    value={formData.tanggalMulai}
                    onChange={e => setFormData({ ...formData, tanggalMulai: e.target.value })}
                    required
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Tanggal Selesai
                  </label>
                  <input
                    type="date"
                    value={formData.tanggalSelesai}
                    onChange={e => setFormData({ ...formData, tanggalSelesai: e.target.value })}
                    required
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Alasan / Keterangan Izin
                </label>
                <textarea
                  value={formData.alasan}
                  onChange={e => setFormData({ ...formData, alasan: e.target.value })}
                  required
                  rows={3}
                  placeholder="Jelaskan keperluan izin kedinasan/pribadi secara rinci..."
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Upload Bukti / Surat Tugas (Galeri / Dokumen)
                </label>
                <label className="p-3 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-center space-x-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition">
                  <Upload className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {formData.buktiFile || 'Pilih dokumen bukti / foto'}
                  </span>
                  <input type="file" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>

              <div className="pt-3 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-800 text-amber-300"
                >
                  Kirim Pengajuan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Approval Confirmation Modal */}
      {selectedRecord && approvalAction && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-amber-500" />
              <span>Persetujuan Izin • Kepala Kantor</span>
            </h3>

            <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">
              Konfirmasi {approvalAction === 'APPROVE' ? 'Persetujuan' : 'Penolakan'} untuk{' '}
              <span className="font-bold">{selectedRecord.namaKaryawan}</span>.
            </p>

            <div className="mt-4">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Catatan Persetujuan:
              </label>
              <textarea
                value={catatanPersetujuan}
                onChange={e => setCatatanPersetujuan(e.target.value)}
                placeholder="Catatan kedinasan..."
                rows={2}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
              />
            </div>

            <div className="mt-4 flex justify-end space-x-2">
              <button
                onClick={() => {
                  setSelectedRecord(null);
                  setApprovalAction(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmApproval}
                className={`px-5 py-2 rounded-xl text-xs font-bold text-white ${
                  approvalAction === 'APPROVE' ? 'bg-emerald-700' : 'bg-rose-700'
                }`}
              >
                Proses Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import {
  CalendarCheck,
  Plus,
  X,
  FileText,
  ShieldCheck,
  Calendar
} from 'lucide-react';
import { CutiRecord, Karyawan, UserRole } from '../types';

interface CutiViewProps {
  cutiList: CutiRecord[];
  currentEmployee: Karyawan;
  userRole: UserRole;
  onCreateCuti: (data: Partial<CutiRecord>) => void;
  onApproveCuti: (id: string, disetujuiOleh?: string, catatan?: string) => void;
  onRejectCuti: (id: string, disetujuiOleh?: string, catatan?: string) => void;
}

export const CutiView: React.FC<CutiViewProps> = ({
  cutiList,
  currentEmployee,
  userRole,
  onCreateCuti,
  onApproveCuti,
  onRejectCuti
}) => {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    jenisCuti: 'Cuti Tahunan' as const,
    tanggalMulai: new Date().toISOString().split('T')[0],
    tanggalSelesai: new Date().toISOString().split('T')[0],
    jumlahHari: 1,
    alasan: ''
  });

  const [selectedRecord, setSelectedRecord] = useState<CutiRecord | null>(null);
  const [approvalAction, setApprovalAction] = useState<'APPROVE' | 'REJECT' | null>(null);
  const [catatanPersetujuan, setCatatanPersetujuan] = useState('');

  // Auto calculate days difference
  const handleDateChange = (start: string, end: string) => {
    const d1 = new Date(start);
    const d2 = new Date(end);
    const diffTime = Math.abs(d2.getTime() - d1.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return isNaN(diffDays) ? 1 : diffDays;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const days = handleDateChange(formData.tanggalMulai, formData.tanggalSelesai);
    onCreateCuti({
      karyawanId: currentEmployee.id,
      ...formData,
      jumlahHari: days
    });
    setShowModal(false);
  };

  const handleConfirmApproval = () => {
    if (!selectedRecord || !approvalAction) return;

    if (approvalAction === 'APPROVE') {
      onApproveCuti(selectedRecord.id, currentEmployee.namaLengkap, catatanPersetujuan);
    } else {
      onRejectCuti(selectedRecord.id, currentEmployee.namaLengkap, catatanPersetujuan);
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
            <CalendarCheck className="w-6 h-6 text-emerald-700 dark:text-emerald-400" />
            <span>PENGAJUAN CUTI PEGAWAI</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pengelolaan cuti tahunan, cuti besar, cuti sakit, dan cuti melahirkan ASN PTA
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-amber-300 font-extrabold text-xs shadow-md transition flex items-center space-x-2"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>Buat Pengajuan Cuti</span>
        </button>
      </div>

      {/* List Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="p-4 font-extrabold">Pegawai Pemohon</th>
                <th className="p-4 font-extrabold">Jenis Cuti</th>
                <th className="p-4 font-extrabold">Tanggal & Durasi</th>
                <th className="p-4 font-extrabold">Alasan Permohonan</th>
                <th className="p-4 font-extrabold">Status Approval</th>
                <th className="p-4 font-extrabold">Tindakan / Catatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {cutiList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400 italic">
                    Belum ada data pengajuan cuti.
                  </td>
                </tr>
              ) : (
                cutiList.map(cut => (
                  <tr key={cut.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition">
                    <td className="p-4">
                      <p className="font-bold text-slate-800 dark:text-slate-100">{cut.namaKaryawan}</p>
                      <p className="text-[10px] text-slate-400 font-mono">NIP: {cut.nip}</p>
                      <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                        {cut.unitKerja}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-amber-700 dark:text-amber-400">
                      {cut.jenisCuti}
                    </td>
                    <td className="p-4 font-mono">
                      <div>{cut.tanggalMulai} s/d {cut.tanggalSelesai}</div>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-900">
                        {cut.jumlahHari} Hari Workday
                      </span>
                    </td>
                    <td className="p-4 max-w-xs text-slate-700 dark:text-slate-300">
                      {cut.alasan}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-[10px] font-extrabold ${
                          cut.status === 'Disetujui'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : cut.status === 'Ditolak'
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {cut.status}
                      </span>
                    </td>
                    <td className="p-4">
                      {userRole === 'Kepala Kantor' || userRole === 'Admin' ? (
                        cut.status === 'Menunggu' ? (
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => {
                                setSelectedRecord(cut);
                                setApprovalAction('APPROVE');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white font-bold text-[10px] hover:bg-emerald-800 transition"
                            >
                              Setujui Cuti
                            </button>
                            <button
                              onClick={() => {
                                setSelectedRecord(cut);
                                setApprovalAction('REJECT');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-rose-700 text-white font-bold text-[10px] hover:bg-rose-800 transition"
                            >
                              Tolak
                            </button>
                          </div>
                        ) : (
                          <div className="text-[10px] text-slate-500">
                            <p className="font-bold">{cut.disetujuiOleh}</p>
                            <p className="italic">{cut.catatanPersetujuan}</p>
                          </div>
                        )
                      ) : (
                        <span className="text-[10px] text-slate-400">
                          {cut.catatanPersetujuan || '-'}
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

      {/* Cuti Request Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">
                FORM PENGAJUAN CUTI ASN
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Jenis Cuti Pegawai
                </label>
                <select
                  value={formData.jenisCuti}
                  onChange={e => setFormData({ ...formData, jenisCuti: e.target.value as any })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                >
                  <option value="Cuti Tahunan">Cuti Tahunan</option>
                  <option value="Cuti Sakit">Cuti Sakit</option>
                  <option value="Cuti Melahirkan">Cuti Melahirkan</option>
                  <option value="Cuti Alasan Penting">Cuti Alasan Penting</option>
                  <option value="Cuti Besar">Cuti Besar</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Tanggal Mulai Cuti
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
                    Tanggal Selesai Cuti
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
                  Alasan Permohonan Cuti
                </label>
                <textarea
                  value={formData.alasan}
                  onChange={e => setFormData({ ...formData, alasan: e.target.value })}
                  required
                  rows={3}
                  placeholder="Deskripsikan alasan permohonan cuti secara lengkap..."
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                />
              </div>

              <div className="pt-3 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-800 text-amber-300"
                >
                  Kirim Berkas Cuti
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
              <span>Persetujuan Cuti • Kepala Kantor</span>
            </h3>

            <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">
              Konfirmasi {approvalAction === 'APPROVE' ? 'Persetujuan' : 'Penolakan'} cuti{' '}
              <span className="font-bold">{selectedRecord.jenisCuti}</span> ({selectedRecord.jumlahHari} hari) untuk{' '}
              <span className="font-bold">{selectedRecord.namaKaryawan}</span>.
            </p>

            <div className="mt-4">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Catatan Persetujuan Disiplin:
              </label>
              <textarea
                value={catatanPersetujuan}
                onChange={e => setCatatanPersetujuan(e.target.value)}
                placeholder="Catatan pelimpahan tugas / keputusan pimpinan..."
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

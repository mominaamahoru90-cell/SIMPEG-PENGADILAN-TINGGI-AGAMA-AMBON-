import React, { useState } from 'react';
import {
  Users,
  Search,
  Plus,
  Edit3,
  Trash2,
  Eye,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Building,
  Upload,
  X,
  CheckCircle2,
  ShieldAlert,
  Image as ImageIcon
} from 'lucide-react';
import { Karyawan, Jabatan, UnitKerja, UserRole } from '../types';

interface KaryawanViewProps {
  karyawanList: Karyawan[];
  jabatanList: Jabatan[];
  unitKerjaList: UnitKerja[];
  userRole: UserRole;
  currentUserId: string;
  onAddKaryawan: (data: Partial<Karyawan> & { username?: string; role?: string }) => void;
  onUpdateKaryawan: (id: string, data: Partial<Karyawan>) => void;
  onDeleteKaryawan: (id: string) => void;
}

export const KaryawanView: React.FC<KaryawanViewProps> = ({
  karyawanList,
  jabatanList,
  unitKerjaList,
  userRole,
  currentUserId,
  onAddKaryawan,
  onUpdateKaryawan,
  onDeleteKaryawan
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUnit, setSelectedUnit] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  // Modal States
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Karyawan | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    nip: '',
    namaLengkap: '',
    jabatanId: '',
    unitKerjaId: '',
    email: '',
    noHp: '',
    alamat: '',
    statusKepegawaian: 'PNS' as any,
    fotoProfil: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    tanggalMasuk: new Date().toISOString().split('T')[0],
    username: '',
    role: 'Karyawan'
  });

  // Photo Upload Handler from Gallery
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, fotoProfil: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Filtered List
  const filteredList = karyawanList.filter(k => {
    const matchesQuery =
      k.namaLengkap.toLowerCase().includes(searchQuery.toLowerCase()) ||
      k.nip.includes(searchQuery);
    const matchesUnit = selectedUnit === 'ALL' || k.unitKerjaId === selectedUnit;
    const matchesStatus = selectedStatus === 'ALL' || k.statusKepegawaian === selectedStatus;
    return matchesQuery && matchesUnit && matchesStatus;
  });

  const handleOpenAddModal = () => {
    setFormData({
      nip: '',
      namaLengkap: '',
      jabatanId: jabatanList[0]?.id || '',
      unitKerjaId: unitKerjaList[0]?.id || '',
      email: '',
      noHp: '',
      alamat: '',
      statusKepegawaian: 'PNS',
      fotoProfil: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      tanggalMasuk: new Date().toISOString().split('T')[0],
      username: '',
      role: 'Karyawan'
    });
    setIsEditing(false);
    setShowAddModal(true);
  };

  const handleOpenEditModal = (emp: Karyawan) => {
    setSelectedEmployee(emp);
    setFormData({
      nip: emp.nip,
      namaLengkap: emp.namaLengkap,
      jabatanId: emp.jabatanId,
      unitKerjaId: emp.unitKerjaId,
      email: emp.email,
      noHp: emp.noHp,
      alamat: emp.alamat,
      statusKepegawaian: emp.statusKepegawaian,
      fotoProfil: emp.fotoProfil,
      tanggalMasuk: emp.tanggalMasuk,
      username: '',
      role: 'Karyawan'
    });
    setIsEditing(true);
    setShowAddModal(true);
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedJabatanObj = jabatanList.find(j => j.id === formData.jabatanId);
    const selectedUnitObj = unitKerjaList.find(u => u.id === formData.unitKerjaId);

    const payload = {
      ...formData,
      namaJabatan: selectedJabatanObj?.namaJabatan,
      namaUnitKerja: selectedUnitObj?.namaUnit
    };

    if (isEditing && selectedEmployee) {
      onUpdateKaryawan(selectedEmployee.id, payload);
    } else {
      onAddKaryawan(payload);
    }

    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 flex items-center space-x-2">
            <Users className="w-6 h-6 text-emerald-700 dark:text-emerald-400" />
            <span>DATA KEPEGAWAIAN</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Daftar resmi seluruh hakim, pejabat, dan aparatur sipil negara di PTA
          </p>
        </div>

        {userRole === 'Admin' || userRole === 'Kepala Kantor' ? (
          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-amber-300 font-extrabold text-xs shadow-md transition flex items-center space-x-2"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            <span>Tambah Pegawai Baru</span>
          </button>
        ) : null}
      </div>

      {userRole === 'Karyawan' && (
        <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs font-semibold flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0" />
          <span>
            <strong>Akses Terbatas Pegawai:</strong> Anda hanya dapat melihat direktori pegawai. Penambahan, pengeditan, dan pengontrolan data kepegawaian hanya dapat dilakukan oleh Admin Kepegawaian dan Ketua Kantor.
          </span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Search Query */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Cari berdasarkan NIP atau Nama..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        {/* Filter Unit Kerja */}
        <select
          value={selectedUnit}
          onChange={e => setSelectedUnit(e.target.value)}
          className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-100 outline-none"
        >
          <option value="ALL">Semua Unit Kerja</option>
          {unitKerjaList.map(u => (
            <option key={u.id} value={u.id}>
              {u.namaUnit}
            </option>
          ))}
        </select>

        {/* Filter Status Kepegawaian */}
        <select
          value={selectedStatus}
          onChange={e => setSelectedStatus(e.target.value)}
          className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-100 outline-none"
        >
          <option value="ALL">Semua Status (PNS / PPPK / Honorer)</option>
          <option value="PNS">PNS</option>
          <option value="PPPK">PPPK</option>
          <option value="Honorer">Honorer</option>
          <option value="CPNS">CPNS</option>
        </select>
      </div>

      {/* Employee Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredList.map(emp => (
          <div
            key={emp.id}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start space-x-4">
                <img
                  src={emp.fotoProfil}
                  alt={emp.namaLengkap}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-700/60 shadow-sm flex-shrink-0"
                />
                <div className="overflow-hidden">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                    {emp.statusKepegawaian}
                  </span>
                  <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 truncate mt-1">
                    {emp.namaLengkap}
                  </h3>
                  <p className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                    NIP: {emp.nip}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center space-x-2">
                  <Briefcase className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                  <span className="truncate">{emp.namaJabatan}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Building className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                  <span className="truncate">{emp.namaUnitKerja}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span className="truncate">{emp.email}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <button
                onClick={() => {
                  setSelectedEmployee(emp);
                  setShowDetailModal(true);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-200 transition flex items-center space-x-1"
              >
                <Eye className="w-3.5 h-3.5 text-emerald-600" />
                <span>Detail</span>
              </button>

              {userRole === 'Admin' || userRole === 'Kepala Kantor' ? (
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleOpenEditModal(emp)}
                    className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition"
                    title="Edit Pegawai"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteKaryawan(emp.id)}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                    title="Hapus Pegawai"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Employee Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-base text-slate-800 dark:text-slate-100">
                {isEditing ? 'Edit Data Pegawai' : 'Tambah Pegawai Baru'}
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSubmit} className="mt-4 space-y-4">
              {/* Photo Upload with Device Gallery selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Foto Profil Pegawai (Ambil Dari Galeri Perangkat)
                </label>
                <div className="flex items-center space-x-4">
                  <img
                    src={formData.fotoProfil}
                    alt="Preview"
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-600"
                  />
                  <label className="px-4 py-2 bg-emerald-50 dark:bg-slate-800 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-slate-700 rounded-xl text-xs font-bold cursor-pointer hover:bg-emerald-100 transition flex items-center space-x-2">
                    <ImageIcon className="w-4 h-4" />
                    <span>Pilih Foto dari Galeri</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    NIP (18 Digit)
                  </label>
                  <input
                    type="text"
                    value={formData.nip}
                    onChange={e => setFormData({ ...formData, nip: e.target.value })}
                    required
                    placeholder="19800101 200501 1 001"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Nama Lengkap & Gelar
                  </label>
                  <input
                    type="text"
                    value={formData.namaLengkap}
                    onChange={e => setFormData({ ...formData, namaLengkap: e.target.value })}
                    required
                    placeholder="Dr. H. Nama Lengkap, S.H., M.H."
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Jabatan Stuktural / Fungsional
                  </label>
                  <select
                    value={formData.jabatanId}
                    onChange={e => setFormData({ ...formData, jabatanId: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                  >
                    {jabatanList.map(j => (
                      <option key={j.id} value={j.id}>
                        {j.namaJabatan} ({j.tingkat})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Unit Kerja
                  </label>
                  <select
                    value={formData.unitKerjaId}
                    onChange={e => setFormData({ ...formData, unitKerjaId: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                  >
                    {unitKerjaList.map(u => (
                      <option key={u.id} value={u.id}>
                        {u.namaUnit}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Email Resmi
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    required
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Nomor WhatsApp / HP
                  </label>
                  <input
                    type="text"
                    value={formData.noHp}
                    onChange={e => setFormData({ ...formData, noHp: e.target.value })}
                    required
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Status Kepegawaian
                  </label>
                  <select
                    value={formData.statusKepegawaian}
                    onChange={e => setFormData({ ...formData, statusKepegawaian: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                  >
                    <option value="PNS">PNS</option>
                    <option value="PPPK">PPPK</option>
                    <option value="Honorer">Honorer</option>
                    <option value="CPNS">CPNS</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Tanggal Masuk Kerja
                  </label>
                  <input
                    type="date"
                    value={formData.tanggalMasuk}
                    onChange={e => setFormData({ ...formData, tanggalMasuk: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Alamat Tempat Tinggal
                </label>
                <textarea
                  value={formData.alamat}
                  onChange={e => setFormData({ ...formData, alamat: e.target.value })}
                  rows={2}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
                />
              </div>

              <div className="pt-4 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-800 text-amber-300 font-extrabold text-xs shadow-md"
                >
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Profile Modal */}
      {showDetailModal && selectedEmployee && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">
                PROFIL DETAIL PEGAWAI
              </h3>
              <button
                onClick={() => setShowDetailModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 text-center space-y-3">
              <img
                src={selectedEmployee.fotoProfil}
                alt={selectedEmployee.namaLengkap}
                className="w-24 h-24 rounded-3xl object-cover mx-auto border-4 border-emerald-700 shadow-md"
              />
              <div>
                <span className="px-3 py-1 rounded-full text-[10px] font-extrabold bg-amber-400 text-emerald-950 uppercase">
                  {selectedEmployee.statusKepegawaian}
                </span>
                <h4 className="font-black text-base text-slate-800 dark:text-slate-100 mt-2">
                  {selectedEmployee.namaLengkap}
                </h4>
                <p className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                  NIP: {selectedEmployee.nip}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-left space-y-2 text-xs">
                <div>
                  <span className="text-slate-400 font-bold block">Jabatan Official:</span>
                  <span className="font-semibold">{selectedEmployee.namaJabatan}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block">Unit Kerja:</span>
                  <span className="font-semibold">{selectedEmployee.namaUnitKerja}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block">Kontak Email:</span>
                  <span>{selectedEmployee.email}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block">No. Telefon:</span>
                  <span>{selectedEmployee.noHp}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block">Alamat Domisili:</span>
                  <span>{selectedEmployee.alamat}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block">TMT Tanggal Masuk:</span>
                  <span>{selectedEmployee.tanggalMasuk}</span>
                </div>
              </div>

              <button
                onClick={() => setShowDetailModal(false)}
                className="w-full py-2.5 rounded-xl bg-slate-800 text-white font-bold text-xs"
              >
                Tutup Profil
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

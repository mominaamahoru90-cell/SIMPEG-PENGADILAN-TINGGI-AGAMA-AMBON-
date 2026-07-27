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
} from '../types';

export const apiClient = {
  async healthCheck() {
    const res = await fetch('/api/health');
    return res.json();
  },

  async login(username: string, password?: string) {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    return res.json();
  },

  async changePassword(userId: string, oldPassword?: string, newPassword?: string) {
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, oldPassword, newPassword })
    });
    return res.json();
  },

  async getKaryawan(): Promise<{ success: boolean; data: Karyawan[] }> {
    const res = await fetch('/api/karyawan');
    return res.json();
  },

  async createKaryawan(data: Partial<Karyawan> & { username?: string; role?: string }) {
    const res = await fetch('/api/karyawan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async updateKaryawan(id: string, data: Partial<Karyawan>) {
    const res = await fetch(`/api/karyawan/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async deleteKaryawan(id: string) {
    const res = await fetch(`/api/karyawan/${id}`, { method: 'DELETE' });
    return res.json();
  },

  async getAbsensi(): Promise<{ success: boolean; data: AbsensiRecord[] }> {
    const res = await fetch('/api/absensi');
    return res.json();
  },

  async absenMasuk(karyawanId: string, lokasi?: string, catatan?: string) {
    const res = await fetch('/api/absensi/absen-masuk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ karyawanId, lokasi, catatan })
    });
    return res.json();
  },

  async absenKeluar(karyawanId: string) {
    const res = await fetch('/api/absensi/absen-keluar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ karyawanId })
    });
    return res.json();
  },

  async getIzin(): Promise<{ success: boolean; data: IzinRecord[] }> {
    const res = await fetch('/api/izin');
    return res.json();
  },

  async createIzin(data: Partial<IzinRecord>) {
    const res = await fetch('/api/izin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async approveIzin(id: string, disetujuiOleh?: string, catatan?: string) {
    const res = await fetch(`/api/izin/${id}/approve`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ disetujuiOleh, catatan })
    });
    return res.json();
  },

  async rejectIzin(id: string, disetujuiOleh?: string, catatan?: string) {
    const res = await fetch(`/api/izin/${id}/reject`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ disetujuiOleh, catatan })
    });
    return res.json();
  },

  async getCuti(): Promise<{ success: boolean; data: CutiRecord[] }> {
    const res = await fetch('/api/cuti');
    return res.json();
  },

  async createCuti(data: Partial<CutiRecord>) {
    const res = await fetch('/api/cuti', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async approveCuti(id: string, disetujuiOleh?: string, catatan?: string) {
    const res = await fetch(`/api/cuti/${id}/approve`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ disetujuiOleh, catatan })
    });
    return res.json();
  },

  async rejectCuti(id: string, disetujuiOleh?: string, catatan?: string) {
    const res = await fetch(`/api/cuti/${id}/reject`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ disetujuiOleh, catatan })
    });
    return res.json();
  },

  async getJabatan(): Promise<{ success: boolean; data: Jabatan[] }> {
    const res = await fetch('/api/jabatan');
    return res.json();
  },

  async getUnitKerja(): Promise<{ success: boolean; data: UnitKerja[] }> {
    const res = await fetch('/api/unit-kerja');
    return res.json();
  },

  async getLogs(): Promise<{ success: boolean; data: LogAktivitas[] }> {
    const res = await fetch('/api/logs');
    return res.json();
  },

  async getNotifications(): Promise<{ success: boolean; data: NotificationItem[] }> {
    const res = await fetch('/api/notifications');
    return res.json();
  }
};

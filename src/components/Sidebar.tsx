import React from 'react';
import {
  LayoutDashboard,
  Users,
  Clock,
  FileCheck,
  CalendarCheck,
  FileBarChart,
  Settings,
  LogOut,
  Database,
  ChevronRight,
  ShieldAlert,
  Building
} from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  userRole: UserRole;
  pendingApprovalsCount: number;
  onLogout: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  userRole,
  pendingApprovalsCount,
  onLogout,
  isOpenMobile,
  onCloseMobile
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Karyawan', 'Admin', 'Kepala Kantor'] },
    { id: 'karyawan', label: 'Data Karyawan', icon: Users, roles: ['Admin', 'Kepala Kantor', 'Karyawan'] },
    { id: 'absensi', label: 'Absensi', icon: Clock, roles: ['Karyawan', 'Admin', 'Kepala Kantor'] },
    { id: 'izin', label: 'Izin Kehadiran', icon: FileCheck, roles: ['Karyawan', 'Admin', 'Kepala Kantor'], badge: pendingApprovalsCount },
    { id: 'cuti', label: 'Cuti Pegawai', icon: CalendarCheck, roles: ['Karyawan', 'Admin', 'Kepala Kantor'] },
    { id: 'laporan', label: 'Laporan & Statistik', icon: FileBarChart, roles: ['Karyawan', 'Admin', 'Kepala Kantor'] },
    { id: 'pengaturan', label: 'Pengaturan Akun', icon: Settings, roles: ['Karyawan', 'Admin', 'Kepala Kantor'] },
    { id: 'dokumentasi', label: 'Dokumentasi Teknis', icon: Database, roles: ['Karyawan', 'Admin', 'Kepala Kantor'] }
  ];

  const filteredItems = navItems.filter(item => item.roles.includes(userRole));

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:sticky top-0 lg:top-16 left-0 z-40 h-screen lg:h-[calc(100vh-4rem)] w-64 bg-slate-900 text-slate-100 border-r border-slate-800 flex flex-col justify-between transition-transform duration-300 ease-in-out ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 space-y-5 overflow-y-auto">
          {/* Institution Sub-header */}
          <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-sm flex-shrink-0">
              PTA
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-blue-400 uppercase tracking-wider truncate">
                PTA AMBON
              </p>
              <p className="text-xs font-semibold text-slate-200 truncate">
                SIMPEG Kepegawaian
              </p>
            </div>
          </div>

          {/* Role Indicator Badge */}
          <div className="px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/80 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-[11px] font-semibold text-slate-300">
                Akses: {userRole}
              </span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-md font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
              AKTIF
            </span>
          </div>

          {/* Navigation Menu List */}
          <nav className="space-y-1">
            <p className="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              NAVIGASI UTAMA
            </p>
            {filteredItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onTabChange(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-medium text-xs transition-all duration-150 ${
                    isActive
                      ? 'bg-blue-600 text-white font-bold shadow-sm shadow-blue-600/30'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                  }`}
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 flex-shrink-0 ${
                        isActive ? 'text-white' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                  <div className="flex items-center space-x-1.5 flex-shrink-0">
                    {item.badge && item.badge > 0 ? (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-red-500 text-white">
                        {item.badge}
                      </span>
                    ) : null}
                    <ChevronRight
                      className={`w-3.5 h-3.5 ${
                        isActive ? 'text-white opacity-100' : 'opacity-0'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Logout */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/80">
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 border border-rose-500/20 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </aside>
    </>
  );
};

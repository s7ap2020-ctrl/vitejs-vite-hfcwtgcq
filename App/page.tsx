'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import LoginPage from '@/components/LoginPage';
import ClientDashboard from '@/components/ClientDashboard';
import PlatformDashboard from '@/components/PlatformDashboard';
import ProviderDashboard from '@/components/ProviderDashboard';
import KanbanBoard from '@/components/KanbanBoard';
import GanttChart from '@/components/GanttChart';
import Marketplace from '@/components/Marketplace';

export default function Home() {
  const { user, loading, signOut } = useAuth();
  const [view, setView] = useState<'dashboard' | 'kanban' | 'gantt' | 'marketplace'>('dashboard');

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-xl text-slate-300">جاري التحميل...</div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage onSuccess={() => window.location.reload()} />;
  }

  const navButtons = [
    { id: 'dashboard', label: 'لوحة التحكم', icon: '📊' },
    { id: 'kanban', label: 'كانبان', icon: '📋' },
    { id: 'gantt', label: 'جانت', icon: '📅' },
  ];

  if (user.role === 'CLIENT') {
    navButtons.push({ id: 'marketplace', label: 'المتجر', icon: '🛒' });
  }

  return (
    <div className="min-h-screen bg-slate-900">
      <nav className="bg-slate-800 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <h1 className="text-xl font-bold bg-gradient-to-r from-sky-400 to-emerald-400 bg-clip-text text-transparent">
                نظام إدارة الخدمات
              </h1>
              <div className="flex gap-2">
                {navButtons.map(btn => (
                  <button
                    key={btn.id}
                    onClick={() => setView(btn.id as any)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      view === btn.id
                        ? 'bg-sky-500 text-white'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    <span className="mr-2">{btn.icon}</span>
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-sm font-medium text-slate-300">{user.full_name}</div>
                <div className="text-xs text-slate-400">
                  {user.role === 'CLIENT' ? 'عميل' : user.role === 'PROVIDER' ? 'مقدم خدمة' : 'مدير المنصة'}
                </div>
              </div>
              <button
                onClick={signOut}
                className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg font-medium transition-colors"
              >
                تسجيل الخروج
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main>
        {view === 'dashboard' && (
          <>
            {user.role === 'CLIENT' && <ClientDashboard />}
            {user.role === 'PLATFORM' && <PlatformDashboard />}
            {user.role === 'PROVIDER' && <ProviderDashboard />}
          </>
        )}
        {view === 'kanban' && <KanbanBoard />}
        {view === 'gantt' && <GanttChart />}
        {view === 'marketplace' && <Marketplace />}
      </main>
    </div>
  );
}
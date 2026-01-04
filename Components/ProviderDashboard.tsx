'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { updateSubtaskProgress } from '@/lib/calculations';

interface Subtask {
  id: string;
  name: string;
  name_ar: string;
  progress: number;
  status: string;
  description: string;
  weekly_task_id: string;
}

interface Contract {
  id: string;
  name: string;
  name_ar: string;
  progress: number;
  total_value: number;
}

export default function ProviderDashboard() {
  const { user } = useAuth();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadContracts();
    }
  }, [user]);

  useEffect(() => {
    if (selectedContract) {
      loadSubtasks();
    }
  }, [selectedContract]);

  async function loadContracts() {
    try {
      const { data, error } = await supabase
        .from('contracts')
        .select('*')
        .eq('provider_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setContracts(data || []);
      if (data && data.length > 0) {
        setSelectedContract(data[0]);
      }
    } catch (error) {
      console.error('Error loading contracts:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadSubtasks() {
    if (!selectedContract) return;

    try {
      const { data: services } = await supabase
        .from('contract_services')
        .select(`
          id,
          annual_goals (
            id,
            major_tasks (
              id,
              monthly_tasks (
                id,
                weekly_tasks (
                  id,
                  subtasks (
                    id,
                    name,
                    name_ar,
                    description,
                    progress,
                    status,
                    weekly_task_id
                  )
                )
              )
            )
          )
        `)
        .eq('contract_id', selectedContract.id);

      const allSubtasks: Subtask[] = [];

      if (services && services.length > 0) {
        const service = services[0];
        const goals = (service as any).annual_goals;

        if (goals && goals.length > 0) {
          goals[0].major_tasks?.forEach((mt: any) => {
            mt.monthly_tasks?.forEach((month: any) => {
              month.weekly_tasks?.forEach((week: any) => {
                if (week.subtasks) {
                  allSubtasks.push(...week.subtasks);
                }
              });
            });
          });
        }
      }

      allSubtasks.sort((a, b) => {
        if (a.status === 'pending' && b.status !== 'pending') return -1;
        if (a.status !== 'pending' && b.status === 'pending') return 1;
        if (a.status === 'in_progress' && b.status === 'completed') return -1;
        if (a.status === 'completed' && b.status === 'in_progress') return 1;
        return 0;
      });

      setSubtasks(allSubtasks);
    } catch (error) {
      console.error('Error loading subtasks:', error);
    }
  }

  async function handleUpdateProgress(subtaskId: string, newProgress: number) {
    try {
      await updateSubtaskProgress(subtaskId, newProgress);
      loadSubtasks();
      loadContracts();
    } catch (error) {
      console.error('Error updating progress:', error);
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: 'قيد الانتظار',
      in_progress: 'قيد التنفيذ',
      completed: 'مكتمل',
      blocked: 'محظور'
    };
    return labels[status] || status;
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-slate-500/20 text-slate-400',
      in_progress: 'bg-blue-500/20 text-blue-400',
      completed: 'bg-emerald-500/20 text-emerald-400',
      blocked: 'bg-red-500/20 text-red-400'
    };
    return colors[status] || 'bg-slate-500/20 text-slate-400';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (contracts.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">لا توجد عقود نشطة</h2>
          <p className="text-slate-400">ليس لديك أي عقود حالياً</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">لوحة تحكم مقدم الخدمة</h1>
        <select
          className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2"
          value={selectedContract?.id || ''}
          onChange={(e) => {
            const contract = contracts.find(c => c.id === e.target.value);
            setSelectedContract(contract || null);
          }}
        >
          {contracts.map(contract => (
            <option key={contract.id} value={contract.id}>
              {contract.name_ar}
            </option>
          ))}
        </select>
      </div>

      {selectedContract && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-sky-500/20 to-sky-600/20 border border-sky-500/30 rounded-xl p-6">
              <div className="text-sm text-sky-300 mb-2">قيمة العقد</div>
              <div className="text-2xl font-bold text-sky-100">
                {formatCurrency(selectedContract.total_value)}
              </div>
            </div>

            <div className="bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 border border-emerald-500/30 rounded-xl p-6">
              <div className="text-sm text-emerald-300 mb-2">نسبة الإنجاز</div>
              <div className="text-3xl font-bold text-emerald-100">{selectedContract.progress}%</div>
            </div>

            <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 border border-purple-500/30 rounded-xl p-6">
              <div className="text-sm text-purple-300 mb-2">المهام المتبقية</div>
              <div className="text-3xl font-bold text-purple-100">
                {subtasks.filter(t => t.status !== 'completed').length}
              </div>
            </div>
          </div>

          <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
            <h2 className="text-xl font-bold mb-4 text-sky-400">المهام الفرعية</h2>
            <div className="space-y-3">
              {subtasks.map(subtask => (
                <div key={subtask.id} className="p-4 bg-slate-700/30 rounded-lg hover:bg-slate-700/50 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="font-medium text-lg mb-1">{subtask.name_ar}</div>
                      <div className="text-sm text-slate-400">{subtask.description}</div>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${getStatusColor(subtask.status)}`}>
                      {getStatusLabel(subtask.status)}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <div className="w-full bg-slate-700 h-3 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            subtask.progress === 100
                              ? 'bg-emerald-500'
                              : subtask.progress > 0
                              ? 'bg-sky-500'
                              : 'bg-slate-600'
                          }`}
                          style={{ width: `${subtask.progress}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-sm font-bold text-sky-400 min-w-[3rem]">
                      {subtask.progress}%
                    </div>
                  </div>

                  {subtask.status !== 'completed' && (
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => handleUpdateProgress(subtask.id, 50)}
                        className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded text-sm font-medium transition-colors"
                      >
                        50%
                      </button>
                      <button
                        onClick={() => handleUpdateProgress(subtask.id, 75)}
                        className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded text-sm font-medium transition-colors"
                      >
                        75%
                      </button>
                      <button
                        onClick={() => handleUpdateProgress(subtask.id, 100)}
                        className="px-3 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded text-sm font-medium transition-colors"
                      >
                        مكتمل 100%
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {subtasks.length === 0 && (
              <div className="text-center text-slate-400 py-8">
                لا توجد مهام فرعية بعد
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
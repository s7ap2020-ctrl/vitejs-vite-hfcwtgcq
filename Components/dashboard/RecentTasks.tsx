'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface Props {
  contractId: string;
}

interface Task {
  id: string;
  name: string;
  name_ar: string;
  progress: number;
  status: string;
  level: string;
}

export default function RecentTasks({ contractId }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    loadRecentTasks();
  }, [contractId]);

  async function loadRecentTasks() {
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
                name,
                name_ar,
                progress,
                status
              )
            )
          )
        `)
        .eq('contract_id', contractId);

      if (services && services.length > 0) {
        const service = services[0];
        const goals = (service as any).annual_goals;
        if (goals && goals.length > 0) {
          const majorTasks = goals[0].major_tasks || [];
          const allMonthlyTasks: Task[] = [];

          majorTasks.forEach((mt: any) => {
            if (mt.monthly_tasks) {
              mt.monthly_tasks.forEach((task: any) => {
                allMonthlyTasks.push({
                  ...task,
                  level: 'monthly'
                });
              });
            }
          });

          allMonthlyTasks.sort((a, b) => b.progress - a.progress);
          setTasks(allMonthlyTasks.slice(0, 5));
        }
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  }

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

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 lg:col-span-2">
      <h2 className="text-xl font-bold mb-4 text-sky-400">المهام الأخيرة</h2>

      <div className="space-y-3">
        {tasks.map(task => (
          <div key={task.id} className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg hover:bg-slate-700/50 transition-colors">
            <div className="flex-1">
              <div className="font-medium mb-2">{task.name_ar}</div>
              <div className="flex items-center gap-4">
                <div className="flex-1 max-w-xs">
                  <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        task.progress === 100
                          ? 'bg-emerald-500'
                          : task.progress > 0
                          ? 'bg-sky-500'
                          : 'bg-slate-600'
                      }`}
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                </div>
                <div className="text-sm font-medium text-sky-400 min-w-[3rem]">
                  {task.progress}%
                </div>
              </div>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${getStatusColor(task.status)}`}>
              {getStatusLabel(task.status)}
            </div>
          </div>
        ))}
      </div>

      {tasks.length === 0 && (
        <div className="text-center text-slate-400 py-8">
          لا توجد مهام بعد
        </div>
      )}
    </div>
  );
}
'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

interface GanttTask {
  id: string;
  name: string;
  name_ar: string;
  startDate: Date;
  endDate: Date;
  progress: number;
  level: number;
  status: string;
}

export default function GanttChart() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<GanttTask[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadTasks();
    }
  }, [user]);

  async function loadTasks() {
    try {
      let query = supabase.from('contracts').select(`
        id,
        contract_services (
          id,
          annual_goals (
            id,
            major_tasks (
              id,
              name,
              name_ar,
              start_date,
              end_date,
              progress,
              status,
              monthly_tasks (
                id,
                name,
                name_ar,
                start_date,
                end_date,
                progress,
                status
              )
            )
          )
        )
      `);

      if (user?.role === 'CLIENT') {
        query = query.eq('client_id', user.id);
      } else if (user?.role === 'PROVIDER') {
        query = query.eq('provider_id', user.id);
      }

      const { data } = await query;

      const allTasks: GanttTask[] = [];

      data?.forEach((contract: any) => {
        contract.contract_services?.forEach((service: any) => {
          service.annual_goals?.forEach((goal: any) => {
            goal.major_tasks?.forEach((major: any) => {
              allTasks.push({
                id: major.id,
                name: major.name,
                name_ar: major.name_ar,
                startDate: new Date(major.start_date),
                endDate: new Date(major.end_date),
                progress: major.progress,
                level: 0,
                status: major.status
              });

              major.monthly_tasks?.forEach((monthly: any) => {
                allTasks.push({
                  id: monthly.id,
                  name: monthly.name,
                  name_ar: monthly.name_ar,
                  startDate: new Date(monthly.start_date),
                  endDate: new Date(monthly.end_date),
                  progress: monthly.progress,
                  level: 1,
                  status: monthly.status
                });
              });
            });
          });
        });
      });

      allTasks.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
      setTasks(allTasks);
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  const today = new Date();
  const startDate = tasks.length > 0 ? tasks[0].startDate : today;
  const endDate = tasks.length > 0
    ? new Date(Math.max(...tasks.map(t => t.endDate.getTime())))
    : new Date(today.getTime() + 365 * 24 * 60 * 60 * 1000);

  const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  const months: string[] = [];

  let currentDate = new Date(startDate);
  while (currentDate <= endDate) {
    months.push(
      currentDate.toLocaleDateString('ar-SA', { year: 'numeric', month: 'short' })
    );
    currentDate.setMonth(currentDate.getMonth() + 1);
  }

  function calculatePosition(taskStart: Date, taskEnd: Date) {
    const start = Math.max(0, (taskStart.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const duration = (taskEnd.getTime() - taskStart.getTime()) / (1000 * 60 * 60 * 24);

    return {
      left: `${(start / totalDays) * 100}%`,
      width: `${(duration / totalDays) * 100}%`
    };
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-slate-500',
      in_progress: 'bg-blue-500',
      completed: 'bg-emerald-500',
      blocked: 'bg-red-500'
    };
    return colors[status] || 'bg-slate-500';
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">مخطط جانت</h1>

      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 overflow-x-auto">
        <div className="mb-4 grid grid-cols-12 gap-2 min-w-[800px]">
          {months.map((month, index) => (
            <div key={index} className="text-center text-sm text-slate-400 font-medium">
              {month}
            </div>
          ))}
        </div>

        <div className="relative min-w-[800px]">
          <div className="absolute top-0 bottom-0 w-full grid grid-cols-12 gap-2 pointer-events-none">
            {months.map((_, index) => (
              <div key={index} className="border-r border-slate-700/50" />
            ))}
          </div>

          <div className="relative space-y-2">
            {tasks.map((task) => (
              <div key={task.id} className="relative h-12 flex items-center">
                <div
                  className="absolute right-0 text-sm font-medium text-slate-300 w-48 pr-2 truncate"
                  style={{ paddingRight: `${task.level * 1.5}rem` }}
                >
                  {task.name_ar}
                </div>

                <div className="absolute left-0 right-52 h-8">
                  <div
                    className="absolute top-0 h-full"
                    style={calculatePosition(task.startDate, task.endDate)}
                  >
                    <div className={`h-full rounded-lg ${getStatusColor(task.status)} relative overflow-hidden`}>
                      <div
                        className="h-full bg-white/20"
                        style={{ width: `${task.progress}%` }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-white">
                        {task.progress}%
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {today >= startDate && today <= endDate && (
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-red-500"
              style={{
                left: `${((today.getTime() - startDate.getTime()) / (endDate.getTime() - startDate.getTime())) * 100}%`
              }}
            >
              <div className="absolute -top-6 -translate-x-1/2 text-xs text-red-400 font-medium whitespace-nowrap">
                اليوم
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-slate-500" />
            <span className="text-sm text-slate-400">قيد الانتظار</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-blue-500" />
            <span className="text-sm text-slate-400">قيد التنفيذ</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-emerald-500" />
            <span className="text-sm text-slate-400">مكتمل</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-red-500" />
            <span className="text-sm text-slate-400">محظور</span>
          </div>
        </div>
      </div>

      {tasks.length === 0 && (
        <div className="text-center text-slate-400 py-12">
          لا توجد مهام لعرضها
        </div>
      )}
    </div>
  );
}
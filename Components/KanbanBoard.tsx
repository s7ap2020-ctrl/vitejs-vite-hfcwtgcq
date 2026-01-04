'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { updateSubtaskProgress } from '@/lib/calculations';

interface Task {
  id: string;
  name: string;
  name_ar: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'blocked';
  progress: number;
  level: 'subtask' | 'weekly' | 'monthly';
}

interface Column {
  id: string;
  title: string;
  tasks: Task[];
}

export default function KanbanBoard() {
  const { user } = useAuth();
  const [columns, setColumns] = useState<Column[]>([
    { id: 'pending', title: 'قيد الانتظار', tasks: [] },
    { id: 'in_progress', title: 'قيد التنفيذ', tasks: [] },
    { id: 'completed', title: 'مكتمل', tasks: [] },
    { id: 'blocked', title: 'محظور', tasks: [] },
  ]);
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
              monthly_tasks (
                id,
                name,
                name_ar,
                description,
                status,
                progress,
                weekly_tasks (
                  id,
                  name,
                  name_ar,
                  description,
                  status,
                  progress,
                  subtasks (
                    id,
                    name,
                    name_ar,
                    description,
                    status,
                    progress
                  )
                )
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

      const allTasks: Task[] = [];

      data?.forEach((contract: any) => {
        contract.contract_services?.forEach((service: any) => {
          service.annual_goals?.forEach((goal: any) => {
            goal.major_tasks?.forEach((major: any) => {
              major.monthly_tasks?.forEach((monthly: any) => {
                allTasks.push({
                  id: monthly.id,
                  name: monthly.name,
                  name_ar: monthly.name_ar,
                  description: monthly.description || '',
                  status: monthly.status,
                  progress: monthly.progress,
                  level: 'monthly'
                });

                monthly.weekly_tasks?.forEach((weekly: any) => {
                  weekly.subtasks?.forEach((subtask: any) => {
                    allTasks.push({
                      id: subtask.id,
                      name: subtask.name,
                      name_ar: subtask.name_ar,
                      description: subtask.description || '',
                      status: subtask.status,
                      progress: subtask.progress,
                      level: 'subtask'
                    });
                  });
                });
              });
            });
          });
        });
      });

      const newColumns = columns.map(column => ({
        ...column,
        tasks: allTasks.filter(task => task.status === column.id)
      }));

      setColumns(newColumns);
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoading(false);
    }
  }

  async function moveTask(taskId: string, newStatus: string, level: string) {
    try {
      if (level === 'subtask') {
        await supabase
          .from('subtasks')
          .update({ status: newStatus as any })
          .eq('id', taskId);

        if (newStatus === 'completed') {
          await updateSubtaskProgress(taskId, 100);
        } else if (newStatus === 'in_progress') {
          const { data } = await supabase
            .from('subtasks')
            .select('progress')
            .eq('id', taskId)
            .maybeSingle();

          if (data && data.progress === 0) {
            await updateSubtaskProgress(taskId, 25);
          }
        }
      } else if (level === 'monthly') {
        await supabase
          .from('monthly_tasks')
          .update({ status: newStatus as any })
          .eq('id', taskId);
      }

      loadTasks();
    } catch (error) {
      console.error('Error moving task:', error);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">لوحة كانبان</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {columns.map(column => (
          <div key={column.id} className="bg-slate-800 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg">{column.title}</h3>
              <span className="bg-slate-700 px-3 py-1 rounded-full text-sm font-medium">
                {column.tasks.length}
              </span>
            </div>

            <div className="space-y-3 min-h-[200px]">
              {column.tasks.map(task => (
                <div
                  key={task.id}
                  className="bg-slate-700/50 rounded-lg p-3 hover:bg-slate-700 transition-colors cursor-pointer"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('taskId', task.id);
                    e.dataTransfer.setData('level', task.level);
                  }}
                >
                  <div className="font-medium mb-2">{task.name_ar}</div>
                  {task.description && (
                    <div className="text-xs text-slate-400 mb-2">{task.description}</div>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex-1 max-w-[120px]">
                      <div className="w-full bg-slate-600 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            task.progress === 100
                              ? 'bg-emerald-500'
                              : task.progress > 0
                              ? 'bg-sky-500'
                              : 'bg-slate-500'
                          }`}
                          style={{ width: `${task.progress}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-xs font-medium text-sky-400">
                      {task.progress}%
                    </div>
                  </div>

                  {user?.role === 'PROVIDER' && task.level === 'subtask' && (
                    <div className="flex gap-1 mt-2">
                      {column.id !== 'in_progress' && (
                        <button
                          onClick={() => moveTask(task.id, 'in_progress', task.level)}
                          className="flex-1 px-2 py-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded text-xs font-medium transition-colors"
                        >
                          بدء
                        </button>
                      )}
                      {column.id !== 'completed' && (
                        <button
                          onClick={() => moveTask(task.id, 'completed', task.level)}
                          className="flex-1 px-2 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 rounded text-xs font-medium transition-colors"
                        >
                          إنهاء
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div
              className="mt-3 p-3 border-2 border-dashed border-slate-600 rounded-lg text-center text-sm text-slate-500 hover:border-slate-500 transition-colors"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const taskId = e.dataTransfer.getData('taskId');
                const level = e.dataTransfer.getData('level');
                if (taskId && level) {
                  moveTask(taskId, column.id, level);
                }
              }}
            >
              اسحب المهمة هنا
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface Props {
  contractId: string;
}

interface QuarterData {
  id: string;
  name: string;
  name_ar: string;
  progress: number;
  weight: number;
}

export default function ProgressChart({ contractId }: Props) {
  const [quarters, setQuarters] = useState<QuarterData[]>([]);

  useEffect(() => {
    loadQuarters();
  }, [contractId]);

  async function loadQuarters() {
    try {
      const { data: services } = await supabase
        .from('contract_services')
        .select(`
          id,
          annual_goals (
            id,
            major_tasks (
              id,
              name,
              name_ar,
              progress,
              weight
            )
          )
        `)
        .eq('contract_id', contractId);

      if (services && services.length > 0) {
        const service = services[0];
        const goals = (service as any).annual_goals;
        if (goals && goals.length > 0) {
          const tasks = goals[0].major_tasks || [];
          setQuarters(tasks);
        }
      }
    } catch (error) {
      console.error('Error loading quarters:', error);
    }
  }

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
      <h2 className="text-xl font-bold mb-4 text-sky-400">التقدم الربع سنوي</h2>

      <div className="space-y-4">
        {quarters.map((quarter, index) => (
          <div key={quarter.id}>
            <div className="flex justify-between items-center mb-2">
              <span className="font-medium">{quarter.name_ar}</span>
              <span className="text-sm font-bold text-sky-400">{quarter.progress}%</span>
            </div>
            <div className="w-full bg-slate-700 h-3 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  quarter.progress === 100
                    ? 'bg-emerald-500'
                    : quarter.progress > 0
                    ? 'bg-sky-500'
                    : 'bg-slate-600'
                }`}
                style={{ width: `${quarter.progress}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {quarters.length === 0 && (
        <div className="text-center text-slate-400 py-8">
          لا توجد مهام ربع سنوية بعد
        </div>
      )}
    </div>
  );
}
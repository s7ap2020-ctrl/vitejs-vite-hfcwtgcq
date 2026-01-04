'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { DEMO_PAYMENTS } from '@/lib/demo-data';

interface Props {
  contractId: string;
}

interface Payment {
  id: string;
  amount: number;
  due_date: string;
  status: string;
  task_type: string;
}

export default function PaymentsSummary({ contractId }: Props) {
  const { user } = useAuth();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [totals, setTotals] = useState({
    paid: 0,
    pending: 0,
    total: 0
  });

  useEffect(() => {
    loadPayments();
  }, [contractId, user]);

  async function loadPayments() {
    try {
      let data;

      if (user?.id?.startsWith('guest-')) {
        data = DEMO_PAYMENTS.filter(p => p.contract_id === contractId);
      } else {
        const result = await supabase
          .from('payments')
          .select('*')
          .eq('contract_id', contractId)
          .order('due_date', { ascending: true });

        if (result.error) throw result.error;
        data = result.data || [];
      }

      setPayments(data || []);

      const paid = data?.filter(p => p.status === 'paid').reduce((sum, p) => sum + Number(p.amount), 0) || 0;
      const pending = data?.filter(p => p.status !== 'paid').reduce((sum, p) => sum + Number(p.amount), 0) || 0;

      setTotals({
        paid,
        pending,
        total: paid + pending
      });
    } catch (error) {
      console.error('Error loading payments:', error);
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
      approved: 'موافق عليه',
      paid: 'مدفوع',
      disputed: 'متنازع عليه',
      cancelled: 'ملغي'
    };
    return labels[status] || status;
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-500/20 text-yellow-400',
      approved: 'bg-blue-500/20 text-blue-400',
      paid: 'bg-emerald-500/20 text-emerald-400',
      disputed: 'bg-red-500/20 text-red-400',
      cancelled: 'bg-slate-500/20 text-slate-400'
    };
    return colors[status] || 'bg-slate-500/20 text-slate-400';
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
      <h2 className="text-xl font-bold mb-4 text-sky-400">ملخص الدفعات</h2>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-slate-700/50 rounded-lg p-4">
          <div className="text-xs text-slate-400 mb-1">المدفوع</div>
          <div className="text-lg font-bold text-emerald-400">
            {formatCurrency(totals.paid)}
          </div>
        </div>
        <div className="bg-slate-700/50 rounded-lg p-4">
          <div className="text-xs text-slate-400 mb-1">المعلق</div>
          <div className="text-lg font-bold text-yellow-400">
            {formatCurrency(totals.pending)}
          </div>
        </div>
        <div className="bg-slate-700/50 rounded-lg p-4">
          <div className="text-xs text-slate-400 mb-1">الإجمالي</div>
          <div className="text-lg font-bold text-sky-400">
            {formatCurrency(totals.total)}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {payments.slice(0, 5).map(payment => (
          <div key={payment.id} className="flex justify-between items-center p-3 bg-slate-700/30 rounded-lg">
            <div>
              <div className="font-medium">{formatCurrency(payment.amount)}</div>
              <div className="text-xs text-slate-400">
                {new Date(payment.due_date).toLocaleDateString('ar-SA')}
              </div>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(payment.status)}`}>
              {getStatusLabel(payment.status)}
            </div>
          </div>
        ))}
      </div>

      {payments.length === 0 && (
        <div className="text-center text-slate-400 py-8">
          لا توجد دفعات بعد
        </div>
      )}
    </div>
  );
}
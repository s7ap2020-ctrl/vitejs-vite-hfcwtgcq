'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { approvePayment } from '@/lib/payments';

interface Contract {
  id: string;
  name: string;
  name_ar: string;
  client_id: string;
  provider_id: string;
  total_value: number;
  progress: number;
  status: string;
}

interface Payment {
  id: string;
  amount: number;
  status: string;
  due_date: string;
  contract_id: string;
}

interface Dispute {
  id: string;
  title: string;
  severity: string;
  status: string;
  contract_id: string;
  created_at: string;
}

export default function PlatformDashboard() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [pendingPayments, setPendingPayments] = useState<Payment[]>([]);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [stats, setStats] = useState({
    totalContracts: 0,
    activeContracts: 0,
    totalValue: 0,
    openDisputes: 0
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    try {
      const { data: contractsData } = await supabase
        .from('contracts')
        .select('*')
        .order('created_at', { ascending: false });

      const { data: paymentsData } = await supabase
        .from('payments')
        .select('*')
        .eq('status', 'pending')
        .order('due_date', { ascending: true });

      const { data: disputesData } = await supabase
        .from('disputes')
        .select('*')
        .in('status', ['open', 'investigating'])
        .order('created_at', { ascending: false });

      setContracts(contractsData || []);
      setPendingPayments(paymentsData || []);
      setDisputes(disputesData || []);

      setStats({
        totalContracts: contractsData?.length || 0,
        activeContracts: contractsData?.filter(c => c.status === 'active').length || 0,
        totalValue: contractsData?.reduce((sum, c) => sum + Number(c.total_value), 0) || 0,
        openDisputes: disputesData?.length || 0
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  }

  async function handleApprovePayment(paymentId: string, userId: string) {
    try {
      await approvePayment(paymentId, userId);
      loadDashboardData();
    } catch (error: any) {
      alert(error.message);
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">لوحة تحكم المنصة</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 border border-blue-500/30 rounded-xl p-6">
          <div className="text-sm text-blue-300 mb-2">إجمالي العقود</div>
          <div className="text-3xl font-bold text-blue-100">{stats.totalContracts}</div>
        </div>

        <div className="bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 border border-emerald-500/30 rounded-xl p-6">
          <div className="text-sm text-emerald-300 mb-2">العقود النشطة</div>
          <div className="text-3xl font-bold text-emerald-100">{stats.activeContracts}</div>
        </div>

        <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 border border-purple-500/30 rounded-xl p-6">
          <div className="text-sm text-purple-300 mb-2">القيمة الإجمالية</div>
          <div className="text-2xl font-bold text-purple-100">{formatCurrency(stats.totalValue)}</div>
        </div>

        <div className="bg-gradient-to-br from-red-500/20 to-red-600/20 border border-red-500/30 rounded-xl p-6">
          <div className="text-sm text-red-300 mb-2">البلاغات المفتوحة</div>
          <div className="text-3xl font-bold text-red-100">{stats.openDisputes}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h2 className="text-xl font-bold mb-4 text-yellow-400">الدفعات المعلقة</h2>
          <div className="space-y-3">
            {pendingPayments.slice(0, 5).map(payment => (
              <div key={payment.id} className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                <div>
                  <div className="font-medium">{formatCurrency(payment.amount)}</div>
                  <div className="text-xs text-slate-400">
                    استحقاق: {new Date(payment.due_date).toLocaleDateString('ar-SA')}
                  </div>
                </div>
                <button
                  onClick={() => handleApprovePayment(payment.id, 'user-id')}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  موافقة
                </button>
              </div>
            ))}
            {pendingPayments.length === 0 && (
              <div className="text-center text-slate-400 py-8">
                لا توجد دفعات معلقة
              </div>
            )}
          </div>
        </div>

        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h2 className="text-xl font-bold mb-4 text-red-400">البلاغات النشطة</h2>
          <div className="space-y-3">
            {disputes.slice(0, 5).map(dispute => (
              <div key={dispute.id} className="p-3 bg-slate-700/30 rounded-lg">
                <div className="flex items-start justify-between mb-2">
                  <div className="font-medium">{dispute.title}</div>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${
                    dispute.severity === 'critical' ? 'bg-red-500/20 text-red-400' :
                    dispute.severity === 'high' ? 'bg-orange-500/20 text-orange-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {dispute.severity}
                  </div>
                </div>
                <div className="text-xs text-slate-400">
                  {new Date(dispute.created_at).toLocaleDateString('ar-SA')}
                </div>
              </div>
            ))}
            {disputes.length === 0 && (
              <div className="text-center text-slate-400 py-8">
                لا توجد بلاغات نشطة
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
        <h2 className="text-xl font-bold mb-4 text-sky-400">جميع العقود</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-right border-b border-slate-700">
                <th className="pb-3 pr-4 font-medium text-slate-400">اسم العقد</th>
                <th className="pb-3 pr-4 font-medium text-slate-400">القيمة</th>
                <th className="pb-3 pr-4 font-medium text-slate-400">التقدم</th>
                <th className="pb-3 pr-4 font-medium text-slate-400">الحالة</th>
              </tr>
            </thead>
            <tbody>
              {contracts.map(contract => (
                <tr key={contract.id} className="border-b border-slate-700/50 hover:bg-slate-700/20">
                  <td className="py-3 pr-4">{contract.name_ar}</td>
                  <td className="py-3 pr-4">{formatCurrency(contract.total_value)}</td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-slate-700 h-2 rounded-full">
                        <div
                          className="bg-sky-500 h-2 rounded-full"
                          style={{ width: `${contract.progress}%` }}
                        />
                      </div>
                      <span className="text-sm">{contract.progress}%</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      contract.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' :
                      contract.status === 'completed' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-slate-500/20 text-slate-400'
                    }`}>
                      {contract.status === 'active' ? 'نشط' : contract.status === 'completed' ? 'مكتمل' : 'مسودة'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { DEMO_CONTRACTS } from '@/lib/demo-data';
import ContractOverview from './dashboard/ContractOverview';
import ProgressChart from './dashboard/ProgressChart';
import PaymentsSummary from './dashboard/PaymentsSummary';
import RecentTasks from './dashboard/RecentTasks';

interface Contract {
  id: string;
  name: string;
  name_ar: string;
  total_value: number;
  progress: number;
  amount_due: number;
  start_date: string;
  end_date: string;
  status: string;
}

export default function ClientDashboard() {
  const { user } = useAuth();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadContracts();
    }
  }, [user]);

  async function loadContracts() {
    try {
      if (user?.id?.startsWith('guest-')) {
        setContracts(DEMO_CONTRACTS as any);
        setSelectedContract(DEMO_CONTRACTS[0] as any);
      } else {
        const { data, error } = await supabase
          .from('contracts')
          .select('*')
          .eq('client_id', user?.id)
          .order('created_at', { ascending: false });

        if (error) throw error;

        setContracts(data || []);
        if (data && data.length > 0) {
          setSelectedContract(data[0]);
        }
      }
    } catch (error) {
      console.error('Error loading contracts:', error);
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

  if (contracts.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">No Active Contracts</h2>
          <p className="text-slate-400">You don't have any contracts yet.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Client Dashboard</h1>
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ContractOverview contract={selectedContract} />
          <ProgressChart contractId={selectedContract.id} />
          <PaymentsSummary contractId={selectedContract.id} />
          <RecentTasks contractId={selectedContract.id} />
        </div>
      )}
    </div>
  );
}
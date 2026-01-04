'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

interface Service {
  id: string;
  name: string;
  name_ar: string;
  description: string;
  description_ar: string;
  category: string;
  base_price: number;
  unit: string;
}

export default function Marketplace() {
  const { user } = useAuth();
  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [showNegotiation, setShowNegotiation] = useState(false);
  const [proposedPrice, setProposedPrice] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadServices();
  }, []);

  async function loadServices() {
    try {
      const { data, error } = await supabase
        .from('services_catalog')
        .select('*')
        .eq('is_active', true)
        .order('name_ar');

      if (error) throw error;
      setServices(data || []);
    } catch (error) {
      console.error('Error loading services:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleStartNegotiation() {
    if (!selectedService || !proposedPrice || !user) return;

    try {
      const { error } = await supabase.from('negotiations').insert({
        service_id: selectedService.id,
        client_id: user.id,
        proposed_price: parseFloat(proposedPrice),
        status: 'pending'
      });

      if (error) throw error;

      alert('تم إرسال طلب التفاوض بنجاح');
      setShowNegotiation(false);
      setSelectedService(null);
      setProposedPrice('');
    } catch (error) {
      console.error('Error creating negotiation:', error);
      alert('حدث خطأ أثناء إرسال الطلب');
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">متجر الخدمات</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map(service => (
          <div key={service.id} className="bg-slate-800 rounded-xl p-6 border border-slate-700 hover:border-sky-500 transition-colors">
            <div className="mb-4">
              <h3 className="text-xl font-bold mb-2">{service.name_ar}</h3>
              <p className="text-slate-400 text-sm mb-4">{service.description_ar}</p>
              <div className="inline-block px-3 py-1 bg-sky-500/20 text-sky-400 rounded-full text-xs font-medium">
                {service.category}
              </div>
            </div>

            <div className="mb-4">
              <div className="text-sm text-slate-400 mb-1">السعر المبدئي</div>
              <div className="text-2xl font-bold text-emerald-400">
                {formatCurrency(service.base_price)}
                <span className="text-sm text-slate-400 mr-2">/ {service.unit}</span>
              </div>
            </div>

            {user?.role === 'CLIENT' && (
              <button
                onClick={() => {
                  setSelectedService(service);
                  setProposedPrice(service.base_price.toString());
                  setShowNegotiation(true);
                }}
                className="w-full px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-lg font-medium transition-colors"
              >
                طلب عرض سعر
              </button>
            )}
          </div>
        ))}
      </div>

      {services.length === 0 && (
        <div className="text-center text-slate-400 py-12">
          لا توجد خدمات متاحة حالياً
        </div>
      )}

      {showNegotiation && selectedService && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 rounded-xl p-6 max-w-md w-full border border-slate-700">
            <h3 className="text-xl font-bold mb-4">طلب عرض سعر</h3>

            <div className="mb-4">
              <div className="text-sm text-slate-400 mb-2">الخدمة</div>
              <div className="font-medium">{selectedService.name_ar}</div>
            </div>

            <div className="mb-4">
              <div className="text-sm text-slate-400 mb-2">السعر المبدئي</div>
              <div className="font-medium">{formatCurrency(selectedService.base_price)}</div>
            </div>

            <div className="mb-6">
              <label className="block text-sm text-slate-400 mb-2">
                السعر المقترح (ريال سعودي)
              </label>
              <input
                type="number"
                value={proposedPrice}
                onChange={(e) => setProposedPrice(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:border-sky-500"
                placeholder="أدخل السعر المقترح"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleStartNegotiation}
                className="flex-1 px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-lg font-medium transition-colors"
              >
                إرسال الطلب
              </button>
              <button
                onClick={() => {
                  setShowNegotiation(false);
                  setSelectedService(null);
                }}
                className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
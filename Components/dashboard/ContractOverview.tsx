'use client';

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

interface Props {
  contract: Contract;
}

export default function ContractOverview({ contract }: Props) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
      <h2 className="text-xl font-bold mb-4 text-sky-400">نظرة عامة على العقد</h2>

      <div className="space-y-4">
        <div>
          <div className="text-sm text-slate-400 mb-1">اسم العقد</div>
          <div className="text-lg font-semibold">{contract.name_ar}</div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-sm text-slate-400 mb-1">تاريخ البداية</div>
            <div className="font-medium">{formatDate(contract.start_date)}</div>
          </div>
          <div>
            <div className="text-sm text-slate-400 mb-1">تاريخ النهاية</div>
            <div className="font-medium">{formatDate(contract.end_date)}</div>
          </div>
        </div>

        <div>
          <div className="text-sm text-slate-400 mb-1">القيمة الإجمالية</div>
          <div className="text-2xl font-bold text-emerald-400">
            {formatCurrency(contract.total_value)}
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-slate-400">نسبة الإنجاز</span>
            <span className="text-lg font-bold text-sky-400">{contract.progress}%</span>
          </div>
          <div className="w-full bg-slate-700 h-4 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-sky-500 to-emerald-500 h-full transition-all duration-500"
              style={{ width: `${contract.progress}%` }}
            />
          </div>
        </div>

        <div>
          <div className="text-sm text-slate-400 mb-1">المبلغ المستحق</div>
          <div className="text-xl font-bold text-yellow-400">
            {formatCurrency(contract.amount_due)}
          </div>
        </div>

        <div>
          <div className="text-sm text-slate-400 mb-1">الحالة</div>
          <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-emerald-500/20 text-emerald-400">
            {contract.status === 'active' ? 'نشط' : contract.status === 'completed' ? 'مكتمل' : 'مسودة'}
          </div>
        </div>
      </div>
    </div>
  );
}
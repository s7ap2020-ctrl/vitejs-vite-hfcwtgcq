export const DEMO_CONTRACTS = [
  {
    id: 'demo-contract-1',
    name: 'Annual Cleaning Contract 2026',
    name_ar: 'عقد التنظيف السنوي 2026',
    client_id: 'guest-client',
    provider_id: 'guest-provider',
    total_value: 1000000,
    start_date: '2026-01-01',
    end_date: '2026-12-31',
    status: 'active',
    progress: 25,
    amount_due: 250000,
    created_at: '2026-01-01',
    updated_at: '2026-01-01'
  }
];

export const DEMO_SERVICES = [
  {
    id: 'demo-service-1',
    name: 'Cleaning Service',
    name_ar: 'خدمة التنظيف',
    category: 'Cleaning',
    base_price: 1000000,
    unit: 'yearly',
    is_active: true
  }
];

export const DEMO_PAYMENTS = [
  {
    id: 'demo-payment-1',
    contract_id: 'demo-contract-1',
    amount: 250000,
    due_date: '2026-04-01',
    status: 'approved',
    task_type: 'quarterly'
  },
  {
    id: 'demo-payment-2',
    contract_id: 'demo-contract-1',
    amount: 250000,
    due_date: '2026-07-01',
    status: 'pending',
    task_type: 'quarterly'
  },
  {
    id: 'demo-payment-3',
    contract_id: 'demo-contract-1',
    amount: 250000,
    due_date: '2026-10-01',
    status: 'pending',
    task_type: 'quarterly'
  },
  {
    id: 'demo-payment-4',
    contract_id: 'demo-contract-1',
    amount: 250000,
    due_date: '2026-12-31',
    status: 'pending',
    task_type: 'quarterly'
  }
];

export const DEMO_QUARTERLY_TASKS = [
  {
    id: 'demo-q1',
    name: 'Q1 Clean & Inspection',
    name_ar: 'التنظيف والفحص - الربع الأول',
    progress: 100,
    status: 'completed',
    start_date: '2026-01-01',
    end_date: '2026-03-31',
    weight: 25
  },
  {
    id: 'demo-q2',
    name: 'Q2 Clean & Inspection',
    name_ar: 'التنظيف والفحص - الربع الثاني',
    progress: 0,
    status: 'pending',
    start_date: '2026-04-01',
    end_date: '2026-06-30',
    weight: 25
  },
  {
    id: 'demo-q3',
    name: 'Q3 Clean & Inspection',
    name_ar: 'التنظيف والفحص - الربع الثالث',
    progress: 0,
    status: 'pending',
    start_date: '2026-07-01',
    end_date: '2026-09-30',
    weight: 25
  },
  {
    id: 'demo-q4',
    name: 'Q4 Clean & Inspection',
    name_ar: 'التنظيف والفحص - الربع الرابع',
    progress: 0,
    status: 'pending',
    start_date: '2026-10-01',
    end_date: '2026-12-31',
    weight: 25
  }
];

export const DEMO_MONTHLY_TASKS = [
  {
    id: 'demo-jan',
    name: 'January Cleaning',
    name_ar: 'تنظيف شهر يناير',
    progress: 100,
    status: 'completed',
    start_date: '2026-01-01',
    end_date: '2026-01-31',
    weight: 33.33
  },
  {
    id: 'demo-feb',
    name: 'February Cleaning',
    name_ar: 'تنظيف شهر فبراير',
    progress: 100,
    status: 'completed',
    start_date: '2026-02-01',
    end_date: '2026-02-28',
    weight: 33.33
  },
  {
    id: 'demo-mar',
    name: 'March Cleaning',
    name_ar: 'تنظيف شهر مارس',
    progress: 100,
    status: 'completed',
    start_date: '2026-03-01',
    end_date: '2026-03-31',
    weight: 33.34
  }
];

export const DEMO_WEEKLY_TASKS = [
  {
    id: 'demo-w1',
    name: 'Week 1 Cleaning',
    name_ar: 'تنظيف الأسبوع الأول',
    progress: 100,
    status: 'completed',
    start_date: '2026-01-01',
    end_date: '2026-01-07',
    weight: 25
  },
  {
    id: 'demo-w2',
    name: 'Week 2 Cleaning',
    name_ar: 'تنظيف الأسبوع الثاني',
    progress: 100,
    status: 'completed',
    start_date: '2026-01-08',
    end_date: '2026-01-14',
    weight: 25
  },
  {
    id: 'demo-w3',
    name: 'Week 3 Cleaning',
    name_ar: 'تنظيف الأسبوع الثالث',
    progress: 100,
    status: 'completed',
    start_date: '2026-01-15',
    end_date: '2026-01-21',
    weight: 25
  },
  {
    id: 'demo-w4',
    name: 'Week 4 Cleaning',
    name_ar: 'تنظيف الأسبوع الرابع',
    progress: 100,
    status: 'completed',
    start_date: '2026-01-22',
    end_date: '2026-01-31',
    weight: 25
  }
];

export const DEMO_SUBTASKS = [
  {
    id: 'demo-st1',
    name: 'Room 101 Cleaning',
    name_ar: 'تنظيف غرفة 101',
    progress: 100,
    status: 'completed',
    weight: 20
  },
  {
    id: 'demo-st2',
    name: 'Room 102 Cleaning',
    name_ar: 'تنظيف غرفة 102',
    progress: 100,
    status: 'completed',
    weight: 20
  },
  {
    id: 'demo-st3',
    name: 'Room 103 Cleaning',
    name_ar: 'تنظيف غرفة 103',
    progress: 100,
    status: 'completed',
    weight: 20
  },
  {
    id: 'demo-st4',
    name: 'Lobby Cleaning',
    name_ar: 'تنظيف الردهة',
    progress: 100,
    status: 'completed',
    weight: 20
  },
  {
    id: 'demo-st5',
    name: 'Restrooms Cleaning',
    name_ar: 'تنظيف دورات المياه',
    progress: 100,
    status: 'completed',
    weight: 20
  }
];

export const DEMO_DISPUTES = [
  {
    id: 'demo-dispute-1',
    title: 'Minor maintenance issue in Room 101',
    severity: 'low',
    status: 'resolved',
    created_at: '2026-01-15',
    blocks_payment: false
  }
];
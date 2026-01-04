import { supabase } from './supabase';

export interface PaymentCalculation {
  taskId: string;
  taskType: 'quarterly' | 'monthly' | 'milestone';
  amount: number;
  progress: number;
  weight: number;
}

export async function calculateQuarterlyPayment(
  contractId: string,
  majorTaskId: string
): Promise<number> {
  const { data: contract } = await supabase
    .from('contracts')
    .select('total_value')
    .eq('id', contractId)
    .maybeSingle();

  if (!contract) return 0;

  const { data: majorTask } = await supabase
    .from('major_tasks')
    .select('weight, progress')
    .eq('id', majorTaskId)
    .maybeSingle();

  if (!majorTask) return 0;

  const amount = (contract.total_value * majorTask.weight * majorTask.progress) / 10000;

  return Number(amount.toFixed(2));
}

export async function calculateMonthlyPayment(
  contractId: string,
  monthlyTaskId: string
): Promise<number> {
  const { data: contract } = await supabase
    .from('contracts')
    .select('total_value')
    .eq('id', contractId)
    .maybeSingle();

  if (!contract) return 0;

  const { data: monthlyTask } = await supabase
    .from('monthly_tasks')
    .select(`
      weight,
      progress,
      major_task_id,
      major_tasks (
        weight
      )
    `)
    .eq('id', monthlyTaskId)
    .maybeSingle();

  if (!monthlyTask || !monthlyTask.major_tasks) return 0;

  const majorTaskWeight = (monthlyTask.major_tasks as any).weight;
  const combinedWeight = (majorTaskWeight * monthlyTask.weight) / 100;
  const amount = (contract.total_value * combinedWeight * monthlyTask.progress) / 10000;

  return Number(amount.toFixed(2));
}

export async function createQuarterlyPayment(
  contractId: string,
  majorTaskId: string,
  dueDate: string
) {
  const amount = await calculateQuarterlyPayment(contractId, majorTaskId);

  const { data: existingPayment } = await supabase
    .from('payments')
    .select('id')
    .eq('contract_id', contractId)
    .eq('task_id', majorTaskId)
    .eq('task_type', 'quarterly')
    .maybeSingle();

  if (existingPayment) {
    await supabase
      .from('payments')
      .update({ amount, due_date: dueDate })
      .eq('id', existingPayment.id);

    return existingPayment.id;
  }

  const { data, error } = await supabase
    .from('payments')
    .insert({
      contract_id: contractId,
      task_type: 'quarterly',
      task_id: majorTaskId,
      amount,
      due_date: dueDate,
      status: 'pending'
    })
    .select()
    .single();

  if (error) throw error;
  return data.id;
}

export async function approvePayment(paymentId: string, approvedBy: string) {
  const { data: activeDisputes } = await supabase
    .from('disputes')
    .select('id')
    .eq('blocks_payment', true)
    .eq('status', 'open')
    .limit(1);

  if (activeDisputes && activeDisputes.length > 0) {
    throw new Error('Cannot approve payment while there are active disputes blocking payment');
  }

  const { error } = await supabase
    .from('payments')
    .update({
      status: 'approved',
      approved_by: approvedBy,
      approved_at: new Date().toISOString()
    })
    .eq('id', paymentId);

  if (error) throw error;
}

export async function markPaymentAsPaid(paymentId: string) {
  const { error } = await supabase
    .from('payments')
    .update({
      status: 'paid',
      paid_at: new Date().toISOString()
    })
    .eq('id', paymentId);

  if (error) throw error;
}

export async function getContractPayments(contractId: string) {
  const { data, error } = await supabase
    .from('payments')
    .select(`
      *,
      approved_by_profile:user_profiles!payments_approved_by_fkey(full_name, email)
    `)
    .eq('contract_id', contractId)
    .order('due_date', { ascending: true });

  if (error) throw error;
  return data;
}

export async function calculateTotalPaid(contractId: string): Promise<number> {
  const { data } = await supabase
    .from('payments')
    .select('amount')
    .eq('contract_id', contractId)
    .eq('status', 'paid');

  if (!data) return 0;

  return data.reduce((sum, payment) => sum + Number(payment.amount), 0);
}

export async function calculateTotalPending(contractId: string): Promise<number> {
  const { data } = await supabase
    .from('payments')
    .select('amount')
    .eq('contract_id', contractId)
    .in('status', ['pending', 'approved']);

  if (!data) return 0;

  return data.reduce((sum, payment) => sum + Number(payment.amount), 0);
}
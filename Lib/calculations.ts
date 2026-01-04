import { supabase } from './supabase';

export async function calculateSubtaskProgress(subtaskId: string) {
  const { data: subtask } = await supabase
    .from('subtasks')
    .select('progress')
    .eq('id', subtaskId)
    .maybeSingle();

  return subtask?.progress || 0;
}

export async function calculateWeeklyProgress(weeklyTaskId: string): Promise<number> {
  const { data: subtasks } = await supabase
    .from('subtasks')
    .select('weight, progress')
    .eq('weekly_task_id', weeklyTaskId);

  if (!subtasks || subtasks.length === 0) return 0;

  const totalProgress = subtasks.reduce((sum, task) => {
    return sum + (task.weight * task.progress / 100);
  }, 0);

  return Number(totalProgress.toFixed(2));
}

export async function calculateMonthlyProgress(monthlyTaskId: string): Promise<number> {
  const { data: weeklyTasks } = await supabase
    .from('weekly_tasks')
    .select('id, weight, progress')
    .eq('monthly_task_id', monthlyTaskId);

  if (!weeklyTasks || weeklyTasks.length === 0) return 0;

  const totalProgress = weeklyTasks.reduce((sum, task) => {
    return sum + (task.weight * task.progress / 100);
  }, 0);

  return Number(totalProgress.toFixed(2));
}

export async function calculateMajorTaskProgress(majorTaskId: string): Promise<number> {
  const { data: monthlyTasks } = await supabase
    .from('monthly_tasks')
    .select('id, weight, progress')
    .eq('major_task_id', majorTaskId);

  if (!monthlyTasks || monthlyTasks.length === 0) return 0;

  const totalProgress = monthlyTasks.reduce((sum, task) => {
    return sum + (task.weight * task.progress / 100);
  }, 0);

  return Number(totalProgress.toFixed(2));
}

export async function calculateGoalProgress(goalId: string): Promise<number> {
  const { data: majorTasks } = await supabase
    .from('major_tasks')
    .select('id, weight, progress')
    .eq('goal_id', goalId);

  if (!majorTasks || majorTasks.length === 0) return 0;

  const totalProgress = majorTasks.reduce((sum, task) => {
    return sum + (task.weight * task.progress / 100);
  }, 0);

  return Number(totalProgress.toFixed(2));
}

export async function calculateServiceProgress(serviceId: string): Promise<number> {
  const { data: goals } = await supabase
    .from('annual_goals')
    .select('id, weight, progress')
    .eq('service_id', serviceId);

  if (!goals || goals.length === 0) return 0;

  const totalProgress = goals.reduce((sum, goal) => {
    return sum + (goal.weight * goal.progress / 100);
  }, 0);

  return Number(totalProgress.toFixed(2));
}

export async function calculateContractProgress(contractId: string): Promise<number> {
  const { data: services } = await supabase
    .from('contract_services')
    .select('id, weight, progress')
    .eq('contract_id', contractId);

  if (!services || services.length === 0) return 0;

  const totalProgress = services.reduce((sum, service) => {
    return sum + (service.weight * service.progress / 100);
  }, 0);

  return Number(totalProgress.toFixed(2));
}

export async function updateWeeklyTaskProgress(weeklyTaskId: string) {
  const progress = await calculateWeeklyProgress(weeklyTaskId);

  await supabase
    .from('weekly_tasks')
    .update({
      progress,
      status: progress === 100 ? 'completed' : progress > 0 ? 'in_progress' : 'pending'
    })
    .eq('id', weeklyTaskId);

  const { data: weeklyTask } = await supabase
    .from('weekly_tasks')
    .select('monthly_task_id')
    .eq('id', weeklyTaskId)
    .maybeSingle();

  if (weeklyTask?.monthly_task_id) {
    await updateMonthlyTaskProgress(weeklyTask.monthly_task_id);
  }

  return progress;
}

export async function updateMonthlyTaskProgress(monthlyTaskId: string) {
  const progress = await calculateMonthlyProgress(monthlyTaskId);

  await supabase
    .from('monthly_tasks')
    .update({
      progress,
      status: progress === 100 ? 'completed' : progress > 0 ? 'in_progress' : 'pending'
    })
    .eq('id', monthlyTaskId);

  const { data: monthlyTask } = await supabase
    .from('monthly_tasks')
    .select('major_task_id')
    .eq('id', monthlyTaskId)
    .maybeSingle();

  if (monthlyTask?.major_task_id) {
    await updateMajorTaskProgress(monthlyTask.major_task_id);
  }

  return progress;
}

export async function updateMajorTaskProgress(majorTaskId: string) {
  const progress = await calculateMajorTaskProgress(majorTaskId);

  await supabase
    .from('major_tasks')
    .update({
      progress,
      status: progress === 100 ? 'completed' : progress > 0 ? 'in_progress' : 'pending'
    })
    .eq('id', majorTaskId);

  const { data: majorTask } = await supabase
    .from('major_tasks')
    .select('goal_id')
    .eq('id', majorTaskId)
    .maybeSingle();

  if (majorTask?.goal_id) {
    await updateGoalProgress(majorTask.goal_id);
  }

  return progress;
}

export async function updateGoalProgress(goalId: string) {
  const progress = await calculateGoalProgress(goalId);

  await supabase
    .from('annual_goals')
    .update({ progress })
    .eq('id', goalId);

  const { data: goal } = await supabase
    .from('annual_goals')
    .select('service_id')
    .eq('id', goalId)
    .maybeSingle();

  if (goal?.service_id) {
    await updateServiceProgress(goal.service_id);
  }

  return progress;
}

export async function updateServiceProgress(serviceId: string) {
  const progress = await calculateServiceProgress(serviceId);

  await supabase
    .from('contract_services')
    .update({ progress })
    .eq('id', serviceId);

  const { data: service } = await supabase
    .from('contract_services')
    .select('contract_id')
    .eq('id', serviceId)
    .maybeSingle();

  if (service?.contract_id) {
    await updateContractProgress(service.contract_id);
  }

  return progress;
}

export async function updateContractProgress(contractId: string) {
  const progress = await calculateContractProgress(contractId);

  const { data: contract } = await supabase
    .from('contracts')
    .select('total_value')
    .eq('id', contractId)
    .maybeSingle();

  const amountDue = contract ? (contract.total_value * progress / 100) : 0;

  await supabase
    .from('contracts')
    .update({
      progress,
      amount_due: amountDue,
      status: progress === 100 ? 'completed' : 'active'
    })
    .eq('id', contractId);

  return { progress, amountDue };
}

export async function updateSubtaskProgress(subtaskId: string, newProgress: number) {
  await supabase
    .from('subtasks')
    .update({
      progress: newProgress,
      status: newProgress === 100 ? 'completed' : newProgress > 0 ? 'in_progress' : 'pending',
      completed_at: newProgress === 100 ? new Date().toISOString() : null
    })
    .eq('id', subtaskId);

  const { data: subtask } = await supabase
    .from('subtasks')
    .select('weekly_task_id')
    .eq('id', subtaskId)
    .maybeSingle();

  if (subtask?.weekly_task_id) {
    await updateWeeklyTaskProgress(subtask.weekly_task_id);
  }
}
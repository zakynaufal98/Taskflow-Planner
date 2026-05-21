import { supabase } from '../lib/supabaseClient';
import { applyOverduePenalty, handleTaskCompleted, reverseTaskPoints } from './gamificationService';
import { calculateChecklistProgress } from '../utils/calculateProgress';
import { getCurrentMonth, getCurrentYear, getWeekRange, isPastDue, toISODate } from '../utils/dateHelpers';
import { PERSONAL_WORKSPACE_ID } from './workspaceService';

const taskWriteFields = [
  'title',
  'description',
  'task_type',
  'start_date',
  'due_date',
  'target_month',
  'target_year',
  'priority',
  'category',
  'status',
  'progress',
  'progress_note',
  'completed_at',
  'points_awarded'
];

function pickTaskPayload(payload) {
  return taskWriteFields.reduce((result, key) => {
    if (Object.prototype.hasOwnProperty.call(payload, key)) {
      result[key] = payload[key];
    }
    return result;
  }, {});
}

export async function fetchTasks(userId, filters = {}) {
  let query = supabase.from('tasks').select('*, task_checklists(*)').order('due_date', { ascending: true });
  const legacyMode = Boolean(filters.__legacyMode);

  if (legacyMode) {
    query = query.eq('user_id', userId);
  } else if (filters.workspaceId && filters.workspaceId !== PERSONAL_WORKSPACE_ID) {
    query = query.eq('workspace_id', filters.workspaceId);
  } else {
    query = query.eq('user_id', userId).is('workspace_id', null);
  }

  if (!legacyMode && filters.assignee === 'me') query = query.eq('assignee_id', userId);
  if (!legacyMode && filters.assigneeId) query = query.eq('assignee_id', filters.assigneeId);

  if (filters.type) query = query.eq('task_type', filters.type);
  if (filters.status) query = query.eq('status', filters.status);
  if (filters.priority) query = query.eq('priority', filters.priority);
  if (filters.category) query = query.eq('category', filters.category);
  if (filters.date) query = query.or(`start_date.eq.${filters.date},due_date.eq.${filters.date}`);
  if (filters.weekStart && filters.weekEnd) {
    query = query.or(`start_date.gte.${filters.weekStart},due_date.gte.${filters.weekStart}`);
    query = query.or(`start_date.lte.${filters.weekEnd},due_date.lte.${filters.weekEnd}`);
  }
  if (filters.month && filters.year) {
    query = query.or(`target_month.eq.${filters.month},due_date.gte.${filters.year}-${String(filters.month).padStart(2, '0')}-01`);
  }
  if (filters.year && !filters.month) query = query.or(`target_year.eq.${filters.year},due_date.gte.${filters.year}-01-01`);

  const { data, error } = await query;
  if (error) {
    if (error.code === '42703' && !legacyMode) {
      if (filters.workspaceId && filters.workspaceId !== PERSONAL_WORKSPACE_ID) return [];
      return fetchTasks(userId, { ...filters, __legacyMode: true });
    }
    throw error;
  }

  let tasks = data || [];
  if (filters.search) {
    const search = filters.search.toLowerCase();
    tasks = tasks.filter((task) => `${task.title} ${task.description || ''}`.toLowerCase().includes(search));
  }

  if (filters.month && filters.year) {
    tasks = tasks.filter((task) => {
      const due = task.due_date ? new Date(task.due_date) : null;
      return (task.target_month === Number(filters.month) && task.target_year === Number(filters.year)) || (due && due.getMonth() + 1 === Number(filters.month) && due.getFullYear() === Number(filters.year));
    });
  }

  if (filters.year && !filters.month) {
    tasks = tasks.filter((task) => {
      const due = task.due_date ? new Date(task.due_date) : null;
      return task.target_year === Number(filters.year) || (due && due.getFullYear() === Number(filters.year));
    });
  }

  return tasks;
}

export async function fetchDashboardData(userId, filters = {}) {
  const [tasks, pointsResult, achievementsResult] = await Promise.all([
    fetchTasks(userId, filters),
    supabase.from('user_points').select('*').eq('user_id', userId).maybeSingle(),
    supabase
      .from('user_achievements')
      .select('*, achievements(*)')
      .eq('user_id', userId)
      .eq('is_unlocked', true)
      .order('unlocked_at', { ascending: false })
      .limit(3)
  ]);

  if (pointsResult.error) throw pointsResult.error;
  if (achievementsResult.error) throw achievementsResult.error;

  return {
    tasks,
    points: pointsResult.data,
    achievements: achievementsResult.data || []
  };
}

export async function getTask(userId, taskId) {
  const { data, error } = await supabase
    .from('tasks')
    .select('*, task_checklists(*)')
    .eq('id', taskId)
    .single();
  if (error) throw error;
  return data;
}

export async function createTask(userId, payload) {
  const { workspace_id, assignee_id, visibility } = payload;
  const taskPayload = pickTaskPayload(payload);
  const workspacePayload = workspace_id && workspace_id !== PERSONAL_WORKSPACE_ID
    ? {
        workspace_id,
        assignee_id: assignee_id || null,
        visibility: visibility || 'team'
      }
    : {};

  const { data, error } = await supabase
    .from('tasks')
    .insert({ ...taskPayload, ...workspacePayload, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateTask(userId, taskId, payload) {
  const { workspace_id, assignee_id, visibility } = payload;
  const taskPayload = pickTaskPayload(payload);
  const workspacePayload = Object.prototype.hasOwnProperty.call(payload, 'workspace_id')
    ? workspace_id && workspace_id !== PERSONAL_WORKSPACE_ID
      ? {
          workspace_id,
          assignee_id: assignee_id || null,
          visibility: visibility || 'team'
        }
      : {
          workspace_id: null,
          assignee_id: null,
          visibility: 'private'
        }
    : {};

  const updatePayload = { ...taskPayload, ...workspacePayload, updated_at: new Date().toISOString() };
  const { data, error } = await supabase
    .from('tasks')
    .update(updatePayload)
    .eq('id', taskId)
    .select()
    .single();
  if (error?.code === '42703' && Object.keys(workspacePayload).length) {
    const { data: retryData, error: retryError } = await supabase
      .from('tasks')
      .update({ ...taskPayload, updated_at: new Date().toISOString() })
      .eq('id', taskId)
      .select()
      .single();
    if (retryError) throw retryError;
    return retryData;
  }
  if (error) throw error;
  return data;
}

export async function deleteTask(userId, taskId) {
  const { error } = await supabase.from('tasks').delete().eq('id', taskId);
  if (error) throw error;
}

export async function setTaskCompleted(userId, task, completed) {
  if (completed) {
    const completedAt = new Date().toISOString();
    const { data, error } = await supabase
      .from('tasks')
      .update({
        status: 'completed',
        progress: 100,
        completed_at: completedAt,
        points_awarded: true,
        updated_at: completedAt
      })
      .eq('id', task.id)
      .select('*, task_checklists(*)')
      .single();
    if (error) throw error;
    const unlocked = await handleTaskCompleted(userId, { ...task, completed_at: completedAt }, task.task_checklists || []);
    return { task: data, unlocked };
  }

  await reverseTaskPoints(userId, task.id);
  const { data, error } = await supabase
    .from('tasks')
    .update({
      status: 'in_progress',
      completed_at: null,
      points_awarded: false,
      updated_at: new Date().toISOString()
    })
    .eq('id', task.id)
    .select('*, task_checklists(*)')
    .single();
  if (error) throw error;
  return { task: data, unlocked: [] };
}

export async function addChecklist(userId, taskId, title) {
  const { data, error } = await supabase
    .from('task_checklists')
    .insert({ user_id: userId, task_id: taskId, title })
    .select()
    .single();
  if (error) throw error;
  await syncTaskProgressFromChecklist(userId, taskId);
  return data;
}

export async function updateChecklist(userId, checklistId, payload) {
  const completedAt = payload.is_completed ? new Date().toISOString() : null;
  const { data, error } = await supabase
    .from('task_checklists')
    .update({ ...payload, completed_at: completedAt, updated_at: new Date().toISOString() })
    .eq('id', checklistId)
    .select()
    .single();
  if (error) throw error;
  await syncTaskProgressFromChecklist(userId, data.task_id);
  return data;
}

export async function deleteChecklist(userId, checklistId, taskId) {
  const { error } = await supabase.from('task_checklists').delete().eq('id', checklistId);
  if (error) throw error;
  await syncTaskProgressFromChecklist(userId, taskId);
}

export async function syncTaskProgressFromChecklist(userId, taskId) {
  const task = await getTask(userId, taskId);
  const progress = calculateChecklistProgress(task.task_checklists || []);
  if (progress === null) return task;

  const status = progress === 100 ? 'completed' : task.status === 'completed' ? 'in_progress' : task.status;
  const payload = {
    progress,
    status,
    completed_at: progress === 100 ? new Date().toISOString() : null,
    updated_at: new Date().toISOString()
  };

  const updated = await updateTask(userId, taskId, payload);
  if (progress === 100 && !task.points_awarded) {
    await setTaskCompleted(userId, { ...task, ...updated }, true);
  }
  return updated;
}

export async function markOverdueTasks(userId, filters = {}) {
  const tasks = await fetchTasks(userId, filters);
  const overdueTasks = tasks.filter(isPastDue);

  await Promise.all(
    overdueTasks.map(async (task) => {
      await updateTask(userId, task.id, { status: 'overdue' });
      await applyOverduePenalty(userId, task.id);
    })
  );

  return overdueTasks.length;
}

export function defaultTaskValues(prefill = {}) {
  const today = toISODate();
  return {
    title: '',
    description: '',
    task_type: prefill.task_type || 'daily',
    start_date: prefill.start_date || today,
    due_date: prefill.due_date || today,
    target_month: prefill.target_month || getCurrentMonth(),
    target_year: prefill.target_year || getCurrentYear(),
    priority: 'medium',
    category: 'pekerjaan',
    status: 'not_started',
    progress: 0,
    progress_note: '',
    visibility: prefill.workspace_id && prefill.workspace_id !== PERSONAL_WORKSPACE_ID ? 'team' : 'private',
    workspace_id: prefill.workspace_id || PERSONAL_WORKSPACE_ID,
    assignee_id: prefill.assignee_id || '',
    ...prefill
  };
}

export function currentWeekFilter(date) {
  const range = getWeekRange(date);
  return { weekStart: range.start, weekEnd: range.end };
}

export function calculateChecklistProgress(checklists = []) {
  const safeChecklists = Array.isArray(checklists) ? checklists : [];
  if (!safeChecklists.length) return null;
  const completed = safeChecklists.filter((item) => item.is_completed).length;
  return Math.round((completed / safeChecklists.length) * 100);
}

export function getCompletionStats(tasks = []) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const total = safeTasks.length;
  const completed = safeTasks.filter((task) => task.status === 'completed').length;
  const inProgress = safeTasks.filter((task) => task.status === 'in_progress').length;
  const paused = safeTasks.filter((task) => task.status === 'paused').length;
  const overdue = safeTasks.filter((task) => task.status === 'overdue').length;
  const notStarted = safeTasks.filter((task) => task.status === 'not_started').length;
  const progress = total ? Math.round((completed / total) * 100) : 0;

  return { total, completed, inProgress, paused, overdue, notStarted, progress };
}

export function averageProgress(tasks = []) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  if (!safeTasks.length) return 0;
  return Math.round(safeTasks.reduce((sum, task) => sum + Number(task.progress || 0), 0) / safeTasks.length);
}

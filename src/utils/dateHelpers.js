import { MONTHS } from '../data/constants';

export function toISODate(date = new Date()) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function formatDate(date) {
  if (!date) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(new Date(date));
}

export function getCurrentMonth() {
  return new Date().getMonth() + 1;
}

export function getCurrentYear() {
  return new Date().getFullYear();
}

export function getMonthName(month) {
  return MONTHS[Math.max(Number(month || 1) - 1, 0)] || MONTHS[0];
}

export function getWeekRange(date = new Date()) {
  const current = new Date(date);
  const day = current.getDay() || 7;
  const start = new Date(current);
  start.setDate(current.getDate() - day + 1);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return { start: toISODate(start), end: toISODate(end) };
}

export function isBeforeOrSame(dateA, dateB) {
  if (!dateA || !dateB) return false;
  return new Date(dateA).setHours(0, 0, 0, 0) <= new Date(dateB).setHours(0, 0, 0, 0);
}

export function isPastDue(task) {
  if (!task?.due_date || task.status === 'completed') return false;
  return new Date(task.due_date).setHours(23, 59, 59, 999) < Date.now();
}

export function sameDate(dateA, dateB) {
  return toISODate(new Date(dateA)) === toISODate(new Date(dateB));
}

export function groupTasksByDay(tasks = []) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  return safeTasks.reduce((acc, task) => {
    const key = task.start_date || task.due_date || toISODate();
    acc[key] = acc[key] || [];
    acc[key].push(task);
    return acc;
  }, {});
}

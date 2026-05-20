import { ACHIEVEMENT_DEFINITIONS, POINTS_BY_PRIORITY } from '../data/constants';
import { supabase } from '../lib/supabaseClient';
import { getLevelInfo } from '../utils/calculateLevel';
import { getCompletionStats } from '../utils/calculateProgress';
import { getCurrentMonth, getCurrentYear, isBeforeOrSame, toISODate } from '../utils/dateHelpers';

export async function ensureUserPoints(userId) {
  const { data, error } = await supabase
    .from('user_points')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  if (data) return data;

  const { data: created, error: createError } = await supabase
    .from('user_points')
    .insert({ user_id: userId })
    .select()
    .single();

  if (createError) throw createError;
  return created;
}

export async function getUserPoints(userId) {
  return ensureUserPoints(userId);
}

export async function addPoints(userId, points, reason, taskId = null) {
  const current = await ensureUserPoints(userId);
  const totalPoints = Math.max(Number(current.total_points || 0) + Number(points || 0), 0);
  const level = getLevelInfo(totalPoints).current.level;

  const { error: logError } = await supabase.from('point_logs').insert({
    user_id: userId,
    task_id: taskId,
    points,
    reason
  });
  if (logError) throw logError;

  const { data, error } = await supabase
    .from('user_points')
    .update({ total_points: totalPoints, level, updated_at: new Date().toISOString() })
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function reverseTaskPoints(userId, taskId) {
  const { data: logs, error } = await supabase
    .from('point_logs')
    .select('points')
    .eq('user_id', userId)
    .eq('task_id', taskId);
  if (error) throw error;

  const total = (logs || []).reduce((sum, log) => sum + Number(log.points || 0), 0);
  if (total > 0) {
    await addPoints(userId, -total, 'task_reopened_adjustment', taskId);
  }
}

export function calculateCompletionPoints(task, checklists = []) {
  let points = POINTS_BY_PRIORITY[task.priority] || POINTS_BY_PRIORITY.medium;
  if (task.due_date && isBeforeOrSame(task.completed_at || new Date(), task.due_date)) points += 5;
  if (checklists.length && checklists.every((item) => item.is_completed)) points += 10;
  return points;
}

export async function updateStreaks(userId) {
  const today = toISODate();
  const current = await ensureUserPoints(userId);
  const lastActive = current.last_active_date;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayISO = toISODate(yesterday);

  let dailyStreak = Number(current.current_daily_streak || 0);
  if (lastActive !== today) {
    dailyStreak = lastActive === yesterdayISO ? dailyStreak + 1 : 1;
  }

  const longest = Math.max(Number(current.longest_daily_streak || 0), dailyStreak);

  const { data, error } = await supabase
    .from('user_points')
    .update({
      current_daily_streak: dailyStreak,
      longest_daily_streak: longest,
      last_active_date: today,
      updated_at: new Date().toISOString()
    })
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

async function awardTaskCompletionBonuses(userId) {
  const today = toISODate();
  const month = getCurrentMonth();
  const year = getCurrentYear();

  const { data: todayTasks } = await supabase
    .from('tasks')
    .select('id,status')
    .eq('user_id', userId)
    .or(`start_date.eq.${today},due_date.eq.${today}`);

  if (todayTasks?.length && todayTasks.every((task) => task.status === 'completed')) {
    const { data: logs } = await supabase
      .from('point_logs')
      .select('id')
      .eq('user_id', userId)
      .eq('reason', `bonus_all_today_${today}`)
      .limit(1);
    if (!logs?.length) await addPoints(userId, 15, `bonus_all_today_${today}`);
  }

  const { data: monthTasks } = await supabase
    .from('tasks')
    .select('id,status,target_month,target_year,due_date')
    .eq('user_id', userId)
    .or(`target_month.eq.${month},due_date.gte.${year}-${String(month).padStart(2, '0')}-01`);

  const sameMonthTasks = (monthTasks || []).filter((task) => {
    const due = task.due_date ? new Date(task.due_date) : null;
    return (task.target_month === month && task.target_year === year) || (due && due.getMonth() + 1 === month && due.getFullYear() === year);
  });

  if (sameMonthTasks.length && sameMonthTasks.every((task) => task.status === 'completed')) {
    const reason = `bonus_all_month_${year}_${month}`;
    const { data: logs } = await supabase.from('point_logs').select('id').eq('user_id', userId).eq('reason', reason).limit(1);
    if (!logs?.length) await addPoints(userId, 50, reason);
  }
}

export async function handleTaskCompleted(userId, task, checklists = []) {
  if (!task.points_awarded) {
    const points = calculateCompletionPoints(task, checklists);
    await addPoints(userId, points, 'task_completed', task.id);
  }

  await updateStreaks(userId);
  await awardTaskCompletionBonuses(userId);
  return evaluateAchievements(userId);
}

export async function applyOverduePenalty(userId, taskId) {
  const reason = `overdue_penalty_${taskId}`;
  const { data } = await supabase.from('point_logs').select('id').eq('user_id', userId).eq('reason', reason).limit(1);
  if (!data?.length) await addPoints(userId, -5, reason, taskId);
}

export async function getAchievements(userId) {
  const { data: achievements, error } = await supabase.from('achievements').select('*').order('created_at');
  if (error) throw error;

  const { data: userAchievements, error: userError } = await supabase
    .from('user_achievements')
    .select('*')
    .eq('user_id', userId);
  if (userError) throw userError;

  return (achievements || []).map((achievement) => ({
    ...achievement,
    userAchievement: userAchievements?.find((item) => item.achievement_id === achievement.id)
  }));
}

function longestCreatedTaskStreak(tasks = []) {
  const dates = [...new Set(tasks.map((task) => toISODate(new Date(task.created_at))))].sort();
  let best = 0;
  let current = 0;
  let previous = null;

  dates.forEach((date) => {
    const currentDate = new Date(date);
    if (!previous) current = 1;
    else {
      const diff = (currentDate - previous) / 86400000;
      current = diff === 1 ? current + 1 : 1;
    }
    best = Math.max(best, current);
    previous = currentDate;
  });

  return best;
}

function buildAchievementProgress({ tasks, checklists, points }) {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  const completedTasks = tasks.filter((task) => task.status === 'completed');
  const monthlyTasks = tasks.filter((task) => {
    const due = task.due_date ? new Date(task.due_date) : null;
    return (task.target_month === month && task.target_year === year) || (due && due.getMonth() + 1 === month && due.getFullYear() === year);
  });
  const yearlyTasks = tasks.filter((task) => task.target_year === year || (task.due_date && new Date(task.due_date).getFullYear() === year));
  const monthlyStats = getCompletionStats(monthlyTasks);
  const yearlyStats = getCompletionStats(yearlyTasks);
  const today = toISODate();
  const todayTasks = tasks.filter((task) => task.start_date === today || task.due_date === today);
  const beforeDeadline = completedTasks.filter((task) => task.due_date && task.completed_at && isBeforeOrSame(task.completed_at, task.due_date));
  const noDelay = monthlyTasks.length > 0 && monthlyTasks.every((task) => task.status !== 'overdue') ? 1 : 0;

  return {
    first_step: completedTasks.length,
    daily_finisher: todayTasks.length > 0 && todayTasks.every((task) => task.status === 'completed') ? 1 : 0,
    weekly_warrior: points.current_daily_streak || 0,
    monthly_hero: monthlyStats.progress,
    consistent_planner: longestCreatedTaskStreak(tasks),
    deadline_master: beforeDeadline.length,
    no_delay: noDelay,
    focus_mode: completedTasks.filter((task) => task.priority === 'high').length,
    checklist_master: checklists.filter((item) => item.is_completed).length,
    annual_champion: yearlyStats.progress
  };
}

export async function evaluateAchievements(userId) {
  const [points, tasksResult, checklistResult, achievementResult, userAchievementResult] = await Promise.all([
    ensureUserPoints(userId),
    supabase.from('tasks').select('*').eq('user_id', userId),
    supabase.from('task_checklists').select('*').eq('user_id', userId),
    supabase.from('achievements').select('*'),
    supabase.from('user_achievements').select('*').eq('user_id', userId)
  ]);

  if (tasksResult.error) throw tasksResult.error;
  if (checklistResult.error) throw checklistResult.error;
  if (achievementResult.error) throw achievementResult.error;
  if (userAchievementResult.error) throw userAchievementResult.error;

  const defaultByCode = Object.fromEntries(ACHIEVEMENT_DEFINITIONS.map((item) => [item.code, item]));
  const achievements = achievementResult.data || [];
  const existing = userAchievementResult.data || [];
  const progressMap = buildAchievementProgress({
    tasks: tasksResult.data || [],
    checklists: checklistResult.data || [],
    points
  });

  const unlocked = [];

  for (const achievement of achievements) {
    const progress = Math.min(progressMap[achievement.code] || 0, achievement.required_value || 1);
    const current = existing.find((item) => item.achievement_id === achievement.id);
    const isUnlocked = progress >= Number(achievement.required_value || 1);
    const payload = {
      user_id: userId,
      achievement_id: achievement.id,
      progress,
      is_unlocked: current?.is_unlocked || isUnlocked,
      unlocked_at: current?.unlocked_at || (isUnlocked ? new Date().toISOString() : null)
    };

    if (current) {
      await supabase.from('user_achievements').update(payload).eq('id', current.id);
    } else {
      await supabase.from('user_achievements').insert(payload);
    }

    if (isUnlocked && !current?.is_unlocked) {
      const reward = achievement.points_reward ?? defaultByCode[achievement.code]?.points_reward ?? 0;
      if (reward) await addPoints(userId, reward, `achievement_${achievement.code}`);
      unlocked.push({ ...achievement, progress });
    }
  }

  return unlocked;
}

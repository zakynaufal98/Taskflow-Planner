import {
  Award,
  BadgeCheck,
  CalendarCheck,
  Flame,
  Medal,
  ShieldCheck,
  Star,
  Target,
  Trophy,
  Zap
} from 'lucide-react';

export const TASK_TYPES = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
  { value: 'custom', label: 'Custom' }
];

export const PRIORITIES = [
  { value: 'low', label: 'Rendah', color: 'border border-line bg-surface2 text-textMuted' },
  { value: 'medium', label: 'Sedang', color: 'border border-line bg-surface2 text-textMuted' },
  { value: 'high', label: 'Tinggi', color: 'border border-danger/40 bg-danger/10 text-red-200' }
];

export const CATEGORIES = [
  { value: 'pekerjaan', label: 'Pekerjaan' },
  { value: 'pribadi', label: 'Pribadi' },
  { value: 'belajar', label: 'Belajar' },
  { value: 'proyek', label: 'Proyek' },
  { value: 'lainnya', label: 'Lainnya' }
];

export const STATUSES = [
  { value: 'not_started', label: 'Belum Mulai', bg: '#18191A', text: '#8A8F98' },
  { value: 'in_progress', label: 'Berjalan', bg: '#161A2E', text: '#AAB1FF' },
  { value: 'completed', label: 'Selesai', bg: '#102016', text: '#7EE19A' },
  { value: 'paused', label: 'Tertunda', bg: '#201B10', text: '#E6C679' },
  { value: 'overdue', label: 'Terlambat', bg: '#241215', text: '#FF9AA5' }
];

export const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember'
];

export const POINTS_BY_PRIORITY = {
  low: 5,
  medium: 10,
  high: 20
};

export const LEVELS = [
  { level: 1, name: 'Beginner', points: 0 },
  { level: 2, name: 'Starter', points: 100 },
  { level: 3, name: 'Productive', points: 300 },
  { level: 4, name: 'Focused', points: 600 },
  { level: 5, name: 'Achiever', points: 1000 },
  { level: 6, name: 'Master Planner', points: 1500 },
  { level: 7, name: 'Productivity Hero', points: 2500 },
  { level: 8, name: 'Annual Champion', points: 5000 }
];

export const ACHIEVEMENT_DEFINITIONS = [
  {
    code: 'first_step',
    name: 'First Step',
    description: 'Menyelesaikan task pertama.',
    icon: 'star',
    required_value: 1,
    points_reward: 10
  },
  {
    code: 'daily_finisher',
    name: 'Daily Finisher',
    description: 'Menyelesaikan semua task hari ini.',
    icon: 'calendar-check',
    required_value: 1,
    points_reward: 20
  },
  {
    code: 'weekly_warrior',
    name: 'Weekly Warrior',
    description: 'Menyelesaikan task selama 7 hari berturut-turut.',
    icon: 'flame',
    required_value: 7,
    points_reward: 50
  },
  {
    code: 'monthly_hero',
    name: 'Monthly Hero',
    description: 'Progress bulanan mencapai 100%.',
    icon: 'trophy',
    required_value: 100,
    points_reward: 100
  },
  {
    code: 'consistent_planner',
    name: 'Consistent Planner',
    description: 'Membuat task selama 30 hari berturut-turut.',
    icon: 'badge-check',
    required_value: 30,
    points_reward: 100
  },
  {
    code: 'deadline_master',
    name: 'Deadline Master',
    description: 'Menyelesaikan 10 task sebelum deadline.',
    icon: 'target',
    required_value: 10,
    points_reward: 75
  },
  {
    code: 'no_delay',
    name: 'No Delay',
    description: 'Tidak ada task terlambat dalam 1 bulan.',
    icon: 'shield-check',
    required_value: 1,
    points_reward: 75
  },
  {
    code: 'focus_mode',
    name: 'Focus Mode',
    description: 'Menyelesaikan 5 task prioritas tinggi.',
    icon: 'zap',
    required_value: 5,
    points_reward: 50
  },
  {
    code: 'checklist_master',
    name: 'Checklist Master',
    description: 'Menyelesaikan 50 checklist.',
    icon: 'medal',
    required_value: 50,
    points_reward: 75
  },
  {
    code: 'annual_champion',
    name: 'Annual Champion',
    description: 'Progress tahunan mencapai 100%.',
    icon: 'award',
    required_value: 100,
    points_reward: 200
  }
];

export const achievementIcons = {
  star: Star,
  'calendar-check': CalendarCheck,
  flame: Flame,
  trophy: Trophy,
  'badge-check': BadgeCheck,
  target: Target,
  'shield-check': ShieldCheck,
  zap: Zap,
  medal: Medal,
  award: Award
};

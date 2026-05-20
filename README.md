# TaskFlow Planner

TaskFlow Planner adalah aplikasi planner modern berbasis Vite React, Tailwind CSS, Supabase, React Router DOM, dan Lucide React.

## Menjalankan Project

1. Install dependency:
   ```bash
   npm install
   ```
2. Salin `.env.example` menjadi `.env`, lalu isi:
   ```bash
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```
3. Jalankan SQL di `supabase/schema.sql` melalui Supabase SQL Editor.
4. Jalankan aplikasi:
   ```bash
   npm run dev
   ```

## Fitur Utama

- Supabase Auth login/register/logout
- Protected route untuk seluruh halaman aplikasi
- Daily, weekly, monthly, annual, dan custom task
- Checklist task dengan kalkulasi progress otomatis
- Dashboard produktivitas
- Gamification: poin, level, streak, achievement, badge
- Progress report
- Profile dan settings
- Responsive sidebar desktop dan bottom navigation mobile
"# Taskflow-Planner" 

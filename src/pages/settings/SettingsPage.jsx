import { Bell, ShieldCheck } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="rounded-xl border border-line bg-cardBg p-5 ">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Bell size={22} /></div>
          <div>
            <h2 className="font-bold text-textPrimary">Notification</h2>
            <p className="text-sm text-textSecondary">Achievement toast aktif di dalam aplikasi.</p>
          </div>
        </div>
        <label className="mt-5 flex items-center justify-between rounded-xl bg-surface2 p-4">
          <span className="text-sm font-semibold text-textPrimary">Achievement notification</span>
          <input type="checkbox" defaultChecked className="h-5 w-5 accent-primary" />
        </label>
      </section>
      <section className="rounded-xl border border-line bg-cardBg p-5 ">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-success/10 text-success"><ShieldCheck size={22} /></div>
          <div>
            <h2 className="font-bold text-textPrimary">Data Security</h2>
            <p className="text-sm text-textSecondary">RLS Supabase membatasi data berdasarkan user_id.</p>
          </div>
        </div>
        <div className="mt-5 rounded-xl bg-surface2 p-4 text-sm leading-6 text-textSecondary">
          Jalankan `supabase/schema.sql` untuk mengaktifkan table, policies, trigger profile, dan default achievement.
        </div>
      </section>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { supabase } from '../../lib/supabaseClient';
import { ErrorText, PageLoader } from '../dashboard/DashboardPage';

export default function ProfilePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle().then(({ data, error: profileError }) => {
      if (profileError) setError(profileError.message);
      setProfile(data || { id: user.id, full_name: '', avatar_url: '' });
      setLoading(false);
    });
  }, [user.id]);

  const save = async (event) => {
    event.preventDefault();
    const { error: saveError } = await supabase
      .from('profiles')
      .upsert({ ...profile, id: user.id, updated_at: new Date().toISOString() })
      .eq('id', user.id);
    if (saveError) setError(saveError.message);
    else showToast({ title: 'Profil diperbarui', message: 'Perubahan profil sudah disimpan.' });
  };

  if (loading) return <PageLoader />;
  if (error) return <ErrorText error={error} />;

  return (
    <form onSubmit={save} className="max-w-2xl rounded-xl border border-line bg-cardBg p-5 card-top-highlight">
      <h2 className="text-xl font-bold text-textPrimary">Profile</h2>
      <p className="mt-1 text-sm text-textSecondary">{user.email}</p>
      <div className="mt-6 space-y-4">
        <Field label="Nama Lengkap" value={profile.full_name || ''} onChange={(value) => setProfile({ ...profile, full_name: value })} />
        <Field label="Avatar URL" value={profile.avatar_url || ''} onChange={(value) => setProfile({ ...profile, avatar_url: value })} />
      </div>
      <button className="mt-6 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primaryHover">Simpan Profil</button>
    </form>
  );
}

function Field({ label, value, onChange }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-textPrimary">{label}</span>
      <input value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-md border border-line bg-surface2 px-3 py-2.5 text-sm text-textPrimary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
    </label>
  );
}

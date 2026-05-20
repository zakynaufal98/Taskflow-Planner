import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, LogOut, Save, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { supabase } from '../../lib/supabaseClient';

const inputClass = 'w-full rounded-md border border-line bg-surface2 px-3 py-2 text-sm text-textPrimary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20';

export default function ProfileDropdown() {
  const { signOut, user } = useAuth();
  const { showToast } = useToast();
  const rootRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState({ full_name: '', avatar_url: '' });
  const [saving, setSaving] = useState(false);

  const displayName = useMemo(() => {
    return profile.full_name?.trim() || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Profile';
  }, [profile.full_name, user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    supabase.from('profiles').select('full_name, avatar_url').eq('id', user.id).maybeSingle().then(({ data }) => {
      if (!active) return;
      setProfile({
        full_name: data?.full_name || user.user_metadata?.full_name || '',
        avatar_url: data?.avatar_url || ''
      });
    });
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  const update = (key, value) => setProfile((current) => ({ ...current, [key]: value }));

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          full_name: profile.full_name.trim(),
          avatar_url: profile.avatar_url.trim() || null,
          updated_at: new Date().toISOString()
        });
      if (error) throw error;
      showToast({ title: 'Profil diperbarui', message: 'Nama dan foto profil sudah disimpan.' });
    } catch (error) {
      showToast({ title: 'Gagal menyimpan profil', message: error.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="inline-flex items-center gap-2 rounded-md border border-line bg-cardBg py-1 pl-1 pr-2 text-sm text-textSecondary transition-colors hover:bg-surface2 hover:text-textPrimary"
      >
        <Avatar name={displayName} src={profile.avatar_url} />
        <span className="hidden max-w-[110px] truncate font-medium sm:inline">{displayName}</span>
        <ChevronDown size={14} className="text-textSecondary" />
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-md border border-line bg-cardBg shadow-soft">
          <div className="border-b border-line p-4">
            <div className="flex items-center gap-3">
              <Avatar name={displayName} src={profile.avatar_url} large />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-textPrimary">{displayName}</p>
                <p className="truncate text-xs text-textSecondary">{user?.email}</p>
              </div>
            </div>
          </div>

          <form onSubmit={saveProfile} className="space-y-3 p-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-textSecondary">Nama</span>
              <input value={profile.full_name} onChange={(event) => update('full_name', event.target.value)} className={inputClass} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-textSecondary">Foto URL</span>
              <input value={profile.avatar_url || ''} onChange={(event) => update('avatar_url', event.target.value)} className={inputClass} placeholder="https://..." />
            </label>
            <button
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-primaryHover disabled:opacity-60"
            >
              <Save size={15} />
              {saving ? 'Menyimpan...' : 'Simpan Profil'}
            </button>
          </form>

          <div className="border-t border-line p-2">
            <Link
              to="/profile"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-md px-2.5 py-2 text-sm text-textSecondary hover:bg-surface2 hover:text-textPrimary"
            >
              <UserRound size={15} />
              Buka halaman profil
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-sm text-textSecondary hover:bg-surface2 hover:text-danger"
            >
              <LogOut size={15} />
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Avatar({ name, src, large = false }) {
  const size = large ? 'h-11 w-11 text-sm' : 'h-8 w-8 text-xs';
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('') || 'TF';

  if (src) {
    return <img src={src} alt={name} className={`${size} shrink-0 rounded-md object-cover`} />;
  }

  return (
    <span className={`${size} flex shrink-0 items-center justify-center rounded-md bg-primary/15 font-semibold text-primary`}>
      {initials}
    </span>
  );
}

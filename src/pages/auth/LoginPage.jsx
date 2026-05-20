import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { CheckSquare, CheckCircle, Zap, Trophy } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const { signIn, user, isSupabaseConfigured } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { error: authError } = await signIn(email, password);
      if (authError) throw authError;
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Masuk ke TaskFlow" subtitle="Kelola task harian sampai target tahunan dalam satu tempat.">
      {!isSupabaseConfigured && <Alert message="Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di .env terlebih dahulu." />}
      <form onSubmit={submit} className="space-y-4">
        <Input label="Email" type="email" value={email} onChange={setEmail} />
        <Input label="Password" type="password" value={password} onChange={setPassword} />
        {error && <Alert message={error} />}
        <button
          disabled={loading}
          className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primaryHover disabled:opacity-60"
        >
          {loading ? 'Memproses...' : 'Login'}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-textSecondary">
        Belum punya akun?{' '}
        <Link to="/register" className="font-medium text-primary hover:text-primaryHover">
          Register
        </Link>
      </p>
    </AuthShell>
  );
}

export function AuthShell({ title, subtitle, children }) {
  const features = [
    { icon: CheckCircle, label: 'Daily, Weekly & Annual Task Tracker', color: 'text-success' },
    { icon: Zap, label: 'Progress Report dengan Chart & Statistik', color: 'text-primary' },
    { icon: Trophy, label: 'Level, Streak & Achievement System', color: 'text-gold' }
  ];

  return (
    <div className="grid min-h-screen bg-appBg lg:grid-cols-[1fr_460px]">
      {/* Left panel — hero */}
      <section className="relative hidden overflow-hidden border-r border-line bg-cardBg lg:flex lg:flex-col">
        {/* Brand */}
        <div className="relative z-10 flex items-center gap-2.5 px-10 pt-9">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-white">
            <CheckSquare size={14} />
          </span>
          <span className="text-sm font-semibold text-textPrimary">TaskFlow Planner</span>
        </div>

        {/* Hero copy */}
        <div className="relative z-10 flex flex-1 flex-col justify-end px-10 pb-8">
          <p className="mb-3 text-[11px] font-medium uppercase tracking-eyebrow text-textSecondary">
            Produktivitas Terstruktur
          </p>
          <h1 className="text-[42px] font-semibold leading-[1.08] tracking-display-lg text-textPrimary">
            Plan smarter.<br />
            Track deeper.<br />
            <span className="text-primary">Achieve more.</span>
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-textSecondary">
            Checklist, progress bar, poin, level, streak, dan achievement — semua yang kamu butuhkan untuk produktivitas yang terasa nyata.
          </p>

          <div className="mt-6 space-y-2.5">
            {features.map(({ icon: Icon, label, color }) => (
              <div key={label} className="flex items-center gap-2.5">
                <Icon size={14} className={`shrink-0 ${color}`} />
                <span className="text-sm text-textMuted">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Dashboard SVG mockup */}
        <div className="relative z-10 mx-10 mb-8 overflow-hidden rounded-xl border border-line">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-cardBg/90 via-cardBg/20 to-transparent" />
          <img src="/dashboard-mockup.svg" alt="TaskFlow Dashboard Preview" className="w-full opacity-60" />
        </div>

        <p className="absolute bottom-4 left-10 text-[11px] text-textTertiary">
          Powered by Supabase &amp; React
        </p>
      </section>

      {/* Right panel — form */}
      <section className="flex items-center justify-center bg-appBg px-6 py-10">
        <div className="w-full max-w-sm animate-fade-in-up">
          {/* Mobile brand */}
          <div className="mb-8 flex items-center justify-center gap-2.5 lg:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-white">
              <CheckSquare size={16} />
            </span>
            <span className="text-base font-bold text-textPrimary">TaskFlow Planner</span>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-semibold tracking-headline text-textPrimary">{title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-textSecondary">{subtitle}</p>
          </div>

          <div className="rounded-xl border border-line bg-cardBg p-6 card-top-highlight">
            {children}
          </div>
        </div>
      </section>
    </div>
  );
}

export function Input({ label, value, onChange, ...props }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-textSecondary">{label}</span>
      <input
        {...props}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
        className="w-full rounded-md border border-line bg-surface2 px-3 py-2.5 text-sm text-textPrimary outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
    </label>
  );
}

export function Alert({ message }) {
  return (
    <div className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-red-300">
      {message}
    </div>
  );
}

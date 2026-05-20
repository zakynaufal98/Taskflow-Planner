import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Alert, AuthShell, Input } from './LoginPage';

export default function RegisterPage() {
  const { signUp, user } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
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
      const { error: authError } = await signUp(email, password, fullName);
      if (authError) throw authError;
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Buat akun TaskFlow" subtitle="Mulai rancang task dan unlock achievement produktivitasmu.">
      <form onSubmit={submit} className="space-y-4">
        <Input label="Nama Lengkap" value={fullName} onChange={setFullName} />
        <Input label="Email" type="email" value={email} onChange={setEmail} />
        <Input label="Password" type="password" minLength={6} value={password} onChange={setPassword} />
        {error && <Alert message={error} />}
        <button disabled={loading} className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primaryHover disabled:opacity-60">
          {loading ? 'Memproses...' : 'Register'}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-textSecondary">
        Sudah punya akun? <Link to="/login" className="font-semibold text-primary">Login</Link>
      </p>
    </AuthShell>
  );
}

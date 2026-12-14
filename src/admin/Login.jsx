import { useState } from 'react';
import { ApiError, apiPost, setStoredToken } from './lib/api.js';

export default function Login({ onSuccess }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    setError('');
    setPending(true);
    try {
      const result = await apiPost('/admin/login', { password });
      if (result?.token) setStoredToken(result.token);
      onSuccess();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError('Wrong password.');
      } else if (err instanceof ApiError && err.reason === 'admin_not_configured') {
        setError('Admin is not configured yet. Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET in the worker.');
      } else {
        setError(err?.message || 'Login failed. Try again.');
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#050505] px-6 text-white">
      <form onSubmit={submit} className="w-full max-w-sm rounded-[20px] bg-[#101113] p-8">
        <img src="/autolander-logo-240.webp" alt="AutoLander" width="240" height="72" className="h-8 w-auto" />
        <h1 className="mt-6 text-2xl font-semibold tracking-tight">Staff console</h1>
        <p className="mt-1 text-sm leading-6 text-[#b4b4b4]">Customer health, posting activity, billing links and support tools.</p>

        <label htmlFor="admin-password" className="mt-7 block text-sm font-medium text-white">
          Password
        </label>
        <input
          id="admin-password"
          type="password"
          autoFocus
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-2 h-10 w-full rounded-full border border-[#3d4047] bg-[#050505] px-4 text-sm text-white outline-none transition focus:border-white/60"
        />

        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-[#1a1b1f] px-3 py-2 text-sm text-white">
            <span aria-hidden="true" className="mr-2 inline-block h-2 w-2 rounded-[2px] bg-[#e5484d]" />
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending || !password}
          className="mt-6 h-10 w-full rounded-full bg-white px-4 text-sm font-medium text-black transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {pending ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}

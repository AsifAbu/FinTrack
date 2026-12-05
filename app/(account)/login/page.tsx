'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import axios from 'axios';
import { setAccessToken, tryRestoreSession } from '@/lib/api';

function LoginPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const justRegistered = searchParams.get('registered') === '1';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // Attempt silent refresh first
  useEffect(() => {
    tryRestoreSession().then((ok) => {
      if (ok) router.replace('/');
    });
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { data } = await axios.post<{ accessToken: string }>('/api/v1/auth/login', {
        email,
        password,
      }, { withCredentials: true });
      setAccessToken(data.accessToken);
      router.replace('/');
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const code = err.response?.data?.code;
        const status = err.response?.status;
        if (status === 403 && code === 'ACCOUNT_DEACTIVATED') {
          const reason = err.response?.data?.reason;
          setError(reason ? `Account deactivated: ${reason}` : 'This account is deactivated. Contact the site admin.');
        } else if (status === 429) {
          setError('Too many attempts. Try again in 15 minutes.');
        } else {
          setError('Incorrect email or password.');
        }
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1 style={{ font: 'var(--t-section)', margin: '0 0 24px', color: 'var(--fg-primary)' }}>Sign in</h1>
      {justRegistered && (
        <div role="status" style={{
          padding: '10px 14px', marginBottom: 20, borderRadius: 8,
          background: '#E8F5E9', border: '1px solid #A5D6A7', color: '#2E7D32',
          font: 'var(--t-caption)',
        }}>
          ✅ Account created! Sign in to continue.
        </div>
      )}
      <form onSubmit={handleSubmit} noValidate>
        <div style={{ marginBottom: 16 }}>
          <label htmlFor="email" style={{ display: 'block', font: 'var(--t-label)', marginBottom: 6, color: 'var(--fg-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-sunken)', color: 'var(--fg-primary)', font: 'var(--t-body)', boxSizing: 'border-box' }}
          />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label htmlFor="password" style={{ display: 'block', font: 'var(--t-label)', marginBottom: 6, color: 'var(--fg-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-sunken)', color: 'var(--fg-primary)', font: 'var(--t-body)', boxSizing: 'border-box' }}
          />
        </div>

        {error && (
          <div role="alert" style={{ color: 'var(--danger)', font: 'var(--t-caption)', marginBottom: 16 }}>
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%', padding: '12px', borderRadius: 10, border: 'none',
            background: 'var(--accent)', color: 'var(--accent-fg)',
            font: 'var(--t-body)', fontWeight: 600, cursor: loading ? 'wait' : 'pointer',
            minHeight: 44,
          }}
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <div style={{ marginTop: 20, font: 'var(--t-caption)', color: 'var(--fg-secondary)', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <a href="/forgot-password" style={{ color: 'var(--accent)', textDecoration: 'none' }}>Forgot password?</a>
        <a href="/register" style={{ color: 'var(--accent)', textDecoration: 'none' }}>Create an account</a>
      </div>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginPageInner />
    </Suspense>
  );
}

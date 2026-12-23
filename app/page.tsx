'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { signIn, signUp } from './auth/actions';

const inputClass = 'mt-2 w-full rounded-lg border border-[#e8e1d6] bg-white p-3 text-sm font-normal outline-none focus:border-forest';

export default function Login() {
  const [mode, setMode] = useState<'in' | 'up'>('up');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const registering = mode === 'up';

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'in') setMode('in');
    if (params.get('confirmation') === 'failed') {
      setMessage('This confirmation link could not be completed. Open the link in the browser where you signed up or request a new link.');
    }
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get('email') ?? '');
    const password = String(fields.get('password') ?? '');
    setBusy(true);
    setMessage('');

    try {
      if (registering) {
        const result = await signUp(email, password, String(fields.get('name') ?? ''));
        if (result.error) setMessage(result.error);
        else if (result.signedIn) window.location.assign('/account');
        else setMessage('Account request sent. Check your email if confirmation is enabled.');
      } else {
        const error = await signIn(email, password);
        if (error) setMessage(error);
        else window.location.assign('/account');
      }
    } catch {
      setMessage('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl items-center justify-center px-5 py-10">
      <div className="grid w-full overflow-hidden rounded-3xl border border-[#e8e1d6] bg-paper shadow-sm md:grid-cols-2">
        <section className="bg-forest p-9 text-cream md:p-12">
          <Link href="/" className="font-display text-2xl tracking-[.18em]">
            NOSTUNEA<span className="text-rose">.</span>
          </Link>
          <div className="mt-24 text-[10px] font-bold tracking-[.22em] text-[#d6aaa5]">A PLACE WHERE MUSIC BECOMES MEMORY</div>
          <h1 className="mt-4 font-display text-5xl leading-tight">Your story<br />has a sound.</h1>
          <p className="mt-5 max-w-xs text-sm leading-7 text-[#d9dfd7]">
            Make room for the songs that mean something. Find listeners who understand.
          </p>
        </section>

        <section className="p-8 md:p-12">
          <Link href="/" className="text-xs text-[#9b6f6d]">← Back home</Link>
          <h2 className="mt-9 font-display text-3xl">{registering ? 'Join the listening room' : 'Welcome back'}</h2>
          <p className="mt-2 text-sm text-[#7d857d]">{registering ? 'Create your NOSTUNEA account.' : 'Sign in to your account.'}</p>
          <form onSubmit={submit} className="mt-7 space-y-4">
            {registering && (
              <label className="block text-xs font-semibold">
                Display name
                <input name="name" required autoComplete="nickname" className={inputClass} placeholder="Your name" />
              </label>
            )}
            <label className="block text-xs font-semibold">
              Email
              <input name="email" type="email" required autoComplete="email" className={inputClass} placeholder="you@example.com" />
            </label>
            <label className="block text-xs font-semibold">
              Password
              <input
                key={mode}
                name="password"
                type="password"
                required
                minLength={registering ? 8 : undefined}
                autoComplete={registering ? 'new-password' : 'current-password'}
                className={inputClass}
                placeholder={registering ? 'At least 8 characters' : undefined}
              />
            </label>
            <button disabled={busy} className="w-full rounded-full bg-forest px-5 py-3 text-xs font-bold text-cream disabled:opacity-60">
              {busy ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}
            </button>
          </form>
          {message && <p role="status" className="mt-4 break-words text-xs text-[#9b6f6d]">{message}</p>}
          <p className="mt-6 text-xs text-[#7d857d]">
            {registering ? 'Already have an account?' : 'New to NOSTUNEA?'}{' '}
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setMode(registering ? 'in' : 'up');
                setMessage('');
              }}
              className="font-bold text-forest underline"
            >
              {registering ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        </section>
      </div>
    </main>
  );
}

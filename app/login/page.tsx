'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { signIn, signInWithProvider, signUp, sendPhoneCode, verifyPhoneCode } from '../auth/actions';

const inputClass = 'mt-2 w-full rounded-lg border border-[#e8e1d6] bg-white p-3 text-sm font-normal outline-none focus:border-[#52695a]';

export default function LoginPage() {
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [method, setMethod] = useState<'email' | 'phone'>('email');
  const [phoneStep, setPhoneStep] = useState<'number' | 'code'>('number');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const registering = mode === 'up';

  async function social(provider: 'google' | 'spotify' | 'twitter') {
    setBusy(true); setMessage('');
    try {
      const result = await signInWithProvider(provider);
      if (result.error || !result.url) { setMessage(result.error ?? 'Sign-in is unavailable.'); setBusy(false); return; }
      window.location.assign(result.url);
    } catch { setMessage('Could not start sign-in. Please try again.'); setBusy(false); }
  }

  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage('');
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get('email') ?? '');
    const password = String(fields.get('password') ?? '');
    try {
      if (registering) {
        const result = await signUp(email, password, String(fields.get('name') ?? ''));
        if (result.error) setMessage(result.error);
        else if (result.signedIn) window.location.assign('/');
        else setMessage('Check your email to confirm your account, then sign in.');
      } else {
        const error = await signIn(email, password);
        if (error) setMessage(error); else window.location.assign('/');
      }
    } catch { setMessage('Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  }

  async function phoneAction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage('');
    const fields = new FormData(event.currentTarget);
    try {
      if (phoneStep === 'number') {
        const number = String(fields.get('phone') ?? '').trim();
        const error = await sendPhoneCode(number);
        if (error) setMessage(error); else { setPhone(number); setPhoneStep('code'); setMessage('We sent you a verification code by SMS.'); }
      } else {
        const token = String(fields.get('token') ?? '').trim();
        const error = await verifyPhoneCode(phone, token);
        if (error) setMessage(error); else window.location.assign('/');
      }
    } catch { setMessage('Phone verification could not be completed. Please try again.'); }
    finally { setBusy(false); }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8f6f0] px-5 py-10 text-[#263b31]">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[#e8e1d6] bg-white shadow-sm md:grid-cols-2">
        <section className="bg-[#263b31] p-9 text-[#f8f6f0] md:p-12">
          <Link href="/" className="font-display text-2xl tracking-[.18em]">NOSTUNEA<span className="text-[#d9aaa2]">.</span></Link>
          <div className="mt-24 text-[10px] font-bold tracking-[.22em] text-[#d6aaa5]">A PLACE WHERE MUSIC BECOMES MEMORY</div>
          <h1 className="mt-4 font-display text-5xl leading-tight">Your story<br/>has a sound.</h1>
          <p className="mt-5 max-w-xs text-sm leading-7 text-[#d9dfd7]">Make room for the songs that mean something. Find listeners who understand.</p>
        </section>
        <section className="p-8 md:p-12">
          <Link href="/" className="text-xs text-[#9b6f6d]">← Back to NOSTUNEA</Link>
          <h2 className="mt-8 font-display text-3xl">{registering ? 'Create your account' : 'Welcome back'}</h2>
          <p className="mt-2 text-sm text-[#7d857d]">Choose how you want to continue.</p>
          <div className="mt-6 grid grid-cols-3 gap-2">
            <button disabled={busy} onClick={() => social('google')} className="rounded-xl border border-[#e8e1d6] px-2 py-3 text-xs font-semibold hover:bg-[#f8f6f0]">Google</button>
            <button disabled={busy} onClick={() => social('spotify')} className="rounded-xl border border-[#e8e1d6] px-2 py-3 text-xs font-semibold hover:bg-[#f8f6f0]">Spotify</button>
            <button disabled={busy} onClick={() => social('twitter')} className="rounded-xl border border-[#e8e1d6] px-2 py-3 text-xs font-semibold hover:bg-[#f8f6f0]">X / Twitter</button>
          </div>
          <div className="my-5 flex items-center gap-3 text-[10px] text-[#9b9b91]"><span className="h-px flex-1 bg-[#e8e1d6]"/>OR CONTINUE WITH<span className="h-px flex-1 bg-[#e8e1d6]"/></div>
          <div className="mb-5 grid grid-cols-2 rounded-full bg-[#f3f0e9] p-1 text-xs">
            <button onClick={() => { setMethod('email'); setMessage(''); }} className={`rounded-full py-2 ${method === 'email' ? 'bg-white font-bold shadow-sm' : 'text-[#7d857d]'}`}>Email</button>
            <button onClick={() => { setMethod('phone'); setMessage(''); }} className={`rounded-full py-2 ${method === 'phone' ? 'bg-white font-bold shadow-sm' : 'text-[#7d857d]'}`}>Phone / SMS</button>
          </div>
          {method === 'email' ? <form onSubmit={submitEmail} className="space-y-4">
            {registering && <label className="block text-xs font-semibold">Display name<input name="name" required autoComplete="nickname" className={inputClass} placeholder="Your name"/></label>}
            <label className="block text-xs font-semibold">Email<input name="email" type="email" required autoComplete="email" className={inputClass} placeholder="you@example.com"/></label>
            <label className="block text-xs font-semibold">Password<input name="password" type="password" required minLength={registering ? 8 : undefined} autoComplete={registering ? 'new-password' : 'current-password'} className={inputClass} placeholder={registering ? 'At least 8 characters' : 'Your password'}/></label>
            <button disabled={busy} className="w-full rounded-full bg-[#263b31] px-5 py-3 text-xs font-bold text-white disabled:opacity-60">{busy ? 'Please wait…' : registering ? 'Create account' : 'Sign in with email'}</button>
          </form> : <form onSubmit={phoneAction} className="space-y-4">
            {phoneStep === 'number' ? <label className="block text-xs font-semibold">Phone number (include country code)<input name="phone" type="tel" required autoComplete="tel" className={inputClass} placeholder="+966 5X XXX XXXX"/></label> : <><p className="text-xs text-[#7d857d]">Enter the verification code sent to {phone}.</p><label className="block text-xs font-semibold">SMS code<input name="token" inputMode="numeric" autoComplete="one-time-code" required className={inputClass} placeholder="Enter code"/></label></>}
            <button disabled={busy} className="w-full rounded-full bg-[#263b31] px-5 py-3 text-xs font-bold text-white disabled:opacity-60">{busy ? 'Please wait…' : phoneStep === 'number' ? 'Send SMS code' : 'Verify and continue'}</button>
            {phoneStep === 'code' && <button type="button" onClick={() => { setPhoneStep('number'); setMessage(''); }} className="w-full text-xs text-[#8b6c68] underline">Change phone number</button>}
          </form>}
          {message && <p role="status" className="mt-4 break-words text-xs text-[#9b6f6d]">{message}</p>}
          {method === 'email' && <p className="mt-6 text-xs text-[#7d857d]">{registering ? 'Already have an account?' : 'New to NOSTUNEA?'}{' '}<button type="button" disabled={busy} onClick={() => { setMode(registering ? 'in' : 'up'); setMessage(''); }} className="font-bold text-[#263b31] underline">{registering ? 'Sign in' : 'Create an account'}</button></p>}
          <p className="mt-4 text-[10px] leading-5 text-[#a0a39b]">Spotify, X and SMS sign-in require their providers to be enabled in the authentication settings.</p>
        </section>
      </div>
    </main>
  );
}

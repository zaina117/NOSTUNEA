'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { signIn, signUp } from './auth/actions';
export default function Login(){
 const [mode,setMode]=useState<'in'|'up'>('up'); const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [name,setName]=useState(''); const [message,setMessage]=useState('');
 const [confirmationFailed,setConfirmationFailed]=useState(false); const [busy,setBusy]=useState(false);
 useEffect(() => {
  setConfirmationFailed(new URLSearchParams(window.location.search).get('confirmation') === 'failed');
 }, []);
 async function submit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  setConfirmationFailed(false);
  setBusy(true);
  setMessage('');

  try {
   if (mode === 'up') {
    const error = await signUp(email, password, name);
    if (error) throw new Error(error);
    setMessage('Account request sent. Check your email if confirmation is enabled.');
   } else {
    const error = await signIn(email, password);
    if (error) throw new Error(error);
    window.location.href = '/account';
   }
  } catch (error) {
   setMessage(error instanceof Error ? error.message : 'Something went wrong. Check your Supabase setup.');
  } finally {
   setBusy(false);
  }
 }

 return <main className="mx-auto flex min-h-screen max-w-5xl items-center justify-center px-5 py-10"><div className="grid w-full overflow-hidden rounded-3xl border border-[#e8e1d6] bg-paper shadow-sm md:grid-cols-2"><section className="bg-forest p-9 text-cream md:p-12"><a href="/" className="font-display text-2xl tracking-[.18em]">NOSTUNEA<span className="text-rose">.</span></a><div className="mt-24 text-[10px] font-bold tracking-[.22em] text-[#d6aaa5]">A PLACE WHERE MUSIC BECOMES MEMORY</div><h1 className="mt-4 font-display text-5xl leading-tight">Your story<br/>has a sound.</h1><p className="mt-5 max-w-xs text-sm leading-7 text-[#d9dfd7]">Make room for the songs that mean something. Find listeners who understand.</p></section><section className="p-8 md:p-12"><a href="/" className="text-xs text-[#9b6f6d]">← Back home</a><h2 className="mt-9 font-display text-3xl">{mode==='up'?'Join the listening room':'Welcome back'}</h2><p className="mt-2 text-sm text-[#7d857d]">{mode==='up'?'Create your NOSTUNEA account.':'Sign in to your account.'}</p><form onSubmit={submit} className="mt-7 space-y-4">{mode==='up'&&<label className="block text-xs font-semibold">Display name<input required value={name} onChange={e=>setName(e.target.value)} className="mt-2 w-full rounded-lg border border-[#e8e1d6] bg-white p-3 text-sm font-normal outline-none focus:border-forest" placeholder="Your name"/></label>}<label className="block text-xs font-semibold">Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-lg border border-[#e8e1d6] bg-white p-3 text-sm font-normal outline-none focus:border-forest" placeholder="you@example.com"/></label><label className="block text-xs font-semibold">Password<input type="password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-lg border border-[#e8e1d6] bg-white p-3 text-sm font-normal outline-none focus:border-forest" placeholder="At least 8 characters"/></label><button disabled={busy} className="w-full rounded-full bg-forest px-5 py-3 text-xs font-bold text-cream disabled:opacity-60">{busy?'Please wait…':mode==='up'?'Create account':'Sign in'}</button></form>{confirmationFailed && <p role="alert" className="mt-4 text-xs text-[#9b6f6d]">This confirmation link could not be completed. Open the link in the browser where you signed up.</p>}{message&&<p className="mt-4 break-words text-xs text-[#9b6f6d]">{message}</p>}<p className="mt-6 text-xs text-[#7d857d]">{mode==='up'?'Already have an account?':'New to NOSTUNEA?'} <button onClick={()=>{setMode(mode==='up'?'in':'up');setMessage('')}} className="font-bold text-forest underline">{mode==='up'?'Sign in':'Create an account'}</button></p></section></div></main>
}

import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Lock, Mail, X } from 'lucide-react';
import { MokurokuLogo } from './MokurokuLogo';
import { isSupabaseConfigured } from '../lib/supabase';

export function AuthModal({ isOpen, onClose, onSignIn, onSignUp }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (!isSupabaseConfigured) {
      setError(
        'Supabase credentials are missing. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file to enable authentication.'
      );
      return;
    }

    if (!email.trim() || password.length < 6) {
      setError('Enter a valid email address and a password of at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        await onSignIn(email.trim(), password);
        onClose();
      } else {
        const res = await onSignUp(email.trim(), password);
        if (res?.session) {
          onClose();
        } else {
          setNotice(
            'Account created! Check your email inbox to confirm your address before signing in (or disable "Confirm email" in Supabase Auth settings for instant dev login).'
          );
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#1e2329] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[#9ab] hover:bg-[#2c3440] hover:text-white cursor-pointer"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-6">
          <MokurokuLogo size="sm" />
          <h2 className="mt-4 font-display text-xl font-bold text-white">
            {mode === 'signin' ? 'Sign in to Mokuroku' : 'Create your Mokuroku account'}
          </h2>
          <p className="mt-1 text-xs text-[#9ab]">
            Sync your read books, listened podcasts, half-star ratings, diary logs, and custom lists to the cloud.
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="mb-5 grid grid-cols-2 rounded-lg bg-[#14181c] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError('');
              setNotice('');
            }}
            className={`rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'signin' ? 'bg-[#2c3440] text-white' : 'text-[#9ab] hover:text-white'
            }`}
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
              setNotice('');
            }}
            className={`rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'signup' ? 'bg-[#2c3440] text-white' : 'text-[#9ab] hover:text-white'
            }`}
          >
            Sign Up
          </button>
        </div>

        {!isSupabaseConfigured && (
          <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-[#ff8000]/30 bg-[#ff8000]/10 p-3 text-xs text-[#ffb366]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#ff8000]" />
            <div>
              <p className="font-semibold text-white">Supabase not connected yet</p>
              <p className="mt-0.5">
                You are browsing in read-only mode. Add <code>VITE_SUPABASE_URL</code> and{' '}
                <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env</code> and run{' '}
                <code>supabase/schema.sql</code> to enable accounts &amp; cloud sync.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-[#00e054]/30 bg-[#00e054]/10 p-3 text-xs text-[#9cf5be]">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#00e054]" />
            <span>{notice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#9ab]">Email Address</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#678]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-white/10 bg-[#14181c] py-2.5 pl-9 pr-3 text-sm text-white placeholder-[#678] focus:border-[#00e054] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#9ab]">Password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#678]" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-lg border border-white/10 bg-[#14181c] py-2.5 pl-9 pr-3 text-sm text-white placeholder-[#678] focus:border-[#00e054] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#00e054] py-2.5 text-sm font-bold text-[#14181c] hover:bg-[#00c84b] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === 'signin' ? 'Log In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}

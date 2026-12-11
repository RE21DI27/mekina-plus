import React, { useActionState, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Phone, ShieldCheck, ArrowRight, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Role } from '../../types/domain';
import { authService, type OtpRateState } from '../../services/mockServices';
import { Button, Card, FigureLabel, Input, Select } from '../../components/ui/Primitives';

interface OtpSession {
  phone: string;
  name: string;
  city: string;
  role: Role;
  expiresAt: number;
}

const OTP_RATE_KEY = 'mekina_otp_rate_v1';

function readOtpRate(): OtpRateState {
  try {
    const raw = window.localStorage.getItem(OTP_RATE_KEY);
    if (!raw) return { requestTimestamps: [], failedAttempts: 0, lockedUntil: null };
    return JSON.parse(raw) as OtpRateState;
  } catch {
    return { requestTimestamps: [], failedAttempts: 0, lockedUntil: null };
  }
}

function writeOtpRate(r: OtpRateState): void {
  try {
    window.localStorage.setItem(OTP_RATE_KEY, JSON.stringify(r));
  } catch {
    // ignore
  }
}

export function LoginPage() {
  const { state, notify } = useApp();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');

  const [formState, formAction, isPending] = useActionState(
    async (_prev: { error?: string }, formData: FormData) => {
      const phone = String(formData.get('phone') ?? '');
      const name = String(formData.get('name') ?? 'Abel Tesfaye');
      const city = String(formData.get('city') ?? 'Addis Ababa');
      const role = (String(formData.get('role') ?? 'BUYER') as Role) || 'BUYER';

      const rate = readOtpRate();
      const res = await authService.requestOtp(phone, rate);
      if (!res.ok) {
        return { error: res.error };
      }

      const nextRate: OtpRateState = {
        ...rate,
        requestTimestamps: [...rate.requestTimestamps.filter((ts) => Date.now() - ts < 15 * 60 * 1000), Date.now()],
      };
      writeOtpRate(nextRate);

      const session: OtpSession = {
        phone: res.normalizedPhone,
        name: name.trim() || 'Abel Tesfaye',
        city,
        role,
        expiresAt: res.expiresAt,
      };
      notify('success', 'OTP Sent via SMS', `Demo 6-digit code for ${res.normalizedPhone}: 123456`);
      navigate('/auth/otp', { state: session });
      return {};
    },
    {}
  );

  return (
    <div className="max-w-md mx-auto px-4 py-8 md:py-14 space-y-4">
      <div className="flex items-center justify-between">
        <FigureLabel fig="2.8" title="Login / Register" />
        <Link to="/" className="text-xs font-semibold text-slate-500 hover:text-action-500">
          Continue browsing
        </Link>
      </div>

      <Card padding="lg" className="space-y-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
            {mode === 'LOGIN' ? 'Sign in to Mekina Plus' : 'Create your account'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {state.pendingAuthAction?.label ??
              'Ethiopian mobile authentication (+251 9XX or +251 7XX). Demo OTP: 123456.'}
          </p>
        </div>

        <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
          {(['LOGIN', 'REGISTER'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mode === m
                  ? 'bg-white dark:bg-slate-900 text-navy-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {m === 'LOGIN' ? 'Sign In' : 'Register'}
            </button>
          ))}
        </div>

        <form action={formAction} className="space-y-4">
          <Input
            label="Ethiopian Mobile Number"
            name="phone"
            type="tel"
            placeholder="+251 91 124 8810"
            defaultValue="+251 91 124 8810"
            hint="Accepts Ethio Telecom (+251 9…) and Safaricom Ethiopia (+251 7…)"
            required
          />

          {mode === 'REGISTER' && (
            <>
              <Input label="Full Name" name="name" placeholder="e.g. Abel Tesfaye" required />
              <Select label="City" name="city" defaultValue="Addis Ababa">
                <option value="Addis Ababa">Addis Ababa</option>
                <option value="Adama">Adama</option>
                <option value="Bahir Dar">Bahir Dar</option>
                <option value="Hawassa">Hawassa</option>
                <option value="Mekelle">Mekelle</option>
                <option value="Dire Dawa">Dire Dawa</option>
              </Select>
              <Select label="Account Type" name="role" defaultValue="BUYER">
                <option value="BUYER">Buyer</option>
                <option value="INDIVIDUAL_SELLER">Individual Seller (max 2 active)</option>
                <option value="DEALER">Licensed Dealer</option>
                <option value="IMPORTER">Licensed Importer</option>
                <option value="BROKER">Broker (Delala)</option>
              </Select>
            </>
          )}

          {formState.error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs font-semibold text-trust-danger">
              {formState.error}
            </div>
          )}

          <Button type="submit" fullWidth size="lg" disabled={isPending}>
            <Phone className="w-4 h-4" />
            <span>{isPending ? 'Sending 6-Digit OTP...' : 'Send 6-Digit OTP'}</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
          <p>Security policy: 5-minute OTP validity · Max 3 failed attempts (15-min lock) · Max 3 SMS requests per 15 min.</p>
        </div>
      </Card>
    </div>
  );
}

export function OtpVerifyPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { state, dispatch, notify } = useApp();

  const session = (location.state as OtpSession | null) ?? {
    phone: '+251 91 124 8810',
    name: 'Abel Tesfaye',
    city: 'Addis Ababa',
    role: 'BUYER' as Role,
    expiresAt: Date.now() + 5 * 60 * 1000,
  };

  const [code, setCode] = useState('');
  const [expiresAt, setExpiresAt] = useState(session.expiresAt);
  const [secondsLeft, setSecondsLeft] = useState(Math.max(0, Math.floor((session.expiresAt - Date.now()) / 1000)));
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft(Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)));
    }, 1000);
    return () => window.clearInterval(id);
  }, [expiresAt]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const rate = readOtpRate();
    if (rate.lockedUntil && rate.lockedUntil > Date.now()) {
      const waitMin = Math.ceil((rate.lockedUntil - Date.now()) / 60000);
      setError(`Account temporarily locked for ${waitMin} minute(s) after 3 failed attempts.`);
      return;
    }

    setVerifying(true);
    const res = await authService.verifyOtp(code, expiresAt);
    setVerifying(false);

    if (!res.ok) {
      const nextFailed = rate.failedAttempts + 1;
      const lockedUntil = nextFailed >= 3 ? Date.now() + 15 * 60 * 1000 : null;
      writeOtpRate({
        ...rate,
        failedAttempts: lockedUntil ? 0 : nextFailed,
        lockedUntil,
      });
      setError(
        lockedUntil
          ? '3 failed attempts reached. OTP verification locked for 15 minutes.'
          : `${res.error} (${3 - nextFailed} attempt(s) remaining)`
      );
      return;
    }

    writeOtpRate({ requestTimestamps: [], failedAttempts: 0, lockedUntil: null });
    const existing = state.users.find((u) => u.phone === session.phone);
    const user = existing ?? {
      id: `usr-${Date.now()}`,
      name: session.name,
      phone: session.phone,
      city: session.city,
      role: session.role,
      phoneVerified: true,
      suspended: false,
      createdAt: new Date().toISOString(),
      notificationPrefs: {
        newMatchingListings: true,
        priceDrops: true,
        messages: true,
        inspectionUpdates: true,
        smsAlerts: false,
      },
    };

    dispatch({ type: 'SIGN_IN_USER', user });
    notify('success', 'Phone verified & signed in', `Welcome, ${user.name}!`);

    const returnTo = state.pendingAuthAction?.returnTo;
    dispatch({ type: 'SET_PENDING_AUTH', pending: null });
    navigate(returnTo || (user.role === 'BUYER' ? '/buyer' : '/seller'));
  };

  const handleResend = async () => {
    setError('');
    const rate = readOtpRate();
    const res = await authService.requestOtp(session.phone, rate);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    writeOtpRate({
      ...rate,
      requestTimestamps: [...rate.requestTimestamps.filter((ts) => Date.now() - ts < 15 * 60 * 1000), Date.now()],
    });
    setExpiresAt(res.expiresAt);
    notify('info', 'New OTP sent', 'Demo code: 123456');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-8 md:py-14 space-y-4">
      <div className="flex items-center justify-between">
        <FigureLabel fig="2.9" title="OTP Verification" />
        <Link to="/auth/login" className="text-xs font-semibold text-slate-500 hover:text-action-500">
          Change number
        </Link>
      </div>

      <Card padding="lg" className="space-y-5">
        <div className="w-12 h-12 rounded-2xl bg-action-50 dark:bg-navy-800 text-action-500 flex items-center justify-center">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Enter 6-Digit OTP</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Sent to <strong className="text-navy-900 dark:text-white tabular-nums">{session.phone}</strong> · Use demo code{' '}
            <strong className="font-mono text-action-500 dark:text-action-300">123456</strong>.
          </p>
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          <label className="relative block">
            <span className="sr-only">Verification code</span>
            <span className="grid grid-cols-6 gap-2" aria-hidden="true">
              {Array.from({ length: 6 }, (_, idx) => (
                <span
                  key={idx}
                  className={`flex h-14 items-center justify-center rounded-xl border-2 text-2xl font-bold tabular-nums text-navy-900 dark:text-white ${
                    idx === code.length ? 'border-action-500 dark:border-action-300' : 'border-line dark:border-slate-700'
                  }`}
                >
                  {code[idx] ?? ''}
                </span>
              ))}
            </span>
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="absolute inset-0 h-full w-full cursor-text opacity-0"
              required
            />
          </label>

          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400 tabular-nums">
              Expires in <strong className="text-navy-900 dark:text-white">{mins}:{secs}</strong>
            </span>
            <button
              type="button"
              onClick={handleResend}
              className="inline-flex items-center gap-1 font-semibold text-action-500 dark:text-action-300 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Resend OTP
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs font-semibold text-trust-danger">
              {error}
            </div>
          )}

          <Button type="submit" fullWidth size="lg" disabled={verifying || code.length < 6}>
            {verifying ? 'Verifying...' : 'Verify & Continue'}
          </Button>
        </form>
      </Card>
    </div>
  );
}

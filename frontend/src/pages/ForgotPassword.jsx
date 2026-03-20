import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Mail, KeyRound, ShieldCheck, Loader2, RefreshCw } from 'lucide-react';
import { authService } from '../services/authService';
import Input from '../components/ui/Input';
import Spinner from '../components/ui/Spinner';

/* ───────── Zod schemas per step ───────── */
const emailSchema = z.object({
  email: z.string().email('Enter a valid email'),
});

const resetSchema = z.object({
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

/* ───────── Constants ───────── */
const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 60; // seconds

/* ═══════════════════════════════════════════ */

export default function ForgotPassword() {
  const navigate = useNavigate();

  // Step: 'email' | 'otp' | 'reset' | 'done'
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  /* ──── Email step form ──── */
  const emailForm = useForm({ resolver: zodResolver(emailSchema) });

  const handleEmailSubmit = async (data) => {
    setServerError('');
    setIsSubmitting(true);
    try {
      await authService.forgotPassword(data.email);
      setEmail(data.email);
      setStep('otp');
    } catch (err) {
      setServerError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ──── OTP step ──── */
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
  const [otpError, setOtpError] = useState('');
  const inputRefs = useRef([]);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN);

  // Cooldown timer
  useEffect(() => {
    if (step !== 'otp') return;
    setCooldown(RESEND_COOLDOWN);
    const id = setInterval(() => setCooldown((prev) => (prev > 0 ? prev - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [step]);

  const handleOtpChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;
    const next = [...otp];
    next[index] = value;
    setOtp(next);
    setOtpError('');
    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill('');
    pasted.split('').forEach((ch, i) => { next[i] = ch; });
    setOtp(next);
    const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();
  };

  const handleOtpSubmit = () => {
    const code = otp.join('');
    if (code.length < OTP_LENGTH) {
      setOtpError('Please enter the full 6-digit code');
      return;
    }
    setOtpError('');
    setStep('reset');
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setServerError('');
    setOtpError('');
    setIsSubmitting(true);
    try {
      await authService.forgotPassword(email);
      setOtp(Array(OTP_LENGTH).fill(''));
      setCooldown(RESEND_COOLDOWN);
    } catch (err) {
      setOtpError('Failed to resend code. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ──── Reset step form ──── */
  const resetForm = useForm({ resolver: zodResolver(resetSchema) });

  const handleResetSubmit = async (data) => {
    setServerError('');
    setIsSubmitting(true);
    try {
      await authService.resetPassword(email, otp.join(''), data.newPassword);
      setStep('done');
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ──── Step indicators ──── */
  const steps = [
    { key: 'email', label: 'Email', icon: Mail },
    { key: 'otp', label: 'Verify', icon: ShieldCheck },
    { key: 'reset', label: 'Reset', icon: KeyRound },
  ];
  const currentIdx = step === 'done' ? 3 : steps.findIndex((s) => s.key === step);

  /* ═══════════════  RENDER  ═══════════════ */
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-50 via-white to-secondary-50 px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-600 shadow-lg shadow-primary-200">
            <span className="text-xl font-bold text-white">D</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            {step === 'done' ? 'All set!' : 'Reset your password'}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {step === 'email' && 'Enter your email to receive a verification code'}
            {step === 'otp' && `We sent a 6-digit code to ${email}`}
            {step === 'reset' && 'Choose a new password for your account'}
            {step === 'done' && 'Your password has been reset successfully'}
          </p>
        </div>

        {/* Stepper (hidden on done) */}
        {step !== 'done' && (
          <div className="mb-6 flex items-center justify-center gap-2">
            {steps.map((s, i) => {
              const Icon = s.icon;
              const isActive = i === currentIdx;
              const isComplete = i < currentIdx;
              return (
                <div key={s.key} className="flex items-center gap-2">
                  {i > 0 && (
                    <div className={`h-px w-8 transition-colors duration-300 ${isComplete ? 'bg-primary-500' : 'bg-gray-200'}`} />
                  )}
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-sm transition-all duration-300 ${
                      isActive
                        ? 'bg-primary-600 text-white shadow-md shadow-primary-200'
                        : isComplete
                          ? 'bg-primary-100 text-primary-600'
                          : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-xl shadow-gray-100">
          {serverError && (
            <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
              {serverError}
            </div>
          )}

          {/* ── STEP: Email ── */}
          {step === 'email' && (
            <form onSubmit={emailForm.handleSubmit(handleEmailSubmit)} className="space-y-5">
              <Input
                id="forgot-email"
                label="Email address"
                type="email"
                placeholder="you@example.com"
                error={emailForm.formState.errors.email?.message}
                {...emailForm.register('email')}
              />
              <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
                {isSubmitting ? <Spinner size="sm" className="text-white" /> : <Mail className="h-4 w-4" />}
                {isSubmitting ? 'Sending…' : 'Send verification code'}
              </button>
            </form>
          )}

          {/* ── STEP: OTP ── */}
          {step === 'otp' && (
            <div className="space-y-5">
              {/* OTP inputs */}
              <div className="flex justify-center gap-2" onPaste={handleOtpPaste}>
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => (inputRefs.current[i] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(i, e)}
                    className={`h-12 w-12 rounded-lg border-2 text-center text-lg font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 ${
                      otpError
                        ? 'border-red-300 text-red-600 focus:border-red-500'
                        : digit
                          ? 'border-primary-400 text-gray-900 focus:border-primary-500'
                          : 'border-gray-200 text-gray-900 focus:border-primary-500'
                    }`}
                    aria-label={`Digit ${i + 1}`}
                  />
                ))}
              </div>
              {otpError && <p className="text-center text-xs text-red-500">{otpError}</p>}

              <button
                type="button"
                onClick={handleOtpSubmit}
                disabled={isSubmitting}
                className="btn-primary w-full"
              >
                {isSubmitting ? <Spinner size="sm" className="text-white" /> : <ShieldCheck className="h-4 w-4" />}
                Verify code
              </button>

              {/* Resend */}
              <div className="text-center">
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={cooldown > 0 || isSubmitting}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 transition-colors hover:text-primary-700 disabled:cursor-not-allowed disabled:text-gray-400"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isSubmitting ? 'animate-spin' : ''}`} />
                  {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
                </button>
              </div>
            </div>
          )}

          {/* ── STEP: Reset ── */}
          {step === 'reset' && (
            <form onSubmit={resetForm.handleSubmit(handleResetSubmit)} className="space-y-5">
              <Input
                id="new-password"
                label="New password"
                type="password"
                placeholder="••••••••"
                error={resetForm.formState.errors.newPassword?.message}
                {...resetForm.register('newPassword')}
              />
              <Input
                id="confirm-password"
                label="Confirm password"
                type="password"
                placeholder="••••••••"
                error={resetForm.formState.errors.confirmPassword?.message}
                {...resetForm.register('confirmPassword')}
              />
              <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
                {isSubmitting ? <Spinner size="sm" className="text-white" /> : <KeyRound className="h-4 w-4" />}
                {isSubmitting ? 'Resetting…' : 'Reset password'}
              </button>
            </form>
          )}

          {/* ── STEP: Done ── */}
          {step === 'done' && (
            <div className="space-y-5 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                <ShieldCheck className="h-8 w-8 text-green-600" />
              </div>
              <p className="text-sm text-gray-600">
                Your password has been updated. You can now sign in with your new password.
              </p>
              <button onClick={() => navigate('/login')} className="btn-primary w-full">
                Back to Sign in
              </button>
            </div>
          )}

          {/* Back to login (on non-done steps) */}
          {step !== 'done' && (
            <p className="mt-6 text-center text-sm text-gray-500">
              <Link to="/login" className="inline-flex items-center gap-1 font-medium text-primary-600 hover:text-primary-700">
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign in
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

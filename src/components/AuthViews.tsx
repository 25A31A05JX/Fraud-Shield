import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import { apiFetch, ApiError, setAuthToken } from '../api';
import { UserProfile } from '../types';

export type AuthMode = 'login' | 'register' | 'verify-otp' | 'forgot-password';

interface AuthViewsProps {
  initialMode: AuthMode;
  demoCredentials: { email: string; password: string };
  onBackToWelcome: () => void;
  onAuthenticated: (user: UserProfile, token: string) => void;
}

export function AuthViews({
  initialMode,
  demoCredentials,
  onBackToWelcome,
  onAuthenticated
}: AuthViewsProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  // Registration fields
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // OTP Verification state
  const [pendingEmail, setPendingEmail] = useState('');
  const [demoOtpPreview, setDemoOtpPreview] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');

  // Forgot password state
  const [resetEmail, setResetEmail] = useState('');
  const [resetStep, setResetStep] = useState<'request' | 'confirm'>('request');
  const [demoResetOtp, setDemoResetOtp] = useState<string | null>(null);
  const [resetOtpInput, setResetOtpInput] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');

  const clearFeedback = () => {
    setError(null);
    setNotice(null);
  };

  const handleLogin = async (e?: React.FormEvent, overrideEmail?: string, overridePassword?: string) => {
    if (e) e.preventDefault();
    clearFeedback();
    const email = (overrideEmail ?? loginEmail).trim();
    const password = overridePassword ?? loginPassword;

    if (!email || !password) {
      setError('Please enter both your registered email and password.');
      return;
    }

    setLoading(true);
    try {
      const data = await apiFetch<{ token: string; user: UserProfile }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, rememberMe })
      });
      setAuthToken(data.token);
      onAuthenticated(data.user, data.token);
    } catch (err) {
      if (err instanceof ApiError && err.data?.requiresVerification) {
        setPendingEmail(String(err.data.email || email));
        setDemoOtpPreview(err.data.demoOtp ? String(err.data.demoOtp) : null);
        setOtpInput('');
        setMode('verify-otp');
        setNotice('Account created earlier. Enter the demo OTP below to activate your account.');
      } else {
        setError(err instanceof Error ? err.message : 'Unable to log in.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFillAndLoginDemo = async () => {
    setLoginEmail(demoCredentials.email);
    setLoginPassword(demoCredentials.password);
    await handleLogin(undefined, demoCredentials.email, demoCredentials.password);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (regPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!acceptedTerms) {
      setError('Please accept the Terms and Conditions to continue.');
      return;
    }

    setLoading(true);
    try {
      const data = await apiFetch<{
        email: string;
        demoOtp: string;
        message: string;
      }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: regEmail.trim(),
          password: regPassword,
          confirmPassword,
          phone: phone.trim(),
          acceptedTerms
        })
      });
      setPendingEmail(data.email);
      setDemoOtpPreview(data.demoOtp);
      setOtpInput('');
      setNotice(data.message);
      setMode('verify-otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    setLoading(true);
    try {
      const data = await apiFetch<{ token: string; user: UserProfile }>('/api/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ email: pendingEmail, otp: otpInput.trim() })
      });
      setAuthToken(data.token);
      onAuthenticated(data.user, data.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    clearFeedback();
    setLoading(true);
    try {
      const data = await apiFetch<{ demoOtp: string; message: string }>('/api/auth/resend-otp', {
        method: 'POST',
        body: JSON.stringify({ email: pendingEmail })
      });
      setDemoOtpPreview(data.demoOtp);
      setNotice(data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    setLoading(true);
    try {
      const data = await apiFetch<{ demoResetOtp: string; message: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: resetEmail.trim() })
      });
      setDemoResetOtp(data.demoResetOtp);
      setResetStep('confirm');
      setNotice(data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to request reset code.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    setLoading(true);
    try {
      const data = await apiFetch<{ message: string }>('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          email: resetEmail.trim(),
          otp: resetOtpInput.trim(),
          newPassword,
          confirmPassword: newPasswordConfirm
        })
      });
      setLoginEmail(resetEmail.trim());
      setLoginPassword('');
      setMode('login');
      setResetStep('request');
      setDemoResetOtp(null);
      setNotice(data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Institutional Visual Panel */}
      <div className="hidden lg:flex lg:col-span-5 relative bg-[#0B1220] text-white overflow-hidden flex-col justify-between p-10">
        <img
          src="/src/assets/images/auth_security_visual_1798012542673.jpg"
          alt="Frosted sapphire glass and brushed anodized slate shield representing FraudShield authentication security"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220] via-[#0B1220]/50 to-[#0B1220]/70" />

        <div className="relative z-10 flex items-center justify-between">
          <button
            onClick={onBackToWelcome}
            className="font-display text-xl font-bold tracking-tight text-white cursor-pointer"
          >
            FraudShield
          </button>
        </div>

        <div className="relative z-10 max-w-sm">
          <p className="text-xs font-medium text-blue-200 mb-3">
            Protection Against Banking Email Frauds
          </p>
          <h2 className="font-display text-2xl font-bold leading-snug mb-4">
            Private, isolated email investigation for every account.
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span>Salted scrypt password hashing &amp; session protection</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span>Separate profile, dashboard stats &amp; history per user ID</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span>Real TF-IDF machine learning fraud detection engine</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Right Interactive Auth Panel */}
      <div className="lg:col-span-7 flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-16">
        <div className="w-full max-w-[460px] mx-auto">
          <button
            onClick={onBackToWelcome}
            className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-[#0B1220] mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to welcome page</span>
          </button>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
              {error}
            </div>
          )}
          {notice && (
            <div className="mb-5 px-4 py-3 rounded-lg bg-blue-50 border border-blue-200 text-sm text-blue-900">
              {notice}
            </div>
          )}

          {/* LOGIN VIEW */}
          {mode === 'login' && (
            <div>
              <h1 className="font-display text-2xl font-bold text-[#0B1220] mb-1">
                Sign in to FraudShield
              </h1>
              <p className="text-sm text-slate-600 mb-6">
                Access your banking email investigations and transaction security alerts.
              </p>

              {/* Clearly labeled Demo Account box */}
              <div className="mb-6 p-4 rounded-xl bg-white border border-blue-200">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8]">
                    <ShieldCheck className="w-4 h-4" />
                    Demo Account (Instant Evaluator Access)
                  </span>
                  <button
                    type="button"
                    onClick={handleFillAndLoginDemo}
                    disabled={loading}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
                  >
                    Sign in as Demo
                  </button>
                </div>
                <div className="text-xs font-mono text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
                  <span>Email: <strong className="text-slate-900 select-all">{demoCredentials.email}</strong></span>
                  <span>Password: <strong className="text-slate-900 select-all">{demoCredentials.password}</strong></span>
                </div>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-800 mb-1.5" htmlFor="login-email">
                    Registered Email
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-800 mb-1.5" htmlFor="login-password">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full px-3.5 py-2.5 pr-10 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-[#1D4ED8]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-slate-300 text-[#1D4ED8] focus:ring-blue-600"
                    />
                    <span>Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      clearFeedback();
                      setResetEmail(loginEmail);
                      setResetStep('request');
                      setMode('forgot-password');
                    }}
                    className="font-medium text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0B1220] hover:bg-slate-800 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  {loading ? 'Signing in...' : 'Login'}
                </button>
              </form>

              <p className="mt-6 text-sm text-center text-slate-600">
                Do not have an account?{' '}
                <button
                  onClick={() => {
                    clearFeedback();
                    setMode('register');
                  }}
                  className="font-semibold text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
                >
                  Create an account
                </button>
              </p>
            </div>
          )}

          {/* REGISTER VIEW */}
          {mode === 'register' && (
            <div>
              <h1 className="font-display text-2xl font-bold text-[#0B1220] mb-1">
                Create your FraudShield account
              </h1>
              <p className="text-sm text-slate-600 mb-6">
                Register to get your unique user ID and private investigation workspace.
              </p>

              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-800 mb-1" htmlFor="reg-name">
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Priya Sharma"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-800 mb-1" htmlFor="reg-email">
                    Email Address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="priya@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-800 mb-1" htmlFor="reg-phone">
                    Phone Number <span className="text-slate-400 font-normal">(optional)</span>
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-[#1D4ED8]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1" htmlFor="reg-password">
                      Password
                    </label>
                    <input
                      id="reg-password"
                      type="password"
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Min 8 chars, letters + digits"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-[#1D4ED8]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1" htmlFor="reg-confirm">
                      Confirm Password
                    </label>
                    <input
                      id="reg-confirm"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-[#1D4ED8]"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-slate-600 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-[#1D4ED8] focus:ring-blue-600"
                  />
                  <span>
                    I accept the Terms and Conditions and understand that FraudShield provides demo email verification and simulated Gmail mode without accessing unrelated personal emails.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  {loading ? 'Creating account...' : 'Create Account & Get Demo OTP'}
                </button>
              </form>

              <p className="mt-6 text-sm text-center text-slate-600">
                Already have an account?{' '}
                <button
                  onClick={() => {
                    clearFeedback();
                    setMode('login');
                  }}
                  className="font-semibold text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
                >
                  Login
                </button>
              </p>
            </div>
          )}

          {/* OTP VERIFICATION VIEW */}
          {mode === 'verify-otp' && (
            <div>
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-[#1D4ED8] flex items-center justify-center mb-4">
                <KeyRound className="w-5 h-5" />
              </div>
              <h1 className="font-display text-2xl font-bold text-[#0B1220] mb-1">
                Verify your email
              </h1>
              <p className="text-sm text-slate-600 mb-5">
                Enter the 6-digit demo verification code to activate <strong className="text-slate-900">{pendingEmail}</strong>.
              </p>

              {demoOtpPreview && (
                <div className="mb-5 p-4 rounded-xl bg-white border border-blue-200 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Demo Verification OTP</p>
                    <p className="font-mono text-2xl font-bold tracking-[0.2em] text-[#1D4ED8] tabular-nums mt-0.5">
                      {demoOtpPreview}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOtpInput(demoOtpPreview)}
                    className="px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] bg-blue-50 hover:bg-blue-100 rounded-md cursor-pointer whitespace-nowrap"
                  >
                    Auto-fill code
                  </button>
                </div>
              )}

              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-800 mb-1.5" htmlFor="otp-input">
                    6-Digit Verification Code
                  </label>
                  <input
                    id="otp-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    className="w-full px-3.5 py-2.5 text-center font-mono text-xl tracking-[0.35em] bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-[#1D4ED8]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || otpInput.length !== 6}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  {loading ? 'Verifying...' : 'Verify & Activate Account'}
                </button>
              </form>

              <div className="mt-5 flex items-center justify-between text-sm">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={loading}
                  className="text-[#1D4ED8] font-medium hover:text-[#1E40AF] cursor-pointer"
                >
                  Generate new demo OTP
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearFeedback();
                    setMode('login');
                  }}
                  className="text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Back to Login
                </button>
              </div>
            </div>
          )}

          {/* FORGOT PASSWORD VIEW */}
          {mode === 'forgot-password' && (
            <div>
              <h1 className="font-display text-2xl font-bold text-[#0B1220] mb-1">
                Reset your password
              </h1>
              <p className="text-sm text-slate-600 mb-6">
                {resetStep === 'request'
                  ? 'Enter your registered email address to generate a demo password reset code.'
                  : 'Enter the 6-digit demo reset code and choose a strong new password.'}
              </p>

              {resetStep === 'request' ? (
                <form onSubmit={handleRequestReset} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1.5" htmlFor="reset-email">
                      Registered Email
                    </label>
                    <input
                      id="reset-email"
                      type="email"
                      required
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-[#1D4ED8]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {loading ? 'Generating code...' : 'Send Demo Reset Code'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleConfirmReset} className="space-y-4">
                  {demoResetOtp && (
                    <div className="p-4 rounded-xl bg-white border border-blue-200 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium text-slate-500">Demo Reset Code</p>
                        <p className="font-mono text-xl font-bold tracking-[0.2em] text-[#1D4ED8] tabular-nums">
                          {demoResetOtp}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setResetOtpInput(demoResetOtp)}
                        className="px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] bg-blue-50 hover:bg-blue-100 rounded-md cursor-pointer"
                      >
                        Auto-fill
                      </button>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1" htmlFor="reset-otp">
                      6-Digit Reset Code
                    </label>
                    <input
                      id="reset-otp"
                      type="text"
                      maxLength={6}
                      required
                      value={resetOtpInput}
                      onChange={(e) => setResetOtpInput(e.target.value.replace(/\D/g, ''))}
                      className="w-full px-3.5 py-2.5 font-mono text-base tracking-[0.25em] bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1" htmlFor="reset-new-pw">
                      New Password
                    </label>
                    <input
                      id="reset-new-pw"
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 8 chars, letters + digits"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1" htmlFor="reset-confirm-pw">
                      Confirm New Password
                    </label>
                    <input
                      id="reset-confirm-pw"
                      type="password"
                      required
                      value={newPasswordConfirm}
                      onChange={(e) => setNewPasswordConfirm(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {loading ? 'Updating password...' : 'Reset Password'}
                  </button>
                </form>
              )}

              <button
                type="button"
                onClick={() => {
                  clearFeedback();
                  setMode('login');
                }}
                className="mt-5 text-sm text-slate-600 hover:text-[#0B1220] cursor-pointer"
              >
                Return to Login
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

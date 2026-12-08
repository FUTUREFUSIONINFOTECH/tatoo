import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Phone,
  Shield,
  UserPlus,
} from 'lucide-react';
import { useInkStudio } from '../context/InkStudioContext';

type AuthMode = 'signin' | 'signup' | 'forgot';

interface PhoneAuthPanelProps {
  role: 'customer' | 'admin';
  compact?: boolean;
  onSuccess?: () => void;
}

export const PhoneAuthPanel: React.FC<PhoneAuthPanelProps> = ({
  role,
  compact = false,
  onSuccess,
}) => {
  const {
    state,
    loginCustomerWithPhone,
    registerCustomer,
    loginDemoUser,
    loginAdminWithPhone,
    registerAdmin,
    loginDemoAdmin,
    requestPasswordResetOtp,
    resetPasswordWithOtp,
  } = useInkStudio();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  // Sign In fields
  const [signInPhone, setSignInPhone] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [showSignInPass, setShowSignInPass] = useState(false);

  // Sign Up fields
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regCity, setRegCity] = useState(role === 'admin' ? 'Chennai HQ' : 'Chennai');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);

  // Forgot Password OTP fields
  const [resetPhone, setResetPhone] = useState('');
  const [sentOtp, setSentOtp] = useState<string | null>(null);
  const [resetUserName, setResetUserName] = useState<string | null>(null);
  const [enteredOtp, setEnteredOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const accountsList = role === 'admin' ? state.adminUsers : state.users;
  const isAdmin = role === 'admin';

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setErrorMsg(null);
    setInfoMsg(null);
    if (next !== 'forgot') {
      setSentOtp(null);
      setEnteredOtp('');
      setNewPassword('');
      setConfirmNewPassword('');
    }
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    const result = isAdmin
      ? loginAdminWithPhone(signInPhone, signInPassword)
      : loginCustomerWithPhone(signInPhone, signInPassword);

    if (!result.ok) {
      setErrorMsg(result.error ?? 'Unable to sign in.');
      return;
    }
    onSuccess?.();
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    if (regPassword !== regConfirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    const payload = {
      name: regName,
      phone: regPhone,
      password: regPassword,
      email: regEmail,
      city: regCity,
    };
    const result = isAdmin ? registerAdmin(payload) : registerCustomer(payload);
    if (!result.ok) {
      setErrorMsg(result.error ?? 'Registration failed.');
      return;
    }
    setRegName('');
    setRegPhone('');
    setRegEmail('');
    setRegPassword('');
    setRegConfirmPassword('');
    onSuccess?.();
  };

  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    const res = requestPasswordResetOtp(resetPhone, role);
    if (!res.ok || !res.otp) {
      setErrorMsg(res.error ?? 'Could not send OTP.');
      return;
    }
    setSentOtp(res.otp);
    setResetUserName(res.userName ?? null);
    setInfoMsg(`6-digit OTP sent to ${resetPhone}.`);
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!sentOtp) {
      setErrorMsg('Please request an OTP first.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg('New passwords do not match.');
      return;
    }
    const res = resetPasswordWithOtp(
      resetPhone,
      enteredOtp,
      sentOtp,
      newPassword,
      role
    );
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Could not update password.');
      return;
    }
    setSentOtp(null);
    setEnteredOtp('');
    setNewPassword('');
    setConfirmNewPassword('');
    onSuccess?.();
  };

  return (
    <div
      className={`bg-white border border-[var(--ink-border)] ${
        compact ? 'rounded-2xl p-4 space-y-3.5' : 'rounded-xl p-6 md:p-7 space-y-5'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[var(--ink-accent)]">
            {isAdmin ? 'Super Admin Access' : 'Customer Account'}
          </p>
          <h3
            className={`font-display font-semibold text-[#111111] ${
              compact ? 'text-xl mt-0.5' : 'text-2xl mt-1'
            }`}
          >
            {mode === 'signin'
              ? isAdmin
                ? 'Admin Phone Sign In'
                : 'Sign In with Phone'
              : mode === 'signup'
                ? isAdmin
                  ? 'Register Admin Account'
                  : 'Create Customer Account'
                : 'Reset Password via OTP'}
          </h3>
        </div>
        <div
          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
            isAdmin
              ? 'bg-[var(--ink-primary)] text-[var(--ink-on-dark)]'
              : 'bg-[var(--ink-surface-muted)] border border-[var(--ink-border)] text-[var(--ink-primary)]'
          }`}
        >
          {isAdmin ? <Shield className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-3 gap-1 bg-[var(--ink-surface-muted)] p-1 rounded-lg border border-[var(--ink-border)]">
        {(
          [
            ['signin', 'Sign In'],
            ['signup', 'Sign Up'],
            ['forgot', 'Forgot Password'],
          ] as [AuthMode, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => switchMode(key)}
            className={`py-2 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              mode === key
                ? 'bg-[var(--ink-primary)] text-white'
                : 'text-[#57534E] hover:text-[#111111]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Feedback Alerts */}
      {errorMsg && (
        <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-lg text-xs text-[#991B1B]">
          {errorMsg}
        </div>
      )}
      {infoMsg && (
        <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg text-xs text-[#166534] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{infoMsg}</span>
        </div>
      )}

      {/* 1. SIGN IN FORM */}
      {mode === 'signin' && (
        <form onSubmit={handleSignIn} className="space-y-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
              Registered Phone Number
            </label>
            <input
              type="tel"
              required
              value={signInPhone}
              onChange={(e) => setSignInPhone(e.target.value)}
              placeholder={isAdmin ? '+91 98400 11223' : '+91 98401 44210'}
              className="w-full px-3 py-2 text-sm font-mono border border-[#D6D3CD] rounded-lg focus:outline-none focus:border-[#111111]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-semibold text-[#44403C]">
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setResetPhone(signInPhone);
                  switchMode('forgot');
                }}
                className="text-[11px] font-semibold text-[#991B1B] hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <input
                type={showSignInPass ? 'text' : 'password'}
                required
                value={signInPassword}
                onChange={(e) => setSignInPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-3 pr-10 py-2 text-sm border border-[#D6D3CD] rounded-lg focus:outline-none focus:border-[#111111]"
              />
              <button
                type="button"
                onClick={() => setShowSignInPass((v) => !v)}
                aria-label={showSignInPass ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6E6A63] hover:text-[#111111] cursor-pointer"
              >
                {showSignInPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 text-xs font-semibold ink-gradient-bar text-white rounded-lg hover:opacity-95 transition-opacity cursor-pointer"
          >
            {isAdmin ? 'Sign In to Admin Console' : 'Sign In with Phone'}
          </button>

          {/* Quick Demo Credentials Helper */}
          <div className="pt-3 border-t border-[#ECE9E2] space-y-2">
            <p className="text-[11px] font-medium text-[#6E6A63]">
              Quick Demo {isAdmin ? 'Admin' : 'Customer'} Accounts (Fill or 1-Click Sign In):
            </p>
            <div className="space-y-1.5">
              {accountsList.slice(0, 3).map((acc) => (
                <div
                  key={acc.id}
                  className="p-2.5 bg-[#FAF9F7] border border-[#E5E2DC] rounded-lg flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#111111] truncate">
                      {acc.name}
                    </p>
                    <p className="text-[11px] font-mono text-[#6E6A63] truncate">
                      {acc.phone} · Pass: {acc.password ?? '123456'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setSignInPhone(acc.phone);
                        setSignInPassword(acc.password ?? (isAdmin ? 'admin123' : '123456'));
                        setErrorMsg(null);
                      }}
                      className="px-2 py-1 text-[11px] font-medium border border-[#D6D3CD] bg-white rounded hover:border-[#111111] cursor-pointer"
                    >
                      Fill
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (isAdmin) {
                          loginDemoAdmin(acc.id);
                        } else {
                          loginDemoUser(acc.id);
                        }
                        onSuccess?.();
                      }}
                      className="px-2.5 py-1 text-[11px] font-semibold bg-[var(--ink-primary)] text-white rounded hover:bg-[var(--ink-accent)] cursor-pointer"
                    >
                      Enter
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </form>
      )}

      {/* 2. SIGN UP FORM */}
      {mode === 'signup' && (
        <form onSubmit={handleSignUp} className="space-y-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
              {isAdmin ? 'Admin / Manager Full Name' : 'Full Name'}
            </label>
            <input
              type="text"
              required
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              placeholder={isAdmin ? 'e.g. Arjun Menon' : 'e.g. Meera Sundar'}
              className="w-full px-3 py-2 text-sm border border-[#D6D3CD] rounded-lg focus:outline-none focus:border-[#111111]"
            />
          </div>

          <div className={compact ? 'space-y-3' : 'grid grid-cols-1 sm:grid-cols-2 gap-3'}>
            <div>
              <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                Mobile Phone Number *
              </label>
              <input
                type="tel"
                required
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-3 py-2 text-sm font-mono border border-[#D6D3CD] rounded-lg focus:outline-none focus:border-[#111111]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                {isAdmin ? 'Studio Branch / City' : 'City'}
              </label>
              <input
                type="text"
                value={regCity}
                onChange={(e) => setRegCity(e.target.value)}
                placeholder="Chennai"
                className="w-full px-3 py-2 text-sm border border-[#D6D3CD] rounded-lg focus:outline-none focus:border-[#111111]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
              Email Address (Optional)
            </label>
            <input
              type="email"
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3 py-2 text-sm border border-[#D6D3CD] rounded-lg focus:outline-none focus:border-[#111111]"
            />
          </div>

          <div className={compact ? 'space-y-3' : 'grid grid-cols-1 sm:grid-cols-2 gap-3'}>
            <div>
              <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                Password (min 6 chars) *
              </label>
              <div className="relative">
                <input
                  type={showRegPass ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Create password"
                  className="w-full pl-3 pr-9 py-2 text-sm border border-[#D6D3CD] rounded-lg focus:outline-none focus:border-[#111111]"
                />
                <button
                  type="button"
                  onClick={() => setShowRegPass((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6E6A63] cursor-pointer"
                >
                  {showRegPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                Confirm Password *
              </label>
              <input
                type={showRegPass ? 'text' : 'password'}
                required
                minLength={6}
                value={regConfirmPassword}
                onChange={(e) => setRegConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full px-3 py-2 text-sm border border-[#D6D3CD] rounded-lg focus:outline-none focus:border-[#111111]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 text-xs font-semibold ink-gradient-bar text-white rounded-lg hover:opacity-95 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>{isAdmin ? 'Register & Open Admin' : 'Register Phone & Sign In'}</span>
          </button>
        </form>
      )}

      {/* 3. FORGOT PASSWORD (PHONE OTP RESET) */}
      {mode === 'forgot' && (
        <div className="space-y-3.5">
          {!sentOtp ? (
            <form onSubmit={handleRequestOtp} className="space-y-3">
              <p className="text-xs text-[#57534E] leading-relaxed">
                Enter your registered mobile number to receive a 6-digit verification code and set a new password.
              </p>
              <div>
                <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                  Registered Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={resetPhone}
                  onChange={(e) => setResetPhone(e.target.value)}
                  placeholder={isAdmin ? '+91 98400 11223' : '+91 98401 44210'}
                  className="w-full px-3 py-2 text-sm font-mono border border-[#D6D3CD] rounded-lg focus:outline-none focus:border-[#111111]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 px-4 text-xs font-semibold ink-gradient-bar text-white rounded-lg hover:opacity-95 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                <span>Send Verification OTP</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-3">
              {/* Simulated SMS OTP Display for Local Prototype Testing */}
              <div className="p-3 bg-[#FAF9F7] border border-[#111111]/20 rounded-lg flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] text-[#57534E]">
                    Demo SMS OTP{resetUserName ? ` for ${resetUserName}` : ''}:
                  </p>
                  <p className="font-mono text-base font-bold tracking-widest text-[#111111]">
                    {sentOtp}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEnteredOtp(sentOtp)}
                  className="px-2.5 py-1.5 text-[11px] font-semibold bg-[#111111] text-white rounded cursor-pointer"
                >
                  Auto-fill OTP
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                  Enter 6-Digit OTP
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={enteredOtp}
                  onChange={(e) => setEnteredOtp(e.target.value)}
                  placeholder="Enter OTP"
                  className="w-full px-3 py-2 text-sm font-mono tracking-widest border border-[#D6D3CD] rounded-lg focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                  New Password (min 6 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password"
                  className="w-full px-3 py-2 text-sm border border-[#D6D3CD] rounded-lg focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full px-3 py-2 text-sm border border-[#D6D3CD] rounded-lg focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSentOtp(null);
                    setEnteredOtp('');
                    setInfoMsg(null);
                    setErrorMsg(null);
                  }}
                  className="px-3 py-2.5 text-xs font-medium border border-[#D6D3CD] rounded-lg cursor-pointer"
                >
                  Change Phone
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 text-xs font-semibold ink-gradient-bar text-white rounded-lg hover:opacity-95 transition-opacity cursor-pointer"
                >
                  Update Password &amp; Sign In
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

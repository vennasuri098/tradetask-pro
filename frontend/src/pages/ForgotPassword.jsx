import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Mail, KeyRound, Lock, ArrowLeft, Loader2, ArrowRight } from 'lucide-react';

export const ForgotPassword = () => {
  const { forgotPassword, verifyOtp, resetPassword } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  
  const [devOtp, setDevOtp] = useState(''); // Dev OTP banner helper
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step 1: Submit Email for Reset OTP
  const handleRequestResetOtp = async (e) => {
    e.preventDefault();
    if (!email) {
      showToast('Email address is required', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await forgotPassword(email);
      showToast(data.message, 'success');
      if (data.devOtp) {
        setDevOtp(data.devOtp);
      }
      setStep(2);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 2: Submit OTP for Verification
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp) {
      showToast('OTP code is required', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await verifyOtp(email, otp, 'reset');
      showToast(data.message, 'success');
      setStep(3);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 3: Complete Password Reset
  const handleCompleteReset = async (e) => {
    e.preventDefault();
    if (!password) {
      showToast('New password is required', 'warning');
      return;
    }

    if (password.length < 6) {
      showToast('Password must be at least 6 characters long', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await resetPassword(email, password);
      showToast(data.message, 'success');
      navigate('/login');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gray-50 dark:bg-darkBg transition-colors duration-300">
      
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20 dark:opacity-40">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brandBlue/35 rounded-full filter blur-[120px]"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/25 rounded-full filter blur-[120px]"></div>
      </div>

      <div className="max-w-md w-full glass-card p-8 border border-gray-200/50 dark:border-gray-800/50 z-10 relative">
        
        {/* Step Indicator */}
        <div className="flex items-center justify-between mb-8 px-4">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all ${
                  step >= s
                    ? 'bg-brandBlue border-brandBlue text-white shadow-lg'
                    : 'border-gray-300 dark:border-gray-700 text-gray-400 dark:text-gray-600 bg-transparent'
                }`}
              >
                {s}
              </div>
              {s < 3 && (
                <div
                  className={`w-12 h-0.5 mx-2 transition-all ${
                    step > s ? 'bg-brandBlue' : 'bg-gray-300 dark:bg-gray-700'
                  }`}
                ></div>
              )}
            </div>
          ))}
        </div>

        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Reset Password
          </h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            {step === 1 && 'Enter your email to request a reset password OTP'}
            {step === 2 && 'Verify the 6-digit OTP code sent to your email'}
            {step === 3 && 'Enter a secure new password for your account'}
          </p>
        </div>

        {/* Step 1: Email Form */}
        {step === 1 && (
          <form onSubmit={handleRequestResetOtp} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Mail className="w-5 h-5" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-700 rounded-xl bg-white dark:bg-darkBg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brandBlue focus:border-transparent transition-all"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <Link
                to="/login"
                className="flex-1 flex justify-center items-center py-3.5 px-4 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-semibold text-gray-600 dark:text-gray-300 bg-transparent hover:bg-gray-100 dark:hover:bg-darkCard transition-all"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Link>
              
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-[2] flex justify-center items-center py-3.5 px-4 border border-transparent rounded-xl shadow-lg text-sm font-bold text-white bg-gradient-to-r from-brandBlue to-indigo-600 hover:from-brandBlue/90 hover:to-indigo-600/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brandBlue disabled:opacity-50 disabled:cursor-not-allowed transition-all transform active:scale-95 duration-150"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    Sending OTP...
                  </>
                ) : (
                  <>
                    Send OTP
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Step 2: OTP Form */}
        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-6">
            
            {/* Dev Mode Banner */}
            {devOtp && (
              <div className="p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5 text-amber-600 dark:text-yellow-400 text-xs font-medium space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-yellow-500 animate-ping"></span>
                  Development Mode OTP:
                </p>
                <p className="text-lg font-mono tracking-widest text-center py-1 font-bold">
                  {devOtp}
                </p>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Enter 6-Digit OTP
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <KeyRound className="w-5 h-5" />
                </span>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-700 rounded-xl bg-white dark:bg-darkBg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brandBlue focus:border-transparent text-center font-mono tracking-widest text-lg transition-all"
                  placeholder="000000"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 flex justify-center items-center py-3.5 px-4 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-semibold text-gray-600 dark:text-gray-300 bg-transparent hover:bg-gray-100 dark:hover:bg-darkCard transition-all"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </button>
              
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-[2] flex justify-center items-center py-3.5 px-4 border border-transparent rounded-xl shadow-lg text-sm font-bold text-white bg-gradient-to-r from-brandBlue to-indigo-600 hover:from-brandBlue/90 hover:to-indigo-600/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brandBlue disabled:opacity-50 disabled:cursor-not-allowed transition-all transform active:scale-95 duration-150"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    Verifying...
                  </>
                ) : (
                  'Verify Code'
                )}
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Password Reset Form */}
        {step === 3 && (
          <form onSubmit={handleCompleteReset} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                New Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Lock className="w-5 h-5" />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-700 rounded-xl bg-white dark:bg-darkBg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brandBlue focus:border-transparent transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex justify-center items-center py-3.5 px-4 border border-transparent rounded-xl shadow-lg text-sm font-bold text-white bg-gradient-to-r from-brandBlue to-indigo-600 hover:from-brandBlue/90 hover:to-indigo-600/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brandBlue disabled:opacity-50 disabled:cursor-not-allowed transition-all transform active:scale-95 duration-150"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Resetting Password...
                </>
              ) : (
                'Save New Password'
              )}
            </button>
          </form>
        )}

      </div>
    </div>
  );
};
export default ForgotPassword;

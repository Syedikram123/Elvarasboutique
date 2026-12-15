import React, { useState } from 'react';
import { useApp, AuthTabType } from '../context/AppContext';
import {
  Lock,
  Mail,
  User as UserIcon,
  Phone,
  MapPin,
  Shield,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  ShoppingBag,
  CheckCircle2,
  ArrowLeft
} from 'lucide-react';

export const AuthPage: React.FC = () => {
  const {
    authTab,
    setAuthTab,
    loginUser,
    registerUser,
    setActiveView,
    addToast,
  } = useApp();

  // Customer Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Customer Register form state
  const [regData, setRegData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
  });
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  // Admin Login form state
  const [adminEmail, setAdminEmail] = useState('admin@elvara.com');
  const [adminPassword, setAdminPassword] = useState('admin123');
  const [showAdminPassword, setShowAdminPassword] = useState(false);

  // Handlers
  const handleCustomerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoggingIn) return;
    if (!loginEmail.trim() || !loginPassword) {
      addToast('Email and password are required.', 'warning');
      return;
    }

    setIsLoggingIn(true);
    try {
      await loginUser(loginEmail, loginPassword, 'customer');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleCustomerRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegistering) return;

    if (!regData.name.trim() || !regData.email.trim()) {
      addToast('Name and email are required.', 'warning');
      return;
    }

    const password = regData.password || 'customer123';
    if (password.length < 6) {
      addToast('Password must be at least 6 characters.', 'warning');
      return;
    }
    if (password !== regData.confirmPassword) {
      addToast('Passwords do not match.', 'error');
      return;
    }

    setIsRegistering(true);
    try {
      await registerUser({
        name: regData.name,
        email: regData.email,
        password,
        phone: regData.phone,
        address: regData.address,
        city: regData.city,
        postalCode: regData.postalCode,
      });
    } finally {
      setIsRegistering(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoggingIn) return;

    setIsLoggingIn(true);
    try {
      await loginUser(adminEmail, adminPassword, 'admin');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleFillCustomerDemo = async () => {
    if (isLoggingIn) return;
    setLoginEmail('aria.m@example.com');
    setLoginPassword('customer123');
    setIsLoggingIn(true);
    try {
      await loginUser('aria.m@example.com', 'customer123', 'customer');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleFillAdminDemo = async () => {
    if (isLoggingIn) return;
    setAdminEmail('admin@elvara.com');
    setAdminPassword('admin123');
    setIsLoggingIn(true);
    try {
      await loginUser('admin@elvara.com', 'admin123', 'admin');
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="min-h-[85vh] bg-[#FAF8F5] py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
      <div className="max-w-xl w-full mx-auto">
        
        {/* Back to Storefront Link */}
        <button
          onClick={() => setActiveView('shop')}
          className="inline-flex items-center gap-2 text-xs text-stone-600 hover:text-stone-900 mb-6 font-medium transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Storefront Catalogue</span>
        </button>

        {/* Card Enclosure */}
        <div className="bg-white border border-stone-200/90 rounded-xl shadow-sm overflow-hidden">
          
          {/* Card Header & Brand Title */}
          <div className="p-6 sm:p-8 text-center border-b border-stone-100 bg-[#FAF8F5]/50">
            <h1 className="text-3xl font-serif tracking-tight text-stone-900 mb-2">
              Elvara&apos;s Boutique
            </h1>
            <p className="text-xs text-stone-500 max-w-sm mx-auto font-light leading-relaxed">
              Sign in to manage your couture orders, save bespoke measurements, or access the boutique management portal.
            </p>

            {/* Segmented Tab Bar (Customer Login, Registration, Admin Login) */}
            <div className="mt-6 inline-flex p-1 bg-stone-100 rounded-lg text-xs font-medium w-full max-w-md">
              <button
                type="button"
                onClick={() => setAuthTab('customer-login')}
                className={`flex-1 py-2 px-2.5 rounded-md transition-colors text-center cursor-pointer whitespace-nowrap ${
                  authTab === 'customer-login'
                    ? 'bg-white text-stone-900 shadow-xs font-semibold'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Customer Sign In
              </button>

              <button
                type="button"
                onClick={() => setAuthTab('customer-register')}
                className={`flex-1 py-2 px-2.5 rounded-md transition-colors text-center cursor-pointer whitespace-nowrap ${
                  authTab === 'customer-register'
                    ? 'bg-white text-stone-900 shadow-xs font-semibold'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Register Account
              </button>

              <button
                type="button"
                onClick={() => setAuthTab('admin-login')}
                className={`flex-1 py-2 px-2.5 rounded-md transition-colors text-center cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5 ${
                  authTab === 'admin-login'
                    ? 'bg-stone-900 text-white shadow-xs font-semibold'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Shield className="w-3 h-3 text-amber-400" />
                <span>Admin Portal</span>
              </button>
            </div>
          </div>

          {/* Form Content Area */}
          <div className="p-6 sm:p-8">
            
            {/* 1. CUSTOMER SIGN IN */}
            {authTab === 'customer-login' && (
              <form onSubmit={handleCustomerLogin} className="space-y-4">
                
                {/* Demo Helper Banner */}
                <div className="p-3 bg-stone-50 border border-stone-200 rounded-lg flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-semibold text-stone-900">Demo Customer Profile</div>
                    <div className="text-[11px] text-stone-500 font-mono">aria.m@example.com · customer123</div>
                  </div>
                  <button
                    type="button"
                    onClick={handleFillCustomerDemo}
                    className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded text-[11px] font-medium transition-colors cursor-pointer shrink-0"
                  >
                    1-Click Sign In
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="aria.m@example.com"
                      className="w-full bg-white border border-stone-300 rounded-md pl-9 pr-3 py-2 text-xs text-stone-900 outline-none focus:border-stone-900"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-stone-700">
                      Password
                    </label>
                    <span className="text-[11px] text-stone-400">Default: customer123</span>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-white border border-stone-300 rounded-md pl-9 pr-10 py-2 text-xs text-stone-900 outline-none focus:border-stone-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-700 cursor-pointer"
                    >
                      {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full py-3 bg-stone-900 hover:bg-stone-800 disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs uppercase tracking-wider font-semibold rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  <span>{isLoggingIn ? 'Signing In...' : 'Sign In as Customer'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="pt-3 text-center text-xs text-stone-500 border-t border-stone-100">
                  New to Elvara&apos;s Boutique?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthTab('customer-register')}
                    className="text-stone-900 font-semibold underline hover:text-amber-800 cursor-pointer"
                  >
                    Create a Customer Account
                  </button>
                </div>
              </form>
            )}

            {/* 2. CUSTOMER REGISTRATION */}
            {authTab === 'customer-register' && (
              <form onSubmit={handleCustomerRegister} className="space-y-4">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Full Name *
                    </label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        required
                        value={regData.name}
                        onChange={(e) => setRegData({ ...regData, name: e.target.value })}
                        placeholder="e.g. Maya Lin"
                        className="w-full bg-white border border-stone-300 rounded-md pl-9 pr-3 py-2 text-xs text-stone-900 outline-none focus:border-stone-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                      <input
                        type="email"
                        required
                        value={regData.email}
                        onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                        placeholder="maya@example.com"
                        className="w-full bg-white border border-stone-300 rounded-md pl-9 pr-3 py-2 text-xs text-stone-900 outline-none focus:border-stone-900"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Password *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                      <input
                        type={showRegPassword ? 'text' : 'password'}
                        required
                        value={regData.password}
                        onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                        placeholder="Create password"
                        className="w-full bg-white border border-stone-300 rounded-md pl-9 pr-10 py-2 text-xs text-stone-900 outline-none focus:border-stone-900"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword(!showRegPassword)}
                        className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-700 cursor-pointer"
                      >
                        {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Confirm Password *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                      <input
                        type={showRegPassword ? 'text' : 'password'}
                        required
                        value={regData.confirmPassword}
                        onChange={(e) => setRegData({ ...regData, confirmPassword: e.target.value })}
                        placeholder="Repeat password"
                        className="w-full bg-white border border-stone-300 rounded-md pl-9 pr-3 py-2 text-xs text-stone-900 outline-none focus:border-stone-900"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Phone Number (for Courier &amp; Delivery Updates)
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                    <input
                      type="tel"
                      value={regData.phone}
                      onChange={(e) => setRegData({ ...regData, phone: e.target.value })}
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-white border border-stone-300 rounded-md pl-9 pr-3 py-2 text-xs text-stone-900 outline-none focus:border-stone-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Delivery Address
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={regData.address}
                      onChange={(e) => setRegData({ ...regData, address: e.target.value })}
                      placeholder="Street, apartment or suite number"
                      className="w-full bg-white border border-stone-300 rounded-md pl-9 pr-3 py-2 text-xs text-stone-900 outline-none focus:border-stone-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">City</label>
                    <input
                      type="text"
                      value={regData.city}
                      onChange={(e) => setRegData({ ...regData, city: e.target.value })}
                      placeholder="e.g. San Francisco"
                      className="w-full bg-white border border-stone-300 rounded-md px-3 py-2 text-xs text-stone-900 outline-none focus:border-stone-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">Postal Code</label>
                    <input
                      type="text"
                      value={regData.postalCode}
                      onChange={(e) => setRegData({ ...regData, postalCode: e.target.value })}
                      placeholder="94107"
                      className="w-full bg-white border border-stone-300 rounded-md px-3 py-2 text-xs text-stone-900 outline-none focus:border-stone-900"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isRegistering}
                  className="w-full py-3 bg-stone-900 hover:bg-stone-800 disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs uppercase tracking-wider font-semibold rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isRegistering ? 'Creating Account...' : 'Create Account &amp; Start Shopping'}</span>
                </button>

                <div className="pt-3 text-center text-xs text-stone-500 border-t border-stone-100">
                  Already registered?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthTab('customer-login')}
                    className="text-stone-900 font-semibold underline hover:text-amber-800 cursor-pointer"
                  >
                    Sign In
                  </button>
                </div>
              </form>
            )}

            {/* 3. OWNER / ADMIN PORTAL LOGIN */}
            {authTab === 'admin-login' && (
              <form onSubmit={handleAdminLogin} className="space-y-4">
                
                {/* Admin Highlight Box */}
                <div className="p-3.5 bg-amber-50/80 border border-amber-300/80 rounded-lg flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-semibold text-amber-950 flex items-center gap-1.5">
                      <Shield className="w-4 h-4 text-amber-800" />
                      <span>Boutique Owner Credentials</span>
                    </div>
                    <div className="text-[11px] text-amber-900 font-mono mt-0.5">
                      admin@elvara.com · admin123
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleFillAdminDemo}
                    className="px-3.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded text-[11px] font-medium transition-colors cursor-pointer shrink-0"
                  >
                    Instant Admin Access
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Administrator Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                    <input
                      type="email"
                      required
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="admin@elvara.com"
                      className="w-full bg-white border border-stone-300 rounded-md pl-9 pr-3 py-2 text-xs text-stone-900 outline-none focus:border-stone-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Master Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                    <input
                      type={showAdminPassword ? 'text' : 'password'}
                      required
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-white border border-stone-300 rounded-md pl-9 pr-10 py-2 text-xs text-stone-900 outline-none focus:border-stone-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminPassword(!showAdminPassword)}
                      className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-700 cursor-pointer"
                    >
                      {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full py-3 bg-stone-900 hover:bg-stone-800 disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs uppercase tracking-wider font-semibold rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  <Shield className="w-4 h-4 text-amber-400" />
                  <span>{isLoggingIn ? 'Verifying...' : 'Access Management Console'}</span>
                </button>

                <div className="pt-3 text-center text-xs text-stone-500 border-t border-stone-100">
                  Are you a customer?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthTab('customer-login')}
                    className="text-stone-900 font-semibold underline hover:text-amber-800 cursor-pointer"
                  >
                    Customer Sign In
                  </button>
                </div>
              </form>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};

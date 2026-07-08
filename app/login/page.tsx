'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import { insforge } from '@/lib/insforge';
import { useAuth } from '@/lib/auth';
import { Shield, ArrowRight, Loader2, Mail, Lock, User, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const searchParams = useSearchParams();
  const isSignupParam = searchParams.get('signup') === 'true';
  
  const [isSignup, setIsSignup] = useState(isSignupParam);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [curp, setCurp] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (isSignup) {
        // 1. Auth Signup
        const { data: authData, error: signUpError } = await insforge.auth.signUp({ 
          email, 
          password,
          name 
        });
        if (signUpError) throw signUpError;
        
        const userId = authData?.user?.id;
        if (!userId) throw new Error('User creation failed');

        // 2. Create User Profile in DB
        const { error: profileError } = await insforge.database
          .from('users')
          .insert([{
            id: userId,
            email,
            full_name: name,
            phone: phone,
            document_id: curp,
            kyc_status: 'pending',
            status: 'active'
          }]);
        
        if (profileError) console.error('Profile creation error:', profileError);

        // 3. Register Financial Account (STP + Pomelo)
        // We use the server action for this
        const { registerFinancialAccountAction } = await import('@/app/actions/baas');
        const baasResult = await registerFinancialAccountAction({
          fullName: name,
          email,
          curp,
          phone,
          userId
        });

        if (!baasResult.success) {
          console.error('BaaS Registration Error:', baasResult.error);
          // We don't block login if BaaS fails, but we log it
        }

        setSuccess('Account created successfully! Redirecting...');
      } else {
        const { error: signInError } = await insforge.auth.signInWithPassword({ 
          email, 
          password 
        });
        if (signInError) throw signInError;
      }
      
      await refresh();
      setTimeout(() => router.push('/dashboard'), 1500);
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-8">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-12 h-12 bg-teal-600 rounded-2xl flex items-center justify-center shadow-xl shadow-teal-200 group-hover:scale-110 transition-transform">
              <Shield className="text-white w-7 h-7" />
            </div>
            <span className="text-3xl font-bold tracking-tight text-slate-900">Nexus<span className="text-teal-600">bank</span></span>
          </Link>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-10 rounded-[32px] shadow-2xl shadow-slate-200/60 border border-slate-100"
        >
          <div className="mb-10 text-center">
            <h1 className="text-3xl font-extrabold text-slate-900 mb-2">
              {isSignup ? 'Create Account' : 'Welcome Back'}
            </h1>
            <p className="text-slate-500 font-medium">
              {isSignup 
                ? 'Join 500,000+ users saving with Nexusbank' 
                : 'Secure access to your personal finance dashboard'}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 animate-in fade-in slide-in-from-top-1">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <p className="text-sm font-medium text-red-600 leading-tight">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-teal-50 border border-teal-100 rounded-2xl flex items-start gap-3 animate-in fade-in slide-in-from-top-1">
              <Shield className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
              <p className="text-sm font-medium text-teal-600 leading-tight">{success}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {isSignup && (
              <>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 ml-1">Full Name</label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                    <input 
                      type="text" 
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-teal-100 focus:border-teal-600 transition-all text-slate-900 font-medium placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1">CURP</label>
                    <input 
                      type="text" 
                      required
                      value={curp}
                      onChange={(e) => setCurp(e.target.value.toUpperCase())}
                      placeholder="ABCD123456..."
                      maxLength={18}
                      className="w-full px-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-teal-100 focus:border-teal-600 transition-all text-slate-900 font-medium placeholder:text-slate-400"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1">Phone</label>
                    <input 
                      type="tel" 
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="5512345678"
                      className="w-full px-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-teal-100 focus:border-teal-600 transition-all text-slate-900 font-medium placeholder:text-slate-400"
                    />
                  </div>
                </div>
              </>
            )}

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@example.com"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-teal-100 focus:border-teal-600 transition-all text-slate-900 font-medium placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-sm font-bold text-slate-700">Password</label>
                {!isSignup && (
                  <button type="button" className="text-xs font-bold text-teal-600 hover:text-teal-700">Forgot?</button>
                )}
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-teal-100 focus:border-teal-600 transition-all text-slate-900 font-medium placeholder:text-slate-400"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-4 bg-teal-600 text-white rounded-2xl font-bold text-lg hover:bg-teal-700 transition-all shadow-xl shadow-teal-200 flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  {isSignup ? 'Create Account' : 'Sign In'}
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <button 
              onClick={() => setIsSignup(!isSignup)}
              className="text-sm font-bold text-slate-500 hover:text-teal-600 transition-colors"
            >
              {isSignup ? 'Already have an account? Sign in' : "Don't have an account? Create one"}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'motion/react';
import { 
  Shield, 
  Zap, 
  Globe, 
  ArrowRight, 
  CreditCard, 
  Smartphone, 
  Lock 
} from 'lucide-react';
import { useAuth } from '@/lib/auth';

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-slate-100 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-teal-700 rounded-xl flex items-center justify-center shadow-lg shadow-teal-200">
            <Shield className="text-white w-6 h-6" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-slate-900">Nexus<span className="text-teal-600">bank</span></span>
        </div>
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <Link href="#features" className="hover:text-teal-600 transition-colors">Features</Link>
          <Link href="#security" className="hover:text-teal-600 transition-colors">Security</Link>
          <Link href="#about" className="hover:text-teal-600 transition-colors">About</Link>
        </nav>
        <div className="flex items-center gap-4">
          {user ? (
            <Link 
              href="/dashboard" 
              className="px-5 py-2.5 bg-teal-600 text-white rounded-full font-semibold text-sm hover:bg-teal-700 transition-all shadow-md hover:shadow-lg"
            >
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-sm font-semibold text-slate-700 hover:text-teal-600 transition-colors">Log in</Link>
              <Link 
                href="/login?signup=true" 
                className="px-5 py-2.5 bg-teal-600 text-white rounded-full font-semibold text-sm hover:bg-teal-700 transition-all shadow-md hover:shadow-lg"
              >
                Open Account
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative pt-20 pb-32 overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="z-10"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-bold uppercase tracking-wider mb-6">
                <Zap className="w-3 h-3" />
                The Future of Banking is Here
              </div>
              <h1 className="text-5xl lg:text-7xl font-extrabold text-slate-900 tracking-tight leading-[1.1] mb-6">
                Banking for the <span className="text-teal-600 italic">Next</span> Generation.
              </h1>
              <p className="text-xl text-slate-600 mb-8 max-w-lg leading-relaxed">
                Experience seamless financial management with military-grade security and lightning-fast transfers. No hidden fees, just pure innovation.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link 
                  href="/login?signup=true" 
                  className="px-8 py-4 bg-teal-600 text-white rounded-2xl font-bold text-lg hover:bg-teal-700 transition-all shadow-xl shadow-teal-200 flex items-center justify-center gap-2 group"
                >
                  Start Saving Now
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <div className="flex items-center gap-4 px-6 py-4 text-slate-500 font-medium">
                  <div className="flex -space-x-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden relative">
                        <Image 
                          src={`https://i.pravatar.cc/150?u=${i}`} 
                          alt="user" 
                          fill
                          className="object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    ))}
                  </div>
                  <span className="text-sm">Trusted by 500k+ users</span>
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative lg:h-[600px] flex items-center justify-center"
            >
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-teal-100/50 rounded-full blur-[100px] -z-10" />
              <div className="relative w-full max-w-md">
                {/* Mock Phone UI */}
                <div className="bg-slate-900 rounded-[40px] p-3 shadow-2xl border-[8px] border-slate-800">
                  <div className="bg-slate-50 rounded-[32px] h-[500px] overflow-hidden relative flex flex-col">
                    <div className="p-6">
                      <div className="flex justify-between items-center mb-6">
                        <div className="w-8 h-8 rounded-full bg-slate-200" />
                        <Shield className="w-5 h-5 text-teal-600" />
                      </div>
                      <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Current Balance</div>
                      <div className="text-3xl font-bold text-slate-900 mb-6">$12,450.80</div>
                      
                      <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center">
                                <CreditCard className="w-5 h-5 text-slate-400" />
                              </div>
                              <div>
                                <div className="text-sm font-bold text-slate-900">Purchase at {i === 1 ? 'Apple' : i === 2 ? 'Starbucks' : 'Amazon'}</div>
                                <div className="text-xs text-slate-500">Today, 2:45 PM</div>
                              </div>
                            </div>
                            <div className="text-sm font-bold text-red-500">-$12.50</div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="mt-auto bg-white border-t border-slate-100 p-6 flex justify-around">
                      <div className="w-2 h-2 rounded-full bg-teal-600" />
                      <div className="w-2 h-2 rounded-full bg-slate-200" />
                      <div className="w-2 h-2 rounded-full bg-slate-200" />
                    </div>
                  </div>
                </div>
                {/* Floaties */}
                <motion.div 
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -top-6 -right-6 bg-white p-4 rounded-2xl shadow-xl border border-slate-100"
                >
                  <CreditCard className="w-8 h-8 text-teal-600" />
                </motion.div>
                <motion.div 
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-xl border border-slate-100"
                >
                  <Lock className="w-8 h-8 text-teal-600" />
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 bg-slate-50">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl font-bold text-slate-900 mb-4">Everything you need to manage money</h2>
              <p className="text-slate-600">Powerful features built for individuals and businesses alike. Secure, simple, and always available.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { title: 'Global Transfers', desc: 'Send money anywhere in the world instantly with zero fees between Nexus accounts.', icon: Globe },
                { title: 'Instant Notifications', desc: 'Get real-time alerts for every transaction so you always stay in control.', icon: Smartphone },
                { title: 'Military-Grade Security', desc: 'Your data is encrypted with AES-256 and protected by advanced multi-factor auth.', icon: Shield },
              ].map((feature, idx) => (
                <div key={idx} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-teal-50 rounded-2xl flex items-center justify-center mb-6">
                    <feature.icon className="w-6 h-6 text-teal-600" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                  <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-100 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <Shield className="text-teal-600 w-6 h-6" />
            <span className="text-xl font-bold text-slate-900">Nexusbank</span>
          </div>
          <div className="flex gap-8 text-sm text-slate-500">
            <Link href="#" className="hover:text-teal-600">Privacy Policy</Link>
            <Link href="#" className="hover:text-teal-600">Terms of Service</Link>
            <Link href="#" className="hover:text-teal-600">Help Center</Link>
          </div>
          <div className="text-sm text-slate-400">
            © 2026 Nexusbank Financial Inc. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

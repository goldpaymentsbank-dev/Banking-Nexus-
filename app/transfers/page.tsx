'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowUpRight, 
  Search, 
  User, 
  ShieldCheck, 
  Loader2, 
  CheckCircle2,
  AlertCircle,
  CreditCard,
  DollarSign
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { insforge } from '@/lib/insforge';
import AppLayout from '@/components/AppLayout';
import { motion, AnimatePresence } from 'motion/react';

export default function Transfers() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [balance, setBalance] = useState(0);
  const [accountId, setAccountId] = useState('');
  const [amount, setAmount] = useState('');
  const [recipientAccount, setRecipientAccount] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }

    const fetchBalance = async () => {
      const { data } = await insforge.database
        .from('bank_accounts')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .limit(1)
        .single();
      
      if (data) {
        setBalance(Number(data.balance));
        setAccountId(data.id);
      }
    };

    fetchBalance();
  }, [user, authLoading, router]);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !accountId) return;
    
    const transferAmount = parseFloat(amount);
    if (isNaN(transferAmount) || transferAmount <= 0) {
      setError('Please enter a valid amount.');
      return;
    }

    if (transferAmount > balance) {
      setError('Insufficient funds for this transfer.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/baas/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: transferAmount,
          clabe: recipientAccount,
          beneficiaryName: recipientName,
          description: description,
          accountId: accountId,
          userId: user.id
        })
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Transfer failed');
      }

      setSuccess(true);
      setBalance(prev => prev - transferAmount);
      // Reset form
      setAmount('');
      setRecipientAccount('');
      setRecipientName('');
      setDescription('');
    } catch (err: any) {
      setError(err.message || 'Transfer failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return null;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-10 text-center md:text-left">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Transfer Funds</h1>
          <p className="text-slate-500 font-medium mt-1">Move money instantly between accounts or to friends.</p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Transfer Form */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm">
              <AnimatePresence mode="wait">
                {success ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="py-12 flex flex-col items-center text-center"
                  >
                    <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-6">
                      <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Transfer Successful!</h2>
                    <p className="text-slate-500 font-medium mb-8">The funds have been sent and are now available in the recipient&apos;s account.</p>
                    <button 
                      onClick={() => setSuccess(false)}
                      className="px-8 py-3 bg-teal-600 text-white rounded-2xl font-bold hover:bg-teal-700 transition-all shadow-lg shadow-teal-200"
                    >
                      Make Another Transfer
                    </button>
                  </motion.div>
                ) : (
                  <motion.form 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onSubmit={handleTransfer} 
                    className="space-y-6"
                  >
                    {error && (
                      <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                        <p className="text-sm font-medium text-red-600 leading-tight">{error}</p>
                      </div>
                    )}

                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 ml-1">Recipient Name</label>
                        <div className="relative group">
                          <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                          <input 
                            type="text" 
                            required
                            value={recipientName}
                            onChange={(e) => setRecipientName(e.target.value)}
                            placeholder="John Wick"
                            className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-teal-100 focus:border-teal-600 transition-all text-slate-900 font-medium"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 ml-1">Account Number</label>
                        <div className="relative group">
                          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
                          <input 
                            type="text" 
                            required
                            value={recipientAccount}
                            onChange={(e) => setRecipientAccount(e.target.value)}
                            placeholder="NX123456789"
                            className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-teal-100 focus:border-teal-600 transition-all text-slate-900 font-medium"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 ml-1">Amount to Send</label>
                      <div className="relative group">
                        <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-teal-600 group-focus-within:scale-110 transition-transform" />
                        <input 
                          type="number" 
                          required
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          placeholder="0.00"
                          className="w-full pl-12 pr-4 py-6 bg-slate-50 border border-slate-100 rounded-3xl focus:outline-none focus:ring-4 focus:ring-teal-100 focus:border-teal-600 transition-all text-3xl font-extrabold text-slate-900 placeholder:text-slate-300"
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">USD</div>
                      </div>
                      <div className="flex justify-between items-center px-1">
                        <p className="text-xs font-bold text-slate-400">Daily limit: $10,000.00</p>
                        <p className="text-xs font-bold text-teal-600">Available: ${balance.toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 ml-1">Description (Optional)</label>
                      <input 
                        type="text" 
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Dinner, rent, gift..."
                        className="w-full px-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-teal-100 focus:border-teal-600 transition-all text-slate-900 font-medium"
                      />
                    </div>

                    <div className="pt-4">
                      <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full py-5 bg-teal-600 text-white rounded-[24px] font-bold text-lg hover:bg-teal-700 transition-all shadow-xl shadow-teal-200 flex items-center justify-center gap-3 group disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                        {loading ? (
                          <Loader2 className="w-6 h-6 animate-spin" />
                        ) : (
                          <>
                            Confirm & Send Money
                            <ArrowUpRight className="w-5 h-5 group-hover:-translate-y-1 group-hover:translate-x-1 transition-transform" />
                          </>
                        )}
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right Column: Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Summary Card */}
            <div className="bg-slate-900 rounded-[32px] p-8 text-white relative overflow-hidden shadow-xl shadow-slate-200">
              <div className="absolute top-0 right-0 w-32 h-32 bg-teal-600/20 rounded-full blur-3xl -mr-16 -mt-16" />
              <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-6">Nexus Safety</h3>
              <div className="flex items-start gap-4 mb-6">
                <div className="w-10 h-10 rounded-xl bg-teal-600/20 flex items-center justify-center border border-teal-600/30">
                  <ShieldCheck className="w-5 h-5 text-teal-400" />
                </div>
                <div>
                  <div className="text-sm font-bold">End-to-End Encryption</div>
                  <p className="text-[10px] font-medium text-slate-400 mt-1 leading-tight">Every transaction is protected by bank-level encryption and 24/7 fraud monitoring.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-teal-600/20 flex items-center justify-center border border-teal-600/30">
                  <CreditCard className="w-5 h-5 text-teal-400" />
                </div>
                <div>
                  <div className="text-sm font-bold">Zero Hidden Fees</div>
                  <p className="text-[10px] font-medium text-slate-400 mt-1 leading-tight">We believe in transparent banking. Peer-to-peer transfers are always free on Nexusbank.</p>
                </div>
              </div>
            </div>

            {/* Saved Recipients */}
            <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-6">Recent Recipients</h3>
              <div className="space-y-4">
                {[
                  { name: 'Mercado Wallet', initial: 'M', clabe: '646010349373443904', color: 'bg-teal-100 text-teal-600' },
                  { name: 'Sarah Miller', initial: 'S', clabe: 'NX100000000', color: 'bg-amber-100 text-amber-600' },
                  { name: 'Mike Ross', initial: 'M', clabe: 'NX100000001', color: 'bg-indigo-100 text-indigo-600' },
                ].map((r, i) => (
                  <button 
                    key={i}
                    onClick={() => {
                      setRecipientName(r.name);
                      setRecipientAccount(r.clabe);
                    }}
                    className="w-full flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 transition-colors group text-left"
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${r.color}`}>
                      {r.initial}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900 group-hover:text-teal-600 transition-colors">{r.name}</div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Nexus Personal</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

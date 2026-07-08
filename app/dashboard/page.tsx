'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Plus, 
  ArrowUpRight, 
  ArrowDownLeft, 
  MoreHorizontal, 
  CreditCard,
  Target,
  TrendingUp,
  Wallet,
  Clock
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { insforge } from '@/lib/insforge';
import AppLayout from '@/components/AppLayout';
import BalanceChart from '@/components/BalanceChart';
import { format } from 'date-fns';

interface UserData {
  displayName: string;
  totalBalance: number;
  accountNumber: string;
}

interface Transaction {
  id: string;
  type: 'deposit' | 'withdrawal' | 'transfer';
  amount: number;
  description: string;
  timestamp: any;
  recipientName?: string;
  status: string;
}

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }

    const fetchData = async () => {
      try {
        // Fetch user profile and bank accounts
        const [userRes, accountsRes] = await Promise.all([
          insforge.database.from('users').select('*').eq('id', user.id).single(),
          insforge.database.from('bank_accounts').select('*').eq('user_id', user.id).eq('status', 'active')
        ]);

        if (userRes.data && accountsRes.data && accountsRes.data.length > 0) {
          const account = accountsRes.data[0];
          setUserData({
            displayName: userRes.data.full_name || 'User',
            totalBalance: Number(account.balance),
            accountNumber: account.account_number
          });
        }

        // Fetch recent transactions
        const { data: txsData } = await insforge.database
          .from('transactions')
          .select('*')
          .or(`from_account_id.eq.${user.id},to_account_id.eq.${user.id}`)
          .order('created_at', { ascending: false })
          .limit(5);

        if (txsData) {
          setTransactions(txsData.map((tx: any) => ({
            id: tx.id,
            type: tx.transaction_type === 'deposit' || tx.transaction_type === 'credit' ? 'deposit' : 'withdrawal',
            amount: Number(tx.amount) / 100,
            description: tx.description || 'Transaction',
            timestamp: { seconds: new Date(tx.created_at).getTime() / 1000 },
            status: tx.status
          })));
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-teal-600/20 border-t-teal-600 rounded-full animate-spin" />
          <p className="text-slate-500 font-bold text-sm">Securing your session...</p>
        </div>
      </div>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Good morning, {userData?.displayName?.split(' ')[0] || 'User'}!</h1>
            <p className="text-slate-500 font-medium mt-1">Here&apos;s what&apos;s happening with your accounts today.</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="px-5 py-2.5 bg-white border border-slate-100 rounded-xl text-sm font-bold text-slate-600 shadow-sm hover:shadow-md transition-all flex items-center gap-2">
              <Plus className="w-4 h-4 text-teal-600" />
              Add Widget
            </button>
            <button 
              onClick={() => router.push('/transfers')}
              className="px-5 py-2.5 bg-teal-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-teal-200 hover:bg-teal-700 transition-all flex items-center gap-2"
            >
              <ArrowUpRight className="w-4 h-4" />
              Send Money
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Balance Card */}
          <div className="md:col-span-2 bg-slate-900 rounded-[32px] p-8 text-white relative overflow-hidden shadow-2xl shadow-slate-200/50">
            <div className="absolute top-0 right-0 w-64 h-64 bg-teal-600/20 rounded-full blur-[80px] -mr-32 -mt-32" />
            <div className="relative z-10 flex flex-col h-full">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Total Available Balance</div>
                  <div className="text-4xl font-extrabold tracking-tight">
                    ${userData?.totalBalance?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}
                  </div>
                </div>
                <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/10">
                  <Wallet className="w-6 h-6 text-teal-400" />
                </div>
              </div>
              
              <div className="mt-auto grid grid-cols-2 gap-4 pt-8 border-t border-white/10">
                <div>
                  <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Account Number</div>
                  <div className="text-sm font-mono tracking-wider">{userData?.accountNumber || 'NX000000000'}</div>
                </div>
                <div className="text-right">
                  <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Account Type</div>
                  <div className="text-sm font-bold">Standard Savings</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Info Card */}
          <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-900">Savings Goal</h3>
              <Target className="w-5 h-5 text-teal-600" />
            </div>
            <div className="mb-4">
              <div className="flex justify-between text-sm font-bold mb-2">
                <span className="text-slate-500">New Home</span>
                <span className="text-slate-900">$24,500 / $50,000</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="w-[49%] h-full bg-teal-600 rounded-full shadow-sm" />
              </div>
            </div>
            <div className="mt-auto bg-teal-50 p-4 rounded-2xl flex items-center gap-3">
              <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-teal-600" />
              </div>
              <div>
                <div className="text-[10px] font-bold text-teal-700 uppercase tracking-wider">Interest Earned</div>
                <div className="text-sm font-bold text-teal-900">+$124.50 this month</div>
              </div>
            </div>
          </div>
        </div>

        {/* Chart & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Activity Chart */}
          <div className="lg:col-span-2 bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Balance Analytics</h3>
                <p className="text-slate-500 text-sm font-medium">Your spending habits over the last 7 days.</p>
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-1.5 text-xs font-bold bg-slate-100 text-slate-600 rounded-lg">Week</button>
                <button className="px-3 py-1.5 text-xs font-bold text-slate-400 hover:text-slate-600 rounded-lg">Month</button>
              </div>
            </div>
            <BalanceChart />
          </div>

          {/* Recent Transactions */}
          <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-bold text-slate-900">Recent Activity</h3>
              <button onClick={() => router.push('/history')} className="text-teal-600 text-sm font-bold hover:underline">View All</button>
            </div>
            
            <div className="space-y-6 flex-grow">
              {transactions.length > 0 ? (
                transactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between group cursor-pointer">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${
                        tx.type === 'deposit' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                      }`}>
                        {tx.type === 'deposit' ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900">{tx.description}</div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          {tx.timestamp?.seconds ? format(new Date(tx.timestamp.seconds * 1000), 'MMM dd, HH:mm') : 'Recently'}
                        </div>
                      </div>
                    </div>
                    <div className={`text-sm font-extrabold ${
                      tx.type === 'deposit' ? 'text-emerald-600' : 'text-rose-600'
                    }`}>
                      {tx.type === 'deposit' ? '+' : '-'}${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-8">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center">
                    <Clock className="w-8 h-8 text-slate-300" />
                  </div>
                  <div>
                    <p className="text-slate-900 font-bold">No transactions yet</p>
                    <p className="text-slate-400 text-xs font-medium mt-1">Start by adding funds or making your first transfer.</p>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-8 pt-8 border-t border-slate-50">
              <button 
                onClick={() => router.push('/cards')}
                className="w-full p-4 bg-slate-50 rounded-2xl flex items-center justify-between group hover:bg-teal-50 transition-all border border-slate-100 hover:border-teal-100"
              >
                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-slate-400 group-hover:text-teal-600 transition-colors" />
                  <span className="text-sm font-bold text-slate-600 group-hover:text-teal-900 transition-colors">Manage Nexus Card</span>
                </div>
                <MoreHorizontal className="w-4 h-4 text-slate-300" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

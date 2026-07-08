'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Search, 
  Filter, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Download,
  Calendar,
  Clock,
  ChevronRight,
  MoreVertical
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { insforge } from '@/lib/insforge';
import AppLayout from '@/components/AppLayout';
import { format } from 'date-fns';

interface Transaction {
  id: string;
  type: 'deposit' | 'withdrawal' | 'transfer';
  amount: number;
  description: string;
  timestamp: any;
  recipientName?: string;
  recipientAccount?: string;
  status: string;
}

export default function History() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }

    const fetchTransactions = async () => {
      try {
        const { data } = await insforge.database
          .from('transactions')
          .select('*')
          .or(`from_account_id.eq.${user.id},to_account_id.eq.${user.id}`)
          .order('created_at', { ascending: false });

        if (data) {
          setTransactions(data.map((tx: any) => ({
            id: tx.id,
            type: tx.transaction_type === 'deposit' || tx.transaction_type === 'credit' ? 'deposit' : 'withdrawal',
            amount: Number(tx.amount) / 100,
            description: tx.description || 'Transaction',
            timestamp: { seconds: new Date(tx.created_at).getTime() / 1000 },
            status: tx.status
          })));
        }
      } catch (err) {
        console.error('Error fetching transactions:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [user, authLoading, router]);

  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = tx.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         tx.recipientName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || tx.type === filterType;
    return matchesSearch && matchesFilter;
  });

  if (authLoading || loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-teal-600/20 border-t-teal-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Transaction History</h1>
            <p className="text-slate-500 font-medium mt-1">Review and manage all your financial activity in one place.</p>
          </div>
          <button className="px-5 py-2.5 bg-white border border-slate-100 rounded-xl text-sm font-bold text-slate-600 shadow-sm hover:shadow-md transition-all flex items-center gap-2">
            <Download className="w-4 h-4 text-teal-600" />
            Export CSV
          </button>
        </div>

        {/* Filters & Search */}
        <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm mb-8 flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-grow group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
            <input 
              type="text" 
              placeholder="Search by name, description, or amount..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-4 focus:ring-teal-100 focus:border-teal-600 transition-all text-sm font-medium"
            />
          </div>
          <div className="flex gap-2 shrink-0">
            {['all', 'deposit', 'withdrawal', 'transfer'].map((f) => (
              <button 
                key={f}
                onClick={() => setFilterType(f)}
                className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all ${
                  filterType === f 
                    ? 'bg-teal-600 text-white shadow-lg shadow-teal-100' 
                    : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Transactions Table */}
        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-50">
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Transaction Details</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Type</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date & Time</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Amount</th>
                  <th className="px-8 py-5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredTransactions.length > 0 ? (
                  filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors group cursor-pointer">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            tx.type === 'deposit' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                          }`}>
                            {tx.type === 'deposit' ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-slate-900 leading-none mb-1">{tx.description}</div>
                            <div className="text-xs font-medium text-slate-400">Ref: #{tx.id.slice(0, 8).toUpperCase()}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          tx.type === 'deposit' ? 'bg-emerald-50 text-emerald-600' : 
                          tx.type === 'transfer' ? 'bg-blue-50 text-blue-600' : 
                          'bg-rose-50 text-rose-600'
                        }`}>
                          {tx.type}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-2 text-slate-500 font-medium text-sm">
                          <Calendar className="w-4 h-4 text-slate-300" />
                          {tx.timestamp?.seconds ? format(new Date(tx.timestamp.seconds * 1000), 'MMM dd, yyyy') : 'Recently'}
                          <span className="mx-1">•</span>
                          <Clock className="w-4 h-4 text-slate-300 ml-1" />
                          {tx.timestamp?.seconds ? format(new Date(tx.timestamp.seconds * 1000), 'HH:mm') : 'Now'}
                        </div>
                      </td>
                      <td className="px-8 py-6 text-right font-extrabold text-sm">
                        <span className={tx.type === 'deposit' ? 'text-emerald-600' : 'text-rose-600'}>
                          {tx.type === 'deposit' ? '+' : '-'}${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <button className="p-2 text-slate-300 hover:text-slate-600 transition-colors">
                          <MoreVertical className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-8 py-20 text-center">
                      <div className="flex flex-col items-center justify-center space-y-4">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center">
                          <Search className="w-10 h-10 text-slate-200" />
                        </div>
                        <div>
                          <p className="text-slate-900 font-bold text-lg">No transactions found</p>
                          <p className="text-slate-400 text-sm font-medium mt-1">Try adjusting your search or filters.</p>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          <div className="bg-slate-50 px-8 py-4 flex justify-between items-center border-t border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Showing {filteredTransactions.length} results</p>
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-400 cursor-not-allowed">Previous</button>
              <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:border-teal-600 transition-colors">Next</button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

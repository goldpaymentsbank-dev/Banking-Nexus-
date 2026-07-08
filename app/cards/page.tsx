'use client';

import React, { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { CreditCard, Plus, Lock, Globe, Zap, Settings, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { insforge } from '@/lib/insforge';
import { useAuth } from '@/lib/auth';

export default function Cards() {
  const { user } = useAuth();
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCards = async () => {
      if (!user?.id) return;
      try {
        const { data, error } = await insforge.database
          .from('cards')
          .select('*')
          .eq('user_id', user.id);
        
        if (data) setCards(data);
      } catch (err) {
        console.error('Error fetching cards:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCards();
  }, [user?.id]);

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Your Cards</h1>
            <p className="text-slate-500 font-medium mt-1">Manage your physical and virtual Nexus cards.</p>
          </div>
          <button className="px-5 py-2.5 bg-teal-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-teal-200 hover:bg-teal-700 transition-all flex items-center gap-2">
            <Plus className="w-4 h-4" />
            New Card
          </button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {loading ? (
            <div className="aspect-[1.586/1] bg-slate-50 rounded-[24px] flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
            </div>
          ) : cards.length > 0 ? (
            cards.map((card) => (
              <motion.div 
                key={card.id}
                whileHover={{ y: -5 }}
                className="aspect-[1.586/1] bg-gradient-to-br from-slate-800 to-slate-900 rounded-[24px] p-8 text-white relative overflow-hidden shadow-2xl shadow-slate-300"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/20 rounded-full blur-3xl -mr-16 -mt-16" />
                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-auto">
                    <div className="text-xl font-extrabold tracking-tighter">Nexus<span className="text-teal-400">bank</span></div>
                    <Zap className="w-6 h-6 text-teal-400" />
                  </div>
                  <div>
                    <div className="flex gap-4 mb-6">
                      <div className="w-10 h-8 bg-gradient-to-r from-amber-400 to-amber-200 rounded-md shadow-inner" />
                      <div className="text-lg font-mono tracking-[0.2em]">{card.masked_number}</div>
                    </div>
                    <div className="flex justify-between items-end">
                      <div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Card Holder</div>
                        <div className="text-sm font-bold uppercase tracking-wider">{(user?.profile as any)?.name || 'VALUED CUSTOMER'}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Expires</div>
                        <div className="text-sm font-bold">{card.expiration_date}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="aspect-[1.586/1] bg-slate-100 rounded-[24px] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-8 text-center">
              <CreditCard className="w-12 h-12 text-slate-300 mb-4" />
              <p className="text-slate-500 text-sm font-bold">No cards issued yet</p>
            </div>
          )}

          {/* Add Card Placeholder */}
          <button className="aspect-[1.586/1] border-2 border-dashed border-slate-200 rounded-[24px] flex flex-col items-center justify-center gap-4 hover:border-teal-400 hover:bg-teal-50/30 transition-all group">
            <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center group-hover:bg-teal-100 transition-colors">
              <Plus className="w-6 h-6 text-slate-400 group-hover:text-teal-600 transition-colors" />
            </div>
            <span className="text-sm font-bold text-slate-400 group-hover:text-teal-900 transition-colors">Create Virtual Card</span>
          </button>
        </div>

        {/* Card Controls */}
        <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm">
          <h3 className="text-xl font-bold text-slate-900 mb-8">Card Settings</h3>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              {[
                { title: 'Lock Card', desc: 'Instantly disable your card if lost.', icon: Lock, color: 'text-rose-500', bg: 'bg-rose-50' },
                { title: 'Online Payments', desc: 'Allow card to be used for online shopping.', icon: Globe, color: 'text-blue-500', bg: 'bg-blue-50' },
                { title: 'Contactless Payments', desc: 'Enable NFC for physical terminals.', icon: Zap, color: 'text-amber-500', bg: 'bg-amber-50' },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-2xl border border-slate-50 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 ${item.bg} rounded-xl flex items-center justify-center`}>
                      <item.icon className={`w-5 h-5 ${item.color}`} />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{item.title}</div>
                      <div className="text-[10px] font-medium text-slate-400">{item.desc}</div>
                    </div>
                  </div>
                  <div className="w-12 h-6 bg-slate-200 rounded-full relative cursor-pointer">
                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-slate-50 rounded-[24px] p-8 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                <Settings className="w-8 h-8 text-slate-400" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-slate-900">Security Preferences</h4>
                <p className="text-xs font-medium text-slate-500 mt-1 max-w-[200px]">Configure your PIN and 3D Secure authentication methods.</p>
              </div>
              <button className="px-6 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all">Configure</button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

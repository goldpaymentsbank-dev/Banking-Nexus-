'use client';

import React from 'react';
import AppLayout from '@/components/AppLayout';
import { PieChart, TrendingUp, ArrowDownCircle, ArrowUpCircle, BarChart3 } from 'lucide-react';

export default function Insights() {
  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Financial Insights</h1>
          <p className="text-slate-500 font-medium mt-1">Smart analysis of your spending and saving habits.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                <ArrowDownCircle className="w-5 h-5 text-emerald-600" />
              </div>
              <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Income</span>
            </div>
            <div className="text-3xl font-extrabold text-slate-900">$8,450.00</div>
            <div className="text-xs font-bold text-emerald-600 mt-2">+12% from last month</div>
          </div>
          <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center">
                <ArrowUpCircle className="w-5 h-5 text-rose-600" />
              </div>
              <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Spending</span>
            </div>
            <div className="text-3xl font-extrabold text-slate-900">$3,240.50</div>
            <div className="text-xs font-bold text-rose-600 mt-2">+5% from last month</div>
          </div>
          <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-teal-600" />
              </div>
              <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Savings</span>
            </div>
            <div className="text-3xl font-extrabold text-slate-900">$5,209.50</div>
            <div className="text-xs font-bold text-teal-600 mt-2">+18% from last month</div>
          </div>
        </div>

        <div className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm min-h-[400px] flex flex-col items-center justify-center text-center">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
            <BarChart3 className="w-10 h-10 text-slate-200" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">Advanced Analytics Coming Soon</h3>
          <p className="text-slate-500 font-medium mt-2 max-w-sm">We are building a powerful AI engine to categorize your transactions and provide personalized saving tips.</p>
        </div>
      </div>
    </AppLayout>
  );
}

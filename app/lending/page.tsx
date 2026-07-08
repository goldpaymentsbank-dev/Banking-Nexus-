'use client';

import React, { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { motion } from 'motion/react';
import { CreditCard, Info, ArrowRight, Loader2, Zap } from 'lucide-react';

export default function Lending() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/baas/lending/products');
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setProducts(data.data || []);
      } catch (err: any) {
        setError(err.message || 'Failed to load lending products');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Lending Products</h1>
          <p className="text-slate-500 font-medium mt-1">Explore our flexible credit and loan options.</p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
            <p className="text-slate-500 font-medium italic">Consulting market rates...</p>
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-100 p-8 rounded-[32px] text-center">
            <Info className="w-12 h-12 text-rose-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900">Unable to load products</h3>
            <p className="text-slate-500 mt-1">{error}</p>
          </div>
        ) : products.length === 0 ? (
          <div className="bg-slate-50 border border-slate-100 p-12 rounded-[32px] text-center">
            <CreditCard className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900">No products available yet</h3>
            <p className="text-slate-500 mt-1">Check back later for new credit card and loan offers.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-8">
            {products.map((product) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-slate-100 p-8 rounded-[32px] shadow-sm hover:shadow-xl hover:border-teal-100 transition-all group"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="w-14 h-14 bg-teal-50 rounded-2xl flex items-center justify-center group-hover:bg-teal-600 transition-colors">
                    <CreditCard className="w-7 h-7 text-teal-600 group-hover:text-white transition-colors" />
                  </div>
                  <div className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    {product.type.replace('_', ' ')}
                  </div>
                </div>

                <h3 className="text-xl font-bold text-slate-900 mb-2">{product.name}</h3>
                <p className="text-sm text-slate-500 mb-6">Available in {product.country}. Starting at {product.pricing?.rates?.financing}% interest.</p>

                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="bg-slate-50 p-4 rounded-2xl">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Max Limit</div>
                    <div className="text-lg font-bold text-slate-900">${Number(product.credit_card?.limits?.range?.max).toLocaleString()}</div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Installments</div>
                    <div className="text-lg font-bold text-slate-900">Up to {product.credit_card?.max_allowed_installments}</div>
                  </div>
                </div>

                <button className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all group-hover:bg-teal-600">
                  Apply Now
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </div>
        )}

        {/* Demo Section */}
        {!loading && !error && products.length === 0 && (
          <div className="bg-gradient-to-br from-teal-500 to-teal-700 rounded-[32px] p-10 text-white shadow-2xl shadow-teal-200">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="bg-white/10 p-6 rounded-3xl backdrop-blur-md">
                <Zap className="w-12 h-12 text-teal-200" />
              </div>
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-2xl font-bold mb-2">Institutional Sandbox</h2>
                <p className="text-teal-50 opacity-90 max-w-xl">
                  Connect your Pomelo credentials to start listing real lending products. Our integration handles the entire lifecycle from product discovery to credit scoring.
                </p>
              </div>
              <button className="px-8 py-4 bg-white text-teal-700 rounded-2xl font-bold shadow-lg hover:bg-teal-50 transition-all whitespace-nowrap">
                Contact Sales
              </button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

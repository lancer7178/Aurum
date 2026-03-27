"use client";

import { motion, type Variants } from "framer-motion";
import { ArrowUpRight, ArrowDownRight, Activity, DollarSign, Target } from "lucide-react";

type GoldData = {
  price?: number;
  prev_close_price?: number;
  timestamp?: number;
  high_price?: number;
  low_price?: number;
  bid?: number;
  ask?: number;
  currency?: string;
  price_gram_24k?: number;
  price_gram_21k?: number;
  price_gram_18k?: number;
};

interface AnimatedHomeProps {
  goldData: GoldData | null;
  error: string | null;
  dict: any;
  lang: string;
}

export default function AnimatedHome({ goldData, error, dict, lang }: AnimatedHomeProps) {
  const currentPrice = goldData?.price;
  const previousClose = goldData?.prev_close_price;
  const change = currentPrice && previousClose ? currentPrice - previousClose : 0;
  const percentChange = previousClose ? (change / previousClose) * 100 : 0;
  const isPositive = change >= 0;

  const localeStr = lang === "ar" ? "ar-EG" : "en-EG";
  const currencySymbol = lang === "ar" ? "ج.م" : "E£";

  const container: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const item: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } as any },
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="flex flex-col items-center"
    >
      {/* Hero Section */}
      <section id="hero" className="relative w-full py-24 lg:py-40 overflow-hidden flex flex-col items-center justify-center text-center px-6 sm:px-12">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-yellow-500/10 blur-[120px] rounded-full pointer-events-none" />
        
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.2 }}
          className="inline-flex items-center gap-3 rounded-full border border-yellow-500/20 bg-yellow-500/5 px-4 py-1.5 text-sm font-semibold text-yellow-500 shadow-[0_0_30px_rgba(234,179,8,0.15)] backdrop-blur-md mb-8"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-yellow-500"></span>
          </span>
          <span className="tracking-wide">{dict.live_market_data}</span>
        </motion.div>
        
        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="max-w-4xl text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter text-white mb-8 leading-[1.1]"
        >
          {dict.track_value} <br className="hidden sm:block" />
          <span className="bg-linear-to-r from-yellow-100 via-yellow-400 to-yellow-700 bg-clip-text text-transparent italic pe-2 drop-shadow-xl">
            {dict.gold}
          </span>
          {dict.in_real_time}
        </motion.h1>
        
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="max-w-2xl text-lg sm:text-xl font-medium text-zinc-400 mb-12 leading-relaxed"
        >
          {dict.monitor_latest}
        </motion.p>
      </section>

      {/* Data Section */}
      <section id="market" className="w-full max-w-6xl px-6 sm:px-12 pb-24 relative z-10">
        {error ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-8 rounded-3xl border border-red-500/20 bg-red-500/10 text-red-500 text-center font-medium shadow-2xl">
            {error}
          </motion.div>
        ) : (
          <motion.div variants={container} initial="hidden" animate="show" className="grid gap-6 md:grid-cols-3">
            {/* Main Price Card */}
            <motion.div variants={item} className="md:col-span-2 relative group rounded-[2rem] border border-zinc-800/80 bg-zinc-900/50 p-10 shadow-2xl backdrop-blur-xl overflow-hidden transition-all hover:bg-zinc-900/80 hover:border-yellow-500/30 hover:shadow-yellow-500/5">
              <div className="absolute inset-0 bg-linear-to-br from-yellow-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-zinc-500 uppercase tracking-wider mb-3">{dict.live_spot_price}</p>
                  <h2 className="text-5xl lg:text-7xl font-extrabold text-white tracking-tighter flex items-center gap-2 drop-shadow-md">
                    <span className="text-zinc-600 text-4xl lg:text-6xl font-medium">{currencySymbol}</span>
                    <span dir="ltr">{currentPrice?.toLocaleString(localeStr, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? "..."}</span>
                  </h2>
                </div>
                <div className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-base font-bold shadow-sm ${isPositive ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                  {isPositive ? <ArrowUpRight className="h-5 w-5" /> : <ArrowDownRight className="h-5 w-5" />}
                  <span dir="ltr">{Math.abs(percentChange).toFixed(2)}%</span>
                </div>
              </div>
              
              <div className="mt-14 pt-8 border-t border-zinc-800/80 grid grid-cols-2 sm:flex sm:flex-wrap gap-10">
                <div>
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-1.5">{dict.previous_close}</p>
                  <p className="text-xl font-medium text-zinc-200" dir="ltr">{currencySymbol} {previousClose?.toLocaleString(localeStr) ?? "..."}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-1.5">{dict.today_change}</p>
                  <p className={`text-xl font-medium ${isPositive ? 'text-green-400' : 'text-red-400'}`} dir="ltr">
                    {isPositive ? '+' : ''}{change.toLocaleString(localeStr, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-1.5">{dict.last_updated}</p>
                  <p className="text-xl font-medium text-zinc-200" dir="ltr">
                    {goldData?.timestamp ? new Date(goldData.timestamp * 1000).toLocaleTimeString(localeStr) : "..."}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Quick Stats Grid */}
            <div className="grid grid-rows-3 gap-6">
              <motion.div variants={item} className="rounded-[2rem] border border-zinc-800/80 bg-zinc-900/50 p-6 sm:p-8 flex flex-col justify-center transition-all hover:bg-zinc-800/60 shadow-lg">
                <div className="flex items-center text-zinc-400 mb-3">
                  <div className="p-2 rounded-xl bg-yellow-500/10 me-3">
                    <Activity className="h-4 w-4 text-yellow-500" />
                  </div>
                  <span className="text-sm font-semibold tracking-wide">{dict.days_range}</span>
                </div>
                <p className="text-xl font-bold text-white tracking-tight" dir="ltr">
                  {goldData?.low_price?.toLocaleString(localeStr, { maximumFractionDigits: 0 }) ?? "..."} <span className="text-zinc-600 font-normal mx-1">-</span> {goldData?.high_price?.toLocaleString(localeStr, { maximumFractionDigits: 0 }) ?? "..."}
                </p>
              </motion.div>
              <motion.div variants={item} className="rounded-[2rem] border border-zinc-800/80 bg-zinc-900/50 p-6 sm:p-8 flex flex-col justify-center transition-all hover:bg-zinc-800/60 shadow-lg">
                <div className="flex items-center text-zinc-400 mb-3">
                  <div className="p-2 rounded-xl bg-yellow-500/10 me-3">
                    <Target className="h-4 w-4 text-yellow-500" />
                  </div>
                  <span className="text-sm font-semibold tracking-wide">{dict.bid_ask}</span>
                </div>
                <p className="text-xl font-bold text-white tracking-tight" dir="ltr">
                  {goldData?.bid?.toLocaleString(localeStr, { maximumFractionDigits: 0 }) ?? "..."} <span className="text-zinc-600 font-normal mx-1">/</span> {goldData?.ask?.toLocaleString(localeStr, { maximumFractionDigits: 0 }) ?? "..."}
                </p>
              </motion.div>
              <motion.div variants={item} className="rounded-[2rem] border border-zinc-800/80 bg-zinc-900/50 p-6 sm:p-8 flex flex-col justify-center transition-all hover:bg-zinc-800/60 shadow-lg">
                <div className="flex items-center text-zinc-400 mb-3">
                  <div className="p-2 rounded-xl bg-yellow-500/10 me-3">
                    <DollarSign className="h-4 w-4 text-yellow-500" />
                  </div>
                  <span className="text-sm font-semibold tracking-wide">{dict.base_currency}</span>
                </div>
                <p className="text-2xl font-bold text-white tracking-tight">
                  {goldData?.currency ?? "EGP"}
                </p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </section>

      {/* Karat Prices Section */}
      {!error && goldData && (
        <motion.section 
          id="explore"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-6xl px-6 sm:px-12 pb-32"
        >
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-3xl lg:text-4xl font-black text-white tracking-tighter flex items-center gap-3">
              <span className="bg-linear-to-r from-yellow-300 to-yellow-600 bg-clip-text text-transparent">{dict.price_by_karat}</span>
            </h3>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {/* 24 Karat */}
            <motion.div whileHover={{ y: -8 }} className="rounded-[2rem] border border-zinc-800/80 bg-zinc-900/40 p-8 flex flex-col justify-center transition-colors hover:bg-zinc-900/80 hover:border-yellow-500/30">
              <div className="flex justify-between items-center mb-8">
                <span className="text-2xl font-black text-yellow-500">{dict["24_karat"]}</span>
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 bg-zinc-800/80 px-4 py-1.5 rounded-full border border-zinc-700">{dict.pure_gold}</span>
              </div>
              <div className="space-y-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">{dict.price_per_1g}</p>
                  <p className="text-4xl font-extrabold text-white tracking-tighter" dir="ltr">
                    <span className="text-zinc-500 text-2xl me-1 font-medium">{currencySymbol}</span>
                    {goldData?.price_gram_24k?.toLocaleString(localeStr, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? "..."}
                  </p>
                </div>
                <div className="pt-6 border-t border-zinc-800/60">
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">{dict.price_per_10g}</p>
                  <p className="text-2xl font-bold text-zinc-200 tracking-tight" dir="ltr">
                    <span className="text-zinc-500 text-lg me-1 font-medium">{currencySymbol}</span>
                    {((goldData?.price_gram_24k ?? 0) * 10).toLocaleString(localeStr, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* 21 Karat */}
            <motion.div whileHover={{ y: -8 }} className="rounded-[2rem] border border-yellow-500/20 bg-linear-to-b from-yellow-500/10 to-transparent p-8 flex flex-col justify-center transition-colors hover:bg-yellow-500/10 hover:border-yellow-500/40 relative overflow-hidden shadow-2xl shadow-yellow-500/5">
              <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/10 blur-[80px] rounded-full" />
              <div className="flex justify-between items-center mb-8 relative z-10">
                <span className="text-2xl font-black text-yellow-400 drop-shadow-sm">{dict["21_karat"]}</span>
                <span className="text-xs font-bold uppercase tracking-wider text-yellow-900 bg-yellow-400 px-4 py-1.5 rounded-full shadow-sm">{dict.most_popular}</span>
              </div>
              <div className="space-y-8 relative z-10">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">{dict.price_per_1g}</p>
                  <p className="text-4xl font-extrabold text-white tracking-tighter" dir="ltr">
                    <span className="text-yellow-600/60 text-2xl me-1 font-medium">{currencySymbol}</span>
                    {goldData?.price_gram_21k?.toLocaleString(localeStr, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? "..."}
                  </p>
                </div>
                <div className="pt-6 border-t border-yellow-500/20">
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">{dict.price_per_10g}</p>
                  <p className="text-2xl font-bold text-white tracking-tight" dir="ltr">
                    <span className="text-yellow-600/60 text-lg me-1 font-medium">{currencySymbol}</span>
                    {((goldData?.price_gram_21k ?? 0) * 10).toLocaleString(localeStr, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* 18 Karat */}
            <motion.div whileHover={{ y: -8 }} className="rounded-[2rem] border border-zinc-800/80 bg-zinc-900/40 p-8 flex flex-col justify-center transition-colors hover:bg-zinc-900/80 hover:border-yellow-500/30">
              <div className="flex justify-between items-center mb-8">
                <span className="text-2xl font-black text-yellow-600">{dict["18_karat"]}</span>
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 bg-zinc-800/80 px-4 py-1.5 rounded-full border border-zinc-700">{dict.jewelry_grade}</span>
              </div>
              <div className="space-y-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">{dict.price_per_1g}</p>
                  <p className="text-4xl font-extrabold text-white tracking-tighter" dir="ltr">
                    <span className="text-zinc-500 text-2xl me-1 font-medium">{currencySymbol}</span>
                    {goldData?.price_gram_18k?.toLocaleString(localeStr, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? "..."}
                  </p>
                </div>
                <div className="pt-6 border-t border-zinc-800/60">
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">{dict.price_per_10g}</p>
                  <p className="text-2xl font-bold text-zinc-200 tracking-tight" dir="ltr">
                    <span className="text-zinc-500 text-lg me-1 font-medium">{currencySymbol}</span>
                    {((goldData?.price_gram_18k ?? 0) * 10).toLocaleString(localeStr, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.section>
      )}
    </motion.div>
  );
}

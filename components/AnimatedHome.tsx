"use client";

import { useState } from "react";
import { motion, type Variants } from "framer-motion";
import {
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  DollarSign,
  Target,
} from "lucide-react";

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
  dict: Record<string, string>;
  lang: string;
}

export default function AnimatedHome({
  goldData,
  error,
  dict,
  lang,
}: AnimatedHomeProps) {
  const [grams, setGrams] = useState<number>(1);
  const [selectedKarat, setSelectedKarat] = useState<"24k" | "21k" | "18k">(
    "24k",
  );
  const currentPrice = goldData?.price;
  const previousClose = goldData?.prev_close_price;
  const change =
    currentPrice && previousClose ? currentPrice - previousClose : 0;
  const percentChange = previousClose ? (change / previousClose) * 100 : 0;
  const isPositive = change >= 0;

  const localeStr = lang === "ar" ? "ar-EG" : "en-EG";
  const currencySymbol = lang === "ar" ? "ج.م" : "E£";

  const container: Variants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.15 } },
  };

  const item: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 300, damping: 24 },
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative flex flex-col items-center w-full min-h-screen"
    >
      {/* Global Ambient Background to prevent seams */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(234,179,8,0.12)_0%,transparent_70%)] w-full h-full" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(234,179,8,0.05)_0%,transparent_50%)] w-full h-full" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+PHBhdGggZD0iTTAgMGgyMHYyMEgwem0xMCAxMGEyIDIgMCAxIDAgMC00IDIgMiAwIDAgMCAwIDRaIiBmaWxsPSJyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMDMpIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiLz48L3N2Zz4=')] opacity-60" />
      </div>

      {/* Hero Section */}
      <section
        id="hero"
        className="relative z-10 w-full py-24 sm:py-32 lg:py-40 overflow-hidden flex flex-col items-center justify-center text-center px-4 sm:px-8 lg:px-12"
      >
        <motion.div
          animate={{
            y: [-20, 20, -20],
            x: [-10, 10, -10],
            scale: [1, 1.05, 1],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-1/4 w-72 sm:w-96 h-72 sm:h-96 bg-yellow-500/10 rounded-full blur-[100px] sm:blur-[140px] pointer-events-none"
        />
        <motion.div
          animate={{ y: [20, -20, 20], x: [10, -10, 10], scale: [1, 1.1, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-1/4 right-1/4 w-64 sm:w-80 h-64 sm:h-80 bg-orange-500/10 rounded-full blur-[100px] sm:blur-[120px] pointer-events-none"
        />

        <div className="relative z-10 flex flex-col items-center w-full max-w-7xl mx-auto">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 20,
              delay: 0.2,
            }}
            className="inline-flex items-center gap-3 rounded-full border border-yellow-500/30 bg-black/40 px-5 py-2 text-sm font-semibold text-yellow-400 shadow-[0_0_20px_rgba(234,179,8,0.2)] backdrop-blur-xl mb-10"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,1)]"></span>
            </span>
            <span className="tracking-widest uppercase text-xs">
              {dict.live_market_data}
            </span>
          </motion.div>

          <motion.h1
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
            className="max-w-4xl mx-auto text-5xl sm:text-6xl lg:text-[5.5rem] font-black tracking-tighter text-white mb-8 leading-[1.2]"
          >
            {dict.track_value}
            <span className="relative inline-block mx-2 sm:mx-4">
              <span className="absolute -inset-2 block bg-linear-to-r from-yellow-600/30 to-orange-600/30 blur-2xl rounded-full"></span>
              <span className="relative bg-linear-to-r from-yellow-200 via-yellow-400 to-yellow-600 bg-size-[200%_auto] animate-[pulse_4s_cubic-bezier(0.4,0,0.6,1)_infinite] bg-clip-text text-transparent italic px-1 drop-shadow-2xl">
                {dict.gold}
              </span>
            </span>
            {dict.in_real_time}
          </motion.h1>

          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.5, ease: "easeOut" }}
            className="max-w-2xl mx-auto text-base sm:text-lg lg:text-xl font-medium text-zinc-400 mb-12 leading-relaxed"
          >
            {dict.monitor_latest}
          </motion.p>
        </div>
      </section>

      {/* Data Section */}
      <section
        id="market"
        className="w-full max-w-6xl px-4 sm:px-6 lg:px-12 pb-24 relative z-10"
      >
        {error ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-8 rounded-3xl border border-red-500/20 bg-red-500/10 text-red-500 text-center font-medium shadow-2xl"
          >
            {error}
          </motion.div>
        ) : (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid gap-4 sm:gap-6 md:grid-cols-3"
          >
            {/* Main Price Card */}
            <motion.div
              variants={item}
              className="md:col-span-2 relative group rounded-[2rem] sm:rounded-[2.5rem] border border-white/10 bg-zinc-900/60 p-8 sm:p-12 shadow-[0_8px_32px_rgba(0,0,0,0.5)] backdrop-blur-2xl overflow-hidden transition-all duration-500 hover:bg-zinc-900/80 hover:border-yellow-500/30"
            >
              <div className="absolute inset-0 bg-linear-to-br from-yellow-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 relative z-10">
                <div>
                  <p className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-2 sm:mb-3">
                    {dict.live_spot_price}
                  </p>
                  <h2 className="text-4xl sm:text-5xl lg:text-7xl font-black text-white tracking-tighter flex items-center gap-2 drop-shadow-md">
                    <span className="text-zinc-500 text-3xl sm:text-4xl lg:text-6xl font-medium">
                      {currencySymbol}
                    </span>
                    <span dir="ltr">
                      {currentPrice?.toLocaleString(localeStr, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      }) ?? "..."}
                    </span>
                  </h2>
                </div>
                <div
                  className={`inline-flex items-center gap-1.5 px-4 py-2 mt-2 sm:mt-0 rounded-2xl text-base font-bold shadow-inner ${isPositive ? "bg-green-500/10 text-green-400 border border-green-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"}`}
                >
                  {isPositive ? (
                    <ArrowUpRight className="h-5 w-5" />
                  ) : (
                    <ArrowDownRight className="h-5 w-5" />
                  )}
                  <span dir="ltr">{Math.abs(percentChange).toFixed(2)}%</span>
                </div>
              </div>

              <div className="mt-10 sm:mt-14 pt-8 border-t border-white/5 grid grid-cols-2 sm:flex sm:flex-wrap gap-8 sm:gap-10 relative z-10">
                <div>
                  <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-1.5">
                    {dict.previous_close}
                  </p>
                  <p
                    className="text-lg sm:text-xl font-medium text-zinc-200"
                    dir="ltr"
                  >
                    {currencySymbol}{" "}
                    {previousClose?.toLocaleString(localeStr) ?? "..."}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-1.5">
                    {dict.today_change}
                  </p>
                  <p
                    className={`text-lg sm:text-xl font-medium ${isPositive ? "text-green-400" : "text-red-400"}`}
                    dir="ltr"
                  >
                    {isPositive ? "+" : ""}
                    {change.toLocaleString(localeStr, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-1.5">
                    {dict.last_updated}
                  </p>
                  <p
                    className="text-lg sm:text-xl font-medium text-zinc-200"
                    dir="ltr"
                  >
                    {goldData?.timestamp
                      ? new Date(goldData.timestamp * 1000).toLocaleTimeString(
                          localeStr,
                        )
                      : "..."}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Quick Stats Grid */}
            <div className="grid grid-rows-3 gap-4 sm:gap-6">
              <motion.div
                variants={item}
                className="relative group rounded-[2rem] sm:rounded-[2.5rem] border border-white/10 bg-zinc-900/60 p-6 sm:p-8 flex flex-col justify-center transition-all duration-500 hover:bg-zinc-900/80 hover:border-yellow-500/30 shadow-[0_8px_32px_rgba(0,0,0,0.5)] overflow-hidden backdrop-blur-2xl"
              >
                <div className="absolute inset-0 bg-linear-to-br from-yellow-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                <div className="flex items-center text-zinc-400 mb-3 relative z-10">
                  <div className="p-2 rounded-xl bg-yellow-500/10 me-3">
                    <Activity className="h-4 w-4 text-yellow-500" />
                  </div>
                  <span className="text-sm font-semibold tracking-wide">
                    {dict.days_range}
                  </span>
                </div>
                <p
                  className="text-lg sm:text-xl font-bold text-white tracking-tight relative z-10"
                  dir="ltr"
                >
                  {goldData?.low_price?.toLocaleString(localeStr, {
                    maximumFractionDigits: 0,
                  }) ?? "..."}{" "}
                  <span className="text-zinc-600 font-normal mx-1">-</span>{" "}
                  {goldData?.high_price?.toLocaleString(localeStr, {
                    maximumFractionDigits: 0,
                  }) ?? "..."}
                </p>
              </motion.div>

              <motion.div
                variants={item}
                className="relative group rounded-[2rem] sm:rounded-[2.5rem] border border-white/10 bg-zinc-900/60 p-6 sm:p-8 flex flex-col justify-center transition-all duration-500 hover:bg-zinc-900/80 hover:border-yellow-500/30 shadow-[0_8px_32px_rgba(0,0,0,0.5)] overflow-hidden backdrop-blur-2xl"
              >
                <div className="absolute inset-0 bg-linear-to-br from-yellow-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                <div className="flex items-center text-zinc-400 mb-3 relative z-10">
                  <div className="p-2 rounded-xl bg-yellow-500/10 me-3">
                    <Target className="h-4 w-4 text-yellow-500" />
                  </div>
                  <span className="text-sm font-semibold tracking-wide">
                    {dict.bid_ask}
                  </span>
                </div>
                <p
                  className="text-lg sm:text-xl font-bold text-white tracking-tight relative z-10"
                  dir="ltr"
                >
                  {goldData?.bid?.toLocaleString(localeStr, {
                    maximumFractionDigits: 0,
                  }) ?? "..."}{" "}
                  <span className="text-zinc-600 font-normal mx-1">/</span>{" "}
                  {goldData?.ask?.toLocaleString(localeStr, {
                    maximumFractionDigits: 0,
                  }) ?? "..."}
                </p>
              </motion.div>

              <motion.div
                variants={item}
                className="relative group rounded-[2rem] sm:rounded-[2.5rem] border border-white/10 bg-zinc-900/60 p-6 sm:p-8 flex flex-col justify-center transition-all duration-500 hover:bg-zinc-900/80 hover:border-yellow-500/30 shadow-[0_8px_32px_rgba(0,0,0,0.5)] overflow-hidden backdrop-blur-2xl"
              >
                <div className="absolute inset-0 bg-linear-to-br from-yellow-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                <div className="flex items-center text-zinc-400 mb-3 relative z-10">
                  <div className="p-2 rounded-xl bg-yellow-500/10 me-3">
                    <DollarSign className="h-4 w-4 text-yellow-500" />
                  </div>
                  <span className="text-sm font-semibold tracking-wide">
                    {dict.base_currency}
                  </span>
                </div>
                <p className="text-xl sm:text-2xl font-bold text-white tracking-tight relative z-10">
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
          className="w-full max-w-6xl px-4 sm:px-6 lg:px-12 pb-32 relative z-10"
        >
          <div className="flex items-center justify-center sm:justify-start mb-10">
            <h3 className="text-3xl lg:text-4xl font-black text-white tracking-tighter flex items-center gap-3">
              <span className="bg-linear-to-r from-yellow-300 to-yellow-600 bg-clip-text text-transparent">
                {dict.price_by_karat}
              </span>
            </h3>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {/* 24 Karat */}
            <motion.div
              whileHover={{ y: -8, scale: 1.02 }}
              className="relative group rounded-[2.5rem] border border-white/10 bg-zinc-900/60 p-8 sm:p-10 flex flex-col justify-center transition-all duration-500 hover:border-yellow-500/40 hover:shadow-[0_0_40px_rgba(234,179,8,0.15)] overflow-hidden backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
            >
              <div className="absolute inset-0 bg-linear-to-b from-yellow-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0 mb-8 relative z-10">
                <span className="text-3xl sm:text-2xl font-black text-yellow-500 drop-shadow-sm">
                  {dict["24_karat"]}
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-yellow-200 bg-yellow-500/20 px-4 py-1.5 rounded-full border border-yellow-500/30 backdrop-blur-md">
                  {dict.pure_gold}
                </span>
              </div>
              <div className="space-y-6 sm:space-y-8 relative z-10">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                    {dict.price_per_1g}
                  </p>
                  <p
                    className="text-4xl sm:text-3xl lg:text-4xl font-black text-white tracking-tighter"
                    dir="ltr"
                  >
                    <span className="text-zinc-500 text-2xl me-1 font-medium">
                      {currencySymbol}
                    </span>
                    {goldData?.price_gram_24k?.toLocaleString(localeStr, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }) ?? "..."}
                  </p>
                </div>
                <div className="pt-6 border-t border-white/10">
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                    {dict.price_per_10g}
                  </p>
                  <p
                    className="text-2xl sm:text-xl lg:text-2xl font-bold text-zinc-200 tracking-tight"
                    dir="ltr"
                  >
                    <span className="text-zinc-600 text-lg me-1 font-medium">
                      {currencySymbol}
                    </span>
                    {((goldData?.price_gram_24k ?? 0) * 10).toLocaleString(
                      localeStr,
                      { minimumFractionDigits: 2, maximumFractionDigits: 2 },
                    )}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* 21 Karat */}
            <motion.div
              whileHover={{ y: -12, scale: 1.03 }}
              className="relative group rounded-[2.5rem] border border-yellow-500/30 bg-linear-to-br from-yellow-600/30 via-zinc-900/90 to-black p-8 sm:p-10 flex flex-col justify-center transition-all duration-500 hover:border-yellow-400/60 shadow-[0_8px_40px_rgba(234,179,8,0.2)] hover:shadow-[0_0_60px_rgba(234,179,8,0.4)] overflow-hidden backdrop-blur-3xl z-20"
            >
              <div className="absolute -top-32 -right-32 w-64 h-64 bg-yellow-500/20 blur-[100px] rounded-full group-hover:bg-yellow-400/30 transition-colors duration-700 pointer-events-none" />
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0 mb-8 relative z-10">
                <span className="text-3xl sm:text-2xl font-black text-yellow-400 drop-shadow-md">
                  {dict["21_karat"]}
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-yellow-900 bg-yellow-400 px-4 py-1.5 rounded-full shadow-lg">
                  {dict.most_popular}
                </span>
              </div>
              <div className="space-y-6 sm:space-y-8 relative z-10">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-yellow-200/70 mb-2">
                    {dict.price_per_1g}
                  </p>
                  <p
                    className="text-4xl sm:text-3xl lg:text-4xl font-black text-white tracking-tighter drop-shadow-sm"
                    dir="ltr"
                  >
                    <span className="text-yellow-500/60 text-2xl me-1 font-medium">
                      {currencySymbol}
                    </span>
                    {goldData?.price_gram_21k?.toLocaleString(localeStr, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }) ?? "..."}
                  </p>
                </div>
                <div className="pt-6 border-t border-yellow-500/30">
                  <p className="text-xs font-semibold uppercase tracking-wider text-yellow-200/70 mb-2">
                    {dict.price_per_10g}
                  </p>
                  <p
                    className="text-2xl sm:text-xl lg:text-2xl font-bold text-yellow-50 tracking-tight"
                    dir="ltr"
                  >
                    <span className="text-yellow-500/60 text-lg me-1 font-medium">
                      {currencySymbol}
                    </span>
                    {((goldData?.price_gram_21k ?? 0) * 10).toLocaleString(
                      localeStr,
                      { minimumFractionDigits: 2, maximumFractionDigits: 2 },
                    )}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* 18 Karat */}
            <motion.div
              whileHover={{ y: -8, scale: 1.02 }}
              className="relative group rounded-[2.5rem] border border-white/10 bg-zinc-900/60 p-8 sm:p-10 flex flex-col justify-center transition-all duration-500 hover:border-yellow-500/40 hover:shadow-[0_0_40px_rgba(234,179,8,0.15)] overflow-hidden backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
            >
              <div className="absolute inset-0 bg-linear-to-b from-yellow-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0 mb-8 relative z-10">
                <span className="text-3xl sm:text-2xl font-black text-yellow-600 drop-shadow-sm">
                  {dict["18_karat"]}
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-300 bg-white/10 px-4 py-1.5 rounded-full border border-white/20 backdrop-blur-md">
                  {dict.jewelry_grade}
                </span>
              </div>
              <div className="space-y-6 sm:space-y-8 relative z-10">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                    {dict.price_per_1g}
                  </p>
                  <p
                    className="text-4xl sm:text-3xl lg:text-4xl font-black text-white tracking-tighter"
                    dir="ltr"
                  >
                    <span className="text-zinc-500 text-2xl me-1 font-medium">
                      {currencySymbol}
                    </span>
                    {goldData?.price_gram_18k?.toLocaleString(localeStr, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }) ?? "..."}
                  </p>
                </div>
                <div className="pt-6 border-t border-white/10">
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                    {dict.price_per_10g}
                  </p>
                  <p
                    className="text-2xl sm:text-xl lg:text-2xl font-bold text-zinc-200 tracking-tight"
                    dir="ltr"
                  >
                    <span className="text-zinc-600 text-lg me-1 font-medium">
                      {currencySymbol}
                    </span>
                    {((goldData?.price_gram_18k ?? 0) * 10).toLocaleString(
                      localeStr,
                      { minimumFractionDigits: 2, maximumFractionDigits: 2 },
                    )}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.section>
      )}

      {/* Price Calculator Section */}
      {!error && goldData && (
        <motion.section
          id="calculator"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-6xl px-4 sm:px-6 lg:px-12 pb-32 relative z-10"
        >
          <div className="flex items-center justify-center sm:justify-start mb-10">
            <h3 className="text-3xl lg:text-4xl font-black text-white tracking-tighter flex items-center gap-3">
              <span className="bg-linear-to-r from-yellow-300 to-yellow-600 bg-clip-text text-transparent">
                {dict.calculator}
              </span>
            </h3>
          </div>

          <motion.div className="relative group rounded-[2.5rem] border border-white/10 bg-zinc-900/60 p-8 sm:p-12 transition-all duration-500 hover:border-yellow-500/30 hover:shadow-[0_0_40px_rgba(234,179,8,0.15)] overflow-hidden backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
            <div className="absolute inset-0 bg-linear-to-br from-yellow-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

            <div className="grid gap-8 md:grid-cols-2 relative z-10">
              {/* Input Section */}
              <div className="flex flex-col gap-6">
                {/* Grams Input */}
                <div>
                  <label className="block text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">
                    {dict.enter_grams}
                  </label>
                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={grams}
                    onChange={(e) => setGrams(parseFloat(e.target.value) || 0)}
                    className="w-full px-6 py-4 rounded-2xl bg-zinc-800/50 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all duration-300 text-lg font-semibold"
                    placeholder="1.0"
                  />
                </div>

                {/* Karat Selection */}
                <div>
                  <label className="block text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">
                    {dict.select_karat}
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      {
                        value: "24k",
                        label: dict["24_karat"],
                        gradient: "from-yellow-600 to-yellow-500",
                      },
                      {
                        value: "21k",
                        label: dict["21_karat"],
                        gradient: "from-yellow-500 to-yellow-400",
                      },
                      {
                        value: "18k",
                        label: dict["18_karat"],
                        gradient: "from-yellow-400 to-amber-500",
                      },
                    ].map((karat) => (
                      <button
                        key={karat.value}
                        onClick={() =>
                          setSelectedKarat(karat.value as "24k" | "21k" | "18k")
                        }
                        className={`py-3 px-4 rounded-xl font-bold uppercase text-sm tracking-wide transition-all duration-300 ${
                          selectedKarat === karat.value
                            ? `bg-linear-to-r ${karat.gradient} text-black shadow-lg shadow-yellow-500/50`
                            : "bg-zinc-800/50 text-zinc-300 border border-white/10 hover:border-yellow-500/30 hover:text-white"
                        }`}
                      >
                        {karat.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Results Section */}
              <div className="flex flex-col gap-6 justify-center">
                {/* Price Per Gram */}
                <div className="p-6 rounded-2xl bg-zinc-800/30 border border-yellow-500/20">
                  <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    {dict.price_per_gram_calc}
                  </p>
                  <p
                    className="text-3xl lg:text-4xl font-black text-yellow-400 tracking-tighter"
                    dir="ltr"
                  >
                    <span className="text-zinc-500 text-xl me-2 font-medium">
                      {currencySymbol}
                    </span>
                    {(
                      (selectedKarat === "24k"
                        ? goldData?.price_gram_24k
                        : selectedKarat === "21k"
                          ? goldData?.price_gram_21k
                          : goldData?.price_gram_18k) || 0
                    ).toLocaleString(localeStr, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>

                {/* Total Price */}
                <div className="p-6 rounded-2xl bg-linear-to-br from-yellow-500/20 to-yellow-600/10 border border-yellow-500/40">
                  <p className="text-xs font-semibold text-yellow-200 uppercase tracking-wider mb-2">
                    {dict.total_price} ({grams} {grams === 1 ? "g" : "g"})
                  </p>
                  <p
                    className="text-4xl lg:text-5xl font-black text-yellow-300 tracking-tighter"
                    dir="ltr"
                  >
                    <span className="text-yellow-500 text-2xl me-2 font-medium">
                      {currencySymbol}
                    </span>
                    {(
                      grams *
                      ((selectedKarat === "24k"
                        ? goldData?.price_gram_24k
                        : selectedKarat === "21k"
                          ? goldData?.price_gram_21k
                          : goldData?.price_gram_18k) || 0)
                    ).toLocaleString(localeStr, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.section>
      )}
    </motion.div>
  );
}

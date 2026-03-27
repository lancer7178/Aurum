import { ArrowUpRight, ArrowDownRight, Activity, Clock, DollarSign, Target } from "lucide-react";

async function getGoldData() {
  const apiUrl = process.env.GOLD_API_URL || "https://www.goldapi.io/api/XAU/EGP";
  const apiKey = process.env.GOLD_API_KEY || "";

  const res = await fetch(apiUrl, {
    headers: {
      "x-access-token": apiKey,
    },
    next: { revalidate: 60 } // Revalidate every 60 seconds
  });
  
  if (!res.ok) {
    throw new Error("Failed to fetch gold data");
  }

  return res.json();
}

export default async function Home() {
  let goldData = null;
  let error = null;

  try {
    goldData = await getGoldData();
  } catch (err) {
    error = "Failed to load live data. Please try again later.";
    console.error(err);
  }

  // Calculate some derived values
  const currentPrice = goldData?.price;
  const previousClose = goldData?.prev_close_price;
  const change = currentPrice && previousClose ? currentPrice - previousClose : 0;
  const percentChange = previousClose ? (change / previousClose) * 100 : 0;
  const isPositive = change >= 0;

  return (
    <div className="flex flex-col items-center">
      {/* Hero Section */}
      <section className="relative w-full py-20 lg:py-32 overflow-hidden flex flex-col items-center justify-center text-center px-4 sm:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(234,179,8,0.1)_0,transparent_100%)] mix-blend-screen pointer-events-none" />
        
        <div className="inline-flex items-center space-x-2 rounded-full border border-yellow-500/30 bg-yellow-500/10 px-3 py-1 text-sm text-yellow-500 shadow-sm backdrop-blur mb-8">
          <span className="flex h-2 w-2 rounded-full bg-yellow-500 animate-pulse"></span>
          <span>Live Market Data</span>
        </div>
        
        <h1 className="max-w-4xl text-5xl sm:text-7xl font-bold tracking-tight text-white mb-6">
          Track the value of <br className="hidden sm:block" />
          <span className="bg-linear-to-r from-yellow-200 via-yellow-400 to-yellow-600 bg-clip-text text-transparent italic pr-2">
            Gold
          </span>
          in real-time
        </h1>
        <p className="max-w-2xl text-lg text-zinc-400 mb-10">
          Monitor the latest market trends, live physical prices, and historical data for XAU/EGP with beautiful precision.
        </p>
      </section>

      {/* Data Section */}
      <section className="w-full max-w-5xl px-4 sm:px-8 pb-24">
        {error ? (
          <div className="p-6 rounded-2xl border border-red-500/20 bg-red-500/10 text-red-500 text-center">
            {error}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {/* Main Price Card */}
            <div className="md:col-span-2 relative group rounded-3xl border border-zinc-800 bg-zinc-900/50 p-8 shadow-2xl backdrop-blur overflow-hidden transition-all hover:border-yellow-500/50">
              <div className="absolute inset-0 bg-linear-to-br from-yellow-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-zinc-400 mb-2">Current Price (EGP/oz)</p>
                  <h2 className="text-5xl lg:text-7xl font-bold text-white tracking-tight flex items-center gap-1">
                    <span className="text-zinc-500 text-4xl lg:text-6xl">E£</span>
                    {currentPrice?.toLocaleString("en-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? "..."}
                  </h2>
                </div>
                <div className={`flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium ${isPositive ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                  {isPositive ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                  <span>{Math.abs(percentChange).toFixed(2)}%</span>
                </div>
              </div>
              
              <div className="mt-12 pt-6 border-t border-zinc-800/50 flex flex-wrap gap-8">
                <div>
                  <p className="text-xs text-zinc-500 mb-1">Previous Close</p>
                  <p className="text-lg font-medium text-zinc-200">E£{previousClose?.toLocaleString("en-EG") ?? "..."}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 mb-1">Today's Change</p>
                  <p className={`text-lg font-medium ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                    {isPositive ? '+' : ''}{change.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 mb-1">Last Updated</p>
                  <p className="text-lg font-medium text-zinc-200">
                    {goldData?.timestamp ? new Date(goldData.timestamp * 1000).toLocaleTimeString() : "..."}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-rows-3 gap-6">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 flex flex-col justify-center transition-all hover:bg-zinc-800/50">
                <div className="flex items-center text-zinc-400 mb-2">
                  <Activity className="h-4 w-4 mr-2 text-yellow-500" />
                  <span className="text-sm">High / Low</span>
                </div>
                <p className="text-xl font-semibold text-white">
                  E£{goldData?.high_price?.toLocaleString("en-EG", { maximumFractionDigits: 0 }) ?? "..."} <span className="text-zinc-600 font-normal">/</span> E£{goldData?.low_price?.toLocaleString("en-EG", { maximumFractionDigits: 0 }) ?? "..."}
                </p>
              </div>
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 flex flex-col justify-center transition-all hover:bg-zinc-800/50">
                <div className="flex items-center text-zinc-400 mb-2">
                  <Target className="h-4 w-4 mr-2 text-yellow-500" />
                  <span className="text-sm">Bid / Ask</span>
                </div>
                <p className="text-xl font-semibold text-white">
                  E£{goldData?.bid?.toLocaleString("en-EG", { maximumFractionDigits: 0 }) ?? "..."} <span className="text-zinc-600 font-normal">/</span> E£{goldData?.ask?.toLocaleString("en-EG", { maximumFractionDigits: 0 }) ?? "..."}
                </p>
              </div>
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 flex flex-col justify-center transition-all hover:bg-zinc-800/50">
                <div className="flex items-center text-zinc-400 mb-2">
                  <DollarSign className="h-4 w-4 mr-2 text-yellow-500" />
                  <span className="text-sm">Currency</span>
                </div>
                <p className="text-xl font-semibold text-white">
                  {goldData?.currency ?? "EGP"}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Karat Prices Section */}
      {!error && goldData && (
        <section className="w-full max-w-5xl px-4 sm:px-8 pb-32">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
              <span className="bg-linear-to-r from-yellow-300 to-yellow-600 bg-clip-text text-transparent">Price by Karat</span>
            </h3>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {/* 24 Karat */}
            <div className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-8 flex flex-col justify-center transition-all hover:bg-zinc-800/50 hover:border-yellow-500/30 hover:-translate-y-1 duration-300">
              <div className="flex justify-between items-center mb-6">
                <span className="text-xl font-bold text-yellow-500">24 Karat</span>
                <span className="text-xs font-medium text-zinc-400 bg-zinc-800/80 px-3 py-1 rounded-full border border-zinc-700">Pure Gold</span>
              </div>
              <div className="space-y-6">
                <div>
                  <p className="text-sm font-medium text-zinc-500 mb-1">Price per 1 Gram</p>
                  <p className="text-4xl font-semibold text-white tracking-tight">
                    <span className="text-zinc-500 text-2xl mr-1">E£</span>
                    {goldData?.price_gram_24k?.toLocaleString("en-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? "..."}
                  </p>
                </div>
                <div className="pt-6 border-t border-zinc-800/60">
                  <p className="text-sm font-medium text-zinc-500 mb-1">Price per 10 Grams</p>
                  <p className="text-2xl font-medium text-zinc-200">
                    <span className="text-zinc-500 text-lg mr-1">E£</span>
                    {(goldData?.price_gram_24k * 10)?.toLocaleString("en-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? "..."}
                  </p>
                </div>
              </div>
            </div>

            {/* 21 Karat */}
            <div className="rounded-3xl border border-yellow-500/20 bg-linear-to-b from-yellow-500/5 to-transparent p-8 flex flex-col justify-center transition-all hover:bg-yellow-500/10 hover:border-yellow-500/40 hover:-translate-y-1 duration-300 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 blur-3xl rounded-full" />
              <div className="flex justify-between items-center mb-6 relative z-10">
                <span className="text-xl font-bold text-yellow-400">21 Karat</span>
                <span className="text-xs font-medium text-yellow-800 bg-yellow-500/20 px-3 py-1 rounded-full border border-yellow-500/30">Most Popular</span>
              </div>
              <div className="space-y-6 relative z-10">
                <div>
                  <p className="text-sm font-medium text-zinc-400 mb-1">Price per 1 Gram</p>
                  <p className="text-4xl font-semibold text-white tracking-tight">
                    <span className="text-yellow-600/50 text-2xl mr-1">E£</span>
                    {goldData?.price_gram_21k?.toLocaleString("en-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? "..."}
                  </p>
                </div>
                <div className="pt-6 border-t border-yellow-500/20">
                  <p className="text-sm font-medium text-zinc-400 mb-1">Price per 10 Grams</p>
                  <p className="text-2xl font-medium text-zinc-200">
                    <span className="text-yellow-600/50 text-lg mr-1">E£</span>
                    {(goldData?.price_gram_21k * 10)?.toLocaleString("en-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? "..."}
                  </p>
                </div>
              </div>
            </div>

            {/* 18 Karat */}
            <div className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-8 flex flex-col justify-center transition-all hover:bg-zinc-800/50 hover:border-yellow-500/30 hover:-translate-y-1 duration-300">
              <div className="flex justify-between items-center mb-6">
                <span className="text-xl font-bold text-yellow-600">18 Karat</span>
                <span className="text-xs font-medium text-zinc-400 bg-zinc-800/80 px-3 py-1 rounded-full border border-zinc-700">Jewelry Grade</span>
              </div>
              <div className="space-y-6">
                <div>
                  <p className="text-sm font-medium text-zinc-500 mb-1">Price per 1 Gram</p>
                  <p className="text-4xl font-semibold text-white tracking-tight">
                    <span className="text-zinc-500 text-2xl mr-1">E£</span>
                    {goldData?.price_gram_18k?.toLocaleString("en-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? "..."}
                  </p>
                </div>
                <div className="pt-6 border-t border-zinc-800/60">
                  <p className="text-sm font-medium text-zinc-500 mb-1">Price per 10 Grams</p>
                  <p className="text-2xl font-medium text-zinc-200">
                    <span className="text-zinc-500 text-lg mr-1">E£</span>
                    {(goldData?.price_gram_18k * 10)?.toLocaleString("en-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? "..."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

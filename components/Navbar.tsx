"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Compass, TrendingUp, Globe } from "lucide-react";

interface NavbarProps {
  dict: Record<string, string>;
  lang: string;
}

export default function Navbar({ dict, lang }: NavbarProps) {
  const toggleLang = lang === "ar" ? "/en" : "/ar";

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="sticky top-0 z-50 w-full border-b border-white/5 bg-black/50 backdrop-blur-2xl supports-backdrop-filter:bg-black/40"
    >
      <div className="absolute bottom-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-yellow-500/20 to-transparent" />
      <div className="container mx-auto flex h-16 sm:h-20 items-center justify-between px-3 sm:px-6 lg:px-12">
        <Link
          href={`/${lang}#hero`}
          className="flex items-center gap-2 group scroll-smooth shrink-0"
        >
          <motion.div
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
            className="relative flex items-center justify-center"
          >
            <Image
              src="/aurum.png"
              alt="Aurum Logo"
              width={48}
              height={48}
              className="w-10 h-10 sm:w-12 sm:h-12 object-contain"
              priority
            />
          </motion.div>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-4 text-xs sm:text-sm font-semibold text-zinc-400">
          <Link
            href={`/${lang}#market`}
            className="flex items-center transition-all hover:text-yellow-400 hover:-translate-y-0.5 group"
          >
            <div className="p-2 sm:p-0 rounded-lg sm:rounded-none bg-white/5 sm:bg-transparent border border-white/10 sm:border-transparent group-hover:border-yellow-400/30 sm:group-hover:border-transparent transition-colors">
              <TrendingUp className="sm:me-2 h-4 w-4" />
            </div>
            <span className="hidden sm:inline">{dict.market}</span>
          </Link>
          <Link
            href={`/${lang}#explore`}
            className="flex items-center transition-all hover:text-yellow-400 hover:-translate-y-0.5 group"
          >
            <div className="p-2 sm:p-0 rounded-lg sm:rounded-none bg-white/5 sm:bg-transparent border border-white/10 sm:border-transparent group-hover:border-yellow-400/30 sm:group-hover:border-transparent transition-colors">
              <Compass className="sm:me-2 h-4 w-4" />
            </div>
            <span className="hidden sm:inline">{dict.explore}</span>
          </Link>
          <div className="hidden sm:block h-4 w-px bg-white/10" />
          <Link
            href={toggleLang}
            className="flex items-center gap-1 text-yellow-500 hover:text-yellow-400 transition-colors bg-white/5 hover:bg-yellow-500/10 border border-white/10 hover:border-yellow-500/20 px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-full shadow-sm text-xs sm:text-sm font-semibold"
          >
            <Globe className="h-4 w-4" />
            <span className="sm:hidden tracking-wider font-bold">
              {lang === "ar" ? "EN" : "AR"}
            </span>
            <span className="hidden sm:inline tracking-wider">
              {dict.switch_lang}
            </span>
          </Link>
        </nav>
      </div>
    </motion.header>
  );
}

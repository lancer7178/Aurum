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
      className="sticky top-0 z-50 w-full border-b border-zinc-800/80 bg-zinc-950/70 backdrop-blur-xl supports-backdrop-filter:bg-zinc-950/60"
    >
      <div className="container mx-auto flex h-20 items-center justify-between px-6 sm:px-12">
        <Link href={`/${lang}#hero`} className="flex items-center gap-3 group scroll-smooth">
          <motion.div
            whileHover={{ scale: 1.05, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
            className="relative flex items-center justify-center p-1.5"
          >
            <Image 
              src="/aurum.png" 
              alt="Aurum Logo" 
              width={40} 
              height={40} 
              className="relative w-28 z-10 rounded-full object-contain"
              priority
            />
          </motion.div>
        </Link>
        <nav className="flex items-center gap-6 text-sm font-semibold text-zinc-400">
          <Link
            href={`/${lang}#market`}
            className="hidden md:flex items-center transition-all hover:text-yellow-400 hover:-translate-y-0.5"
          >
            <TrendingUp className="me-2 h-4 w-4" />
            {dict.market}
          </Link>
          <Link
            href={`/${lang}#explore`}
            className="hidden md:flex items-center transition-all hover:text-yellow-400 hover:-translate-y-0.5"
          >
            <Compass className="me-2 h-4 w-4" />
            {dict.explore}
          </Link>
          <div className="hidden md:block h-4 w-px bg-zinc-800" />
          <Link
            href={toggleLang}
            className="flex items-center text-yellow-500 hover:text-yellow-400 transition-colors bg-yellow-500/10 px-3 py-1.5 rounded-full"
          >
            <Globe className="me-2 h-4 w-4" />
            {dict.switch_lang}
          </Link>
        </nav>
      </div>
    </motion.header>
  );
}

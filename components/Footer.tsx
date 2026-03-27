"use client";

import Image from "next/image";
import { motion } from "framer-motion";

interface FooterProps {
  dict?: {
    description?: string;
    all_rights?: string;
  };
}

export default function Footer({
  dict = {
    description:
      "Real-time gold market analytics and insights. Stay ahead of the curve with precision data.",
    all_rights: "All rights reserved.",
  },
}: FooterProps) {
  return (
    <motion.footer
      id="footer"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="w-full border-t border-zinc-800/50 bg-linear-to-b from-transparent to-yellow-500/5 relative overflow-hidden"
    >
      {/* Decorative gradient line */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-linear-to-r from-transparent via-yellow-500/30 to-transparent opacity-30" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {/* Main footer content */}
        <div className="flex flex-col items-center justify-center text-center max-w-2xl mx-auto mb-12">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-col items-center gap-6"
          >
            <div className="flex items-center gap-4">
              <Image
                src="/aurum.png"
                alt="Aurum Tracker Logo"
                width={56}
                height={56}
                className="w-12 sm:w-16 h-12 sm:h-16 object-contain transition-transform duration-300 hover:scale-110 drop-shadow-[0_0_15px_rgba(234,179,8,0.2)]"
              />
            </div>
            <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
              {dict.description}
            </p>
          </motion.div>
        </div>

        {/* Divider */}
        <div className="h-px bg-linear-to-r from-transparent via-zinc-800 to-transparent mb-8" />

        {/* Bottom Section */}
        <div className="flex flex-col items-center justify-center gap-4 text-center">
          <p className="text-xs sm:text-sm text-zinc-500 font-medium">
            &copy; {new Date().getFullYear()}{" "}
            <span className="text-yellow-500 font-semibold">Aurum Tracker</span>
            . {dict.all_rights}
          </p>
        </div>
      </div>
    </motion.footer>
  );
}

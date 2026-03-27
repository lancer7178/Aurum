import Link from "next/link";
import { Compass, TrendingUp, User } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-800 bg-zinc-950/80 backdrop-blur supports-[backdrop-filter]:bg-zinc-950/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-8">
        <Link href="/" className="flex items-center space-x-2">
          {/* Gold glowing logo */}
          <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-linear-to-br from-yellow-300 via-yellow-500 to-yellow-700">
            <div className="absolute inset-[2px] rounded-full bg-zinc-950 flex items-center justify-center">
              <span className="bg-linear-to-br from-yellow-200 to-yellow-600 bg-clip-text text-sm font-bold text-transparent">
                Au
              </span>
            </div>
          </div>
          <span className="hidden font-bold sm:inline-block bg-linear-to-r from-yellow-200 to-yellow-600 bg-clip-text text-transparent text-xl tracking-tight">
            Aurum
          </span>
        </Link>
        <nav className="flex items-center space-x-6 text-sm font-medium text-zinc-400">
          <Link
            href="/"
            className="flex items-center transition-colors hover:text-yellow-400"
          >
            <TrendingUp className="mr-2 h-4 w-4" />
            Market
          </Link>
          <Link
            href="/"
            className="flex items-center transition-colors hover:text-yellow-400"
          >
            <Compass className="mr-2 h-4 w-4" />
            Explore
          </Link>
          <Link
            href="/"
            className="flex items-center transition-colors hover:text-yellow-400"
          >
            <User className="mr-2 h-4 w-4" />
            Account
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default function Footer() {
  return (
    <footer className="w-full border-t border-zinc-800 bg-zinc-950">
      <div className="container mx-auto py-8 px-4 sm:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex flex-col items-center gap-2 sm:items-start">
            <span className="bg-linear-to-r from-yellow-200 to-yellow-600 bg-clip-text text-lg font-bold text-transparent tracking-tight">
              Aurum Tracker
            </span>
            <p className="text-sm text-zinc-500">
              Real-time gold market analytics and insights.
            </p>
          </div>
          <div className="flex gap-4 text-sm text-zinc-500 mt-4 sm:mt-0">
            <a href="#" className="hover:text-yellow-500 transition-colors">Privacy</a>
            <a href="#" className="hover:text-yellow-500 transition-colors">Terms</a>
            <a href="#" className="hover:text-yellow-500 transition-colors">Contact</a>
          </div>
        </div>
        <div className="mt-8 text-center text-xs text-zinc-600">
          &copy; {new Date().getFullYear()} Aurum Tracker. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

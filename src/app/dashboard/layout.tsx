import { UserButton } from '@clerk/nextjs';
import Link from 'next/link';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-void flex flex-col">
      {/* Top Nav */}
      <nav className="border-b border-white/5 px-6 py-4 flex items-center justify-between glass-dark sticky top-0 z-50">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-sm bg-ember flex items-center justify-center">
            <span className="text-white font-display text-xs font-bold">R</span>
          </div>
          <span className="font-display text-white tracking-[0.2em] text-xs uppercase">
            Reel<span className="text-ember">.</span>AI
          </span>
        </Link>

        <div className="flex items-center gap-6">
          <Link
            href="/dashboard"
            className="text-mist hover:text-white text-xs font-display tracking-widest uppercase transition-colors"
          >
            Create
          </Link>
          <Link
            href="/history"
            className="text-mist hover:text-white text-xs font-display tracking-widest uppercase transition-colors"
          >
            History
          </Link>
          <UserButton
            appearance={{
              elements: {
                avatarBox: 'w-7 h-7 ring-1 ring-ember/30',
              },
            }}
          />
        </div>
      </nav>

      {/* Page Content */}
      <div className="flex-1">{children}</div>
    </div>
  );
}

export default function HistoryPage() {
  return (
    <div className="min-h-[calc(100vh-65px)] flex items-center justify-center px-6">
      <div className="text-center glass p-12 rounded-2xl border border-white/5 max-w-md">
        <div className="text-5xl mb-6">🎬</div>
        <h1 className="font-display text-2xl text-white tracking-widest uppercase mb-3">
          History
        </h1>
        <p className="text-mist font-body italic text-lg mb-6">
          Your generated reels will appear here.
        </p>
        <p className="text-mist/40 font-mono text-xs">
          Feature coming soon — video history will be stored and displayed here.
        </p>
        <a
          href="/dashboard"
          className="mt-8 inline-block px-6 py-3 bg-ember text-white rounded-lg font-display text-xs uppercase tracking-widest hover:bg-orange-500 transition-all glow-ember"
        >
          Create a Reel
        </a>
      </div>
    </div>
  );
}

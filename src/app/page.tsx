import Link from 'next/link';
import { SignedIn, SignedOut, SignInButton } from '@clerk/nextjs';

export default function LandingPage() {
  return (
    <main className="relative min-h-screen flex flex-col overflow-hidden bg-void">
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute w-[600px] h-[600px] rounded-full opacity-10"
          style={{
            background: 'radial-gradient(circle, #FF4B1F, transparent)',
            top: '-200px',
            left: '-100px',
          }}
        />
        <div
          className="absolute w-[500px] h-[500px] rounded-full opacity-8"
          style={{
            background: 'radial-gradient(circle, #F5A623, transparent)',
            bottom: '-150px',
            right: '-100px',
          }}
        />
        <div
          className="absolute w-[300px] h-[300px] rounded-full opacity-5"
          style={{
            background: 'radial-gradient(circle, #00FFB2, transparent)',
            top: '50%',
            left: '60%',
          }}
        />
      </div>

      {/* Grid overlay */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,75,31,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,75,31,0.5) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-sm bg-ember flex items-center justify-center glow-ember">
            <span className="text-white font-display text-xs font-bold">R</span>
          </div>
          <span className="font-display text-white tracking-[0.2em] text-sm uppercase">
            Reel<span className="text-ember">.</span>AI
          </span>
        </div>

        <div className="flex items-center gap-4">
          <SignedOut>
            <SignInButton mode="modal">
              <button className="text-mist hover:text-white text-sm transition-colors font-body">
                Sign In
              </button>
            </SignInButton>
            <SignInButton mode="modal">
              <button className="px-4 py-2 bg-ember hover:bg-orange-500 text-white text-sm rounded font-display tracking-wider uppercase transition-all glow-ember">
                Get Started
              </button>
            </SignInButton>
          </SignedOut>
          <SignedIn>
            <Link
              href="/dashboard"
              className="px-4 py-2 bg-ember hover:bg-orange-500 text-white text-sm rounded font-display tracking-wider uppercase transition-all glow-ember"
            >
              Dashboard
            </Link>
          </SignedIn>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-20 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 glass rounded-full border border-ember/20 mb-8">
          <span className="w-2 h-2 rounded-full bg-neon animate-pulse" />
          <span className="text-neon text-xs font-mono uppercase tracking-widest">
            AI-Powered Cinematic Engine
          </span>
        </div>

        {/* Main headline */}
        <h1 className="font-display text-5xl md:text-7xl lg:text-8xl text-white mb-6 leading-[1.1]">
          Turn Words Into
          <br />
          <span className="gradient-text">Cinematic Reels</span>
        </h1>

        <p className="font-body text-xl md:text-2xl text-mist max-w-2xl mb-10 leading-relaxed italic">
          Type a short idea. Watch AI write the story, generate stunning visuals,
          voice the narration, and render your film — all in minutes.
        </p>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <SignedOut>
            <SignInButton mode="modal">
              <button className="group px-8 py-4 bg-ember rounded text-white font-display text-sm tracking-widest uppercase transition-all hover:scale-105 glow-ember relative overflow-hidden">
                <span className="relative z-10">Create Your Reel</span>
                <div className="absolute inset-0 bg-gradient-to-r from-ember to-gold opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            </SignInButton>
          </SignedOut>
          <SignedIn>
            <Link
              href="/dashboard"
              className="group px-8 py-4 bg-ember rounded text-white font-display text-sm tracking-widest uppercase transition-all hover:scale-105 glow-ember relative overflow-hidden"
            >
              <span className="relative z-10">Open Dashboard</span>
              <div className="absolute inset-0 bg-gradient-to-r from-ember to-gold opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
          </SignedIn>
          <Link
            href="#how-it-works"
            className="px-8 py-4 glass border border-white/10 rounded text-mist hover:text-white font-display text-sm tracking-widest uppercase transition-all hover:border-ember/30"
          >
            See How It Works
          </Link>
        </div>

        {/* Example prompts */}
        <div className="mt-12 flex flex-wrap justify-center gap-3">
          {[
            '🎭 Horror Train Story',
            '🔪 Crime Thriller',
            '💔 Sad Love Story',
            '💪 Motivational Journey',
            '👻 Ghost Town',
            '🌟 Rags to Riches',
          ].map((prompt) => (
            <span
              key={prompt}
              className="px-3 py-1.5 glass rounded-full text-sm text-mist border border-white/5 font-body"
            >
              {prompt}
            </span>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="relative z-10 px-6 py-20 max-w-6xl mx-auto w-full">
        <h2 className="font-display text-3xl text-center text-white mb-4 tracking-widest uppercase">
          The Pipeline
        </h2>
        <p className="text-center text-mist font-body italic mb-16">
          Six stages of AI magic, automated end-to-end
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              num: '01',
              icon: '✍️',
              title: 'Prompt Expansion',
              desc: 'Your short idea gets expanded into a full cinematic script with emotional beats and narrative arc.',
              color: 'ember',
            },
            {
              num: '02',
              icon: '📖',
              title: 'Story Generation',
              desc: 'AI crafts 4–6 scenes with continuous narration in Hindi or English — emotional, cinematic, engaging.',
              color: 'gold',
            },
            {
              num: '03',
              icon: '🎨',
              title: 'Image Generation',
              desc: 'Each scene spawns stunning portrait-format visuals — cinematic lighting, dramatic composition.',
              color: 'neon',
            },
            {
              num: '04',
              icon: '🎙️',
              title: 'Voice Narration',
              desc: 'The full story gets voiced with AI text-to-speech — smooth, expressive, broadcast-quality audio.',
              color: 'ember',
            },
            {
              num: '05',
              icon: '🎬',
              title: 'Video Assembly',
              desc: 'FFmpeg combines images with Ken Burns zoom effects, cross-dissolve transitions, and audio sync.',
              color: 'gold',
            },
            {
              num: '06',
              icon: '💬',
              title: 'Auto Subtitles',
              desc: 'Timed subtitles are generated from the story text and burned into the final 9:16 vertical reel.',
              color: 'neon',
            },
          ].map((step) => (
            <div
              key={step.num}
              className="glass p-6 rounded-lg step-card border border-white/5 hover:border-ember/20"
            >
              <div className="flex items-start gap-4">
                <div>
                  <span className="font-mono text-xs text-mist/50">{step.num}</span>
                  <div className="text-3xl mt-1">{step.icon}</div>
                </div>
                <div>
                  <h3 className="font-display text-white text-sm tracking-widest uppercase mb-2">
                    {step.title}
                  </h3>
                  <p className="text-mist font-body text-sm leading-relaxed">{step.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 px-8 py-6 text-center">
        <p className="text-mist/50 font-mono text-xs tracking-widest">
          REEL.AI © {new Date().getFullYear()} — CINEMATIC AI VIDEO GENERATOR
        </p>
      </footer>
    </main>
  );
}

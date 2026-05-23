import { SignIn } from '@clerk/nextjs';

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-void flex items-center justify-center px-4">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div
          className="absolute w-[600px] h-[600px] rounded-full opacity-10"
          style={{
            background: 'radial-gradient(circle, #FF4B1F, transparent)',
            top: '-200px',
            left: '-100px',
          }}
        />
        <div
          className="absolute w-[400px] h-[400px] rounded-full opacity-8"
          style={{
            background: 'radial-gradient(circle, #F5A623, transparent)',
            bottom: '-100px',
            right: '-50px',
          }}
        />
      </div>

      <div className="relative z-10 flex flex-col items-center">
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-sm bg-ember flex items-center justify-center glow-ember">
              <span className="text-white font-display text-sm font-bold">R</span>
            </div>
            <span className="font-display text-white tracking-[0.2em] text-lg uppercase">
              Reel<span className="text-ember">.</span>AI
            </span>
          </div>
          <p className="text-mist font-body italic">Sign in to create cinematic reels</p>
        </div>

        <SignIn
          appearance={{
            elements: {
              card: 'bg-[#0D0D1A] border border-white/10 shadow-2xl',
              headerTitle: 'text-white font-display tracking-widest',
              headerSubtitle: 'text-mist',
              socialButtonsBlockButton:
                'border-white/10 text-white hover:bg-white/5 transition-all',
              socialButtonsBlockButtonText: 'text-white/80',
              dividerLine: 'bg-white/10',
              dividerText: 'text-mist',
              formFieldLabel: 'text-mist text-xs tracking-widest uppercase',
              formFieldInput:
                'bg-void border-white/10 text-white focus:border-ember/50 focus:ring-ember/20',
              formButtonPrimary:
                'bg-ember hover:bg-orange-500 transition-all tracking-widest uppercase text-sm',
              footerActionLink: 'text-ember hover:text-gold',
              identityPreviewText: 'text-white',
              identityPreviewEditButtonIcon: 'text-ember',
            },
          }}
        />
      </div>
    </div>
  );
}

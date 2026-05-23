import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        body: ['var(--font-body)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      colors: {
        void: '#020209',
        ember: '#FF4B1F',
        gold: '#F5A623',
        neon: '#00FFB2',
        mist: '#8B8FA8',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'float': 'float 6s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 20px rgba(255,75,31,0.3)' },
          '100%': { boxShadow: '0 0 60px rgba(255,75,31,0.8), 0 0 100px rgba(245,166,35,0.4)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
      },
      backgroundImage: {
        'void-radial': 'radial-gradient(ellipse at center, #0D0D1A 0%, #020209 70%)',
        'ember-gradient': 'linear-gradient(135deg, #FF4B1F 0%, #F5A623 100%)',
      },
    },
  },
  plugins: [],
}

export default config

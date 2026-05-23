'use client';

import { useState } from 'react';
import { useVideoPipeline } from '@/hooks/useVideoPipeline';
import type { Language } from '@/types';

const PIPELINE_STEPS = [
  { id: 'story', label: 'Story Generation', icon: '✍️', threshold: 20 },
  { id: 'images', label: 'Image Generation', icon: '🎨', threshold: 55 },
  { id: 'audio', label: 'Voice Narration', icon: '🎙️', threshold: 70 },
  { id: 'video', label: 'Video Rendering', icon: '🎬', threshold: 100 },
];

const EXAMPLE_PROMPTS = [
  'Horror train story',
  'Crime thriller',
  'Sad love story',
  'Motivational journey',
  'Ghost town mystery',
  'Rags to riches',
];

export default function DashboardPage() {
  const [prompt, setPrompt] = useState('');
  const [language, setLanguage] = useState<Language>('english');
  const {
    isRunning,
    progress,
    stepLabel,
    scenes,
    generatedScenes,
    videoUrl,
    videoBlob,
    error,
    logs,
    runPipeline,
    reset,
    audioUrls
  } = useVideoPipeline();

  const handleSubmit = async () => {
    if (!prompt.trim() || isRunning) return;
    await runPipeline(prompt.trim(), language);
  };

  const handleDownload = () => {
    if (!videoBlob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(videoBlob);
    a.download = `reel-ai-${Date.now()}.mp4`;
    a.click();
  };

  const getStepStatus = (threshold: number) => {
    if (progress === 0 && !isRunning) return 'pending';
    if (progress >= threshold) return 'done';
    if (progress > threshold - 30) return 'active';
    return 'pending';
  };

  const isDone = progress === 100 && !isRunning;

  return (
    <div className="min-h-[calc(100vh-65px)] relative overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div
          className="absolute w-[800px] h-[800px] rounded-full opacity-5"
          style={{
            background: 'radial-gradient(circle, #FF4B1F, transparent)',
            top: '-300px',
            right: '-200px',
          }}
        />
        <div
          className="absolute w-[600px] h-[600px] rounded-full opacity-4"
          style={{
            background: 'radial-gradient(circle, #F5A623, transparent)',
            bottom: '-200px',
            left: '-150px',
          }}
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="mb-10">
          <h1 className="font-display text-3xl text-white tracking-widest uppercase mb-2">
            Create Your <span className="gradient-text">Reel</span>
          </h1>
          <p className="text-mist font-body italic text-lg">
            Type a short idea. The AI handles the rest.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* LEFT PANEL — Input + Controls */}
          <div className="lg:col-span-2 space-y-6">
            {/* Input Card */}
            <div className="glass p-6 rounded-xl border border-white/5">
              <label className="block text-xs font-mono text-mist/70 uppercase tracking-widest mb-3">
                Your Idea
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="horror train story, crime thriller, sad love story..."
                disabled={isRunning}
                className="w-full bg-void/60 border border-white/10 rounded-lg px-4 py-3 text-white font-body text-base resize-none h-24 placeholder-mist/30 transition-all disabled:opacity-50"
                maxLength={200}
              />
              <div className="mt-1 text-right">
                <span className="text-mist/30 font-mono text-xs">{prompt.length}/200</span>
              </div>

              {/* Example prompts */}
              <div className="mt-3">
                <p className="text-xs font-mono text-mist/40 uppercase tracking-widest mb-2">
                  Try an example:
                </p>
                <div className="flex flex-wrap gap-2">
                  {EXAMPLE_PROMPTS.map((ex) => (
                    <button
                      key={ex}
                      onClick={() => setPrompt(ex)}
                      disabled={isRunning}
                      className="px-2.5 py-1 rounded text-xs font-body text-mist border border-white/10 hover:border-ember/40 hover:text-white transition-all disabled:opacity-30"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Language Selector */}
            <div className="glass p-6 rounded-xl border border-white/5">
              <label className="block text-xs font-mono text-mist/70 uppercase tracking-widest mb-3">
                Narration Language
              </label>
              <div className="flex gap-3">
                {(['english', 'hindi'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    disabled={isRunning}
                    className={`flex-1 py-2.5 rounded-lg text-sm font-display uppercase tracking-widest transition-all ${language === lang
                      ? 'bg-ember text-white glow-ember'
                      : 'glass border border-white/10 text-mist hover:text-white hover:border-ember/30'
                      } disabled:opacity-50`}
                  >
                    {lang === 'english' ? '🇬🇧 English' : '🇮🇳 Hindi'}
                  </button>
                ))}
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={isDone ? reset : handleSubmit}
              disabled={isRunning || (!isDone && !prompt.trim())}
              className={`w-full py-4 rounded-xl font-display text-sm uppercase tracking-widest transition-all relative overflow-hidden ${isDone
                ? 'bg-neon/20 border border-neon/50 text-neon hover:bg-neon/30'
                : isRunning
                  ? 'bg-ember/20 border border-ember/30 text-ember cursor-not-allowed'
                  : 'bg-ember glow-ember text-white hover:scale-[1.02]'
                }`}
            >
              {isRunning && (
                <div
                  className="absolute inset-0 progress-shimmer opacity-20"
                  style={{ width: `${progress}%`, transition: 'width 0.5s ease' }}
                />
              )}
              <span className="relative z-10">
                {isDone ? '🔄 Create Another Reel' : isRunning ? `${Math.round(progress)}% — Processing...` : '⚡ Generate Reel'}
              </span>
            </button>

            {/* Error display */}
            {error && (
              <div className="glass text-wrap overflow-clip p-4 rounded-lg border border-red-500/30 bg-red-500/5">
                <p className="text-red-400 font-mono text-xs">❌ {error}</p>
                <button onClick={reset} className="mt-2 text-mist hover:text-white text-xs underline">
                  Reset
                </button>
              </div>
            )}
          </div>

          {/* RIGHT PANEL — Pipeline + Results */}
          <div className="lg:col-span-3 space-y-6">
            {/* Pipeline Steps */}
            <div className="glass p-6 rounded-xl border border-white/5">
              <h3 className="font-display text-xs uppercase tracking-widest text-mist/70 mb-4">
                Pipeline Status
              </h3>

              {/* Progress bar */}
              <div className="h-1 bg-white/5 rounded-full mb-6 overflow-hidden">
                <div
                  className="h-full progress-shimmer rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {PIPELINE_STEPS.map((step) => {
                  const status = getStepStatus(step.threshold);
                  return (
                    <div
                      key={step.id}
                      className={`p-3 rounded-lg border transition-all ${status === 'done'
                        ? 'border-neon/30 bg-neon/5'
                        : status === 'active'
                          ? 'border-ember/50 bg-ember/5 animate-pulse'
                          : 'border-white/5 bg-void/40'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{step.icon}</span>
                        <div>
                          <p
                            className={`text-xs font-display uppercase tracking-wider ${status === 'done'
                              ? 'text-neon'
                              : status === 'active'
                                ? 'text-ember'
                                : 'text-mist/40'
                              }`}
                          >
                            {step.label}
                          </p>
                          <p className="text-xs font-mono text-mist/30">
                            {status === 'done' ? '✓ complete' : status === 'active' ? '⟳ running' : '○ waiting'}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {stepLabel && (
                <p className="mt-4 text-xs font-mono text-ember/70 truncate">› {stepLabel}</p>
              )}
            </div>

            {/* Generated Images Grid */}
            {generatedScenes.length > 0 && (
              <div className="glass p-6 rounded-xl border border-white/5">
                <h3 className="font-display text-xs uppercase tracking-widest text-mist/70 mb-4">
                  Generated Scenes — {generatedScenes.length} scenes
                </h3>
                <div className="grid grid-cols-4 gap-2">
                  {generatedScenes
                    .flatMap((s) => s.image_urls)
                    .map((url, i) => (
                      <div
                        key={i}
                        className="aspect-[9/16] rounded-lg overflow-hidden bg-void/60 img-grid-item"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <a href={url} download target='_blank'>
                          <img
                            src={url}
                            alt={`Scene ${i + 1}`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        </a>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Story Preview */}
            {scenes.length > 0 && (
              <div className="glass p-6 rounded-xl border border-white/5">
                <h3 className="font-display text-xs uppercase tracking-widest text-mist/70 mb-4">
                  Story Script — {scenes.length} Scenes
                </h3>
                <div className="space-y-4 max-h-48 overflow-y-auto pr-2">
                  {scenes.map((scene, i) => (
                    <div key={i} className="border-l-2 border-ember/30 pl-3">
                      <p className="text-xs font-mono text-ember/60 mb-1">SCENE {i + 1}</p>
                      <p className="text-sm font-body text-white/80 leading-relaxed italic">
                        {scene.story}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {audioUrls != null && audioUrls.length > 0 && (
              <div className="glass p-6 rounded-xl border border-white/5">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-display text-xs uppercase tracking-widest text-mist/70">
                    Generated Audio
                  </h3>

                  <button
                    onClick={() => {
                      audioUrls.forEach((url: string, i: number) => {
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `audio-${i + 1}.mp3`;
                        a.click();
                      });
                    }}
                    className="text-xs px-3 py-1 border border-ember/40 text-ember rounded"
                  >
                    ⬇ Download All Audio
                  </button>
                </div>

                <div className="space-y-3">
                  {audioUrls.map((url: string, i: number) => (
                    <div key={i} className="flex items-center justify-between gap-3">
                      <audio src={url} controls className="w-full" />

                      <button
                        onClick={() => {
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `audio-${i + 1}.mp3`;
                          a.click();
                        }}
                        className="text-xs px-2 py-1 border border-white/20 rounded"
                      >
                        ⬇
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Video Output */}
            {videoUrl && (
              <div className="glass p-6 rounded-xl border border-neon/20 bg-neon/2">
                <h3 className="font-display text-xs uppercase tracking-widest text-neon mb-4">
                  🎬 Your Reel Is Ready
                </h3>
                <div className="flex justify-center">
                  <video
                    src={videoUrl}
                    controls
                    className="max-h-[400px] rounded-lg border border-white/10"
                    style={{ maxWidth: '225px' }} /* 9:16 ratio preview */
                  />
                </div>
                <button
                  onClick={handleDownload}
                  className="mt-4 w-full py-3 bg-neon/20 border border-neon/50 text-neon rounded-lg font-display text-sm uppercase tracking-widest hover:bg-neon/30 transition-all"
                >
                  ⬇️ Download MP4
                </button>
              </div>
            )}

            {/* Logs */}
            {logs.length > 0 && (
              <details className="glass rounded-xl border border-white/5">
                <summary className="px-6 py-3 cursor-pointer text-xs font-mono text-mist/50 uppercase tracking-widest hover:text-mist">
                  Console Logs ({logs.length})
                </summary>
                <div className="px-6 pb-4 max-h-40 overflow-y-auto">
                  {logs.map((log, i) => (
                    <p key={i} className="text-xs font-mono text-mist/50 py-0.5">
                      {log}
                    </p>
                  ))}
                </div>
              </details>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

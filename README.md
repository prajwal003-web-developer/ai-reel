# REEL.AI — Cinematic AI Video Generator

> Transform any short idea into a full cinematic short reel using AI — end-to-end pipeline.

---

## 🏗️ Project Structure

```
ai-video-gen/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── generate-story/route.ts   # Story generation pipeline
│   │   │   ├── generate-images/route.ts  # Parallel image generation
│   │   │   ├── generate-audio/route.ts   # TTS audio narration
│   │   │   └── generate-video/route.ts   # FFmpeg video assembly
│   │   ├── (auth)/
│   │   │   ├── sign-in/[[...sign-in]]/page.tsx
│   │   │   └── sign-up/[[...sign-up]]/page.tsx
│   │   ├── dashboard/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx                  # Main video creation UI
│   │   ├── history/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx                    # Root layout with Clerk
│   │   └── page.tsx                      # Landing page
│   ├── hooks/
│   │   └── useVideoPipeline.ts           # Client-side pipeline state
│   ├── types/
│   │   └── index.ts
│   └── middleware.ts                     # Clerk auth middleware
├── .env.local.example
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## ⚡ Pipeline Overview

```
User Input (short idea)
         ↓
[STEP 1] Story Generation API
  → GET /v1/models from chatbot.codexapi.workers.dev
  → Select best available model
  → Expand short prompt into cinematic script
  → Return 4-6 scenes as JSON (story + image_prompts)
         ↓
[STEP 2] Image Generation API
  → POST /api/generate-images
  → Calls viscodev.x10.mx for each prompt (portrait 9:16)
  → Parallel batches of 3 images
  → Returns URLs for all generated images
         ↓
[STEP 3] Audio Generation API
  → POST /api/generate-audio
  → Combines all scene stories into one narration text
  → Calls rumix.shrishyamdevs.com with voice=Swathi
  → Streams back MP3 audio file
         ↓
[STEP 4] Video Creation API
  → POST /api/generate-video
  → Downloads all images to temp disk
  → Fetches audio narration
  → ffprobe gets audio duration
  → Generates SRT subtitles from story text
  → FFmpeg pipeline:
      - Ken Burns zoom effect per image
      - xfade cross-dissolve transitions
      - Audio sync to video length
      - Subtitle burn-in
      - 1080x1920 portrait (9:16)
      - libx264 + AAC encoding
  → Returns final MP4 video
```

---

## 🚀 Setup & Installation

### 1. Clone and install dependencies

```bash
git clone <your-repo>
cd ai-video-gen
npm install
```

### 2. Install FFmpeg (required for video generation)

**Ubuntu/Debian:**
```bash
sudo apt update && sudo apt install ffmpeg -y
```

**macOS:**
```bash
brew install ffmpeg
```

**Windows:**
- Download from https://ffmpeg.org/download.html
- Add to PATH

### 3. Set up Clerk Authentication

1. Go to https://clerk.com and create a free account
2. Create a new application
3. Enable **Google** and **Facebook** social login in your Clerk dashboard
4. Copy your API keys

### 4. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_actual_key
CLERK_SECRET_KEY=sk_test_your_actual_secret

NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 5. Run the development server

```bash
npm run dev
```

Open http://localhost:3000

---

## 🎬 FFmpeg Pipeline Details

The video generation uses this FFmpeg filter graph:

```bash
# Per image: Ken Burns zoom effect
[N:v]scale=1080:1920:force_original_aspect_ratio=increase,
     crop=1080:1920,
     zoompan=z='...',x='iw/2-(iw/zoom/2)',y='ih/2-(ih/zoom/2)',
     d=FRAMES:s=1080x1920:fps=25,
     setsar=1[vN]

# Cross-dissolve transitions between images
[v0][v1]xfade=transition=fade:duration=0.8:offset=T[xf1]
[xf1][v2]xfade=transition=fade:duration=0.8:offset=T2[outv]

# Final output: video + audio + subtitles
ffmpeg -y [inputs] [audio]
  -filter_complex "..."
  -map [outv] -map N:a
  -c:v libx264 -preset fast -crf 23
  -c:a aac -b:a 128k
  -r 25 -pix_fmt yuv420p
  -t [audio_duration]
  -vf "scale=1080:1920,subtitles=..."
  -movflags +faststart
  output.mp4
```

---

## 🔑 Auth Flow

- `/` — Public landing page
- `/sign-in` — Clerk sign-in (Google + Facebook)
- `/sign-up` — Clerk sign-up
- `/dashboard` — Protected, requires auth
- `/history` — Protected, requires auth

Clerk middleware in `src/middleware.ts` protects `/dashboard` and `/history` routes.

---

## 🎨 Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 14 (App Router) |
| Auth | Clerk (Google + Facebook OAuth) |
| Styling | Tailwind CSS + custom CSS |
| Video | FFmpeg (via child_process) |
| Story AI | chatbot.codexapi.workers.dev |
| Image AI | viscodev.x10.mx/SeedReam |
| Audio TTS | rumix.shrishyamdevs.com |
| State | React hooks (client-side) |
| Storage | Temp files only (no DB) |

---

## 📝 API Routes

### `POST /api/generate-story`
```json
{ "prompt": "horror train story", "language": "english" }
→ { "scenes": [...], "modelUsed": "gpt-4o-mini" }
```

### `POST /api/generate-images`
```json
{ "prompts": ["cinematic image prompt 1", ...] }
→ { "results": [{ "url": "...", "prompt": "..." }], "successCount": 8 }
```

### `POST /api/generate-audio`
```json
{ "text": "Full narration...", "language": "english" }
→ audio/mpeg stream
```

### `POST /api/generate-video`
```json
{
  "imageUrls": ["https://..."],
  "audioText": "Full narration...",
  "storyText": "Full story...",
  "language": "english"
}
→ video/mp4 stream
```

---

## 🚢 Production Deployment

### Vercel (recommended)
```bash
npm run build
vercel deploy
```

**Note:** Vercel has a 60s API timeout. For production, consider:
- Moving FFmpeg processing to a dedicated server (EC2, Railway, Render)
- Using AWS Lambda with ffmpeg-lambda-layer
- Running a separate video worker service

### Docker
```dockerfile
FROM node:20-alpine
RUN apk add --no-cache ffmpeg
WORKDIR /app
COPY . .
RUN npm install && npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

---

## ⚠️ Important Notes

1. **FFmpeg must be installed** on the server for video generation to work
2. **Temp files** are created in `/tmp/aivid-*` and auto-cleaned after each job
3. **API timeouts** — Video generation can take 2-5 minutes; set proper timeouts in production
4. **No database** — Videos are returned as binary streams; users must download them
5. **Clerk keys** — Never commit real keys to git

---

*Built with ❤️ using Next.js 14, Clerk, and FFmpeg*

"use client";

import { useState, useCallback } from "react";
import type { Scene, GeneratedScene, Language, VideoJob } from "@/types";

interface PipelineState {
  job: VideoJob | null;
  scenes: Scene[];
  generatedScenes: GeneratedScene[];
  audioBlob: Blob | null;
  videoBlob: Blob | null;
  videoUrl: string | null;
  currentStep: string;
  logs: string[];
  error: string | null;
  audioUrls:string[] | null
}

const initialState: PipelineState = {
  job: null,
  scenes: [],
  generatedScenes: [],
  audioBlob: null,
  videoBlob: null,
  videoUrl: null,
  currentStep: "",
  logs: [],
  error: null,
  audioUrls:null
};

export function useVideoPipeline() {
  const [state, setState] = useState<PipelineState>(initialState);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stepLabel, setStepLabel] = useState("");

  const addLog = useCallback((msg: string) => {
    setState((s) => ({
      ...s,
      logs: [...s.logs, `[${new Date().toLocaleTimeString()}] ${msg}`],
    }));
  }, []);

  const setStep = useCallback(
    (step: string, pct: number) => {
      setStepLabel(step);
      setProgress(pct);
      addLog(step);
    },
    [addLog],
  );

  const reset = useCallback(() => {
    setState(initialState);
    setIsRunning(false);
    setProgress(0);
    setStepLabel("");
  }, []);

  const runPipeline = useCallback(
    async (prompt: string, language: Language) => {
      setIsRunning(true);
      setState({ ...initialState });
      setProgress(0);

      try {
        // ── STEP 1: Generate Story ──────────────────────────────────
        setStep("🧠 Expanding prompt & generating story...", 5);

        const storyRes = await fetch("/api/generate-story", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt, language }),
        });

        if (!storyRes.ok) {
          const err = await storyRes.json();
          throw new Error(err.error || "Story generation failed");
        }

        const storyData = await storyRes.json();
        const scenes: Scene[] = storyData.scenes;

        setState((s) => ({ ...s, scenes }));
        setStep(`✅ Story generated — ${scenes.length} scenes`, 20);

        // ── STEP 2: Generate Images ─────────────────────────────────
        setStep("🎨 Generating cinematic images...", 22);

        // Collect all image prompts
        const allPrompts = scenes.flatMap((scene) => scene.image_prompts);
        addLog(`Generating ${allPrompts.length} images...`);

        const imagesRes = await fetch("/api/generate-images", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompts: allPrompts }),
        });

        if (!imagesRes.ok) {
          const err = await imagesRes.json();
          throw new Error(err.error || "Image generation failed");
        }

        const imagesData = await imagesRes.json();
        const imageResults: Array<{ url: string | null }> = imagesData.results;

        // Map images back to scenes
        let imgIdx = 0;
        const generatedScenes: GeneratedScene[] = scenes.map((scene) => {
          const urls: string[] = [];
          for (let i = 0; i < scene.image_prompts.length; i++) {
            const result = imageResults[imgIdx++];
            if (result?.url) urls.push(result.url);
          }
          return { ...scene, image_urls: urls };
        });

        setState((s) => ({ ...s, generatedScenes }));
        setStep(
          `✅ Images generated — ${imagesData.successCount}/${imagesData.total} successful`,
          55,
        );

        // ── STEP 3: Combine Story Text ──────────────────────────────
        const fullStoryText = scenes.map((s) => s.story).join(" ");
        addLog(`Full narration text: ${fullStoryText.length} characters`);

        // ── STEP 4: Generate Audio ──────────────────────────────────
        setStep("🎙️ Generating voice narration...", 57);

        const audioRes = await fetch("/api/generate-audio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: scenes, language }),
        });

        if (!audioRes.ok) {
          const errText = await audioRes.text();
          throw new Error(`Audio generation failed: ${errText}`);
        }

        const audioData = await audioRes.json();

        const audiosUrls = audioData.audioUrl?.map((itm: any, idx: number) => {
          return itm?.url;
        });

        setState((s) => ({
          ...s,
          audioUrls:audiosUrls,
        }));

        console.log(audiosUrls)

        // ── STEP 5: Create Video ────────────────────────────────────
        setStep("🎬 Rendering cinematic video with FFmpeg...", 72);

        // Collect valid image URLs
        const imageUrls = generatedScenes
          .flatMap((s) => s.image_urls)
          .filter(Boolean);

        if (imageUrls.length === 0) {
          throw new Error("No images available for video creation");
        }

        // const videoRes = await fetch("/api/generate-video", {
        //   method: "POST",
        //   headers: { "Content-Type": "application/json" },
        //   body: JSON.stringify({
        //     imageUrls,
        //     audiosUrls,
        //   }),
        // });

        // if (!videoRes.ok) {
        //   const err = await videoRes.json();
        //   throw new Error(err.error || "Video generation failed");
        // }

        // const videoBlob = await videoRes.blob();
        // const videoUrl = URL.createObjectURL(videoBlob);

        // setState((s) => ({ ...s, videoBlob, videoUrl }));
        setStep("🎉 Video ready!", 100);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        setState((s) => ({ ...s, error: message }));
        addLog(`❌ Error: ${message}`);
        setStep("Pipeline failed", progress);
      } finally {
        setIsRunning(false);
      }
    },
    [addLog, setStep, progress],
  );

  return {
    ...state,
    isRunning,
    progress,
    stepLabel,
    runPipeline,
    reset,
  };
}

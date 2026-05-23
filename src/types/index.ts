export type Language = 'hindi' | 'english';

export interface Scene {
  story: string;
  image_prompts: string[];
}

export interface GeneratedScene extends Scene {
  image_urls: string[];
}

export interface VideoJob {
  id: string;
  status: 'idle' | 'expanding' | 'generating_story' | 'generating_images' | 'generating_audio' | 'creating_video' | 'done' | 'error';
  progress: number;
  prompt: string;
  language: Language;
  scenes?: Scene[];
  generatedScenes?: GeneratedScene[];
  audioUrl?: string;
  videoUrl?: string;
  error?: string;
  createdAt: number;
}

export interface StoryAPIResponse {
  scenes: Scene[];
}

export interface ImageAPIResponse {
  success: boolean;
  image_url: string;
}

export interface PipelineStep {
  id: string;
  label: string;
  icon: string;
  status: 'pending' | 'active' | 'done' | 'error';
}

import { NextRequest, NextResponse } from 'next/server';
import type { Language, Scene } from '@/types';
import { GoogleGenAI } from "@google/genai";





async function callStoryAPI(enhancedPrompt: string,): Promise<string> {
 
  const ai = new GoogleGenAI({
    apiKey:process.env.GEMINI_API_KEY
  });
   
  // const response = await ai.models.generateContent({
  //   model: "gemini-3.5-flash",
  //   contents: enhancedPrompt,
  // });

  const data = await fetch(`https://rumix.shrishyamdevs.com/api/chat/chatgpt?p=${enhancedPrompt}`)

  const res = await data.json()

  const response:string  = res.response
  console.log("Here 2")

 

  
  return response|| ""

}

function buildExpansionPrompt(userInput: string, language: Language): string {
  const langInstruction =
    language === 'hindi'
      ? 'Write the story narration in Hindi (Devanagari script). Image prompts must be in English.'
      : 'Write the story narration in English. Image prompts must be in English.';

  return `You are a cinematic story AI. Convert the user idea: "${userInput}" into a short film script.

${langInstruction}

Return ONLY valid JSON. No markdown, no explanation.

Rules:
- 4–6 scenes
- Each scene has:
  - "story": cinematic narration (max  300 characters only)
  - "image_prompts": array of 2 short prompts (8–15 words, English, visual only)
- Total story Most be complete but not long
- Must be continuous, emotional, cinematic
- No character names in image prompts

Output format:
[
  {
    "story": "",
    "image_prompts": ["", ""]
  }
]`;
}

function parseScenes(raw: string): Scene[] {
  // Try to extract JSON array from the response
  const jsonMatch = raw.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error('No JSON array found in response');
  }

  const parsed = JSON.parse(jsonMatch[0]);

  if (!Array.isArray(parsed)) {
    throw new Error('Response is not an array');
  }

  // Validate and sanitize each scene
  const scenes: Scene[] = parsed.map((item: Record<string, unknown>, idx: number) => {
    if (!item.story || typeof item.story !== 'string') {
      throw new Error(`Scene ${idx} missing story`);
    }
    if (!Array.isArray(item.image_prompts) || item.image_prompts.length === 0) {
      throw new Error(`Scene ${idx} missing image_prompts`);
    }
    return {
      story: String(item.story).trim(),
      image_prompts: (item.image_prompts as unknown[]).slice(0, 2).map((p) => String(p).trim()),
    };
  });

  if (scenes.length < 2) {
    throw new Error('Too few scenes generated');
  }

  return scenes.slice(0, 6);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, language = 'english' } = body as { prompt: string; language: Language };

    if (!prompt || prompt.trim().length < 3) {
      return NextResponse.json({ error: 'Prompt too short' }, { status: 400 });
    }

    // Step 1: Get best model
   

    // Step 2: Build expansion prompt
    const expansionPrompt = buildExpansionPrompt(prompt.trim(), language);

    // Step 3: Call story API
    const rawResponse = await callStoryAPI(expansionPrompt);

    // Step 4: Parse scenes
    const scenes = parseScenes(rawResponse);

    return NextResponse.json({ scenes});
  } catch (error) {
    console.error('Story generation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Story generation failed' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';

const IMAGE_API_BASE = 'https://rumix.shrishyamdevs.com/api/art/image-generator?prompt=';

async function generateSingleImage(prompt: string): Promise<string> {
  const encodedPrompt = encodeURIComponent(prompt);
  const url = `${IMAGE_API_BASE}${encodedPrompt}`;

 
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`Image API HTTP error: ${res.status}`);
  }

  const data = await res.json();

  if (!data.success || !data.image_url) {
    throw new Error(`Image generation failed: ${JSON.stringify(data)}`);
  }

  return data.image_url as string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompts } = body as { prompts: string[] };

    if (!Array.isArray(prompts) || prompts.length === 0) {
      return NextResponse.json({ error: 'No prompts provided' }, { status: 400 });
    }

    // Generate images in parallel with controlled concurrency (max 3 at a time)
    const results: Array<{ prompt: string; url: string | null; error?: string }> = [];

    // Process in batches of 3
    const batchSize = 3;
    for (let i = 0; i < prompts.length; i += batchSize) {
      const batch = prompts.slice(i, i + batchSize);
      const batchResults = await Promise.allSettled(
        batch.map(async (prompt) => {
          const url = await generateSingleImage(prompt);
          return { prompt, url };
        })
      );

      for (const result of batchResults) {
        if (result.status === 'fulfilled') {
          results.push(result.value);
        } else {
          results.push({
            prompt: batch[batchResults.indexOf(result)] || '',
            url: null,
            error: result.reason?.message || 'Unknown error',
          });
        }
      }
    }

    const successCount = results.filter((r) => r.url !== null).length;
    if (successCount === 0) {
      return NextResponse.json({ error: 'All image generations failed', results }, { status: 500 });
    }

    return NextResponse.json({ results, successCount, total: prompts.length });
  } catch (error) {
    console.error('Image generation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Image generation failed' },
      { status: 500 }
    );
  }
}

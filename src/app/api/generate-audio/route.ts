import { NextRequest, NextResponse } from "next/server";

const AUDIO_API_BASE =
  "https://rumix.shrishyamdevs.com/api/lmnt/generate?voice=leah&text=";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      text,
      language = "english",
    } = body as { text: string[]; language: "hindi" | "english" };

    if (!Array.isArray(text) || text.length < 1) {
      return NextResponse.json(
        { error: "Text too short" },
        { status: 400 }
      );
    }

    // ✅ fetch all in parallel properly
    const datas = await Promise.all(
      text.map(async (itm:any) => {
        const url = `${AUDIO_API_BASE}${encodeURIComponent(itm.story)}`;

        const res = await fetch(url, {
          signal: AbortSignal.timeout(60000),
        });

        if (!res.ok) {
          throw new Error(`Audio API failed: ${res.status}`);
        }

        const data = await res.json();

        if (!data?.success || !data?.url) {
          throw new Error("Invalid audio response");
        }

        return data;
      })
    );

    return NextResponse.json({
      success: true,
      audioUrl: datas,
    });
  } catch (error) {
    console.error("Audio generation error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Audio generation failed",
      },
      { status: 500 }
    );
  }
}

// GET support
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const text = searchParams.get("text");
  const language =
    (searchParams.get("language") as "hindi" | "english") || "english";

  if (!text) {
    return NextResponse.json(
      { error: "text parameter required" },
      { status: 400 }
    );
  }

  // convert single string → array
  return POST(
    new NextRequest(req.url, {
      method: "POST",
      body: JSON.stringify({ text: [text], language }),
      headers: { "Content-Type": "application/json" },
    })
  );
}
import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";
import os from "os";

const execAsync = promisify(exec);

// -------------------- DOWNLOAD IMAGE --------------------
async function downloadFile(url: string, destPath: string) {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(30000),
  });

  if (!res.ok) throw new Error(`Download failed ${res.status}`);

  const buffer = await res.arrayBuffer();
  fs.writeFileSync(destPath, Buffer.from(buffer));
}

// -------------------- DURATION --------------------
async function getAudioDuration(url: string): Promise<number> {
  try {
    const { stdout } = await execAsync(
      `ffprobe -v quiet -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${url}"`
    );

    return parseFloat(stdout.trim()) || 60;
  } catch {
    return 60;
  }
}

// -------------------- MAIN API --------------------
export async function POST(req: NextRequest) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vid-"));

  try {
    const { imageUrls, audioUrls } = await req.json();

    if (!imageUrls?.length || !audioUrls?.length) {
      throw new Error("imageUrls and audioUrls are required");
    }

    if (imageUrls.length !== audioUrls.length) {
      throw new Error("imageUrls and audioUrls must have same length");
    }

    // -------------------- 1. DOWNLOAD IMAGES --------------------
    const imgs: string[] = [];

    for (let i = 0; i < imageUrls.length; i++) {
      const p = path.join(tmp, `img_${i}.jpg`);
      await downloadFile(imageUrls[i], p);
      imgs.push(p);
    }

    // -------------------- 2. AUDIO DURATIONS --------------------
    const durations = await Promise.all(
      audioUrls.map((url: string) => getAudioDuration(url))
    );

    const totalDuration = durations.reduce((a, b) => a + b, 0);

    // per image duration
    const per = totalDuration / imageUrls.length;

    // -------------------- 3. BUILD FFMPEG --------------------
    const inputs: string[] = [];

    imgs.forEach((img) => {
      inputs.push(`-loop 1 -i "${img}"`);
    });

    audioUrls.forEach((a:any) => {
      inputs.push(`-i "${a}"`);
    });

    const filters: string[] = [];

    const vParts: string[] = [];

    imgs.forEach((_, i) => {
      filters.push(
        `[${i}:v]scale=1080:1920:force_original_aspect_ratio=increase,` +
        `crop=1080:1920,setsar=1[v${i}]`
      );

      vParts.push(`[v${i}][${imageUrls.length + i}:a]`);
    });

    filters.push(
      `${vParts.join("")}concat=n=${imgs.length}:v=1:a=1[outv][outa]`
    );

    const output = path.join(tmp, "out.mp4");

    const cmd = [
      "ffmpeg -y",
      inputs.join(" "),
      `-filter_complex "${filters.join(";")}"`,
      `-map "[outv]"`,
      `-map "[outa]"`,
      `-c:v libx264`,
      `-c:a aac`,
      `-b:a 128k`,
      `-pix_fmt yuv420p`,
      `-shortest`,
      `"${output}"`
    ].join(" ");

    console.log(cmd);

    await execAsync(cmd, { timeout: 300000 });

    const video = fs.readFileSync(output);

    fs.rmSync(tmp, { recursive: true, force: true });

    return new NextResponse(video, {
      headers: {
        "Content-Type": "video/mp4",
      },
    });
  } catch (e) {
    fs.rmSync(tmp, { recursive: true, force: true });

    return NextResponse.json(
      { error: e instanceof Error ? e.message : "failed" },
      { status: 500 }
    );
  }
}
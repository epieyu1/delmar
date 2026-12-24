import { execFileSync } from "node:child_process";
import { mkdirSync, existsSync, statSync, renameSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

let cachedFfmpeg;
async function getFfmpeg() {
  if (cachedFfmpeg) return cachedFfmpeg;
  try {
    execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
    cachedFfmpeg = "ffmpeg";
    return cachedFfmpeg;
  } catch {
    const mod = await import("ffmpeg-static");
    cachedFfmpeg = mod.default;
    return cachedFfmpeg;
  }
}

const source = "originales/costa/atardecer.mp4";
const oceanAudio = "originales/costa/mar.ogg";
const script = fileURLToPath(import.meta.url);
const formats = [
  { name: "movil", crop: "576:1024:0:0", size: "576:1024", rate: 1250 },
  { name: "tableta", crop: "576:576:0:148", size: "768:768", rate: 1350 },
  { name: "escritorio", crop: "576:324:0:268", size: "1152:648", rate: 1450 },
];

export async function prepareHeroVideo() {
  mkdirSync("dist/video", { recursive: true });
  mkdirSync("dist/img", { recursive: true });
  const updated = Math.max(
    statSync(source).mtimeMs,
    statSync(oceanAudio).mtimeMs,
    statSync(script).mtimeMs,
  );
  for (const { name, crop, size, rate } of formats) {
    const video = `dist/video/atardecer-${name}.mp4`;
    const poster = `dist/img/atardecer-${name}.webp`;
    if (!existsSync(video) || statSync(video).mtimeMs <= updated) {
      // El horizonte se conserva cerca de la mitad de cada encuadre.
      // La disolución final retorna al primer fotograma del bucle y usa el sonido natural de olas y brisa.
      const filters =
        `[0:v]fps=30,crop=${crop},scale=${size}:flags=lanczos,` +
        "eq=brightness=0.01:contrast=1.02:saturation=1.04," +
        "unsharp=5:5:0.25:5:5:0,setsar=1,split=2[main][head];" +
        "[main]trim=start=0.8:end=17,setpts=PTS-STARTPTS,fps=30[tail];" +
        "[head]trim=start=0:end=0.8,setpts=PTS-STARTPTS,fps=30[begin];" +
        "[tail][begin]xfade=transition=fade:duration=0.8:offset=15.4,format=yuv420p[out];" +
        "[1:a]afade=t=in:st=0:d=0.5,afade=t=out:st=15.7:d=0.5[aout]";
      const temporary = video.replace(/\.mp4$/, ".tmp.mp4");
      const ffmpegBin = await getFfmpeg();
      try {
        execFileSync(ffmpegBin, [
          "-hide_banner", "-loglevel", "error", "-y", "-i", source, "-t", "16.2", "-i", oceanAudio,
          "-filter_complex_threads", "1", "-filter_complex", filters,
          "-map", "[out]", "-map", "[aout]", "-c:v", "libx264", "-preset", "medium", "-crf", "22",
          "-c:a", "aac", "-b:a", "96k", "-shortest",
          "-maxrate", `${rate}k`, "-bufsize", `${rate * 2}k`,
          "-g", "60", "-pix_fmt", "yuv420p", "-colorspace", "bt709",
          "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
          "-movflags", "+faststart", temporary,
        ], { stdio: "inherit" });
        renameSync(temporary, video);
      } finally {
        rmSync(temporary, { force: true });
      }
    }
    if (!existsSync(poster)) {
      const temporary = poster.replace(/\.webp$/, ".tmp.png");
      const ffmpegBin = await getFfmpeg();
      try {
        execFileSync(ffmpegBin, [
          "-hide_banner", "-loglevel", "error", "-y", "-i", video,
          "-frames:v", "1", temporary,
        ], { stdio: "inherit" });
        const { default: sharp } = await import("sharp");
        await sharp(temporary).webp({ quality: 86 }).toFile(poster);
      } finally {
        rmSync(temporary, { force: true });
      }
    }
  }
  console.log(formats.length, "versiones del video de portada");
}

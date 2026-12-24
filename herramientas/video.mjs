import { execFile as execFileCb, execFileSync } from "node:child_process";
import {
  mkdirSync,
  existsSync,
  statSync,
  renameSync,
  rmSync,
  readdirSync,
} from "node:fs";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFileCb);

let cachedFfmpeg;
async function getFfmpeg() {
  if (cachedFfmpeg) return cachedFfmpeg;
  if (process.env.FFMPEG_PATH && existsSync(process.env.FFMPEG_PATH)) {
    cachedFfmpeg = process.env.FFMPEG_PATH;
    return cachedFfmpeg;
  }
  try {
    const mod = await import("ffmpeg-static");
    if (mod.default && existsSync(mod.default)) {
      execFileSync(mod.default, ["-version"], { stdio: "ignore" });
      cachedFfmpeg = mod.default;
      return cachedFfmpeg;
    }
  } catch {}
  execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
  cachedFfmpeg = "ffmpeg";
  return cachedFfmpeg;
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
  const expectedVideos = new Set();
  const expectedPosters = new Set();

  const ffmpegBin = await getFfmpeg();

  await Promise.all(
    formats.map(async ({ name, crop, size, rate }) => {
      const videoFile = `atardecer-${name}.mp4`;
      const posterFile = `atardecer-${name}.webp`;
      expectedVideos.add(videoFile);
      expectedPosters.add(posterFile);

      const video = `dist/video/${videoFile}`;
      const poster = `dist/img/${posterFile}`;
      const regeneratedVideo =
        !existsSync(video) || statSync(video).mtimeMs <= updated;
      if (regeneratedVideo) {
        // El horizonte se conserva cerca de la mitad de cada encuadre.
        // La disolución final retorna al primer fotograma del bucle y usa el sonido natural de olas y brisa.
        // -threads 1 en decodificación, filtro y libx264 VBV + flags bitexact garantizan paridad byte a byte.
        const filters =
          `[0:v]fps=30,crop=${crop},scale=${size}:flags=lanczos,` +
          "eq=brightness=0.01:contrast=1.02:saturation=1.04," +
          "unsharp=5:5:0.25:5:5:0,setsar=1,split=2[main][head];" +
          "[main]trim=start=0.8:end=17,setpts=PTS-STARTPTS,fps=30[tail];" +
          "[head]trim=start=0:end=0.8,setpts=PTS-STARTPTS,fps=30[begin];" +
          "[tail][begin]xfade=transition=fade:duration=0.8:offset=15.4,format=yuv420p[out];" +
          "[1:a]afade=t=in:st=0:d=0.5,afade=t=out:st=15.7:d=0.5[aout]";
        const temporary = video.replace(/\.mp4$/, ".tmp.mp4");
        try {
          await execFileAsync(ffmpegBin, [
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-threads",
            "1",
            "-i",
            source,
            "-t",
            "16.2",
            "-threads",
            "1",
            "-i",
            oceanAudio,
            "-filter_threads",
            "1",
            "-filter_complex_threads",
            "1",
            "-filter_complex",
            filters,
            "-map",
            "[out]",
            "-map",
            "[aout]",
            "-threads",
            "1",
            "-x264-params",
            "threads=1:deterministic=1",
            "-bitexact",
            "-fflags",
            "+bitexact",
            "-flags:v",
            "+bitexact",
            "-flags:a",
            "+bitexact",
            "-map_metadata",
            "-1",
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-crf",
            "22",
            "-c:a",
            "aac",
            "-b:a",
            "96k",
            "-shortest",
            "-maxrate",
            `${rate}k`,
            "-bufsize",
            `${rate * 2}k`,
            "-g",
            "60",
            "-pix_fmt",
            "yuv420p",
            "-colorspace",
            "bt709",
            "-color_primaries",
            "bt709",
            "-color_trc",
            "bt709",
            "-color_range",
            "tv",
            "-movflags",
            "+faststart",
            temporary,
          ]);
          renameSync(temporary, video);
        } finally {
          rmSync(temporary, { force: true });
        }
      }
      if (
        regeneratedVideo ||
        !existsSync(poster) ||
        statSync(poster).mtimeMs <= updated
      ) {
        const temporary = poster.replace(/\.webp$/, ".tmp.png");
        try {
          await execFileAsync(ffmpegBin, [
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-threads",
            "1",
            "-i",
            video,
            "-threads",
            "1",
            "-bitexact",
            "-fflags",
            "+bitexact",
            "-flags:v",
            "+bitexact",
            "-map_metadata",
            "-1",
            "-frames:v",
            "1",
            temporary,
          ]);
          const { default: sharp } = await import("sharp");
          await sharp(temporary).webp({ quality: 86 }).toFile(poster);
        } finally {
          rmSync(temporary, { force: true });
        }
      }
    }),
  );

  for (const existing of readdirSync("dist/video")) {
    if (!expectedVideos.has(existing)) {
      rmSync(`dist/video/${existing}`, { recursive: true, force: true });
    }
  }

  console.log(formats.length, "versiones del video de portada");
  return expectedPosters;
}

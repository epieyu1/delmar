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
// Fuente horizontal elegida por el propietario, conservada localmente.
const horizontalSource =
  "originales/costa/atardecer-respaldo-pixabay-38460.mp4";
const oceanAudio = "originales/costa/mar.ogg";
const script = fileURLToPath(import.meta.url);
const formats = [
  {
    name: "movil",
    crop: "396:704:0:150",
    size: "576:1024",
    mp4Rate: 1250,
    webmRate: 950,
  },
  {
    name: "tableta",
    crop: "504:504:0:182",
    size: "1024:1024",
    mp4Rate: 1650,
    webmRate: 1200,
  },
  {
    name: "laptop",
    crop: null,
    source: horizontalSource,
    size: "1440:810",
    mp4Rate: 2100,
    webmRate: 1500,
  },
  {
    name: "escritorio",
    crop: null,
    source: horizontalSource,
    size: "1920:1080",
    mp4Rate: 2800,
    webmRate: 1950,
  },
];

// El paisaje horizontal ya es 16:9. Mantener toda la toma y su color original.
function frameFilters(crop, size) {
  if (crop === null) {
    return `[0:v]fps=30,zscale=${size}:filter=spline36,setsar=1`;
  }
  return (
    "[0:v]fps=30,hqdn3d=0.8:0.8:1.2," +
    `crop=${crop},zscale=${size}:filter=spline36,cas=0.5,` +
    "eq=brightness=0.01:contrast=1.02:saturation=1.04,setsar=1"
  );
}

function buildFilterGraph(crop, size) {
  return (
    frameFilters(crop, size) +
    ",split=2[main][head];" +
    "[main]trim=start=0.8:end=17,setpts=PTS-STARTPTS,fps=30[tail];" +
    "[head]trim=start=0:end=0.8,setpts=PTS-STARTPTS,fps=30[begin];" +
    "[tail][begin]xfade=transition=fade:duration=0.8:offset=15.4,setpts=N/(30*TB),format=yuv420p[out];" +
    "[1:a]afade=t=in:st=0:d=0.5,afade=t=out:st=15.7:d=0.5[aout]"
  );
}

export async function prepareHeroVideo() {
  mkdirSync("dist/video", { recursive: true });
  mkdirSync("dist/img", { recursive: true });
  const updated = Math.max(
    statSync(source).mtimeMs,
    statSync(horizontalSource).mtimeMs,
    statSync(oceanAudio).mtimeMs,
    statSync(script).mtimeMs,
  );
  const expectedVideos = new Set();
  const expectedPosters = new Set();

  const ffmpegBin = await getFfmpeg();

  await Promise.all(
    formats.map(
      async ({
        name,
        crop,
        size,
        mp4Rate,
        webmRate,
        source: inputSource = source,
      }) => {
        const mp4File = `atardecer-${name}.mp4`;
        const webmFile = `atardecer-${name}.webm`;
        const posterFile = `atardecer-${name}.webp`;
        expectedVideos.add(mp4File);
        expectedVideos.add(webmFile);
        expectedPosters.add(posterFile);

        const mp4Path = `dist/video/${mp4File}`;
        const webmPath = `dist/video/${webmFile}`;
        const posterPath = `dist/img/${posterFile}`;
        const filters = buildFilterGraph(crop, size);

        const inputs = [
          "-hide_banner",
          "-loglevel",
          "error",
          "-y",
          "-threads",
          "1",
          "-i",
          inputSource,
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
          // Limitar la salida de xfade para que el bucle no retenga el último cuadro.
          "-t",
          "16.2",
        ];
        const needMp4 =
          !existsSync(mp4Path) || statSync(mp4Path).mtimeMs <= updated;
        if (needMp4) {
          const tmpMp4 = mp4Path.replace(/\.mp4$/, ".tmp.mp4");
          try {
            await execFileAsync(ffmpegBin, [
              ...inputs,
              "-threads",
              "3",
              "-x264-params",
              "threads=3:deterministic=1",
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
              "fast",
              "-crf",
              "22",
              "-c:a",
              "aac",
              "-b:a",
              "96k",
              "-shortest",
              "-maxrate",
              `${mp4Rate}k`,
              "-bufsize",
              `${mp4Rate * 2}k`,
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
              tmpMp4,
            ]);
            renameSync(tmpMp4, mp4Path);
          } finally {
            rmSync(tmpMp4, { force: true });
          }
        }

        const needWebm =
          !existsSync(webmPath) || statSync(webmPath).mtimeMs <= updated;
        if (needWebm) {
          const tmpWebm = webmPath.replace(/\.webm$/, ".tmp.webm");
          try {
            await execFileAsync(ffmpegBin, [
              ...inputs,
              "-threads",
              "3",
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
              "libvpx-vp9",
              "-b:v",
              `${webmRate}k`,
              "-maxrate",
              `${Math.round(webmRate * 1.35)}k`,
              "-bufsize",
              `${webmRate * 2}k`,
              "-crf",
              "28",
              "-tile-columns",
              "2",
              "-cpu-used",
              "5",
              "-row-mt",
              "0",
              "-g",
              "60",
              "-pix_fmt",
              "yuv420p",
              "-c:a",
              "libopus",
              "-b:a",
              "96k",
              tmpWebm,
            ]);
            renameSync(tmpWebm, webmPath);
          } finally {
            rmSync(tmpWebm, { force: true });
          }
        }

        if (
          needMp4 ||
          !existsSync(posterPath) ||
          statSync(posterPath).mtimeMs <= updated
        ) {
          const tmpPng = posterPath.replace(/\.webp$/, ".tmp.png");
          try {
            await execFileAsync(ffmpegBin, [
              "-hide_banner",
              "-loglevel",
              "error",
              "-y",
              "-threads",
              "1",
              "-i",
              mp4Path,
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
              "-update",
              "1",
              tmpPng,
            ]);
            const { default: sharp } = await import("sharp");
            await sharp(tmpPng).webp({ quality: 86 }).toFile(posterPath);
          } finally {
            rmSync(tmpPng, { force: true });
          }
        }
      },
    ),
  );

  // Póster 2560x1440 (QHD / Retina 2x) para pantallas grandes y laptops Retina
  const poster2560File = "atardecer-escritorio-2560.webp";
  const poster2560Path = `dist/img/${poster2560File}`;
  expectedPosters.add(poster2560File);
  if (
    !existsSync(poster2560Path) ||
    statSync(poster2560Path).mtimeMs <= updated
  ) {
    const tmp2560 = poster2560Path.replace(/\.webp$/, ".tmp.png");
    try {
      const vf2560 = frameFilters(
        formats.find((f) => f.name === "escritorio").crop,
        "2560:1440",
      );
      await execFileAsync(ffmpegBin, [
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-threads",
        "1",
        "-ss",
        "0.8",
        "-i",
        horizontalSource,
        "-filter_threads",
        "1",
        "-filter_complex_threads",
        "1",
        "-filter_complex",
        vf2560,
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
        "-update",
        "1",
        tmp2560,
      ]);
      const { default: sharp } = await import("sharp");
      await sharp(tmp2560).webp({ quality: 84 }).toFile(poster2560Path);
    } finally {
      rmSync(tmp2560, { force: true });
    }
  }

  for (const existing of readdirSync("dist/video")) {
    if (!expectedVideos.has(existing)) {
      rmSync(`dist/video/${existing}`, { recursive: true, force: true });
    }
  }

  console.log(
    `${formats.length} perfiles de video de portada (MP4 + WebM) y ${expectedPosters.size} pósters WebP`,
  );
  return expectedPosters;
}

// Sunset Catch entrypoint: grader hand-in by default, --serve and --check for local use.
// Sunset Catch — entry hand-in for the make.fun "Make the best fishing game" bounty.
// Node 22+, standard library only, no network.
//
// Default (what the grader runs): copy game/ and screenshots/ beside this file into
// /output (MAKEFUN_OUTPUT_DIR stands in for /output outside the grader) and write
// /output/dossier.json with buildDossier from the kit's vendor/makefun-game.ts,
// copied unchanged.
//   node main.ts
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Local extras, never used by the grader:
//   node main.ts --serve   serve game/ at http://127.0.0.1:8137/ to play it
//   node main.ts --check   verify the deliverable files exist and fit the caps
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const root: string = fileURLToPath(new URL(".", import.meta.url));
const gameDir: string = join(root, "game");

// The scorer's caps for this bounty, as the kit starter passes them: dossier text
// 160 KiB, at most 4 screenshots of at most 256 KiB each, game/ at most 993 entries
// and 48 MiB in all, game paths at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  const out: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(out, { recursive: true });
  cpSync(gameDir, join(out, "game"), { recursive: true });
  mkdirSync(join(out, "screenshots"), { recursive: true });
  if (existsSync(join(root, "screenshots"))) {
    cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });
  }
  try {
    writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
    console.log(`Sunset Catch handed in: game/, screenshots/ and dossier.json written to ${out}`);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: buildDossier refuses this entry: ${err.message}`);
    process.exitCode = 1;
  }
}

async function check(): Promise<void> {
  const required: string[] = [
    "game/index.html",
    "vendor/makefun-game.ts",
    "README.md",
    "LICENSE",
    "screenshots/01-cast.png",
    "screenshots/02-bite.png",
    "screenshots/03-reel.png",
    "screenshots/04-caught.png",
  ];
  let ok = true;
  for (const rel of required) {
    try {
      const s = await stat(join(root, rel));
      const over: boolean = rel.startsWith("screenshots/") && s.size > 262144;
      if (over) ok = false;
      console.log(`${over ? "OVER" : "ok  "} ${rel} (${s.size} bytes${over ? ", cap 262144" : ""})`);
    } catch {
      ok = false;
      console.log(`MISS ${rel}`);
    }
  }
  const html: string = await readFile(join(gameDir, "index.html"), "utf8");
  const external: boolean = /https?:\/\//.test(html);
  console.log(external ? "WARN external URL found in game/index.html" : "ok   no external URLs in game/index.html");
  if (!ok || external) process.exitCode = 1;
}

function serve(): void {
  const port: number = Number(process.env.PORT ?? 8137);
  const types: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".png": "image/png",
    ".svg": "image/svg+xml",
  };
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://127.0.0.1");
      const rel: string = url.pathname === "/" ? "index.html" : normalize(url.pathname).replace(/^\/+/, "");
      const file: string = join(gameDir, rel);
      if (!file.startsWith(gameDir)) throw new Error("outside game dir");
      const body: Buffer = await readFile(file);
      res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404, { "content-type": "text/plain" });
      res.end("not found");
    }
  });
  server.listen(port, "127.0.0.1", () => {
    console.log(`Sunset Catch running at http://127.0.0.1:${port}/  (Ctrl+C to stop)`);
    console.log("You can also just open game/index.html directly in a desktop browser — it plays fully offline.");
  });
}

if (process.argv.includes("--check")) {
  await check();
} else if (process.argv.includes("--serve")) {
  serve();
} else {
  handIn();
}

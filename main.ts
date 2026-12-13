// Sunset Catch — local static server / entry check for the make.fun fishing game bounty.
// Node 22+. No dependencies, no network calls beyond serving local files on localhost.
// Usage:
//   node main.ts            -> serve game/ at http://127.0.0.1:8137/
//   node main.ts --check    -> verify deliverable files exist and exit
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root: string = fileURLToPath(new URL(".", import.meta.url));
const gameDir: string = join(root, "game");
const port: number = Number(process.env.PORT ?? 8137);

const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

async function check(): Promise<void> {
  const required: string[] = [
    "game/index.html",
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
      console.log(`ok   ${rel} (${s.size} bytes)`);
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

if (process.argv.includes("--check")) {
  await check();
} else {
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

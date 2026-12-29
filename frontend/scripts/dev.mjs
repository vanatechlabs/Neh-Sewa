// Starts the development server, then opens every page once in the background.
// In development Next.js builds a page the first time it is opened, which can take several seconds;
// this way the pages are ready before you click on them.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
const server = spawn(process.execPath, [next, "dev", ...process.argv.slice(2)], {
  stdio: ["inherit", "pipe", "inherit"],
  env: { FORCE_COLOR: "1", ...process.env },
});
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => server.kill(signal));
server.on("exit", (code) => process.exit(code ?? 0));

const pages = [
  ...["", "/about", "/services", "/services/ann-daan", "/donate", "/gallery", "/stories"],
  ...["/volunteer", "/hisaab", "/blog", "/blog/how-to-read-our-hisaab", "/contact", "/privacy"],
  ...["/terms", "/refund"],
];

async function openPages(address) {
  for (const page of pages) {
    try {
      await (await fetch(`${address}/en${page}`)).arrayBuffer();
    } catch {
      // The page itself shows what is wrong when it is opened.
    }
  }
  console.log("✓ All pages are ready to open quickly");
}

let address = "";
let started = false;
server.stdout.on("data", (chunk) => {
  process.stdout.write(chunk);
  if (started) return;
  const text = String(chunk).replace(/\x1b\[[0-9;]*m/g, "");
  address ||= text.match(/Local:\s+(http\S+)/)?.[1] ?? "";
  if (address && /Ready in/.test(text)) {
    started = true;
    void openPages(address);
  }
});

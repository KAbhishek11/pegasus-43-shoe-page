// Loads the built page as a phone on Slow 4G and fails if a limit in
// speed-budget.json or photo-budget.json is broken. Vercel runs it after every
// build (see vercel.json), so a failure stops the deploy.
//
//   npm run build && npm run check:budget
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import lighthouse from "lighthouse";
import { pageFunctions } from "lighthouse/core/lib/page-functions.js";
import puppeteer from "puppeteer-core";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SCORE_RUNS = 3; // The median counts, because a single run can be far off.
const TEST_IDS = ["main-photo", "price", "size-grid", "size-button", "size-button-sold-out"];

// The settings from the Web Platform Slow 4G Mobile Check Profile.
const SCREEN = { width: 375, height: 812, deviceScaleFactor: 3 };
// The profile slows the CPU 4 times. That was set up on a machine with a Lighthouse
// speed of about 3900, so the phone it imitates has a speed of about 975. A build
// machine is slower, so it is slowed less to end up at the same phone. Never above 4.
const PHONE_SPEED = 975;
const THROTTLING = {
  rttMs: 150,
  throughputKbps: 1638.4,
  requestLatencyMs: 562.5,
  downloadThroughputKbps: 1474.56,
  uploadThroughputKbps: 675,
  cpuSlowdownMultiplier: 4,
};

function readBudget(file, keys) {
  const budget = JSON.parse(readFileSync(`${ROOT}/${file}`, "utf8"));
  const found = Object.keys(budget);
  if (found.length !== keys.length || !keys.every((key) => typeof budget[key] === "number")) {
    throw new Error(`${file} must have exactly these number keys: ${keys.join(", ")}`);
  }
  return budget;
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer().once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

async function startSite() {
  const port = await freePort();
  const url = `http://127.0.0.1:${port}/`;
  const server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)],
    { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"] },
  );
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) break;
    const up = await fetch(url).then((r) => r.ok, () => false);
    if (up) return { url, stop: () => server.kill() };
    await new Promise((r) => setTimeout(r, 250));
  }
  server.kill();
  throw new Error("The built page did not start. Run `npm run build` first.");
}

async function launchChrome() {
  if (process.platform !== "linux") return puppeteer.launch({ channel: "chrome", headless: true });
  // Vercel's build machine has no Chrome, so use the packaged one. Its own default flags
  // include --single-process, which is unreliable with Lighthouse, so they are left out.
  process.env.VERCEL ??= "1"; // Makes the package unpack the system libraries it needs.
  const { default: chromium } = await import("@sparticuz/chromium");
  return puppeteer.launch({
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
    executablePath: await chromium.executablePath(),
    headless: "shell",
    timeout: 60_000,
  });
}

// Returns the profile settings with the CPU slowdown adjusted to this machine.
async function matchPhone(browser) {
  const page = await browser.newPage();
  const speeds = [];
  for (let i = 0; i < 3; i++) speeds.push(await page.evaluate(pageFunctions.computeBenchmarkIndex));
  await page.close();
  const speed = speeds.sort((a, b) => a - b)[1];
  const slowdown = Math.min(4, Math.max(1, speed / PHONE_SPEED));
  console.log(`Machine speed ${Math.round(speed)}, so the CPU is slowed ${slowdown.toFixed(1)}x`);
  return { ...THROTTLING, cpuSlowdownMultiplier: slowdown };
}

// Runs in the page before anything loads: adds up how far the grid's top edge travels.
function watchGrid() {
  const seen = (window.__grid = { moved: 0, frames: 0, top: null });
  const look = () => {
    const grid = document.querySelector('[data-testid="size-grid"]');
    if (grid) {
      const top = grid.getBoundingClientRect().top + scrollY;
      if (seen.top !== null) seen.moved += Math.abs(top - seen.top);
      seen.top = top;
      seen.frames++;
    }
    requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
}

async function measurePage(browser, url, throttling) {
  const page = await browser.newPage();
  await page.setViewport({ ...SCREEN, isMobile: true, hasTouch: true });
  const cdp = await page.createCDPSession();
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: THROTTLING.requestLatencyMs,
    downloadThroughput: (THROTTLING.downloadThroughputKbps * 1024) / 8,
    uploadThroughput: (THROTTLING.uploadThroughputKbps * 1024) / 8,
  });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: throttling.cpuSlowdownMultiplier });
  await page.evaluateOnNewDocument(watchGrid);
  await page.goto(url, { waitUntil: "networkidle0", timeout: 60_000 });
  await new Promise((r) => setTimeout(r, 1000));

  const result = await page.evaluate((ids) => {
    const all = (id) => [...document.querySelectorAll(`[data-testid="${id}"]`)];
    const photo = all("main-photo")[0];
    const file = photo && performance.getEntriesByName(photo.currentSrc)[0];
    const buttons = [...all("size-button"), ...all("size-button-sold-out")];
    return {
      missing: ids.filter((id) => all(id).length === 0),
      photoLoaded: Boolean(photo?.naturalWidth),
      photoKb: file ? file.encodedBodySize / 1024 : 0,
      buttonPx: Math.min(
        ...buttons.map((b) => b.getBoundingClientRect()).map((r) => Math.min(r.width, r.height)),
      ),
      gridMoved: window.__grid.moved,
      frames: window.__grid.frames,
    };
  }, TEST_IDS);
  if (result.missing.length) throw new Error(`Missing data-testid: ${result.missing.join(", ")}`);
  if (!result.photoLoaded || !result.photoKb) throw new Error("The main photo did not load.");

  // Push the page down 10px on purpose, to prove that the watcher notices movement.
  const control = await page.evaluate(async () => {
    const before = window.__grid.moved;
    const block = document.createElement("div");
    block.style.height = "10px";
    document.body.prepend(block);
    await new Promise((r) => setTimeout(r, 500));
    return window.__grid.moved - before;
  });
  if (Math.abs(control - 10) > 0.5) throw new Error(`Grid watcher is broken: read ${control}px, not 10px`);
  await page.close();
  return result;
}

async function measureScore(browser, url, throttling) {
  const scores = [];
  for (let i = 0; i < SCORE_RUNS; i++) {
    const { lhr } = await lighthouse(
      url,
      { port: Number(new URL(browser.wsEndpoint()).port), logLevel: "error" },
      {
        extends: "lighthouse:default",
        settings: {
          onlyCategories: ["performance"],
          formFactor: "mobile",
          throttlingMethod: "simulate",
          throttling,
          screenEmulation: { ...SCREEN, mobile: true, disabled: false },
        },
      },
    );
    const score = lhr.categories.performance.score;
    if (lhr.runtimeError || score === null) {
      throw new Error(`Lighthouse failed: ${lhr.runtimeError?.message ?? "no score"}`);
    }
    scores.push(Math.round(score * 100));
    const value = (id) => lhr.audits[id].displayValue;
    console.log(
      `  run ${i + 1}: ${scores[i]}, largest paint ${value("largest-contentful-paint")}, blocking ${value("total-blocking-time")}, machine speed ${Math.round(lhr.environment.benchmarkIndex)}`,
    );
  }
  return { scores, median: scores.toSorted((a, b) => a - b)[Math.floor(scores.length / 2)] };
}

let site, browser;
try {
  const speed = readBudget("speed-budget.json", [
    "performance_score_min",
    "size_grid_shift_px_max",
    "size_button_min_px",
  ]);
  const { photo_kb_max } = readBudget("photo-budget.json", ["photo_kb_max"]);

  site = await startSite();
  browser = await launchChrome();
  console.log("Speed budget check: 375 x 812 phone on Slow 4G");
  const throttling = await matchPhone(browser);
  const page = await measurePage(browser, site.url, throttling);
  const { scores, median } = await measureScore(browser, site.url, throttling);

  const round = (n) => Math.round(n * 100) / 100;
  const rows = [
    ["size_grid_shift_px_max", round(page.gridMoved), "<=", speed.size_grid_shift_px_max],
    ["size_button_min_px", round(page.buttonPx), ">=", speed.size_button_min_px],
    ["photo_kb_max", round(page.photoKb), "<=", photo_kb_max],
    ["performance_score_min", median, ">=", speed.performance_score_min],
  ].map(([key, value, sign, limit]) => ({
    key,
    value,
    limit: `${sign} ${limit}`,
    ok: sign === "<=" ? value <= limit : value >= limit,
  }));
  for (const row of rows) {
    console.log(`${row.ok ? "PASS" : "FAIL"}  ${row.key}: ${row.value} (limit ${row.limit})`);
  }
  console.log(`Scores: ${scores.join(", ")}. Grid watched for ${page.frames} frames.`);
  if (rows.some((row) => !row.ok)) {
    console.error("A limit is broken, so this build must not deploy.");
    process.exitCode = 1;
  }
} catch (error) {
  console.error(`Speed budget check could not finish: ${error.message}`);
  process.exitCode = 1;
} finally {
  await browser?.close();
  site?.stop();
}

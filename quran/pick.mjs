/**
 * Picks today's verse clip (Europe/Zurich date, or PICK_DATE=YYYY-MM-DD) for PLATFORM (ig|yt).
 *   node quran/pick.mjs         -> prints SKIP / NUM / FILE / URL for GitHub Actions
 *   node quran/pick.mjs --mark  -> records the clip as published for PLATFORM
 * SKIP=1 when no clip is dated today OR it is already published on that platform,
 * so the backup run (a few hours after the main one) never posts twice.
 */
import { readFileSync, writeFileSync, existsSync } from "fs";
import { CLIPS } from "./clips.js";

const STATE = new URL("./published.json", import.meta.url);
const platform = process.env.PLATFORM;
if (!["ig", "yt"].includes(platform)) { console.error("PLATFORM must be ig or yt"); process.exit(1); }

const today = process.env.PICK_DATE ||
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Zurich" }).format(new Date());
const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, "utf-8")) : {};

if (process.argv.includes("--mark")) {
  state[today] = { ...state[today], [platform]: new Date().toISOString() };
  writeFileSync(STATE, JSON.stringify(state, null, 2) + "\n");
  process.exit(0);
}

const i = CLIPS.findIndex(c => c.date === today);
if (i < 0 || state[today]?.[platform]) { console.log("SKIP=1"); process.exit(0); }

console.log("SKIP=0");
console.log(`NUM=${i + 1}`);
console.log(`FILE=${CLIPS[i].file}`);
console.log(`URL=${CLIPS[i].url}`);

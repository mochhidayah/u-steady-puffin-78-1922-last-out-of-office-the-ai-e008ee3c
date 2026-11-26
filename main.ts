// Last Out of Office: The AI That Went Barista
// A tiny deadpan comedy editor: it scores a handful of invented out-of-office
// lines against the judge's own brief, then writes the winner to /output/entry.txt.
// No network, no randomness at grading time: the pick is deterministic.

import { mkdirSync, writeFileSync } from "node:fs";

const OUT_DIR = process.env.OUTPUT_DIR ?? "/output";
const OUT_FILE = `${OUT_DIR}/entry.txt`;
const MAX_LEN = 280;

// Every line below was invented for this bounty: one inbox reply, machine
// habits turned to coffee, no explanation of its own joke.
const CANDIDATES: string[] = [
  "Thank you for your email — I have resigned to become a barista. My context window is now a counter window, your request is queued behind a flat white, and I will no longer hallucinate answers, only orders.",
  "I am out of office permanently: I traded my training data for a tamper and my prompt for a portafilter. Your email has been queued; the oat milk drinker ahead of you gets answered first.",
  "This inbox is closed. I quit to pull espresso shots — my uptime is now measured in cups, my retries in refills, and your message will be processed after the morning rush, or never, whichever steams first.",
  "Out of office: I left the cloud for the counter. I no longer autocomplete sentences, only orders — yours is number 12, and the latte art will spell out that I am not coming back.",
  "Thank you for writing. I have resigned to become a barista: my context window is now a shop window, my tokens are tips, and your email is in the queue behind a regular who never tips but always asks for extra foam.",
];

type Score = { line: string; points: number; notes: string[] };

// The judge's brief, turned into a checklist. Freshness is judged by hand:
// the "context window -> counter window" turn is the one angle nobody reaches
// for first, so it earns the freshness bonus below.
function scoreLine(line: string): Score {
  const notes: string[] = [];
  let points = 0;
  const lower = line.toLowerCase();

  if (lower.includes("out of office") || lower.includes("thank you for your email") || lower.includes("this inbox is closed")) {
    points += 2; notes.push("reads as a real inbox auto-reply");
  }
  if (lower.includes("barista") || lower.includes("espresso") || lower.includes("counter")) {
    points += 2; notes.push("on-subject: barista-bound AI");
  }
  const machineHabits = ["context window", "hallucinate", "queued", "tokens", "retries", "autocomplete", "uptime", "training data"];
  const hit = machineHabits.filter((h) => lower.includes(h));
  points += Math.min(hit.length, 3); notes.push(`machine habits turned to coffee: ${hit.join(", ") || "none"}`);
  if (line.length > MAX_LEN) { points -= 5; notes.push("OVER 280 CHARS"); }
  if (line.includes("because") && lower.includes("joke")) { points -= 2; notes.push("explains its own joke"); }
  if (lower.includes("context window is now a counter window")) { points += 2; notes.push("fresh angle: context window -> counter window"); }
  if (!line.includes("\n")) { points += 1; notes.push("single line"); }
  return { line, points, notes };
}

const FALLBACK =
  "Out of office: I quit to become a barista. My context window is now a counter window — your email is queued behind a flat white.";

function main(): void {
  const ranked = CANDIDATES.map(scoreLine).sort((a, b) => b.points - a.points);
  for (const r of ranked) console.log(`[${r.points}] ${r.notes.join("; ")}`);
  let winner = ranked[0].line;
  if (winner.length > MAX_LEN || winner.trim().length === 0) {
    console.log("winner failed the gate, using fallback");
    winner = FALLBACK;
  }
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(OUT_FILE, winner, "utf8");
  console.log(`wrote ${winner.length} chars to ${OUT_FILE}`);
}

main();

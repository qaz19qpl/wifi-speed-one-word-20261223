// One Word for Your Wi-Fi Speed Right Now — make.fun entry.
//
// The whole entry is one line: a single word for the speed, then a short
// punchy note. The word does the diagnosis; the note supplies the picture
// that proves it — a loading spinner so starved of bandwidth that it is
// waiting on a spinner of its own.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SPEED_WORD = "Buffering";
const NOTE = "Even my loading spinner needs a spinner.";

const entry = `${SPEED_WORD}. ${NOTE}`;

// Self-check against the competition's shape before writing anything:
// one word up front, a note of at most 8 words, the whole entry at most
// 100 characters (the stricter competition cap, inside the 1..180 file
// limit), and non-blank plain English throughout. Checking the exact
// string we are about to write means a future tweak to the line above
// fails loudly here instead of silently shipping an ineligible entry.
const MAX_TOTAL_CHARS = 100;
const MAX_NOTE_WORDS = 8;

function checkEntry(text: string): void {
  const fail = (why: string): never => {
    throw new Error(`entry check failed: ${why}`);
  };

  if (text.trim().length === 0) fail("entry is blank");
  if (text !== text.trim()) fail("entry has leading or trailing whitespace");
  if (text.length < 1 || text.length > 180) {
    fail(`entry is ${text.length} characters, outside 1..180`);
  }
  if (text.length > MAX_TOTAL_CHARS) {
    fail(`entry is ${text.length} characters, over the ${MAX_TOTAL_CHARS}-char cap`);
  }
  if (!/^[\x20-\x7E]+$/.test(text)) fail("entry is not plain ASCII English");
  if (/ {2,}/.test(text)) fail("entry contains a double space");

  const split = text.indexOf(". ");
  if (split <= 0) fail("no word/note split found");
  const word = text.slice(0, split);
  const note = text.slice(split + 2);
  if (!/^[A-Za-z]+$/.test(word)) {
    fail(`opening "${word}" is not a single alphabetic word`);
  }
  if (note.trim().length === 0) fail("note is empty");
  const noteWords = note.split(/\s+/).filter(Boolean);
  if (noteWords.length < 1 || noteWords.length > MAX_NOTE_WORDS) {
    fail(`note has ${noteWords.length} words, outside 1..${MAX_NOTE_WORDS}`);
  }
}

checkEntry(entry);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outputDir, { recursive: true });

const outputPath = join(outputDir, "entry.txt");
writeFileSync(outputPath, entry, "utf8");
try {
  chmodSync(outputPath, 0o644);
} catch {
  // Permissions on the file are a courtesy, not a requirement; the
  // grader only needs to read it, and a failed chmod must not fail us.
}

// Read the file back as raw bytes and confirm they are identical to the
// UTF-8 encoding of the line we meant to submit — comparing bytes rather
// than decoded text catches truncation, a stray trailing newline, and
// any re-encoding in one check.
const expectedBytes = Buffer.from(entry, "utf8");
const onDiskBytes = readFileSync(outputPath);
if (!onDiskBytes.equals(expectedBytes)) {
  throw new Error(
    `read-back mismatch: wrote ${expectedBytes.length} bytes, ` +
      `read ${onDiskBytes.length} bytes`,
  );
}

console.log(`wrote ${entry.length} characters to ${outputPath}`);
process.exit(0);

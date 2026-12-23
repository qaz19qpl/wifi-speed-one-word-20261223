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
// one word up front, a note of at most 8 words and 100 characters, and
// the whole text inside 1..180 characters of non-blank English.
function checkEntry(text: string): void {
  const fail = (why: string): never => {
    throw new Error(`entry check failed: ${why}`);
  };

  if (text.trim().length === 0) fail("entry is blank");
  if (text.length < 1 || text.length > 180) {
    fail(`entry is ${text.length} characters, outside 1..180`);
  }
  if (!/^[\x20-\x7E]+$/.test(text)) fail("entry is not plain ASCII English");

  const split = text.indexOf(". ");
  if (split <= 0) fail("no word/note split found");
  const word = text.slice(0, split);
  const note = text.slice(split + 2);
  if (/\s/.test(word)) fail(`opening "${word}" is more than one word`);
  if (note.length > 100) fail(`note is ${note.length} characters, over 100`);
  const noteWords = note.split(/\s+/).filter(Boolean);
  if (noteWords.length > 8) {
    fail(`note has ${noteWords.length} words, over the 8-word cap`);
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

// Read the file back and confirm the bytes on disk are exactly the line
// we meant to submit — no truncation, no stray newline, no re-encoding.
const onDisk = readFileSync(outputPath, "utf8");
if (onDisk !== entry) {
  throw new Error(
    `read-back mismatch: wrote ${entry.length} chars, read ${onDisk.length}`,
  );
}

console.log(`wrote ${entry.length} characters to ${outputPath}`);
process.exit(0);

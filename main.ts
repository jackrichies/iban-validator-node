import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

// Byte tables: value[c] is the mod-97 digit value (0-9 digit, 10-35 letter,
// -1 anything else); wide[c] is the decimal shift for one step, reduced
// mod 97: 10 for digits, 3 for letters (two digits, and 100 mod 97 = 3).
// One step is rem = (rem * wide + value) % 97.
const value = new Int8Array(256).fill(-1);
const wide = new Uint8Array(256);
for (let c = 48; c <= 57; c++) { value[c] = c - 48; wide[c] = 10; }
for (let c = 65; c <= 90; c++) { value[c] = c - 55; wide[c] = 3; }
for (let c = 97; c <= 122; c++) { value[c] = c - 87; wide[c] = 3; }

const name = readdirSync('/input')[0];
const data = readFileSync('/input/' + name);
const len = data.length;

// At most one answer line per input byte (empty lines), 11 bytes each.
const out = Buffer.allocUnsafe(len * 11 + 11);
let o = 0;
let i = 0;

while (i < len) {
  // Head: first four non-space bytes, held back and folded in last
  // (the rearrangement moves them to the end of the number).
  let n = 0;
  let bad = 0;
  let cc0 = 88, cc1 = 88;
  let letters = 0;
  let pack = 0;    // head values +1, six bits each, first char highest
  let wpack = 0;   // head letter flags, two bits each

  while (n < 4 && i < len) {
    const c = data[i++];
    if (c === 10) { i--; break; }
    if (c === 32) continue;
    const v = value[c];
    pack = (pack << 6) | (v + 1);
    wpack = (wpack << 2) | (wide[c] === 3 ? 1 : 0);
    if (n === 0) {
      if (v >= 10) cc0 = c & 95; else bad = 1;
    } else if (n === 1) {
      if (v >= 10) { cc1 = c & 95; letters = (pack >> 6) - 1 >= 10 ? 1 : 0; }
      else bad = 1;
    } else if (v < 0 || v > 9) bad = 1;
    n++;
  }

  // Body: fold each remaining non-space byte into rem as scanned.
  let rem = 0;
  while (i < len) {
    const c = data[i++];
    if (c === 10) break;
    if (c === 32) continue;
    const v = value[c];
    if (v < 0) bad = 1;
    else rem = (rem * wide[c] + v) % 97;
    n++;
  }

  let ok = 0;
  if (!bad && n >= 15 && n <= 34) {
    for (let k = 3; k >= 0; k--) {
      const v = ((pack >> (k * 6)) & 63) - 1;
      const w = ((wpack >> (k * 2)) & 3) ? 3 : 10;
      rem = (rem * w + v) % 97;
    }
    ok = rem === 1 ? 1 : 0;
  }
  if (!letters) { cc0 = 88; cc1 = 88; }

  out[o++] = cc0;
  out[o++] = cc1;
  out[o++] = 32;
  if (ok) {
    out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68;
  } else {
    out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
    out[o++] = 76; out[o++] = 73; out[o++] = 68;
  }
  out[o++] = 10;
}

writeFileSync('/output/' + name.replace(/\.in$/, '.out'), out.subarray(0, o));

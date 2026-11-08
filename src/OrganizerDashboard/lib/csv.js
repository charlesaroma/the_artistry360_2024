/* Contestant Lists */
// Reading a list of contestants an organiser pastes or uploads, and pairing
// their photos by file name. Pure functions, no React.

/** Splits one CSV line, honouring "quoted, values". */
function cells(line) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"' && line[i + 1] === '"' && quoted) {
      cur += '"';
      i++;
    } else if (ch === '"') quoted = !quoted;
    else if (ch === "," && !quoted) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out.map((c) => c.trim());
}

/**
 * One contestant per line: "Name" or "Name, short bio". A first line of
 * headers (name, bio) is skipped. Tabs work too (pasted from a spreadsheet).
 */
export function parseContestants(text) {
  const lines = String(text).split(/\r?\n/).map((l) => l.replace(/\t/g, ",").trim()).filter(Boolean);
  if (lines.length && /^"?(full\s*)?name"?\s*(,|$)/i.test(lines[0])) lines.shift();
  return lines.map((l) => {
    const [fullName = "", ...rest] = cells(l);
    return { fullName, bio: rest.join(", ").trim(), photo: "" };
  }).filter((r) => r.fullName);
}

const key = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\.[a-z0-9]+$/, "").replace(/[^a-z0-9]/g, "");

/**
 * A person's name from a photo's file name: "charles_aroma.jpg" and
 * "Charles Aroma (1).png" both give "Charles Aroma". Names already in mixed
 * case are left alone ("McDonald"); all-lower or all-upper get title case.
 */
export function nameFromFile(fileName) {
  const name = String(fileName)
    .replace(/\.[a-z0-9]{2,5}$/i, "")
    .replace(/\s*\(\d+\)\s*$/, "")
    .replace(/[_\-.]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (name !== name.toLowerCase() && name !== name.toUpperCase()) return name;
  return name.toLowerCase().replace(/(^|\s)(\p{L})/gu, (_, sp, ch) => sp + ch.toUpperCase());
}

/**
 * Photos nobody claimed become new participants named after the file.
 * Number-only names ("3.jpg") are skipped, and so are names already taken.
 * Returns the new rows with the file each one came from, plus skipped files.
 */
export function rowsFromPhotos(files, existingRows = []) {
  const taken = new Set(existingRows.map((r) => key(r.fullName)));
  const rows = [];
  const photos = [];
  const skipped = [];
  for (const f of files) {
    const fullName = nameFromFile(f.name);
    const k = key(fullName);
    if (!k || /^\d+$/.test(k) || taken.has(k)) {
      skipped.push(f);
      continue;
    }
    taken.add(k);
    rows.push({ fullName, bio: "", photo: "" });
    photos.push(f);
  }
  return { rows, photos, skipped };
}

/**
 * Pairs photos with rows: a file named after the contestant ("Aisha
 * Nakamura.jpg", "aisha-nakamura.png") or after their line number ("3.jpg",
 * "03.jpg"). Returns each row's file (or null) and the files left over.
 */
export function matchPhotos(rows, files) {
  const left = [...files];
  const take = (pred) => {
    const i = left.findIndex(pred);
    return i < 0 ? null : left.splice(i, 1)[0];
  };
  const matched = rows.map((r, i) => take((f) => key(f.name) === key(r.fullName)) ?? take((f) => /^\d+$/.test(key(f.name)) && Number(key(f.name)) === i + 1));
  return { matched, unmatched: left };
}

#!/usr/bin/env node
import { openSync, fstatSync, readSync, closeSync } from "node:fs";
import { compare } from "./index.js";
import { maxBytes } from "./files.js";
function load(path: string) {
  const fd = openSync(path, "r");
  try {
    const info = fstatSync(fd);
    if (!info.isFile() || info.size > maxBytes) throw new Error("File type or size limit");
    const buf = Buffer.alloc(info.size);
    let n = 0;
    while (n < buf.length) {
      const read = readSync(fd, buf, n, buf.length - n, n);
      if (!read) throw new Error("Incomplete file");
      n += read;
    }
    return buf;
  } finally {
    closeSync(fd);
  }
}
const args = process.argv.slice(2);
if (args.length !== 2) {
  console.error("Usage: priceguard catalog.csv supplier.xlsx");
  process.exitCode = 2;
} else {
  try {
    console.log(JSON.stringify(compare(load(args[0]), load(args[1])), null, 2));
  } catch (e) {
    console.error(e instanceof Error && !("code" in e) ? e.message : "Cannot read input files");
    process.exitCode = 1;
  }
}

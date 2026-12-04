// Builds the store copy of the web app (native/www, no paywall) and copies it into windows/www.
import { execFileSync } from "node:child_process";
import { cpSync, rmSync } from "node:fs";
const native = new URL("../../native/", import.meta.url);
execFileSync(process.execPath, ["scripts/build-www.mjs"], { cwd: native, stdio: "inherit" });
const out = new URL("../www/", import.meta.url);
rmSync(out, { recursive: true, force: true });
cpSync(new URL("www/", native), out, { recursive: true });
console.log("windows/www ready");

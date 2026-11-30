/** Claude Code PostToolUse hook: formats the file that was just edited. */
import { execFileSync } from "node:child_process";

let input = "";
for await (const chunk of process.stdin) input += chunk;
const file = JSON.parse(input || "{}")?.tool_input?.file_path;
if (typeof file === "string" && /\.(tsx?|mjs|css|json|md)$/.test(file)) {
  try {
    execFileSync(
      process.execPath,
      ["node_modules/prettier/bin/prettier.cjs", "--write", "--ignore-unknown", file],
      { cwd: process.env.CLAUDE_PROJECT_DIR || ".", stdio: "ignore" },
    );
  } catch {
    // Formatting is a convenience. `npm run check` is the gate.
  }
}

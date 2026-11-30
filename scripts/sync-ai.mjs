/**
 * Generates each tool's copy of the project's skills and agents.
 * Sources: .agents/skills (Antigravity and Codex read it directly) and tooling/agents.
 * Run `npm run ai:sync` after editing either. `--check` fails if a copy is out of date.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

const SKILLS = [
  "assistant-change",
  "content-truth",
  "db-change",
  "design-system",
  "new-feature",
  "quality-gate",
  "run-phase",
];
const check = process.argv.includes("--check");
const outputs = new Map();

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

for (const skill of SKILLS) {
  const source = join(".agents/skills", skill);
  for (const file of walk(source)) {
    outputs.set(join(".claude/skills", skill, relative(source, file)), readFileSync(file, "utf8"));
  }
}

for (const file of readdirSync("tooling/agents").filter((name) => name.endsWith(".md"))) {
  const text = readFileSync(join("tooling/agents", file), "utf8").replaceAll("\r\n", "\n");
  const match =
    /^---\nname: (.+)\ndescription: (.+)\n(?:antigravity_tools: (.+)\n)?---\n([\s\S]+)$/.exec(text);
  if (!match) {
    throw new Error(
      `${file}: expected name, description and optional antigravity_tools frontmatter, then a body.`,
    );
  }
  const [, name, description, antigravityTools, body] = match;
  if (body.includes('"""') || body.includes("\\")) {
    throw new Error(`${file}: remove triple quotes and backslashes (they break TOML).`);
  }
  // Claude Code: tools left unrestricted because tool names differ between products.
  outputs.set(
    join(".claude/agents", file),
    `---\nname: ${name}\ndescription: ${description}\n---\n${body}`,
  );
  // Antigravity gives a custom agent no tools unless they are listed, so only agents with
  // an explicit antigravity_tools line are generated for it. Builders run as the main
  // agent with skills instead.
  if (antigravityTools) {
    const tools = antigravityTools
      .split(",")
      .map((tool) => `  - ${tool.trim()}`)
      .join("\n");
    outputs.set(
      join(".agents/agents", file),
      `---\nname: ${name}\ndescription: ${description}\ntools:\n${tools}\nsubagent: true\nmainAgent: false\ncommandExecutionPolicy: sandbox\n---\n${body}`,
    );
  }
  outputs.set(
    join(".codex/agents", file.replace(/\.md$/, ".toml")),
    `# Generated from tooling/agents/${file}. Do not edit.
name = ${JSON.stringify(name)}
description = ${JSON.stringify(description)}
developer_instructions = """
${body.trim()}
"""
`,
  );
}

const stale = [];
for (const [path, content] of outputs) {
  if (check) {
    if (!existsSync(path) || readFileSync(path, "utf8") !== content) stale.push(path);
  } else {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }
}

if (stale.length) {
  console.error(`Out of date, run "npm run ai:sync":\n${stale.join("\n")}`);
  process.exit(1);
}
console.log(`${check ? "Checked" : "Wrote"} ${outputs.size} generated files.`);

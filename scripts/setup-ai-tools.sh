#!/usr/bin/env bash
# Installs the recommended third-party skills into THIS project for Claude Code and
# Antigravity. Third-party skills run with your agent's permissions: read them first and
# commit them only after review.
set -euo pipefail
cd "$(dirname "$0")/.."

agents=(-a claude-code -a antigravity -y)

npx -y skills@1.9.0 add vercel-labs/agent-skills \
  --skill vercel-react-best-practices \
  --skill vercel-composition-patterns \
  --skill web-design-guidelines \
  "${agents[@]}"

# Design generation. Use it on public pages only, never to restyle the admin.
npx -y skills@1.9.0 add Leonxlnx/taste-skill --skill design-taste-frontend "${agents[@]}"

# Design critique and polish. Interactive: choose Claude Code and Antigravity, project scope.
npx -y impeccable@latest install

cat <<'EOF'

Done. Remaining manual steps:
  Claude Code : /plugin install superpowers@claude-plugins-official
                (user scope applies to every repository; pick project scope if asked)
  Antigravity : agy plugin install https://github.com/obra/superpowers
  Both        : run /impeccable init once, and point it at DESIGN.md and docs/PRODUCT.md
EOF

import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/** Architecture boundaries. Dependencies point one way: app/components -> modules -> db. */
const noDbFromUi = {
  group: ["@/db", "@/db/*", "drizzle-orm", "drizzle-orm/*", "postgres"],
  message: "UI code must call a module in src/modules, never the database directly.",
  allowTypeImports: true,
};

const noPrivateSchema = {
  group: ["@/db/schema/private", "**/schema/private"],
  message: "Confidential owner terms may only be read inside src/modules/agreements.",
};

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-restricted-imports": ["error", { patterns: [noPrivateSchema] }],
    },
  },
  {
    files: ["src/app/**/*.{ts,tsx}", "src/components/**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        { patterns: [noPrivateSchema, noDbFromUi] },
      ],
    },
  },
  {
    files: ["src/modules/agreements/**/*.ts", "src/db/**/*.ts"],
    rules: { "@typescript-eslint/no-restricted-imports": "off" },
  },
  globalIgnores([
    ".next/**",
    "next-env.d.ts",
    "drizzle/**",
    "storage/**",
    ".agents/**",
    ".claude/**",
  ]),
]);

module.exports = {
  parser: "@typescript-eslint/parser",
  parserOptions: { project: "tsconfig.json", sourceType: "module" },
  plugins: ["@typescript-eslint"],
  extends: ["eslint:recommended", "plugin:@typescript-eslint/recommended"],
  root: true,
  env: { node: true, jest: true },
  ignorePatterns: ["dist/", "node_modules/"],
  rules: {
    // Allow intentionally-unused params/vars prefixed with "_" (repo convention).
    "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
  },
};

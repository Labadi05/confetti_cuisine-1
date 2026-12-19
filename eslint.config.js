"use strict";

const js = require("@eslint/js");
const globals = require("globals");

module.exports = [
  { ignores: ["node_modules/**"] },
  js.configs.recommended,
  {
    // Server code: Node.js, CommonJS
    files: ["**/*.js"],
    ignores: ["public/**"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "commonjs",
      globals: globals.node
    },
    rules: {
      eqeqeq: "error",
      "no-var": "error",
      "prefer-const": "warn",
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_|^next$" }]
    }
  },
  {
    // Browser code (socket.io adds the global `io`)
    files: ["public/js/**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "script",
      globals: { ...globals.browser, io: "readonly" }
    }
  },
  {
    // Tests (mocha adds describe, it, beforeEach...)
    files: ["test/**/*.js"],
    languageOptions: {
      globals: globals.mocha
    }
  }
];
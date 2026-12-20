"use strict";

const isTest = process.env.NODE_ENV === "test";
const isProduction = process.env.NODE_ENV === "production";

// In production a value must come from the environment.
// The dev fallbacks are public, so they must never run on a live site.
const fromEnv = (name, devFallback) => {
  const value = process.env[name];

  if (value) return value;
  if (isProduction) throw new Error(`${name} must be set in production`);

  return devFallback;
};

module.exports = {
  isTest,
  isProduction,
  // Tests use their own port and their own database (listings 36.4 and 36.5)
  port: isTest ? 3001 : process.env.PORT || 3000,
  databaseUri: isTest
    ? "mongodb://127.0.0.1:27017/confetti_cuisine_test"
    : fromEnv("MONGODB_URI", "mongodb://127.0.0.1:27017/confetti_cuisine"),
  sessionSecret: fromEnv("SESSION_SECRET", "dev_only_secret_change_me"),
  jwtSecret: fromEnv("JWT_SECRET", "dev_only_jwt_secret_change_me")
};
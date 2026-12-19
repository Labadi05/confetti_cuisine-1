"use strict";

const isTest = process.env.NODE_ENV === "test";

module.exports = {
  isTest,
  // Tests use their own port and their own database (listings 36.4 and 36.5)
  port: isTest ? 3001 : process.env.PORT || 3000,
  databaseUri: isTest
    ? "mongodb://127.0.0.1:27017/confetti_cuisine_test"
    : process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/confetti_cuisine"
};
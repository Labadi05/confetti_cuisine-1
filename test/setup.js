"use strict";

// Must come before anything loads ../config
process.env.NODE_ENV = "test";

const mongoose = require("mongoose");
const { databaseUri } = require("../config");

exports.mochaHooks = {
  async beforeAll() {
    await mongoose.connect(databaseUri);

    // Safety: the tests delete data, so never run them on a real database
    if (!mongoose.connection.name.endsWith("_test")) {
      throw new Error(
        `Refusing to run tests on "${mongoose.connection.name}"`
      );
    }
  },

  async afterAll() {
    await mongoose.connection.close();
  }
};
"use strict";

const mongoose = require("mongoose");
const User = require("../models/user");

async function run() {
  await mongoose.connect("mongodb://127.0.0.1:27017/confetti_cuisine");

  const user = await User.create({
    name: { first: "Jon", last: "Wexler " },   // extra space on purpose: trim should remove it
    email: "jon@jonwexler.com",
    zipCode: 12345,
    password: "pass123"
  });

  console.log("Created:", user.fullName, user.email);
  await mongoose.disconnect();
}

run().catch(error => {
  console.log("Error:", error.message);
  process.exit(1);
});
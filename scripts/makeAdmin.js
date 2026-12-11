"use strict";

const mongoose = require("mongoose");
const User = require("../models/user");

async function run() {
  const email = (process.argv[2] || "").toLowerCase();

  if (!email) {
    console.log("Usage: node scripts/makeAdmin.js you@example.com");
    return;
  }

  await mongoose.connect("mongodb://127.0.0.1:27017/confetti_cuisine");

  const user = await User.findOneAndUpdate({ email }, { $set: { isAdmin: true } });
  console.log(user ? `${user.email} is now an admin` : `No user found with email ${email}`);

  await mongoose.disconnect();
}

run().catch(error => {
  console.log("Error:", error.message);
  process.exit(1);
});
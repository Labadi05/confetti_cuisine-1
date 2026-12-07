"use strict";

const mongoose = require("mongoose");
const Subscriber = require("../models/subscriber");
const Course = require("../models/course");

async function run() {
  await mongoose.connect("mongodb://127.0.0.1:27017/confetti_cuisine");

  const subscriber = await Subscriber.findOne();
  const course = await Course.findOne();

  if (!subscriber || !course) {
    console.log("You need at least one subscriber and one course first.");
  } else {
    subscriber.courses.push(course);
    await subscriber.save();
    console.log(`Linked ${subscriber.name} to ${course.title}`);
  }

  await mongoose.disconnect();
}

run().catch(error => {
  console.log("Error:", error.message);
  process.exit(1);
});
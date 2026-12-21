"use strict";

const mongoose = require("mongoose");
const Course = require("../models/course");

// Some networks give Node bad DNS answers for mongodb+srv:// addresses.
// If seeding fails with "querySrv EBADRESP", set DNS_SERVERS in .env.
if (process.env.DNS_SERVERS) {
  require("node:dns").setServers(process.env.DNS_SERVERS.split(","));
}

const uri =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/confetti_cuisine";

const courses = [
  {
    title: "Knife skills basics",
    description: "Learn to chop, dice and slice quickly and safely.",
    items: ["onion", "carrot", "celery"],
    zipCode: 10065,
    length: "2 hours",
    cost: 35,
    maxStudents: 12
  },
  {
    title: "Weeknight stir-fry",
    description: "A fast, flavourful dinner in one pan.",
    items: ["chicken", "broccoli", "ginger", "soy sauce"],
    zipCode: 12323,
    length: "2 hours",
    cost: 40,
    maxStudents: 10
  },
  {
    title: "Sourdough for beginners",
    description: "Build a starter and bake your first loaf.",
    items: ["flour", "water", "salt"],
    zipCode: 20325,
    length: "4 hours",
    cost: 60,
    maxStudents: 8
  }
];

async function seed() {
  try {
    await mongoose.connect(uri);

    for (const course of courses) {
      const { title, ...rest } = course;

      // Only creates the course if no course has this title yet
      const result = await Course.updateOne(
        { title },
        { $setOnInsert: rest },
        { upsert: true }
      );

      console.log(
        result.upsertedCount ? `Created: ${title}` : `Already exists: ${title}`
      );
    }

    console.log("DONE");
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seed();
"use strict";

const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    items: {
      type: [String],
      default: [],
    },
    zipCode: {
      type: Number,
      min: [10000, "Zip code too short"],
      max: 99999,
    },
    length: {
      type: String,
      required: true,
    },
    cost: {
      type: Number,
      required: true,
      min: [0, "Course cannot have a negative cost"],
    },
    maxStudents: {
      type: Number,
      default: 0,
      min: [0, "Course cannot have a negative number of students"],
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Course", courseSchema);

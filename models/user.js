"use strict";

const mongoose = require("mongoose");
const Subscriber = require("./subscriber");
const { Schema } = mongoose;
const bcrypt = require("bcrypt");

const userSchema = new Schema(
  {
    name: {
      first: { type: String, trim: true },
      last: { type: String, trim: true }
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true
    },
    zipCode: {
      type: Number,
      min: [10000, "Zip code too short"],
      max: 99999
    },
    // Plain text for now, as the book does in this unit.
    // We'll hash passwords in unit 5.
    password: {
      type: String,
      required: true
    },
    courses: [{ type: Schema.Types.ObjectId, ref: "Course" }],
    subscribedAccount: { type: Schema.Types.ObjectId, ref: "Subscriber" }
  },
  { timestamps: true }
);

userSchema.virtual("fullName").get(function () {
  return [this.name.first, this.name.last].filter(Boolean).join(" ");
});

// Before saving, link this user to a subscriber with the same email (if any)
userSchema.pre("save", async function () {
  if (this.subscribedAccount === undefined) {
    const subscriber = await Subscriber.findOne({ email: this.email });
    if (subscriber) this.subscribedAccount = subscriber;
  }
});

// Hash the password before saving, but only when it was set or changed
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Compares a typed password with the stored hash
userSchema.methods.passwordComparison = function (inputPassword) {
  return bcrypt.compare(inputPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
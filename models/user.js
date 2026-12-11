"use strict";

const mongoose = require("mongoose");
const passportLocalMongooseModule = require("passport-local-mongoose");
const passportLocalMongoose = passportLocalMongooseModule.default || passportLocalMongooseModule;
const Subscriber = require("./subscriber");
const { Schema } = mongoose;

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
    courses: [{ type: Schema.Types.ObjectId, ref: "Course" }],
    subscribedAccount: { type: Schema.Types.ObjectId, ref: "Subscriber" },
    isAdmin: { type: Boolean, default: false }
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

// Passport handles the password: it adds hash and salt fields and hashing methods.
// This must come before the model is created.
userSchema.plugin(passportLocalMongoose, {
  usernameField: "email"
});

module.exports = mongoose.model("User", userSchema);
"use strict";

const { expect } = require("chai");
const User = require("../models/user");

const validFields = () => ({
  name: { first: "Jon", last: "Wexler" },
  email: "jon@example.com",
  zipCode: 10016
});

describe("User model", () => {
  beforeEach(async () => {
    await User.deleteMany({});
  });

  describe("saving", () => {
    it("should save one user with an _id", async () => {
      await User.register(new User(validFields()), "secret123");

      const users = await User.find({});

      expect(users).to.have.lengthOf(1);
      expect(users[0]).to.have.property("_id");
    });

    it("should not save two users with the same email", async () => {
      await User.register(new User(validFields()), "secret123");

      let error;
      try {
        await User.register(new User(validFields()), "another456");
      } catch (err) {
        error = err;
      }

      expect(error).to.exist;
      expect(await User.countDocuments()).to.equal(1);
    });
  });

  describe("validation", () => {
    it("should reject a zip code that is too short", async () => {
      const user = new User({ ...validFields(), zipCode: 123 });

      let error;
      try {
        await user.validate();
      } catch (err) {
        error = err;
      }

      expect(error).to.exist;
      expect(error.errors).to.have.property("zipCode");
    });
  });

  describe("virtuals and setters", () => {
    it("fullName joins the first and last name", () => {
      const user = new User(validFields());

      expect(user.fullName).to.equal("Jon Wexler");
    });

    it("should lowercase and trim the email", () => {
      const user = new User({ ...validFields(), email: "  Jon@Example.COM " });

      expect(user.email).to.equal("jon@example.com");
    });
  });
});
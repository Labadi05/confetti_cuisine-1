"use strict";

const { expect } = require("chai");
const Course = require("../models/course");

describe("Course model", () => {
  it("should require a title, a length and a cost", async () => {
    let error;
    try {
      await new Course({}).validate();
    } catch (err) {
      error = err;
    }

    expect(error.errors).to.have.property("title");
    expect(error.errors).to.have.property("length");
    expect(error.errors).to.have.property("cost");
  });

  it("should reject a negative cost", async () => {
    const course = new Course({ title: "Test", length: "1 hour", cost: -5 });

    let error;
    try {
      await course.validate();
    } catch (err) {
      error = err;
    }

    expect(error.errors).to.have.property("cost");
  });
});
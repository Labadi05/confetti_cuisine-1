"use strict";

const Course = require("../models/course");

module.exports = {
  index: async (req, res, next) => {
    try {
      res.locals.offeredCourses = await Course.find();
      next();
    } catch (error) {
      console.log(`Error fetching courses: ${error.message}`);
      next(error);
    }
  },

  indexView: (req, res) => {
    res.render("courses");
  }
};
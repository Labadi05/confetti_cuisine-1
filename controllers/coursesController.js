"use strict";

const Course = require("../models/course");

// Turns the posted form data into an object that matches the Course schema
const getCourseParams = (body) => {
  const params = {
    title: body.title,
    description: body.description,
    items: (body.items || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    length: body.length,
    cost: body.cost,
    maxStudents: body.maxStudents,
  };

  if (body.zipCode) params.zipCode = body.zipCode;

  return params;
};

module.exports = {
  index: async (req, res, next) => {
    try {
      res.locals.courses = await Course.find();
      next();
    } catch (error) {
      console.log(`Error fetching courses: ${error.message}`);
      next(error);
    }
  },

  indexView: (req, res) => {
    res.render("courses/index");
  },

  new: (req, res) => {
    res.render("courses/new");
  },

  create: async (req, res, next) => {
    try {
      res.locals.course = await Course.create(getCourseParams(req.body));
      res.locals.redirect = "/courses";
      next();
    } catch (error) {
      console.log(`Error saving course: ${error.message}`);
      next(error);
    }
  },

  show: async (req, res, next) => {
    try {
      const course = await Course.findById(req.params.id);
      if (!course) return next();
      res.locals.course = course;
      next();
    } catch (error) {
      console.log(`Error fetching course by ID: ${error.message}`);
      next(error);
    }
  },

  showView: (req, res) => {
    res.render("courses/show");
  },

  edit: async (req, res, next) => {
    try {
      const course = await Course.findById(req.params.id);
      if (!course) return next();
      res.render("courses/edit", { course });
    } catch (error) {
      console.log(`Error fetching course by ID: ${error.message}`);
      next(error);
    }
  },

  update: async (req, res, next) => {
    try {
      const courseId = req.params.id;

      await Course.findByIdAndUpdate(
        courseId,
        { $set: getCourseParams(req.body) },
        { runValidators: true },
      );

      res.locals.redirect = `/courses/${courseId}`;
      next();
    } catch (error) {
      console.log(`Error updating course by ID: ${error.message}`);
      next(error);
    }
  },

  delete: async (req, res, next) => {
    try {
      await Course.findByIdAndDelete(req.params.id);
      res.locals.redirect = "/courses";
      next();
    } catch (error) {
      console.log(`Error deleting course by ID: ${error.message}`);
      next(error);
    }
  },

  redirectView: (req, res, next) => {
    const redirectPath = res.locals.redirect;
    if (redirectPath) res.redirect(redirectPath);
    else next();
  },
};

"use strict";

const Course = require("../models/course");

const describeError = error =>
  error.code === 11000
    ? "a course with that title already exists"
    : error.message;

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
    if (req.query.format === "json") {
      res.json(res.locals.courses);
    } else {
      res.render("courses/index");
    }
  },

  new: (req, res) => {
    res.render("courses/new");
  },

    create: async (req, res, next) => {
    try {
      const course = await Course.create(getCourseParams(req.body));
      req.flash("success", `${course.title} was added successfully!`);
      res.locals.redirect = "/courses";
      res.locals.course = course;
      next();
    } catch (error) {
      console.log(`Error saving course: ${error.message}`);
      req.flash("error", `Failed to add the course because ${describeError(error)}.`);
      res.locals.redirect = "/courses/new";
      next();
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
    const courseId = req.params.id;

    try {
      await Course.findByIdAndUpdate(
        courseId,
        { $set: getCourseParams(req.body) },
        { runValidators: true }
      );

      req.flash("success", "Course updated successfully!");
      res.locals.redirect = `/courses/${courseId}`;
      next();
    } catch (error) {
      console.log(`Error updating course by ID: ${error.message}`);
      req.flash("error", `Failed to update the course because ${describeError(error)}.`);
      res.locals.redirect = `/courses/${courseId}/edit`;
      next();
    }
  },

    delete: async (req, res, next) => {
    try {
      await Course.findByIdAndDelete(req.params.id);
      req.flash("success", "Course deleted.");
    } catch (error) {
      console.log(`Error deleting course by ID: ${error.message}`);
      req.flash("error", `Failed to delete the course because ${error.message}.`);
    }

    res.locals.redirect = "/courses";
    next();
  },
  redirectView: (req, res, next) => {
    const redirectPath = res.locals.redirect;
    if (redirectPath) res.redirect(redirectPath);
    else next();
  },
};

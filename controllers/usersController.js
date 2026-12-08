"use strict";

const User = require("../models/user");
const getUserParams = body => ({
  name: {
    first: body.first,
    last: body.last
  },
  email: body.email,
  password: body.password,
  zipCode: body.zipCode
});

module.exports = {
  // Runs the query and stores the results for the next middleware
  index: async (req, res, next) => {
    try {
      res.locals.users = await User.find();
      next();
    } catch (error) {
      console.log(`Error fetching users: ${error.message}`);
      next(error);
    }
  },

  // Renders the view
  indexView: (req, res) => {
    res.render("users/index");
  },

  new: (req, res) => {
    res.render("users/new");
  },

   create: async (req, res, next) => {
    try {
      const user = await User.create(getUserParams(req.body));
      req.flash("success", `${user.fullName}'s account created successfully!`);
      res.locals.redirect = "/users";
      res.locals.user = user;
      next();
    } catch (error) {
      console.log(`Error saving user: ${error.message}`);
      res.locals.redirect = "/users/new";
      req.flash("error", `Failed to create user account because: ${error.message}.`);
      next();
    }
  },

  redirectView: (req, res, next) => {
    const redirectPath = res.locals.redirect;
    if (redirectPath) res.redirect(redirectPath);
    else next();
  },

  show: async (req, res, next) => {
    try {
      const user = await User.findById(req.params.id).populate("courses");
      if (!user) return next();          // no such user: falls through to the 404 page
      res.locals.user = user;
      next();
    } catch (error) {
      console.log(`Error fetching user by ID: ${error.message}`);
      next(error);
    }
  },

  showView: (req, res) => {
    res.render("users/show");
  },

    edit: async (req, res, next) => {
    try {
      const user = await User.findById(req.params.id);
      if (!user) return next();
      res.render("users/edit", { user });
    } catch (error) {
      console.log(`Error fetching user by ID: ${error.message}`);
      next(error);
    }
  },

  update: async (req, res, next) => {
    try {
      const userId = req.params.id;
      const userParams = {
        name: {
          first: req.body.first,
          last: req.body.last
        },
        email: req.body.email,
        password: req.body.password,
        zipCode: req.body.zipCode
      };

      const user = await User.findByIdAndUpdate(
        userId,
        { $set: userParams },
        { runValidators: true }
      );

      res.locals.redirect = `/users/${userId}`;
      res.locals.user = user;
      next();
    } catch (error) {
      console.log(`Error updating user by ID: ${error.message}`);
      next(error);
    }
  },
    delete: async (req, res, next) => {
    try {
      await User.findByIdAndDelete(req.params.id);
      res.locals.redirect = "/users";
      next();
    } catch (error) {
      console.log(`Error deleting user by ID: ${error.message}`);
      next(error);
    }
  }
};
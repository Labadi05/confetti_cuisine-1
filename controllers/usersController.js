"use strict";

const User = require("../models/user");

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
      const userParams = {
        name: {
          first: req.body.first,
          last: req.body.last
        },
        email: req.body.email,
        password: req.body.password,
        zipCode: req.body.zipCode
      };

      res.locals.user = await User.create(userParams);
      res.locals.redirect = "/users";
      next();
    } catch (error) {
      console.log(`Error saving user: ${error.message}`);
      next(error);
    }
  },

  redirectView: (req, res, next) => {
    const redirectPath = res.locals.redirect;
    if (redirectPath) res.redirect(redirectPath);
    else next();
  }
};
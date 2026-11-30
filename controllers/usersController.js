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
  }
};
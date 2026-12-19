"use strict";
const passport = require("passport");
const User = require("../models/user");
const { body, validationResult } = require("express-validator");
const { signToken } = require("../middleware/apiAuth");
const getUserParams = (body) => ({
  name: {
    first: body.first,
    last: body.last,
  },
  email: body.email,
  password: body.password,
  zipCode: body.zipCode,
});

const describeError = (error) =>
  error.code === 11000 || error.name === "UserExistsError"
    ? "that email address is already in use"
    : error.message;

module.exports = {
  getUserParams,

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
    if (req.skip) return next();

    try {
      const { password, ...fields } = getUserParams(req.body);
      const user = await User.register(new User(fields), password);
      const isAdminCreating = req.isAuthenticated() && req.user.isAdmin;

      req.flash(
        "success",
        `${user.fullName || user.email}'s account created successfully!${
          isAdminCreating ? "" : " You can log in now."
        }`,
      );
      res.locals.redirect = isAdminCreating ? "/users" : "/users/login";
      res.locals.user = user;
      next();
    } catch (error) {
      console.log(`Error saving user: ${error.message}`);
      req.flash(
        "error",
        `Failed to create the user account because ${describeError(error)}.`,
      );
      res.locals.redirect = "/users/new";
      next();
    }
  },

  redirectView: (req, res, next) => {
    const redirectPath = res.locals.redirect;
    if (redirectPath) res.redirect(redirectPath);
    else next();
  },

  login: (req, res) => {
    res.render("users/login");
  },

  authenticate: passport.authenticate("local", {
    failureRedirect: "/users/login",
    failureFlash: "Failed to log in: incorrect email or password.",
    successRedirect: "/",
    successFlash: "Logged in!",
  }),

  logout: (req, res, next) => {
    req.logout((error) => {
      if (error) return next(error);

      req.flash("success", "You have been logged out!");
      res.locals.redirect = "/";
      next();
    });
  },

  validate: [
    body("email").trim().isEmail().withMessage("Email is invalid"),
    body("zipCode")
      .trim()
      .isInt({ min: 10000, max: 99999 })
      .withMessage("Zip code is invalid"),
    body("password").notEmpty().withMessage("Password cannot be empty"),

    (req, res, next) => {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        req.skip = true;
        req.flash(
          "error",
          errors
            .array()
            .map((error) => error.msg)
            .join(" and "),
        );
        res.locals.redirect = "/users/new";
      }

      next();
    },
  ],

    show: async (req, res, next) => {
    try {
      const user = await User.findById(req.params.id).populate("courses");
      if (!user) return next(); // no such user: falls through to the 404 page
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
    const userId = req.params.id;

    try {
      const user = await User.findById(userId);
      if (!user) return next();

      const { password, ...fields } = getUserParams(req.body);
      user.set(fields);
      if (password) await user.setPassword(password); // blank means "keep the current password"
      await user.save();

      req.flash("success", "User updated successfully!");
      res.locals.redirect = `/users/${userId}`;
      res.locals.user = user;
      next();
    } catch (error) {
      console.log(`Error updating user by ID: ${error.message}`);
      req.flash(
        "error",
        `Failed to update the user because ${describeError(error)}.`,
      );
      res.locals.redirect = `/users/${userId}/edit`;
      next();
    }
  },

  delete: async (req, res, next) => {
    try {
      await User.findByIdAndDelete(req.params.id);
      req.flash("success", "User deleted.");
    } catch (error) {
      console.log(`Error deleting user by ID: ${error.message}`);
      req.flash("error", `Failed to delete the user because ${error.message}.`);
    }

    res.locals.redirect = "/users";
    next();
  },

    // Logs in without a browser session and answers with a token (JSON)
  apiAuthenticate: (req, res, next) => {
    passport.authenticate("local", { session: false }, (error, user) => {
      if (error) return next(error);

      if (!user) {
        const failure = new Error("Could not authenticate user.");
        failure.statusCode = 401;
        return next(failure);
      }

      res.json({
        status: 200,
        data: { success: true, token: signToken(user) }
      });
    })(req, res, next);
  },
};

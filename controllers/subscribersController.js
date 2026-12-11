"use strict";

const Subscriber = require("../models/subscriber");
const describeError = (error) =>
  error.code === 11000 ? "that email address is already in use" : error.message;

module.exports = {
  index: async (req, res, next) => {
    try {
      res.locals.subscribers = await Subscriber.find();
      next();
    } catch (error) {
      console.log(`Error fetching subscribers: ${error.message}`);
      next(error);
    }
  },

  indexView: (req, res) => {
    res.render("subscribers/index");
  },

  show: async (req, res, next) => {
    try {
      const subscriber = await Subscriber.findById(req.params.id).populate(
        "courses",
      );
      if (!subscriber) return next();
      res.locals.subscriber = subscriber;
      next();
    } catch (error) {
      console.log(`Error fetching subscriber by ID: ${error.message}`);
      next(error);
    }
  },

  showView: (req, res) => {
    res.render("subscribers/show");
  },
  new: (req, res) => {
    res.render("subscribers/new");
  },

  create: async (req, res, next) => {
    try {
      const subscriber = await Subscriber.create({
        name: req.body.name,
        email: req.body.email,
        zipCode: req.body.zipCode,
      });

      req.flash("success", `${subscriber.name} subscribed successfully!`);
      res.locals.redirect = "/subscribers";
      res.locals.subscriber = subscriber;
      next();
    } catch (error) {
      console.log(`Error saving subscriber: ${error.message}`);
      req.flash(
        "error",
        `Failed to subscribe because ${describeError(error)}.`,
      );
      res.locals.redirect =
        req.isAuthenticated() && req.user.isAdmin ? "/subscribers" : "/";
      next();
    }
  },

  edit: async (req, res, next) => {
    try {
      const subscriber = await Subscriber.findById(req.params.id);
      if (!subscriber) return next();
      res.render("subscribers/edit", { subscriber });
    } catch (error) {
      console.log(`Error fetching subscriber by ID: ${error.message}`);
      next(error);
    }
  },

  update: async (req, res, next) => {
    const subscriberId = req.params.id;

    try {
      await Subscriber.findByIdAndUpdate(
        subscriberId,
        {
          $set: {
            name: req.body.name,
            email: req.body.email,
            zipCode: req.body.zipCode,
          },
        },
        { runValidators: true },
      );

      req.flash("success", "Subscriber updated successfully!");
      res.locals.redirect = `/subscribers/${subscriberId}`;
      next();
    } catch (error) {
      console.log(`Error updating subscriber by ID: ${error.message}`);
      req.flash(
        "error",
        `Failed to update the subscriber because ${describeError(error)}.`,
      );
      res.locals.redirect = `/subscribers/${subscriberId}/edit`;
      next();
    }
  },

  delete: async (req, res, next) => {
    try {
      await Subscriber.findByIdAndDelete(req.params.id);
      req.flash("success", "Subscriber deleted.");
    } catch (error) {
      console.log(`Error deleting subscriber by ID: ${error.message}`);
      req.flash(
        "error",
        `Failed to delete the subscriber because ${error.message}.`,
      );
    }

    res.locals.redirect = "/subscribers";
    next();
  },

  redirectView: (req, res, next) => {
    const redirectPath = res.locals.redirect;
    if (redirectPath) res.redirect(redirectPath);
    else next();
  },
};

"use strict";

const Subscriber = require("../models/subscriber");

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

  getSubscriptionPage: (req, res) => {
    res.render("contact");
  },

  saveSubscriber: async (req, res, next) => {
    try {
      const newSubscriber = new Subscriber({
        name: req.body.name,
        email: req.body.email,
        zipCode: req.body.zipCode
      });

      await newSubscriber.save();

      res.render("thanks");
    } catch (error) {
      next(error);
    }
  },

  show: async (req, res, next) => {
    try {
      const subscriber = await Subscriber.findById(req.params.id).populate("courses");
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
      const subscriberParams = {
        name: req.body.name,
        email: req.body.email,
        zipCode: req.body.zipCode
      };

      res.locals.subscriber = await Subscriber.create(subscriberParams);
      res.locals.redirect = "/subscribers";
      next();
    } catch (error) {
      console.log(`Error saving subscriber: ${error.message}`);
      next(error);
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
    try {
      const subscriberId = req.params.id;
      const subscriberParams = {
        name: req.body.name,
        email: req.body.email,
        zipCode: req.body.zipCode
      };

      await Subscriber.findByIdAndUpdate(
        subscriberId,
        { $set: subscriberParams },
        { runValidators: true }
      );

      res.locals.redirect = `/subscribers/${subscriberId}`;
      next();
    } catch (error) {
      console.log(`Error updating subscriber by ID: ${error.message}`);
      next(error);
    }
  },

  delete: async (req, res, next) => {
    try {
      await Subscriber.findByIdAndDelete(req.params.id);
      res.locals.redirect = "/subscribers";
      next();
    } catch (error) {
      console.log(`Error deleting subscriber by ID: ${error.message}`);
      next(error);
    }
  },

  redirectView: (req, res, next) => {
    const redirectPath = res.locals.redirect;
    if (redirectPath) res.redirect(redirectPath);
    else next();
  }
};
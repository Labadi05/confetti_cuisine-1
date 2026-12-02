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
      const subscriber = await Subscriber.findById(req.params.id);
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
  }
};
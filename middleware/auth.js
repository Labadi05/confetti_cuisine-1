"use strict";

const sendToLogin = (req, res) => {
  req.flash("error", "Please log in to see that page.");
  res.redirect("/users/login");
};

const sendHome = (req, res) => {
  req.flash("error", "You don't have permission to do that.");
  res.redirect("/");
};

module.exports = {
  // Only admins may continue
  requireAdmin: (req, res, next) => {
    if (!req.isAuthenticated()) return sendToLogin(req, res);
    if (req.user.isAdmin) return next();
    sendHome(req, res);
  },

  // Admins, or a user looking at their own page (the :id in the URL)
  requireSelfOrAdmin: (req, res, next) => {
    if (!req.isAuthenticated()) return sendToLogin(req, res);
    if (req.user.isAdmin || req.user._id.equals(req.params.id)) return next();
    sendHome(req, res);
  },

    // Any logged-in user may continue
  requireLogin: (req, res, next) => {
    if (!req.isAuthenticated()) return sendToLogin(req, res);
    next();
  },
};
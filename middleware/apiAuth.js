"use strict";

const jwt = require("jsonwebtoken");
const { StatusCodes } = require("http-status-codes");
const User = require("../models/user");

// Local development fallback only. Unit 8 shows how to store real secrets.
const secret = process.env.JWT_SECRET || "dev_only_jwt_secret_change_me";

const unauthorized = message => {
  const error = new Error(message);
  error.statusCode = StatusCodes.UNAUTHORIZED;
  return error;
};

module.exports = {
  // Creates a token that identifies this user for one day
  signToken: user => jwt.sign({ sub: user._id.toString() }, secret, { expiresIn: "1d" }),

  // If the request has "Authorization: Bearer <token>", identify the user from it.
  // Browser requests have no such header and keep using their login session.
  readToken: async (req, res, next) => {
    const [scheme, token] = (req.get("Authorization") || "").split(" ");

    if (scheme !== "Bearer" || !token) return next();

    try {
      const payload = jwt.verify(token, secret);
      const user = await User.findById(payload.sub);

      if (!user) return next(unauthorized("No user account found."));

      req.user = user;   // from here on, req.isAuthenticated() is true
      next();
    } catch (error) {
      next(unauthorized("Cannot verify API token."));
    }
  }
};
"use strict";

const mongoose = require("mongoose");
const errorController = require("../controllers/errorController");

// Any :id in a URL must look like a real MongoDB ID, otherwise show the 404 page
module.exports = (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return errorController.pageNotFoundError(req, res);
  }
  next();
};
"use strict";

const router = require("express").Router();
const coursesController = require("../controllers/coursesController");
const usersController = require("../controllers/usersController");
const { readToken } = require("../middleware/apiAuth");

// Anyone can ask for a token by sending their email and password
router.post("/login", usersController.apiAuthenticate);

// From here on, a Bearer token is accepted as an alternative to a login session
router.use(readToken);

router.get(
  "/courses",
  coursesController.index,
  coursesController.filterUserCourses,
  coursesController.respondJSON
);
router.post("/courses/:id/join", coursesController.join, coursesController.respondJSON);

router.use(coursesController.errorJSON);

module.exports = router;
"use strict";

const router = require("express").Router();
const coursesController = require("../controllers/coursesController");

router.get(
  "/courses",
  coursesController.index,
  coursesController.filterUserCourses,
  coursesController.respondJSON
);
router.post("/courses/:id/join", coursesController.join, coursesController.respondJSON);

router.use(coursesController.errorJSON);

module.exports = router;
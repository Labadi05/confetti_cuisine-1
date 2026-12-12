"use strict";

const router = require("express").Router();
const coursesController = require("../controllers/coursesController");
const { requireAdmin } = require("../middleware/auth");
const validateObjectId = require("../middleware/validateObjectId");

router.param("id", validateObjectId);

router.get("/", coursesController.index, coursesController.indexView);
router.get("/new", requireAdmin, coursesController.new);
router.post("/create", requireAdmin, coursesController.create, coursesController.redirectView);
router.get("/:id", coursesController.show, coursesController.showView);
router.get("/:id/edit", requireAdmin, coursesController.edit);
router.put("/:id/update", requireAdmin, coursesController.update, coursesController.redirectView);
router.delete("/:id/delete", requireAdmin, coursesController.delete, coursesController.redirectView);

module.exports = router;
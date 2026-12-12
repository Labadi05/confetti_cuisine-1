"use strict";

const router = require("express").Router();
const subscribersController = require("../controllers/subscribersController");
const { requireAdmin } = require("../middleware/auth");
const validateObjectId = require("../middleware/validateObjectId");

router.param("id", validateObjectId);

router.get("/", requireAdmin, subscribersController.index, subscribersController.indexView);
router.get("/new", subscribersController.new);
router.post("/create", subscribersController.create, subscribersController.redirectView);
router.get("/:id", requireAdmin, subscribersController.show, subscribersController.showView);
router.get("/:id/edit", requireAdmin, subscribersController.edit);
router.put("/:id/update", requireAdmin, subscribersController.update, subscribersController.redirectView);
router.delete("/:id/delete", requireAdmin, subscribersController.delete, subscribersController.redirectView);

module.exports = router;
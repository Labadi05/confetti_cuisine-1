"use strict";

const router = require("express").Router();
const usersController = require("../controllers/usersController");
const { requireAdmin, requireSelfOrAdmin } = require("../middleware/auth");
const validateObjectId = require("../middleware/validateObjectId");

router.param("id", validateObjectId);

router.get("/", requireAdmin, usersController.index, usersController.indexView);
router.get("/new", usersController.new);
router.post("/create", usersController.validate, usersController.create, usersController.redirectView);
router.get("/login", usersController.login);
router.post("/login", usersController.authenticate);
router.get("/logout", usersController.logout, usersController.redirectView);
router.get("/:id", requireSelfOrAdmin, usersController.show, usersController.showView);
router.get("/:id/edit", requireSelfOrAdmin, usersController.edit);
router.put("/:id/update", requireSelfOrAdmin, usersController.update, usersController.redirectView);
router.delete("/:id/delete", requireAdmin, usersController.delete, usersController.redirectView);

module.exports = router;
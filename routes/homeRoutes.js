"use strict";

const router = require("express").Router();
const homeController = require("../controllers/homeController");
const { requireLogin } = require("../middleware/auth");

router.get("/", homeController.index);
router.get("/chat", requireLogin, homeController.chat);

module.exports = router;
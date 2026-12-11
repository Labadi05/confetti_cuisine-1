"use strict";

const express = require("express");
const layouts = require("express-ejs-layouts");
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const expressSession = require("express-session");
const cookieParser = require("cookie-parser");
const connectFlash = require("connect-flash");
const passport = require("passport");
const { requireAdmin, requireSelfOrAdmin } = require("./middleware/auth");

const User = require("./models/user");

const homeController = require("./controllers/homeController");
const errorController = require("./controllers/errorController");
const subscribersController = require("./controllers/subscribersController");
const usersController = require("./controllers/usersController");
const coursesController = require("./controllers/coursesController");

const app = express();
const router = express.Router();

app.set("port", process.env.PORT || 3000);
app.set("view engine", "ejs");

app.use(layouts);
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static("public"));

app.use("/", router);

// Lets HTML forms send PUT and DELETE requests (?_method=PUT)
router.use(methodOverride("_method", {
  methods: ["POST", "GET"]
}));

// Sessions and flash messages (lesson 22)
// Unit 8 shows how to store secrets properly.
const sessionSecret = process.env.SESSION_SECRET || "dev_only_secret_change_me";

router.use(cookieParser(sessionSecret));
router.use(expressSession({
  secret: sessionSecret,
  cookie: {
    maxAge: 4000000
  },
  resave: false,
  saveUninitialized: false
}));
router.use(connectFlash());

// Authentication with Passport (lesson 24)
router.use(passport.initialize());
router.use(passport.session());

passport.use(User.createStrategy());
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Variables available in every view
router.use((req, res, next) => {
  res.locals.flashMessages = req.flash();
  res.locals.loggedIn = req.isAuthenticated();
  res.locals.currentUser = req.user;
  res.locals.isAdmin = Boolean(req.user && req.user.isAdmin);
  next();
});

// Any :id in a URL must look like a real MongoDB ID, otherwise show the 404 page
router.param("id", (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return errorController.pageNotFoundError(req, res);
  }
  next();
});

router.get("/", homeController.index);

router.get("/courses", coursesController.index, coursesController.indexView);
router.get("/courses/new", requireAdmin, coursesController.new);
router.post("/courses/create", requireAdmin, coursesController.create, coursesController.redirectView);
router.get("/courses/:id", coursesController.show, coursesController.showView);
router.get("/courses/:id/edit", requireAdmin, coursesController.edit);
router.put("/courses/:id/update", requireAdmin, coursesController.update, coursesController.redirectView);
router.delete("/courses/:id/delete", requireAdmin, coursesController.delete, coursesController.redirectView);

router.get("/subscribers", requireAdmin, subscribersController.index, subscribersController.indexView);
router.get("/subscribers/new", subscribersController.new);
router.post("/subscribers/create", subscribersController.create, subscribersController.redirectView);
router.get("/subscribers/:id", requireAdmin, subscribersController.show, subscribersController.showView);
router.get("/subscribers/:id/edit", requireAdmin, subscribersController.edit);
router.put("/subscribers/:id/update", requireAdmin, subscribersController.update, subscribersController.redirectView);
router.delete("/subscribers/:id/delete", requireAdmin, subscribersController.delete, subscribersController.redirectView);

router.get("/users", requireAdmin, usersController.index, usersController.indexView);
router.get("/users/new", usersController.new);
router.post("/users/create", usersController.validate, usersController.create, usersController.redirectView);
router.get("/users/login", usersController.login);
router.post("/users/login", usersController.authenticate);
router.get("/users/logout", usersController.logout, usersController.redirectView);
router.get("/users/:id", requireSelfOrAdmin, usersController.show, usersController.showView);
router.get("/users/:id/edit", requireSelfOrAdmin, usersController.edit);
router.put("/users/:id/update", requireSelfOrAdmin, usersController.update, usersController.redirectView);
router.delete("/users/:id/delete", requireAdmin, usersController.delete, usersController.redirectView);
app.use(errorController.pageNotFoundError);
app.use(errorController.internalServerError);

async function startServer() {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/confetti_cuisine");

    console.log("Connected to MongoDB with Mongoose!");

    app.listen(app.get("port"), () => {
      console.log(`Server running at http://localhost:${app.get("port")}`);
    });
  } catch (error) {
    console.error("Unable to start the application:", error);
    process.exit(1);
  }
}

startServer();
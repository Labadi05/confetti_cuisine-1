"use strict";

const express = require("express");
const layouts = require("express-ejs-layouts");
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const expressSession = require("express-session");
const cookieParser = require("cookie-parser");
const connectFlash = require("connect-flash");
const passport = require("passport");
const { Server } = require("socket.io");
const morgan = require("morgan");


const User = require("./models/user");
const router = require("./routes/index");
const { port, databaseUri, isTest } = require("./config");

const app = express();

app.set("port", port);
app.set("view engine", "ejs");

app.use(layouts);
// Logs every request. "combined" gives more detail when deployed (listing 35.5)
if (!isTest) {
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
}
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static("public"));

// Lets HTML forms send PUT and DELETE requests (?_method=PUT)
app.use(methodOverride("_method", {
  methods: ["POST", "GET"]
}));

// Sessions and flash messages (lesson 22)
// Unit 8 shows how to store secrets properly.
const sessionSecret = process.env.SESSION_SECRET || "dev_only_secret_change_me";

// One session middleware, shared by Express and socket.io (lesson 31)
const sessionMiddleware = expressSession({
  secret: sessionSecret,
  cookie: {
    maxAge: 4000000
  },
  resave: false,
  saveUninitialized: false
});

app.use(cookieParser(sessionSecret));
app.use(sessionMiddleware);
app.use(connectFlash());

// Authentication with Passport (lesson 24)
app.use(passport.initialize());
app.use(passport.session());

passport.use(User.createStrategy());
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Variables available in every view
app.use((req, res, next) => {
  res.locals.flashMessages = req.flash();
  res.locals.loggedIn = req.isAuthenticated();
  res.locals.currentUser = req.user;
  res.locals.isAdmin = Boolean(req.user && req.user.isAdmin);
  next();
});

app.use("/", router);

async function startServer() {
  try {
        await mongoose.connect(
      databaseUri
    );

    console.log("Connected to MongoDB with Mongoose!");

    const server = app.listen(app.get("port"), () => {
      console.log(`Server running at http://localhost:${app.get("port")}`);
    });

    const io = new Server(server);

    // Share the login session with socket.io (lesson 31)
    io.engine.use(sessionMiddleware);
    io.engine.use(passport.initialize());
    io.engine.use(passport.session());

    require("./controllers/chatController")(io);
  } catch (error) {
    console.error("Unable to start the application:", error);
    process.exit(1);
  }
}

// Only start the server when run with `node main.js`, not when a test imports it
if (require.main === module) {
  startServer();
}

module.exports = app;
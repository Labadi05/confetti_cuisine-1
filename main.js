"use strict";

const express = require("express");
const layouts = require("express-ejs-layouts");
const mongoose = require("mongoose");

const homeController = require("./controllers/homeController");
const errorController = require("./controllers/errorController");
const subscribersController = require("./controllers/subscribersController");
const usersController = require("./controllers/usersController");
const coursesController = require("./controllers/coursesController");

const app = express();

app.set("port", process.env.PORT || 3000);
app.set("view engine", "ejs");

app.use(layouts);
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static("public"));

app.get("/", homeController.showHome);
app.get("/courses", coursesController.index, coursesController.indexView);

app.get("/contact", subscribersController.getSubscriptionPage);
app.post("/subscribe", subscribersController.saveSubscriber);
app.get("/subscribers", subscribersController.index, subscribersController.indexView);
app.get("/users", usersController.index, usersController.indexView);
app.use(errorController.pageNotFoundError);
app.use(errorController.internalServerError);

async function startServer() {
  try {
    await mongoose.connect(
      "mongodb://127.0.0.1:27017/confetti_cuisine"
    );

    console.log("Connected to MongoDB with Mongoose!");

    app.listen(app.get("port"), () => {
      console.log(
        `Server running at http://localhost:${app.get("port")}`
      );
    });
  } catch (error) {
    console.error("Unable to start the application:", error);
    process.exit(1);
  }
}

startServer();
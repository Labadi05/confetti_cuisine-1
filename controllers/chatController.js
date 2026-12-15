"use strict";

const Message = require("../models/message");

const MAX_LENGTH = 500;

// The shape sent to the browser
const toClient = message => ({
  content: message.content,
  userName: message.userName,
  user: String(message.user),
  createdAt: message.createdAt
});

module.exports = io => {
  io.on("connection", client => {
    const user = client.request.user;

    // Only logged-in users may use the chat
    if (!user) {
      client.disconnect(true);
      return;
    }

    console.log("new connection");

    client.on("disconnect", () => {
      console.log("user disconnected");
    });

    // 31.3: save the message, then send it to everyone
    client.on("message", async data => {
      const content =
        data && typeof data.content === "string"
          ? data.content.trim().slice(0, MAX_LENGTH)
          : "";

      if (!content) return;

      try {
        const message = await Message.create({
          content,
          userName: user.fullName || user.email,
          user: user._id
        });

        io.emit("message", toClient(message));
      } catch (error) {
        console.log(`error: ${error.message}`);
      }
    });

    // 31.3: send the ten most recent messages to this new connection only
    (async () => {
      try {
        const messages = await Message.find({})
          .sort({ createdAt: -1 })
          .limit(10);

        client.emit("load all messages", messages.reverse().map(toClient));
      } catch (error) {
        console.log(`error: ${error.message}`);
      }
    })();
  });
};
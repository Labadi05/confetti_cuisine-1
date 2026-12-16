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

    const userName = user.fullName || user.email;

    console.log("new connection");

    // 32.1: tell everyone else, but only if this user was on the chat page
    client.on("disconnect", () => {
      console.log("user disconnected");

      if (client.data.inChat) {
        client.broadcast.emit("user disconnected", { userName });
      }
    });

    // The chat page announces itself, so other pages stay quiet
    client.on("enter chat", async () => {
      client.data.inChat = true;

      // Try this (32): tell everyone else that this user joined
      client.broadcast.emit("user joined", { userName });

      // 31.3: send the ten most recent messages to this socket only
      try {
        const messages = await Message.find({})
          .sort({ createdAt: -1 })
          .limit(10);

        client.emit("load all messages", messages.reverse().map(toClient));
      } catch (error) {
        console.log(`error: ${error.message}`);
      }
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
          userName,
          user: user._id
        });

        io.emit("message", toClient(message));
      } catch (error) {
        console.log(`error: ${error.message}`);
      }
    });
  });
};
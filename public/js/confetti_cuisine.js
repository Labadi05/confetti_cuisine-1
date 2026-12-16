document.addEventListener("DOMContentLoaded", () => {
  const button = document.getElementById("modal-button");
  const dialog = document.getElementById("courses-dialog");
  const body = document.getElementById("courses-dialog-body");

  if (!button || !dialog || !body) return;

  // Builds one course entry, with a Join / Joined button
  const buildCourse = course => {
    const item = document.createElement("div");
    item.className = "course-item";

    const title = document.createElement("a");
    title.href = `/courses/${course._id}`;
    title.className = "course-title";
    title.textContent = course.title;

    const joinButton = document.createElement("button");
    joinButton.type = "button";
    joinButton.dataset.id = course._id;
    joinButton.className = course.joined ? "joined-button" : "join-button";
    joinButton.textContent = course.joined ? "Joined" : "Join";
    joinButton.disabled = Boolean(course.joined);

    const description = document.createElement("p");
    description.className = "course-description";
    description.textContent = course.description;

    const cost = document.createElement("span");
    cost.className = "course-cost";
    cost.textContent = `$${course.cost}`;

    item.append(cost, title, joinButton, description);
    return item;
  };

  button.addEventListener("click", async () => {
    body.textContent = "Loading…";
    dialog.showModal();

    try {
      const response = await fetch("/api/courses");
      if (!response.ok) throw new Error(`Request failed (${response.status})`);

      const results = await response.json();
      const courses = results.data && results.data.courses;
      if (!courses) throw new Error("No course data in the response");

      body.textContent = "";

      if (!courses.length) {
        body.textContent = "No courses yet.";
        return;
      }

      courses.forEach(course => body.append(buildCourse(course)));
    } catch (error) {
      console.log(error);
      body.textContent = "Sorry, we couldn't load the courses. Please try again.";
    }
  });

  // One listener on the pop-up handles every Join button, including ones created later
  body.addEventListener("click", async event => {
    const joinButton = event.target.closest(".join-button");
    if (!joinButton) return;

    joinButton.disabled = true;

    try {
      const response = await fetch(`/api/courses/${joinButton.dataset.id}/join`, {
        method: "POST"
      });
      const results = await response.json();

      if (results.data && results.data.success) {
        joinButton.textContent = "Joined";
        joinButton.classList.replace("join-button", "joined-button");
      } else {
        joinButton.textContent = response.status === 401 ? "Log in to join" : "Try again";
        joinButton.disabled = false;
      }
    } catch (error) {
      console.log(error);
      joinButton.textContent = "Try again";
      joinButton.disabled = false;
    }
  });

  // Clicking the dark area outside the box closes it too
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
});



// Chat (lessons 30 to 32)
document.addEventListener("DOMContentLoaded", () => {
  const icon = document.querySelector(".chat-icon");

  // Logged out, or socket.io not loaded: no socket at all
  if (!icon || typeof io === "undefined") return;

  const form = document.getElementById("chatForm");
  const input = document.getElementById("chat-input");
  const chat = document.getElementById("chat");
  const onChatPage = Boolean(form && input && chat);

  const socket = io();

  // 32.2: flash the nav link twice
  const flashIcon = () => {
    icon.classList.remove("flash");
    void icon.offsetWidth;            // restart the animation
    icon.classList.add("flash");
  };

  socket.on("message", message => {
    flashIcon();
    if (onChatPage) displayMessage(message);
  });

  if (!onChatPage) return;

  const currentUserId = form.dataset.userId;

  const displayMessage = message => {
    const item = document.createElement("li");

    const name = document.createElement("strong");
    name.className = "message";
    if (message.user === currentUserId) name.classList.add("current-user");
    name.textContent = message.userName;

    const time = document.createElement("span");
    time.className = "chat-time";
    time.textContent = new Date(message.createdAt).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });

    const text = document.createTextNode(`: ${message.content} `);

    item.append(name, text, time);
    chat.prepend(item);
  };

  // 32.1: notices are shown, not saved
  const displayNotice = text => {
    const item = document.createElement("li");
    item.className = "chat-notice";
    item.textContent = text;
    chat.prepend(item);
  };

  // Tell the server this socket is on the chat page (also after a reconnect)
  socket.on("connect", () => {
    socket.emit("enter chat");
  });

  form.addEventListener("submit", event => {
    event.preventDefault();

    const text = input.value.trim();
    if (!text) return;

    socket.emit("message", { content: text });
    input.value = "";
  });

  socket.on("load all messages", messages => {
    chat.replaceChildren();           // no duplicates after a reconnect
    messages.forEach(displayMessage);
  });

  socket.on("user disconnected", data => {
    displayNotice(`${data.userName} left the chat`);
  });

  socket.on("user joined", data => {
    displayNotice(`${data.userName} has joined the chat`);
  });
});
# Confetti Cuisine 🍳

A cooking class booking website built with **Node.js, Express.js, MongoDB, and EJS**.

Confetti Cuisine is a platform where visitors can explore cooking classes, subscribe for updates, create an account, join classes, and chat with other members. The project is built step by step, following *Get Programming with Node.js*, with new features added lesson by lesson.

## 🚀 Current Features

- Home page and a classes page listing available cooking classes.
- Subscribe form that saves subscribers to MongoDB.
- Full CRUD (create, read, update, delete) for subscribers, courses, and users.
- User accounts with secure login and logout (Passport and hashed passwords).
- Admin role: only admins manage courses, subscribers, and the user list. Users can view and edit their own profile.
- Form validation with clear flash messages for success and errors.
- JSON API (`/api/courses`) with token login (JWT) and a pop-up where logged-in users can join classes.
- Real-time chat with socket.io: messages are saved, the last 10 load on entry, and an animated nav link shows chat activity on any page.
- EJS templates with a reusable layout, static files, and a custom 404/500 error page.
- Responsive navigation and styling.

## 🛠️ Technologies

- **Node.js & Express.js** – Runtime and web framework.
- **MongoDB & Mongoose** – Database and data models.
- **EJS & express-ejs-layouts** – Templating and layouts.
- **Passport (passport-local-mongoose)** – Authentication.
- **express-session, connect-flash, cookie-parser** – Sessions and flash messages.
- **express-validator** – Input validation.
- **jsonwebtoken** – API token login.
- **socket.io** – Real-time chat.
- **HTML5, CSS3 & JavaScript** – Structure, styling, and client-side code.
- **Git & GitHub** – Version control, one branch and pull request per lesson.

## 📦 Installation

You need [Node.js](https://nodejs.org/) and a running [MongoDB](https://www.mongodb.com/) server on `127.0.0.1:27017`.

1. Clone the repository:

   ```bash
   git clone https://github.com/Labadi05/confetti_cuisine-1.git
   ```

2. Navigate to the project directory:

   ```bash
   cd confetti_cuisine-1
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start MongoDB, then start the application:

   ```bash
   npm start
   ```

5. Open your browser and visit:

   ```text
   http://localhost:3000
   ```

### Optional settings

For local development the app uses built-in fallback secrets. Before deploying, set your own:

- `SESSION_SECRET` – secret used to sign session cookies.
- `JWT_SECRET` – secret used to sign API tokens.
- `PORT` – port to listen on (default `3000`).

### Making a user an admin

Register an account at `/users/new`, then run:

```bash
node scripts/makeAdmin.js user@example.com
```

## 🗺️ Development Roadmap

The project is being enhanced progressively:

- [x] Convert the application to Express.js.
- [x] Set up EJS views and reusable layouts.
- [x] Create home, courses, and subscribe pages.
- [x] Implement subscriber form submission.
- [x] Add custom error handling.
- [x] Install and configure MongoDB.
- [x] Integrate Mongoose.
- [x] Create database models.
- [x] Add subscriber management.
- [x] Implement CRUD functionality.
- [x] Add user authentication.
- [x] Add validation and security improvements.
- [x] Build a JSON API with token login and a join-class pop-up.
- [x] Add real-time chat with saved messages and a nav notification.
- [ ] Write and run application tests.
- [ ] Prepare and deploy the application.

## 📚 Learning Journey

This project is developed as a practical learning journey through backend web development, applying concepts progressively.
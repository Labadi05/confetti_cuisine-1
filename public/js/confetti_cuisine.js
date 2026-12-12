document.addEventListener("DOMContentLoaded", () => {
  const button = document.getElementById("modal-button");
  const dialog = document.getElementById("courses-dialog");
  const body = document.getElementById("courses-dialog-body");

  if (!button || !dialog || !body) return;

  button.addEventListener("click", async () => {
    body.textContent = "Loading…";
    dialog.showModal();

    try {
      // The API route from 26.2
      const response = await fetch("/courses?format=json");
      if (!response.ok) throw new Error(`Request failed (${response.status})`);

      const courses = await response.json();
      body.textContent = "";

      if (!courses.length) {
        body.textContent = "No courses yet.";
        return;
      }

      courses.forEach(course => {
        const item = document.createElement("div");
        item.className = "course-item";

        const title = document.createElement("a");
        title.href = `/courses/${course._id}`;
        title.className = "course-title";
        title.textContent = course.title;

        const description = document.createElement("p");
        description.className = "course-description";
        description.textContent = course.description;

        item.append(title, description);
        body.append(item);
      });
    } catch (error) {
      console.log(error);
      body.textContent = "Sorry, we couldn't load the courses. Please try again.";
    }
  });

  // Clicking the dark area outside the box closes it too
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
});
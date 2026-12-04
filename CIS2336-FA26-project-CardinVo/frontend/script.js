function closeMenu() {
  var menu = document.getElementById("menu");
  var button = document.getElementById("menu-button");

  menu.className = "";
  button.innerText = "Menu";
  button.setAttribute("aria-expanded", "false");
}

function toggleMenu() {
  var menu = document.getElementById("menu");
  var button = document.getElementById("menu-button");

  if (menu.className === "open") {
    closeMenu();
  } else {
    menu.className = "open";
    button.innerText = "Close";
    button.setAttribute("aria-expanded", "true");
  }
}

function toggleAnswer(button) {
  var answer = button.nextElementSibling;

  if (answer.style.display === "block") {
    answer.style.display = "none";
    button.className = "question";
    button.setAttribute("aria-expanded", "false");
  } else {
    answer.style.display = "block";
    button.className = "question open-question";
    button.setAttribute("aria-expanded", "true");
  }
}

function getToday() {
  var today = new Date();
  var month = today.getMonth() + 1;
  var day = today.getDate();

  if (month < 10) {
    month = "0" + month;
  }
  if (day < 10) {
    day = "0" + day;
  }
  return today.getFullYear() + "-" + month + "-" + day;
}

function setDateLimits() {
  document.getElementById("date").min = getToday();
}

function setError(id, message) {
  var field = document.getElementById(id);
  var error = document.getElementById(id + "-error");

  error.innerText = message;

  if (message === "") {
    field.className = "";
    field.setAttribute("aria-invalid", "false");
    return true;
  }

  field.className = "invalid";
  field.setAttribute("aria-invalid", "true");
  return false;
}

function validateName() {
  var name = document.getElementById("name").value.trim();

  if (name.length < 2) {
    return setError("name", "Enter your full name.");
  }
  return setError("name", "");
}

function validateEmail() {
  var email = document.getElementById("email").value.trim().toLowerCase();

  if (email === "") {
    return setError("email", "Enter your UH email.");
  }
  if (!email.endsWith("@uh.edu") && !email.endsWith("@cougarnet.uh.edu")) {
    return setError("email", "Use your UH email, like name@uh.edu.");
  }
  return setError("email", "");
}

function validateRoom() {
  if (document.getElementById("room").value === "") {
    return setError("room", "Choose a room.");
  }
  return setError("room", "");
}

function updateTimeSlots() {
  var date = document.getElementById("date").value;
  var time = document.getElementById("time");
  var now = new Date();
  var left = 0;
  var noneLeft = "No times are left today. Choose another date.";

  for (var i = 1; i < time.options.length; i++) {
    var hour = Number(time.options[i].value.split(":")[0]);

    if (date === getToday() && hour <= now.getHours()) {
      time.options[i].disabled = true;
    } else {
      time.options[i].disabled = false;
      left = left + 1;
    }
  }

  if (time.value !== "" && time.options[time.selectedIndex].disabled) {
    time.value = "";
    setError("time", "That time has already passed. Choose a later time.");
  }

  if (left === 0) {
    setError("time", noneLeft);
  } else if (document.getElementById("time-error").innerText === noneLeft) {
    setError("time", "");
  }
}

function validateDate() {
  var date = document.getElementById("date").value;

  updateTimeSlots();

  if (date === "") {
    return setError("date", "Choose a date.");
  }
  if (date < getToday()) {
    return setError("date", "Choose today or a future date.");
  }
  return setError("date", "");
}

function validateTime() {
  if (document.getElementById("time").value === "") {
    return setError("time", "Choose a time.");
  }
  return setError("time", "");
}

function submitForm() {
  var ids = ["name", "email", "room", "date", "time"];
  var results = [validateName(), validateEmail(), validateRoom(), validateDate(), validateTime()];
  var message = document.getElementById("form-message");

  message.style.display = "none";

  for (var i = 0; i < results.length; i++) {
    if (results[i] === false) {
      document.getElementById(ids[i]).focus();
      return false;
    }
  }

  var room = document.getElementById("room").value;
  var time = document.getElementById("time");
  var timeText = time.options[time.selectedIndex].text;
  var date = new Date(document.getElementById("date").value + "T00:00:00");
  var dateText = date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  message.innerText = room + " on " + dateText + ", " + timeText + ", passed all checks. Room availability will be checked when the server is connected.";
  message.style.display = "block";
  message.scrollIntoView({ behavior: "smooth", block: "nearest" });
  return false;
}

function watchField(id, validator) {
  var field = document.getElementById(id);

  field.addEventListener("input", function () {
    if (field.className === "invalid") {
      validator();
    }
  });
}

function setupPage() {
  var menuButton = document.getElementById("menu-button");
  var questions = document.querySelectorAll(".question");
  var form = document.getElementById("booking-form");

  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-controls", "menu");

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeMenu();
    }
  });

  document.addEventListener("click", function (event) {
    if (!document.querySelector("header").contains(event.target)) {
      closeMenu();
    }
  });

  for (var i = 0; i < questions.length; i++) {
    questions[i].setAttribute("aria-expanded", "false");
  }

  if (form) {
    var fieldIds = ["name", "email", "room", "date", "time"];
    var message = document.getElementById("form-message");

    for (var j = 0; j < fieldIds.length; j++) {
      document.getElementById(fieldIds[j]).setAttribute("aria-describedby", fieldIds[j] + "-error");
      document.getElementById(fieldIds[j] + "-error").setAttribute("aria-live", "polite");
    }

    message.setAttribute("aria-live", "polite");

    watchField("name", validateName);
    watchField("email", validateEmail);
    watchField("room", validateRoom);
    watchField("date", validateDate);
    watchField("time", validateTime);

    form.addEventListener("input", function () {
      message.style.display = "none";
    });
  }
}

document.addEventListener("DOMContentLoaded", setupPage);
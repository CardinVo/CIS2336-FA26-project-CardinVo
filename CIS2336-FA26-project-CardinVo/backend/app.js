var express = require("express");
var path = require("path");

var app = express();
var rooms = ["Room 101", "Room 102", "Room 103", "Room 104", "Room 105"];
var times = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"];
var bookings = {};
var count = 1000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "frontend")));

app.get("/api/availability", function (req, res) {
  var bookedTimes = [];

  for (var i = 0; i < times.length; i++) {
    if (bookings[req.query.room + "|" + req.query.date + "|" + times[i]]) {
      bookedTimes.push(times[i]);
    }
  }

  res.json({ room: req.query.room, date: req.query.date, bookedTimes: bookedTimes });
});

app.post("/api/book", function (req, res) {
  var body = req.body || {};
  var name = String(body.name || "").trim();
  var email = String(body.email || "").trim().toLowerCase();
  var room = String(body.room || "");
  var date = String(body.date || "");
  var time = String(body.time || "");
  var day = new Date(date);
  var today = new Date().toLocaleDateString("en-CA");
  var hour = new Date().getHours();
  var errors = {};

  if (name.length < 2) {
    errors.name = "Enter your full name.";
  }
  if (!/^[^\s@]+@(cougarnet\.)?uh\.edu$/.test(email)) {
    errors.email = "Use your UH email, like name@uh.edu.";
  }
  if (rooms.indexOf(room) === -1) {
    errors.room = "Choose one of the five rooms.";
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(day) || day.toISOString().slice(0, 10) !== date) {
    errors.date = "Choose a real date.";
  } else if (date < today) {
    errors.date = "Choose today or a future date.";
  }
  if (times.indexOf(time) === -1) {
    errors.time = "Choose a time between 8:00 AM and 8:00 PM.";
  } else if (date === today && Number(time.slice(0, 2)) <= hour) {
    errors.time = "That time has already passed. Choose a later time.";
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: "Please fix the fields marked in red.", errors: errors });
  }

  var key = room + "|" + date + "|" + time;

  if (bookings[key]) {
    return res.status(409).json({ message: room + " is already booked on " + date + " at " + time + ". Please choose another time or room." });
  }

  count = count + 1;
  bookings[key] = { name: name, email: email };

  res.status(201).json({ message: "Thanks, " + name + "! " + room + " is booked on " + date + " at " + time + ". Your confirmation number is CONF-" + count + "." });
});

app.listen(3000, function () {
  console.log("Server running at http://localhost:3000");
});
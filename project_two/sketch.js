// Data Visualization Project 2 - Weather Forecast

// API
const LAT = 37.688;
const LON = -122.0808;
const POINTS_URL = `https://api.weather.gov/points/${LAT},${LON}`;

// setting variables
// living room image
let livingroom;

// weather variables
let temperature = "--";
let windSpeed = 0;
let windDirection = "--";
let forecastText = "Loading...";
let rainChance = 0;

// arrays for animating the weather outside the window
let leaves = [];
let raindrops = [];
let leafColors = ["#3f7f35", "#6f9e3b", "#d9b63b", "#e58b32"];

// click state
let tvIsOn = false;
let windowIsOpen = false;

// screen and window sizes
let tvX = 684;
let tvY = 102;
let tvW = 666;
let tvH = 422;
let windowX = 110;
let windowY = 105;
let windowW = 420;
let windowH = 350;

// preload the living room image
function preload() {
  livingroom = loadImage("livingroom.png");
}

function setup() {
  createCanvas(1472, 1024);

  // leaves will be drawn within the window frame, so they need to be created within the window's dimensions
  for (let i = 0; i < 15; i++) {
    leaves.push({
      x: random(windowX + 8, windowX + windowW - 8),
      y: random(windowY + 8, windowY + windowH - 8),
      size: random(8, 16),
      speed: random(1, 3),
      color: random(leafColors)
    });
  }

  // raindrops will be drawn within the window frame, so they need to be created within the window's dimensions
  for (let i = 0; i < 60; i++) {
    raindrops.push({
      x: random(windowX + 8, windowX + windowW - 8),
      y: random(windowY + 8, windowY + windowH - 8),
      speed: random(4, 8),
      len: random(10, 18)
    });
  }

  // calling the getWeather function to fetch the weather data
  getWeather();

  let canvas = createCanvas(1472, 1024);
  canvas.parent("project");
}

function draw() {
  background(220);

  // living room image
  image(livingroom, 0, 0, width, height);

  // window on the side of the room
  drawWindow();

  // digital clock above TV
  drawClock();

  // weather dashboard inside TV
  drawTVWeather();

  // show the hand cursor when something can be clicked
  // https://p5js.org/reference/p5/cursor/
  if (mouseX > tvX && mouseX < tvX + tvW &&
      mouseY > tvY && mouseY < tvY + tvH) {
    cursor(HAND);
  } else if (mouseX > windowX && mouseX < windowX + windowW &&
      mouseY > windowY && mouseY < windowY + windowH) {
    cursor(HAND);
  } else {
    cursor(ARROW);
  }
}

// opens the TV or window when clicked
function mousePressed() {
  if (mouseX > tvX && mouseX < tvX + tvW &&
      mouseY > tvY && mouseY < tvY + tvH) {
    tvIsOn = !tvIsOn;
  } else if (mouseX > windowX && mouseX < windowX + windowW &&
      mouseY > windowY && mouseY < windowY + windowH) {
    windowIsOpen = !windowIsOpen;
  }
}

// fetches the weather data from the API
// I needed help to fetch the weather data from the API, so I asked ChatGPT to help me write this function:
async function getWeather() {
  try {
    let pointsData = await fetch(POINTS_URL, {
      headers: {
        Accept: "application/geo+json"
      }
    });
    let pointsJson = await pointsData.json();

    let hourlyURL = pointsJson.properties.forecastHourly;

    let forecastData = await fetch(hourlyURL, {
      headers: {
        Accept: "application/geo+json"
      }
    });

    let forecastJson = await forecastData.json();

    // https://api.weather.gov/gridpoints/MTR/96,99/forecast/hourly
    // API to get the hourly forecast, and use the first period in the array to get the current weather conditions
    let now = forecastJson.properties.periods[0];

    temperature = now.temperature + "°" + now.temperatureUnit;
    windSpeed = getWindNumber(now.windSpeed);
    windDirection = now.windDirection;
    forecastText = now.shortForecast;
    rainChance = now.probabilityOfPrecipitation.value || 0;

  } catch (error) {
    console.log("Weather error:", error);
    forecastText = "Could not load weather";
  }
}

// helper function to extract the wind speed number from the API's windSpeed string
// I asked ChatGPT to help me grab the wind speed number from the API's windSpeed string:
function getWindNumber(windText) {
  let num = parseInt(windText);
  if (isNaN(num)) {
    return 0;
  }
  return num;
}

// draws the weather dashboard inside the TV
function drawTVWeather() {
  if (tvIsOn) {
    fill(180, 220, 245);
    noStroke();
    rect(tvX, tvY, tvW, tvH);

    fill(20);
    textAlign(LEFT);
    textStyle(BOLD);
    textSize(28);
    text("Weather News", tvX + 28, tvY + 42);

    textStyle(NORMAL);
    textSize(18);
    // https://www.w3schools.com/jsref/jsref_tolocaledatestring.asp
    text("Date: " + new Date().toLocaleDateString(), tvX + 28, tvY + 72);

    textSize(22);
    text("Temperature: " + temperature, tvX + 28, tvY + 125);
    text("Wind Speed: " + windSpeed + " mph", tvX + 28, tvY + 175);
    text("Wind Direction: " + windDirection, tvX + 28, tvY + 225);
    text("Rain Chance: " + rainChance + "%", tvX + 28, tvY + 275);

    textSize(20);
    textStyle(BOLD);
    text("Forecast:", tvX + 28, tvY + 340);

    textStyle(NORMAL);
    textSize(18);
    text(forecastText, tvX + 28, tvY + 355, tvW - 56, 55);

  } else {
    // when the TV is off, shows a message to "click here"
    fill(20);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(24);
    text("Click here", tvX + tvW / 2, tvY + tvH / 2);
  }
}

// function for the digital clock
function drawClock() {
  // https://www.w3schools.com/js/js_dates.asp
  let now = new Date();

  // https://www.w3schools.com/jsref/jsref_gethours.asp
  let hours = now.getHours();
  //https://p5js.org/reference/p5/nf/
  let minutes = nf(now.getMinutes(), 2, 0);
  let seconds = nf(now.getSeconds(), 2, 0);

  let ampm = "AM";
  if (hours >= 12) {
    ampm = "PM";
  }

  // I asksed ChatGPT to help me convert the 24-hour format to 12-hour format, and it gave me this code:
  let displayHour = hours % 12;
  if (displayHour === 0) {
    displayHour = 12;
  }

  let timeString = displayHour + ":" + minutes + ":" + seconds + " " + ampm;

  // clock above TV
  fill(25);
  rect(860, 15, 280, 45, 8);

  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(24);
  textStyle(BOLD);
  text(timeString, 1000, 38);
}

// function to get the current hour for the sky color and sun/moon position
function hourNow() {
  let now = new Date();
  return now.getHours();
}

// function to draw the window and the weather outside
function drawWindow() {
  let hour = hourNow();

  if (windowIsOpen) {
    // change the sky color based on the time of day
    if (hour >= 6 && hour < 12) {
      fill(180, 220, 255);
    } else if (hour >= 12 && hour < 18) {
      fill(135, 206, 235);
    } else if (hour >= 18 && hour < 20) {
      fill(255, 180, 120);
    } else {
      fill(30, 40, 90);
    }

    // sky
    noStroke();
    rect(windowX, windowY, windowW, windowH);

    // draw the sun or moon based on the time of day
    if (hour >= 6 && hour < 18) {
      fill(255, 220, 80);
      ellipse(windowX + 330, windowY + 80, 60, 60);
    } else {
      fill(240);
      ellipse(windowX + 330, windowY + 80, 50, 50);
    }

    // leaves
    drawLeaves(windowX, windowY, windowW, windowH);

    // rain
    if (rainChance >= 15) {
      drawRain(windowX, windowY, windowW, windowH);
    }

    fill(20);
    textAlign(LEFT);
    textStyle(NORMAL);
    textSize(13);
  } else {
    fill(135, 190, 220);
    noStroke();
    rect(windowX, windowY, windowW, windowH);

    // the gray tint makes the window seem like it's closed
    fill(75, 85, 95, 150);
    rect(windowX, windowY, windowW, windowH);

  // when the window is closed, shows a message to "click here"
    fill(20);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(14);
    text("Click here",
      windowX + windowW * 0.75, windowY + windowH * 0.25);
  }

  // window frame
  stroke(110, 75, 50);
  strokeWeight(6);
  noFill();
  rect(windowX, windowY, windowW, windowH);
  line(windowX + windowW / 2, windowY, windowX + windowW / 2, windowY + windowH);
  line(windowX, windowY + windowH / 2, windowX + windowW, windowY + windowH / 2);
}

// I also asked ChatGPT to help me finish the functions for leaves and rain, and it gave me these code:
// function to draw the leaves outside the window
function drawLeaves(wx, wy, ww, wh) {
  noStroke();

  for (let i = 0; i < leaves.length; i++) {
    let leaf = leaves[i];

    // move leaves around outside the window
    leaf.x += leaf.speed + windSpeed * 0.15;
    leaf.y += random(-1, 1);

    if (leaf.x > wx + ww - 10 ||
        leaf.y < wy + 10 || leaf.y > wy + wh - 10) {
      leaf.x = wx + 10;
      leaf.y = random(wy + 10, wy + wh - 10);
    }

    fill(leaf.color);
    ellipse(leaf.x, leaf.y, leaf.size, leaf.size / 2);
  }
}

function drawRain(wx, wy, ww, wh) {
  stroke(180, 220, 255);
  strokeWeight(2);

  for (let i = 0; i < raindrops.length; i++) {
    let r = raindrops[i];

    r.y += r.speed;
    r.x += -1;

    if (r.y + r.len > wy + wh - 8 || r.x < wx + 8) {
      r.y = wy + 8;
      r.x = random(wx + 8, wx + ww - 8);
    }

    line(r.x, r.y, r.x - 3, r.y + r.len);
  }
}
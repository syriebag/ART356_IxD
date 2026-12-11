// INVOLVE – p5.js mobile prototype (390x844). Screens: login, signup, main, saved, search, post, register (+ popup)

const W = 390,
  H = 844,
  OR = "#CA4100",
  CREAM = "#F3F9D2",
  SAGE = "#90AC76",
  DK = "#323C29",
  GR = "#777",
  LN = "#dcdcd0";

const EV = [
  {
    org: "Tri-City Ecology Center",
    title: "Central Park",
    loc: "Fremont, CA",
    date: "October 23, 2025",
    day: "Thursday",
    im: "park",
    logo: true,
    up: true,
    near: true,
    addr: "40000 Paseo Padre Pkwy, Fremont, CA 94538",
    time: "10:00AM to 12:00PM",
    desc:
      "Picking up trash around the park and neighborhood with provided tools from the organization.",
    about:
      "Founded in 1971, the Tri-City Ecology Center (TCEC) is your local leader in advocating sound environmental policies that preserve and ...",
  },

  {
    org: "Save the Bay",
    title: "Niles Beach",
    loc: "Fremont, CA",
    date: "November 08, 2025",
    day: "Saturday",
    im: "beach",
    up: true,
    near: false,
    addr: "Niles Blvd, Fremont, CA 94536",
    time: "9:00AM to 11:00AM",
    desc:
      "Shoreline cleanup. Gloves and bags are provided; bring water and sun protection.",
    about:
      "Save the Bay works to protect and restore San Francisco Bay for the benefit of people and wildlife.",
  },{
    org: "City of Fremont",
    title: "Disaster Relief",
    loc: "Fremont, CA",
    date: "December 28, 2025",
    day: "Sunday",
    im: "disaster",
    up: true,
    near: false,
    addr: "Lincoln St, Fremont, CA 94536",
    time: "8:00AM to 12:00AM",
    desc:
      "Volunteers will assist with distributing supplies, providing support to affected individuals, and helping with recovery efforts.",
    about:
      "Disaster Relief works to provide aid and support to communities affected by current natural disaster and other emergencies. We are looking for volunteers to help with our upcoming relief efforts.",
  },
];

const PINS = [
  { x: 143, y: 325, e: 0 },
  { x: 34, y: 204, e: 1 },
  { x: 300, y: 170, e: 2 }
];

const FIELDS = {
  // [id, placeholder, y, type]
  signup: [
    ["name", "Full Name", 230, "text"],
    ["email", "Email", 295, "text"],
    ["pass", "Password", 360, "password"],
    ["pass2", "Confirm Password", 425, "password"],
  ],
  register: [
    ["first", "First Name", 357],
    ["last", "Last Name", 430],
    ["remail", "Email", 503, "email"],
    ["contact", "Phone Number", 577, "tel"],
    ["dob", "", 650, "date"],
  ],
  search: [["q", "Search events", 88]],
};

let img = {},
  screen = "login",
  from = "main",
  sel = 0,
  mapSel = null,
  filter = "All",
  saved = new Set(),
  moreTab = null,
  popup = false;

let hits = [],
  oy = 0,
  sc = 0,
  scMax = 0,
  drag = null,
  inputs = {};

function preload() {
  [
    "logo.png",
    "park.jpg",
    "beach.jpg",
    "tcec.png",
    "google.svg",
    "apple.svg",
    "facebook.svg",
    "disaster.jpg",
    "badge1.webp",
    "badge2.png",
    "badge3.png",
  ].forEach((f) => (img[f.split(".")[0]] = loadImage("assets/" + f)));
}

function setup() {
  createCanvas(W, H);
  textFont("M PLUS Rounded 1c");
  history.replaceState({ involve: true, screen }, "");
  window.addEventListener("popstate", (event) => {
    if (event.state && event.state.involve) {
      screen = event.state.screen;
      popup = false;
      sc = 0;
    }
  });
  for (const s in FIELDS)
    for (const [id, ph, y, type] of FIELDS[s]) {
      const el = createInput("", type || "text");
      el.addClass("fld");
      el.attribute("placeholder", ph);
      if (id === "q") el.addClass("bare");
      if (s === "register") el.attribute("required", "");
      if (id === "contact") {
        el.attribute("title", "Enter a phone number with 7 to 15 digits.");
        el.elt.addEventListener("input", () => el.elt.setCustomValidity(""));
      }
      if (id === "dob") {
        el.attribute("aria-label", "Date of birth");
        el.attribute("title", "Type your birthday or choose it from the calendar.");
        el.attribute("autocomplete", "bday");
        const now = new Date();
        el.attribute(
          "max",
          `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
        );
        el.elt.addEventListener("input", () => el.elt.setCustomValidity(""));
      }
      if (id === "q") {
        el.elt.addEventListener("focus", () => {
          el.elt.placeholder = "";
        });
        el.elt.addEventListener("blur", () => {
          if (!el.value()) el.elt.placeholder = ph;
        });
      }
      inputs[id] = { el, y, s };
    }

}

function draw() {
  hits = [];
  oy = 0;
  background(255);
  ({
    login,
    signup,
    main: list,
    saved: list,
    search,
    post,
    register,
    profile,
    more,
  }[screen]());
  if (["main", "saved", "search", "profile", "more"].includes(screen)) tabs();
  if (popup) modal();
  place();
}

function go(s, replace = false) {
  if (s === "post") from = screen;
  screen = s;
  sc = 0;
  const state = { involve: true, screen };
  if (replace) history.replaceState(state, "");
  else history.pushState(state, "");
}

function goBack(fallback) {
  if (history.state && history.state.involve) history.back();
  else go(fallback, true);
}

function place() {
  // overlay real HTML inputs on the canvas
  const r = document.querySelector("canvas").getBoundingClientRect(),
    k = r.width / W;
  for (const id in inputs) {
    const { el, y, s } = inputs[id],
      on = s === screen && !popup,
      q = id === "q";
    el.style("display", on ? "block" : "none");
    if (!on) continue;
    el.position(r.left + (q ? 62 : 44) * k, r.top + (q ? y - 2 : y) * k);
    el.size((q ? 250 : 302) * k, (q ? 28 : 49) * k);
    el.style("font-size", 14 * k + "px");
  }
}

// ---------- helpers ----------
function btn(x, y, w, h, fn) {
  hits.push({ x, y: y - oy, w, h, fn });
}

function T(s, x, y, sz = 12, c = DK, b = false, al = LEFT) {
  noStroke();
  fill(c);
  textAlign(al, TOP);
  textSize(sz);
  textStyle(b ? BOLD : NORMAL);
  text(s, x, y);
  textStyle(NORMAL);
}

function pill(t, x, y, w, h, bg, fg, fn, st) {
  bg ? fill(bg) : noFill();
  st ? (stroke(st), strokeWeight(1)) : noStroke();
  rect(x, y, w, h, h / 2);
  noStroke();
  fill(fg);
  textAlign(CENTER, CENTER);
  textSize(15);
  text(t, x + w / 2, y + h / 2 + 1);
  if (fn) btn(x, y, w, h, fn);
}

function shadow(on) {
  const c = drawingContext;
  c.shadowColor = "rgba(0,0,0,.18)";
  c.shadowBlur = on ? 12 : 0;
  c.shadowOffsetY = on ? 2 : 0;
}

function cover(im, x, y, w, h, r = 0) {
  // draw image cropped to fill a rounded rect
  const s = max(w / im.width, h / im.height),
    dw = im.width * s,
    dh = im.height * s,
    c = drawingContext;
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.clip();
  image(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  c.restore();
}

function wrap(s, w, sz) {
  textSize(sz);
  let o = [],
    l = "";
  for (const wd of s.split(" ")) {
    if (textWidth(l + wd) > w) {
      o.push(l.trim());
      l = "";
    }
    l += wd + " ";
  }
  o.push(l.trim());
  return o.join("\n");
}

function status(c = DK) {
  T("9:41", 34, 20, 14, c, true);
  noFill();
  stroke(c);
  strokeWeight(1);
  rect(W - 56, 24, 22, 11, 3);
  noStroke();
  fill(c);
  rect(W - 54, 26, 18, 7, 2);
  rect(W - 82, 30, 3, 5);
  rect(W - 77, 27, 3, 8);
  rect(W - 72, 24, 3, 11);
  rect(W - 60, 27, 2, 5);
}

function bookmark(x, y, on, col, fn) {
  on ? (fill(OR), stroke(OR)) : (noFill(), stroke(col));
  strokeWeight(2);
  strokeJoin(ROUND);
  beginShape();
  vertex(x, y);
  vertex(x + 15, y);
  vertex(x + 15, y + 22);
  vertex(x + 7.5, y + 15);
  vertex(x, y + 22);
  endShape(CLOSE);
  if (fn) btn(x - 12, y - 10, 40, 42, fn);
}

function toggleSave(i) {
  saved.has(i) ? saved.delete(i) : saved.add(i);
}

// ---------- login / signup ----------
function iconBtn(label, y, kind, fn) {
  fill(255);
  noStroke();
  shadow(true);
  rect(45, y, 300, 56, 28);
  shadow(false);
  const cx = 82,
    cy = y + 28;
  if (kind === "g") {
    image(img.google, cx - 11, cy - 11, 22, 22);
  }
  if (kind === "a") image(img.apple, cx - 11, cy - 11, 22, 22);
  if (kind === "f") image(img.facebook, cx - 11, cy - 11, 22, 22);
  T(label, 200, y + 19, 15, DK, false, CENTER);
  btn(45, y, 300, 56, fn);
}

function login() {
  const g = drawingContext.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, CREAM);
  g.addColorStop(1, "#C3D49F");
  drawingContext.fillStyle = g;
  rect(0, 0, W, H);
  status();
  image(img.logo, 43, 170, 304, 64);
  T("Let’s sign you in", W / 2, 296, 22, DK, true, CENTER);
  T(
    "Get involved in your community through\navailable volunteer events nearby.",
    W / 2,
    334,
    11,
    DK,
    false,
    CENTER
  );
  iconBtn("Login with Google", 395, "g", () => go("main"));
  iconBtn("Login with Apple", 474, "a", () => go("main"));
  iconBtn("Login with Facebook", 553, "f", () => go("main"));
  T("Or", W / 2, 633, 11, DK, false, CENTER);
  pill("Login with Email", 45, 664, 300, 56, OR, 255, () => go("main"));
  textSize(12);
  const a = "Don’t have an account? ",
    b = "Create an Account",
    x0 = W / 2 - (textWidth(a) + textWidth(b)) / 2;
  T(a, x0, 750, 12, DK);
  T(b, x0 + textWidth(a), 750, 12, OR);
  btn(x0 + textWidth(a), 742, textWidth(b), 28, () => go("signup"));
}

function signup() {
  status();
  image(img.logo, 70, 100, 250, 52);
  pill("Sign Up", 135, 505, 120, 48, OR, 255, () => go("main"));
  textSize(12);
  const prompt = "Already have an account? ",
    loginText = "Login",
    x = W / 2 - (textWidth(prompt) + textWidth(loginText)) / 2;
  T(prompt, x, 580, 12, GR);
  T(loginText, x + textWidth(prompt), 580, 12, OR);
  btn(x + textWidth(prompt), 570, textWidth(loginText), 30, () => go("login"));
}

// ---------- events list (Home / Saved) ----------
function list() {
  const L = EV.map((e, i) => i).filter((i) =>
    screen === "saved"
      ? saved.has(i)
      : filter === "All" || EV[i][filter === "Upcoming" ? "up" : "near"]
  );
  scMax = max(0, 214 + L.length * 318 - 742);
  push();
  translate(0, -sc);
  oy = sc;
  L.forEach((i, n) => {
    const e = EV[i],
      y = 214 + n * 318;
    fill(255);
    stroke(LN);
    strokeWeight(1);
    shadow(true);
    rect(18, y, 354, 293, 14);
    shadow(false);
    cover(img[e.im], 19, y + 1, 352, 188, [13, 13, 0, 0]);
    bookmark(342, y + 14, saved.has(i), "#fff");
    btn(320, y, 52, 60, () => toggleSave(i));
    T("Organized by " + e.org, 32, y + 204, 10, DK, true);
    T(e.title, 32, y + 224, 17, DK, true);
    T(e.loc + "\n" + e.date, 32, y + 252, 10, GR);
    btn(18, y, 300, 293, () => {
      sel = i;
      go("post");
    });
  });
  pop();
  oy = 0;
  noStroke();
  fill(255);
  rect(0, 0, W, 200);
  status();
  btn(0, 0, W, 200, () => {});
  T(screen === "saved" ? "Saved" : "Events", 24, 90, 26, DK, true);
  if (screen === "main")
    [
      ["All", 24, 50],
      ["Upcoming", 91, 111],
      ["Nearby", 217, 88],
    ].forEach(([f, x, w]) =>
      f === filter
        ? pill(f, x, 142, w, 39, OR, 255, () => (filter = f))
        : pill(f, x, 142, w, 39, null, GR, () => (filter = f), "#bbb")
    );
  if (!L.length)
    T(
      "No saved events yet.\nTap the bookmark on an event to save it.",
      W / 2,
      330,
      14,
      GR,
      false,
      CENTER
    );
}

function tabs() {
  fill(255);
  stroke(LN);
  strokeWeight(1);
  rect(-1, H - 102, W + 2, 110);
  noStroke();
  [
    ["Search", "search", 53],
    ["Saved", "saved", 125],
    ["Home", "main", 195],
    ["Profile", "profile", 266],
    ["More", "more", 336],
  ].forEach(([l, s, x], i) => {
    const active = screen === s,
      c = active ? OR : "#777",
      y = H - 72;
    noStroke();
    stroke(c);
    strokeWeight(2);
    if (i === 0) {
      active ? (fill(c), noStroke()) : (noFill(), stroke(c));
      circle(x - 2, y - 2, 15);
      stroke(c);
      strokeWeight(2);
      line(x + 4, y + 5, x + 10, y + 11);
    }
    if (i === 1) bookmark(x - 8, y - 12, active, c);
    if (i === 2) {
      if (active) {
        fill(c);
        noStroke();
        beginShape();
        vertex(x - 14, y);
        vertex(x, y - 14);
        vertex(x + 14, y);
        vertex(x + 9, y);
        vertex(x + 9, y + 12);
        vertex(x - 9, y + 12);
        vertex(x - 9, y);
        endShape(CLOSE);
        fill(255);
        rect(x - 2, y + 4, 4, 8);
      } else {
        noFill();
        stroke(c);
        strokeWeight(2);
        strokeJoin(ROUND);
        beginShape();
        vertex(x - 14, y);
        vertex(x, y - 14);
        vertex(x + 14, y);
        vertex(x + 9, y);
        vertex(x + 9, y + 12);
        vertex(x + 4, y + 12);
        vertex(x + 4, y + 2);
        vertex(x - 4, y + 2);
        vertex(x - 4, y + 12);
        vertex(x - 9, y + 12);
        vertex(x - 9, y);
        endShape(CLOSE);
      }
    }
    if (i === 3) {
      active ? (fill(c), noStroke()) : (noFill(), stroke(c));
      circle(x, y - 6, 12);
      if (active) {
        ellipse(x, y + 10, 24, 17);
      } else {
        arc(x, y + 14, 26, 24, PI, TWO_PI);
      }
    }
    if (i === 4) {
      noFill();
      stroke(c);
      line(x - 11, y - 8, x + 11, y - 8);
      line(x - 11, y, x + 11, y);
      line(x - 11, y + 8, x + 11, y + 8);
    }
    T(l, x, H - 50, 10, c, false, CENTER);
    btn(x - 36, H - 95, 72, 90, () => go(s));
  });
}

function stub() {
  status();
  T(screen === "profile" ? "Profile" : "More", 24, 90, 26, DK, true);
  T("Coming soon", W / 2, 380, 14, GR, false, CENTER);
}

function more() {
  const sections = ["Profile Setting", "Friends", "Groups", "History", "Settings"];

  status();
  T("More", 24, 90, 26, DK, true);

  sections.forEach((label, i) => {
    const y = 132 + i * 76,
      iconColor = moreTab === i ? OR : DK;
    if (i < 3) {
      const count = i + 1,
        spacing = count === 1 ? 0 : count === 2 ? 11 : 9,
        scaleFactor = count === 1 ? 1 : 0.65;
      moreTab === i ? (fill(iconColor), noStroke()) : (noFill(), stroke(iconColor));
      strokeWeight(2);
      for (let person = 0; person < count; person++) {
        push();
        translate(52 + (person - (count - 1) / 2) * spacing, y + 38);
        scale(scaleFactor);
        circle(0, -6, 12);
        if (moreTab === i) {
          ellipse(0, 10, 24, 17);
        } else {
          arc(0, 14, 26, 24, PI, TWO_PI);
        }
        pop();
      }
    } else if (i === 3) {
      noFill();
      stroke(iconColor);
      strokeWeight(2);
      circle(52, y + 38, 26);
      line(52, y + 38, 52, y + 29);
      line(52, y + 38, 59, y + 42);
    } else {
      noFill();
      stroke(iconColor);
      strokeWeight(2);
      beginShape();
      for (let point = 0; point < 32; point++) {
        const angle = (point * TWO_PI) / 32,
          radius = [14, 14, 18, 18][point % 4];
        vertex(52 + cos(angle) * radius, y + 38 + sin(angle) * radius);
      }
      endShape(CLOSE);
      circle(52, y + 38, 10);
    }

    T(label, 88, y + 28, 15, DK);
    noFill();
    stroke(GR);
    strokeWeight(2);
    line(348, y + 31, 356, y + 38);
    line(356, y + 38, 348, y + 45);
    if (i < sections.length - 1) {
      stroke(LN);
      strokeWeight(1);
      line(88, y + 75, 366, y + 75);
    }
    btn(24, y, 342, 72, () => {
      moreTab = i;
    });
  });
}

function profile() {
  status();
  T("Profile", 24, 90, 26, DK, true);

  // A simple illustrated avatar keeps the profile picture self-contained.
  push();
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.arc(W / 2, 175, 45, 0, TWO_PI);
  drawingContext.clip();
  noStroke();
  fill("#DCE7C8");
  circle(W / 2, 175, 90);
  fill("#526445");
  ellipse(W / 2, 215, 65, 48);
  fill("#E8B99A");
  rect(W / 2 - 9, 184, 18, 19, 7);
  ellipse(W / 2, 171, 40, 48);
  fill("#44392E");
  ellipse(W / 2, 155, 44, 27);
  ellipse(W / 2 - 17, 166, 12, 24);
  ellipse(W / 2 + 17, 166, 12, 24);
  fill("#323C29");
  circle(W / 2 - 7, 172, 3);
  circle(W / 2 + 7, 172, 3);
  noFill();
  stroke("#B87962");
  strokeWeight(1.5);
  arc(W / 2, 180, 11, 7, 0, PI);
  drawingContext.restore();
  noFill();
  stroke(255);
  strokeWeight(4);
  circle(W / 2, 175, 90);
  pop();

  T("Alex Morgan", W / 2, 230, 20, DK, true, CENTER);
  T("Member since June 2024", W / 2, 258, 11, GR, false, CENTER);

  [24, 202].forEach((x) => {
    fill("#F7F9F1");
    stroke(LN);
    strokeWeight(1);
    rect(x, 292, 164, 96, 14);
  });
  T("9", 106, 315, 27, OR, true, CENTER);
  T("hours volunteered", 106, 352, 11, GR, false, CENTER);
  T("4", 284, 315, 27, OR, true, CENTER);
  T("events joined", 284, 352, 11, GR, false, CENTER);

  T("Awards & Badges", 24, 411, 18, DK, true);
  T("Keep showing up to earn more", 24, 437, 10, GR);

  const awards = [
    ["badge1", "First Volunteer", "Joined your first volunteer event"],
    ["badge2", "Volunteer to 3 events", "Made a difference at three events"],
    ["badge3", "5 hours Volunteer", "Contributed five hours to your community"],
  ];
  awards.forEach(([badge, title, detail], i) => {
    const y = 463 + i * 82;
    fill(255);
    stroke(LN);
    strokeWeight(1);
    rect(24, y, 342, 72, 12);
    image(img[badge], 34, y + 10, 45, 45);
    T(title, 96, y + 13, 12, DK, true);
    T(detail, 96, y + 34, 9, GR);
    T("EARNED", 96, y + 52, 8, SAGE, true);
  });
}

// ---------- search ----------
function search() {
  noStroke();
  fill("#EEF1EC");
  rect(0, 0, W, H);
  fill("#B9DDF0");
  rect(0, 0, 60, 300);
  ellipse(30, 330, 110, 160);
  fill("#CFE5B4");
  ellipse(150, 330, 130, 80);
  ellipse(300, 60, 120, 70);
  ellipse(70, 220, 70, 50);
  stroke(255);
  for (let i = 0; i < 9; i++) {
    strokeWeight(i % 3 ? 3 : 7);
    line(0, 60 + i * 50, W, 20 + i * 62);
    line(60 + i * 45, 0, 20 + i * 55, 440);
  }
  fill(255);
  noStroke();
  shadow(true);
  rect(18, 77, 353, 46, 14);
  shadow(false);
  T("←", 32, 90, 20, DK);
  btn(18, 77, 44, 46, () => goBack("main"));
  PINS.forEach((p) => {
    const on = p.e === mapSel;
    fill(on ? OR : "#222");
    noStroke();
    circle(p.x, p.y, 22);
    triangle(p.x - 8, p.y + 6, p.x + 8, p.y + 6, p.x, p.y + 26);
    fill(255);
    circle(p.x, p.y, 8);
    btn(p.x - 16, p.y - 16, 32, 50, () => {
      mapSel = p.e;
      sel = p.e;
    });
  });
  fill(255);
  shadow(true);
  rect(0, 420, W, 440, [24, 24, 0, 0]);
  shadow(false);
  fill("#ddd");
  rect(W / 2 - 22, 432, 44, 4, 2);
  const order = EV.map((_, i) => i);
  if (mapSel !== null)
    order.sort((a, b) => (a === mapSel ? -1 : b === mapSel ? 1 : a - b));
  order.forEach((i, n) => {
    const e = EV[i],
      y = 462 + n * 141;
    cover(img[e.im], 27, y, 114, 115, 8);
    T("Organized by " + e.org, 158, y + 22, 10, DK, true);
    T(e.title, 158, y + 42, 16, DK, true);
    T(e.loc + "\n" + e.date, 158, y + 70, 10, GR);
    btn(20, y, 350, 115, () => {
      sel = i;
      mapSel = i;
      go("post");
    });
  });
}

// ---------- post ----------
function post() {
  const e = EV[sel];
  cover(img[e.im], 0, 0, W, 374);
  const g = drawingContext.createLinearGradient(0, 0, 0, 100);
  g.addColorStop(0, "rgba(0,0,0,.4)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  drawingContext.fillStyle = g;
  rect(0, 0, W, 100);
  status("#fff");
  T("←  Back", 28, 60, 15, 255, true);
  btn(0, 40, 130, 50, () => goBack(from));
  [0, 1, 2].forEach((i) => {
    fill(i ? 255 : OR);
    noStroke();
    circle(172 + i * 12, 346, 7);
  });
  pill("Get Involve", 21, 398, 106, 32, OR, 255, () => go("register"));
  bookmark(268, 402, saved.has(sel), GR, () => toggleSave(sel));
  noFill();
  stroke(GR);
  strokeWeight(1.5);
  rect(310, 408, 14, 14, 2);
  line(317, 415, 326, 402);
  fill(GR);
  noStroke();
  [0, 1, 2].forEach((i) => circle(346 + i * 6, 414, 3));
  T(e.title, 21, 450, 20, DK, true);
  T(e.addr, 21, 480, 12, DK, true);
  T(e.date + ", " + e.day, 21, 500, 11, GR);
  T(e.time, 21, 520, 12, DK);
  T("What You’ll Do", 21, 562, 13, OR, true);
  T(wrap(e.desc, 330, 12), 21, 588, 12, DK);
  T("…more", 330, 618, 10, GR);
  stroke(LN);
  line(21, 647, 369, 647);
  T("Organization", 21, 668, 11, DK);
  e.logo
    ? cover(img.tcec, 21, 700, 80, 82, 40)
    : (fill(SAGE), circle(61, 741, 80));
  T(e.org, 114, 704, 14, DK, true);
  T(wrap(e.about, 250, 11), 114, 730, 11, GR);
  pill("Learn More", 280, 790, 90, 26, null, GR, null, "#bbb");
}

// ---------- registration + popup ----------
function register() {
  const e = EV[sel];
  status();
  T("←  Back", 28, 90, 15, DK);
  btn(0, 76, 130, 40, () => goBack("post"));
  stroke(LN);
  strokeWeight(1);
  line(42, 137, 348, 137);
  line(42, 307, 348, 307);
  T("Event Details", 42, 152, 10, GR);
  T("Organized by " + e.org, 42, 186, 10, DK, true);
  T(e.title, 42, 204, 17, DK, true);
  T(e.addr + "\n" + e.date + ", " + e.day + "\n" + e.time, 42, 232, 11, DK);
  T("Register", 42, 326, 10, GR);
  T("date of birth", 55, 635, 10, GR);
  pill("Confirm", 129, 732, 132, 48, OR, 255, confirmRegistration);
}

function confirmRegistration() {
  const required = ["first", "last", "remail", "contact", "dob"];
  for (const id of required) {
    const input = inputs[id].el.elt;
    input.setCustomValidity("");
    if (id === "contact") {
      const phone = input.value.trim(),
        digits = phone.replace(/\D/g, "").length;
      if (!/^\+?[0-9\s().-]{7,20}$/.test(phone) || digits < 7 || digits > 15) {
        input.setCustomValidity("Enter a phone number with 7 to 15 digits.");
      }
    }
    if (id === "dob" && input.value) {
      const [year, month, day] = input.value.split("-").map(Number),
        birthday = new Date(year, month - 1, day),
        validDate = birthday.getFullYear() === year
          && birthday.getMonth() === month - 1
          && birthday.getDate() === day;
      if (!validDate) input.setCustomValidity("Enter a valid date of birth.");
      else if (birthday > new Date()) input.setCustomValidity("Date of birth cannot be in the future.");
    }
    if (!input.checkValidity()) {
      input.reportValidity();
      return;
    }
  }
  saved.add(sel);
  popup = true;
}

function modal() {
  noStroke();
  fill(0, 120);
  rect(0, 0, W, H);
  fill(255);
  rect(20, 290, 350, 250, 22);
  image(img.logo, 135, 330, 120, 25);
  T("Thank you for your registration.", W / 2, 395, 12, GR, false, CENTER);
  T("See you there!", W / 2, 420, 30, DK, true, CENTER);
  fill("#888");
  circle(342, 318, 24);
  T("×", 342, 308, 20, 255, false, CENTER);
  hits = [];
  btn(0, 0, W, H, () => {});
  btn(320, 296, 46, 46, closePopup);
}

function closePopup() {
  popup = false;
  for (const k in inputs) inputs[k].el.value("");
  go("main", true);
}

// ---------- input ----------
function mousePressed() {
  drag = { y: mouseY, s: sc, mv: false };
}

function mouseDragged() {
  if (!drag) return;
  if (abs(mouseY - drag.y) > 6) drag.mv = true;
  if (["main", "saved"].includes(screen) && !popup)
    sc = constrain(drag.s + drag.y - mouseY, 0, scMax);
}

function mouseReleased() {
  if (drag && !drag.mv)
    for (let i = hits.length - 1; i >= 0; i--) {
      const h = hits[i];
      if (
        mouseX > h.x &&
        mouseX < h.x + h.w &&
        mouseY > h.y &&
        mouseY < h.y + h.h
      ) {
        h.fn();
        break;
      }
    }
  drag = null;
}

function mouseWheel(e) {
  if (["main", "saved"].includes(screen) && !popup)
    sc = constrain(sc + e.delta, 0, scMax);
}
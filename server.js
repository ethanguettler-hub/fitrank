import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync, createReadStream } from "node:fs";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import crypto from "node:crypto";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const DB_PATH = join(__dirname, "data", "fitrank.json");
const PUBLIC_DIR = join(__dirname, "public");

const habitWeights = {
  strength: 20,
  water: 20,
  nutrition: 20,
  sleep: 20,
  steps: 20
};

function proteinGoal(user) {
  return Math.round(Number(user.weightPounds || user.goals?.proteinGrams || 170));
}

const today = () => new Date().toISOString().slice(0, 10);

function rankFor(score) {
  if (score >= 96) return { name: "Champion", color: "#54f58d", icon: "crown" };
  if (score >= 81) return { name: "Diamond", color: "#6ee7ff", icon: "gem" };
  if (score >= 61) return { name: "Gold", color: "#facc15", icon: "trophy" };
  if (score >= 41) return { name: "Silver", color: "#cbd5e1", icon: "medal" };
  return { name: "Bronze", color: "#d97706", icon: "shield" };
}

function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function editableDates() {
  return [today(), dateOffset(-1)];
}

function isEditableDate(date) {
  return editableDates().includes(date);
}

function weekKey(date) {
  const parsed = new Date(`${date}T12:00:00`);
  const first = new Date(parsed);
  first.setDate(parsed.getDate() - parsed.getDay());
  return first.toISOString().slice(0, 10);
}

function monthKey(date) {
  return date.slice(0, 7);
}

function defaultBodyMetrics(dates) {
  return [
    { id: "body-1", week: weekKey(dates.at(-14) || dates[0]), date: dates.at(-14) || dates[0], heightInches: 70, weightPounds: 188.4, note: "Starting baseline" },
    { id: "body-2", week: weekKey(dates.at(-8) || dates[0]), date: dates.at(-8) || dates[0], heightInches: 70, weightPounds: 186.8, note: "More steps, better hydration" },
    { id: "body-3", week: weekKey(today()), date: today(), heightInches: 70, weightPounds: 185.6, note: "Current check-in" }
  ];
}

function calculateScore(entry, user) {
  const goals = { ...user.goals, proteinGrams: proteinGoal(user) };
  const strengthRatio = Math.min(Number(entry.strengthMinutes || 0) / goals.strengthMinutes, 1);
  const waterRatio = Math.min(Number(entry.waterOunces || 0) / goals.waterOunces, 1);
  const proteinRatio = Math.min(Number(entry.proteinGrams || 0) / goals.proteinGrams, 1);
  const sleepRatio = Math.min(Number(entry.sleepHours || 0) / goals.sleepHours, 1);
  const stepsRatio = Math.min(Number(entry.steps || 0) / goals.steps, 1);
  const strength = Math.round(strengthRatio * habitWeights.strength);
  const water = Math.round(waterRatio * habitWeights.water);
  const nutrition = Math.round(proteinRatio * habitWeights.nutrition);
  const sleep = Math.round(sleepRatio * habitWeights.sleep);
  const steps = Math.round(stepsRatio * habitWeights.steps);
  return Math.min(strength + water + nutrition + sleep + steps, 100);
}

function habitBreakdown(entry, user) {
  const goals = { ...user.goals, proteinGrams: proteinGoal(user) };
  return [
    { key: "strength", label: "Strength", value: Math.round(Math.min((entry.strengthMinutes || 0) / goals.strengthMinutes, 1) * 20), max: 20 },
    { key: "water", label: "Hydration", value: Math.round(Math.min((entry.waterOunces || 0) / goals.waterOunces, 1) * 20), max: 20 },
    { key: "nutrition", label: "Nutrition", value: Math.round(Math.min((entry.proteinGrams || 0) / goals.proteinGrams, 1) * 20), max: 20 },
    { key: "sleep", label: "Sleep", value: Math.round(Math.min((entry.sleepHours || 0) / goals.sleepHours, 1) * 20), max: 20 },
    { key: "steps", label: "Activity", value: Math.round(Math.min((entry.steps || 0) / goals.steps, 1) * 20), max: 20 }
  ];
}

function coachFeedback(user, entries) {
  const recent = entries.slice(-7);
  const goals = user.goals;
  if (!recent.length) return ["Start with one checked habit today. Momentum counts."];

  const averages = {
    water: average(recent.map((entry) => Number(entry.waterOunces || 0))),
    protein: average(recent.map((entry) => Number(entry.proteinGrams || 0))),
    sleep: average(recent.map((entry) => Number(entry.sleepHours || 0))),
    steps: average(recent.map((entry) => Number(entry.steps || 0))),
    strength: average(recent.map((entry) => Number(entry.strengthMinutes || 0)))
  };

  const feedback = [];
  const latest = recent.at(-1);
  if (latest) {
    for (const item of habitBreakdown(latest, user)) {
      if (item.value < 10) {
        feedback.push(`${item.label} scored below 10 today. Make this tomorrow's first small win.`);
      }
    }
  }
  if (averages.sleep < goals.sleepHours * 0.85) feedback.push("You are consistently low on sleep. Aim for 7+ hours to protect recovery.");
  if (averages.water < goals.waterOunces * 0.85) feedback.push("Hydration needs improvement. Front-load water before lunch.");
  if (averages.steps < goals.steps * 0.8) feedback.push("Activity is your easiest win. Add a 15-minute walk after a meal.");
  if (averages.strength < goals.strengthMinutes * 0.65) feedback.push("Strength minutes are lagging. A 45-minute session still earns half-credit and keeps the habit alive.");
  if (averages.protein < proteinGoal(user) * 0.85) feedback.push(`Protein consistency is the weakness detector today. Aim for ${proteinGoal(user)}g based on body weight.`);
  if (!feedback.length) feedback.push("Diamond habits are forming. Keep the streak alive and raise one goal by 5% next week.");
  return feedback;
}

function average(values) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

function seedDatabase() {
  const dates = Array.from({ length: 14 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (13 - index));
    return date.toISOString().slice(0, 10);
  });

  const user = {
    id: "u-ethan",
    name: "Ethan",
    handle: "@ethan",
    avatar: "EG",
    level: 12,
    xp: 2420,
    streak: 7,
    heightInches: 70,
    weightPounds: 185.6,
    goals: { strengthMinutes: 90, waterOunces: 128, proteinGrams: 186, sleepHours: 7.5, steps: 10000 }
  };

  const entries = dates.map((date, index) => ({
    id: `entry-${date}`,
    userId: user.id,
    date,
    lifted: index % 3 !== 0,
    strengthMinutes: [30, 75, 90, 45, 100, 65, 90][index % 7],
    waterOunces: [84, 112, 128, 96, 140, 118, 128][index % 7],
    nutrition: index % 4 !== 1,
    proteinGrams: [145, 170, 188, 132, 176, 160, 190][index % 7],
    sleepHours: [6.1, 7.2, 7.8, 6.6, 8, 7.1, 6.9][index % 7],
    steps: [7200, 9800, 12600, 8300, 11100, 10400, 13750][index % 7],
    challengeBonus: index === 12 ? 8 : 0
  }));

  const competitors = [
    { id: "u-sarah", name: "Sarah", handle: "@sarah", score: 92, rank: "Diamond", streak: 11, xp: 3190 },
    { id: "u-maya", name: "Maya", handle: "@maya", score: 86, rank: "Diamond", streak: 6, xp: 2880 },
    { id: user.id, name: user.name, handle: user.handle, score: 84, rank: "Diamond", streak: user.streak, xp: user.xp },
    { id: "u-jordan", name: "Jordan", handle: "@jordan", score: 75, rank: "Gold", streak: 4, xp: 2260 },
    { id: "u-ryan", name: "Ryan", handle: "@ryan", score: 62, rank: "Gold", streak: 3, xp: 1800 }
  ];

  return {
    user,
    bodyMetrics: defaultBodyMetrics(dates),
    progressPhotos: [
      { id: "p-1", title: "Strength baseline", caption: "Form, posture, and weekly check-in photo", image: "assets/progress-strength.svg" },
      { id: "p-2", title: "Hydration streak", caption: "Daily consistency snapshot", image: "assets/progress-hydration.svg" },
      { id: "p-3", title: "Activity wins", caption: "Steps, walks, and recovery trend", image: "assets/progress-activity.svg" }
    ],
    friends: competitors.filter((friend) => friend.id !== user.id),
    entries,
    challenges: [
      { id: "c-1", title: "Drink 1 gallon today", from: "Sarah", message: "I am calling a hydration run today. Who is in?", likes: 8, completedBy: ["Maya"], completed: false },
      { id: "c-2", title: "10k steps before dinner", from: "Maya", message: "Ten thousand before dinner. Screenshots or it did not happen.", likes: 12, completedBy: ["Ethan", "Sarah"], completed: true },
      { id: "c-3", title: "Protein in every meal", from: "Jordan", message: "Protein anchor challenge: every meal gets a real protein source.", likes: 5, completedBy: [], completed: false }
    ],
    feed: [
      { id: "f-1", actor: "Ethan", text: "completed all habits today", meta: "2 min ago", type: "score" },
      { id: "f-2", actor: "Sarah", text: "reached Diamond rank", meta: "18 min ago", type: "rank" },
      { id: "f-3", actor: "Maya", text: "won the 10k steps challenge", meta: "41 min ago", type: "challenge" },
      { id: "f-4", actor: "Jordan", text: "started a new 3-day streak", meta: "1 hr ago", type: "streak" }
    ],
    competitors
  };
}

async function ensureDb() {
  await mkdir(join(__dirname, "data"), { recursive: true });
  if (!existsSync(DB_PATH)) {
    await writeFile(DB_PATH, JSON.stringify(seedDatabase(), null, 2));
  }
}

async function readDb() {
  await ensureDb();
  const db = JSON.parse(await readFile(DB_PATH, "utf8"));
  return migrateDb(db);
}

async function writeDb(db) {
  await writeFile(DB_PATH, JSON.stringify(db, null, 2));
}

function enrich(db) {
  const user = db.user;
  const entries = db.entries.map((entry) => {
    const score = calculateScore(entry, user);
    return {
      ...entry,
      score,
      baseScore: score,
      rank: rankFor(score),
      breakdown: habitBreakdown(entry, user)
    };
  });
  const latest = entries.find((entry) => entry.date === today()) || entries.at(-1);
  const weekly = entries.slice(-7);
  const currentMonth = monthKey(today());
  const monthly = entries.filter((entry) => monthKey(entry.date) === currentMonth);
  const weeklyAverage = Math.round(average(weekly.map((entry) => entry.score)));
  const weeklyTotal = weekly.reduce((sum, entry) => sum + entry.score, 0);
  const monthlyAverage = Math.round(average(monthly.map((entry) => entry.score)));
  const monthlyTotal = monthly.reduce((sum, entry) => sum + entry.score, 0);
  const predicted = Math.min(
    latest.score + (latest.waterOunces < user.goals.waterOunces ? 6 : 0) + (latest.strengthMinutes < user.goals.strengthMinutes ? 6 : 0),
    100
  );
  const weakness = latest.breakdown.toSorted((a, b) => (a.value / a.max) - (b.value / b.max))[0];
  const bodyMetrics = db.bodyMetrics.toSorted((a, b) => a.date.localeCompare(b.date));
  const currentBody = bodyMetrics.at(-1);
  const previousBody = bodyMetrics.at(-2) || currentBody;
  const selected = new Map(entries.map((entry) => [entry.date, entry]));

  const leaderboard = db.competitors
    .map((friend) => friend.id === user.id ? { ...friend, score: latest.score, rank: latest.rank.name, streak: user.streak, xp: user.xp } : friend)
    .toSorted((a, b) => b.score - a.score);

  return {
    user: {
      ...user,
      goals: { ...user.goals, proteinGrams: proteinGoal(user) },
      rank: latest.rank,
      score: latest.score,
      weeklyAverage,
      weeklyTotal,
      weeklyRank: rankFor(weeklyAverage),
      monthlyAverage,
      monthlyTotal,
      monthlyRank: rankFor(monthlyAverage),
      predictedScore: predicted,
      weakness: weakness.label,
      heightInches: currentBody.heightInches,
      weightPounds: currentBody.weightPounds,
      weightDelta: Number((currentBody.weightPounds - previousBody.weightPounds).toFixed(1))
    },
    today: latest,
    editableDates: editableDates().map((date) => ({
      date,
      label: date === today() ? "Today" : "Yesterday",
      entry: selected.get(date)
    })),
    entries,
    weekly,
    monthly,
    bodyMetrics,
    progressPhotos: db.progressPhotos,
    leaderboard,
    friends: db.friends,
    challenges: db.challenges,
    feed: db.feed,
    coach: coachFeedback(user, entries)
  };
}

function migrateDb(db) {
  db.user.heightInches ??= 70;
  db.user.weightPounds ??= 185.6;
  db.user.goals ??= {};
  db.user.goals.strengthMinutes ??= 90;
  db.user.goals.proteinGrams = proteinGoal(db.user);
  db.bodyMetrics ??= defaultBodyMetrics(db.entries?.map((entry) => entry.date) || [today()]);
  db.entries = (db.entries || []).map((entry, index) => ({
    ...entry,
    strengthMinutes: Number(entry.strengthMinutes ?? (entry.lifted ? 90 : [0, 35, 55, 70, 90][index % 5])),
    proteinGrams: Number(entry.proteinGrams || 0),
    challengeBonus: 0
  }));
  db.challenges = (db.challenges || []).map((challenge) => ({
    id: challenge.id || crypto.randomUUID(),
    title: challenge.title || "Daily challenge",
    from: challenge.from || "Ethan",
    message: challenge.message || `${challenge.title || "Daily challenge"} - who wants in?`,
    likes: Number(challenge.likes || 0),
    completedBy: challenge.completedBy || (challenge.completed ? [db.user.name] : []),
    completed: Boolean(challenge.completed)
  }));
  db.progressPhotos ??= [
    { id: "p-1", title: "Strength baseline", caption: "Form, posture, and weekly check-in photo", image: "assets/progress-strength.svg" },
    { id: "p-2", title: "Hydration streak", caption: "Daily consistency snapshot", image: "assets/progress-hydration.svg" },
    { id: "p-3", title: "Activity wins", caption: "Steps, walks, and recovery trend", image: "assets/progress-activity.svg" }
  ];
  return db;
}

async function parseBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

async function json(response, status, payload) {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(payload));
}

async function api(request, response) {
  const url = new URL(request.url, `http://${request.headers.host}`);
  const db = await readDb();

  if (request.method === "GET" && url.pathname === "/api/dashboard") {
    return json(response, 200, enrich(db));
  }

  if (request.method === "PUT" && url.pathname === "/api/today") {
    const body = await parseBody(request);
    const currentDate = body.date || today();
    if (!isEditableDate(currentDate)) {
      return json(response, 403, { error: "Only today and yesterday can be edited." });
    }
    const existing = db.entries.find((entry) => entry.date === currentDate);
    const fallback = db.entries.at(-1);
    const entry = {
      ...(existing || fallback),
      id: existing?.id || crypto.randomUUID(),
      userId: db.user.id,
      date: currentDate,
      lifted: Number(body.strengthMinutes || 0) >= db.user.goals.strengthMinutes,
      strengthMinutes: Number(body.strengthMinutes || 0),
      waterOunces: Number(body.waterOunces || 0),
      nutrition: Number(body.proteinGrams || 0) >= proteinGoal(db.user),
      proteinGrams: Number(body.proteinGrams || 0),
      sleepHours: Number(body.sleepHours || 0),
      steps: Number(body.steps || 0),
      challengeBonus: 0
    };
    if (existing) {
      Object.assign(existing, entry);
    } else {
      db.entries.push(entry);
    }

    const score = calculateScore(entry, db.user);
    const completedAll = score >= 100;
    db.user.xp += Math.max(4, Math.round(score / 8));
    db.user.level = Math.floor(db.user.xp / 220) + 1;
    db.user.streak = score >= 80 ? Math.max(db.user.streak, 1) : db.user.streak;
    db.feed.unshift({
      id: crypto.randomUUID(),
      actor: db.user.name,
      text: completedAll ? `completed all habits for ${currentDate === today() ? "today" : "yesterday"}` : `logged a ${score}-point day`,
      meta: "just now",
      type: completedAll ? "score" : "checkin"
    });
    db.feed = db.feed.slice(0, 8);
    await writeDb(db);
    return json(response, 200, enrich(db));
  }

  if (request.method === "PUT" && url.pathname === "/api/body") {
    const body = await parseBody(request);
    const currentDate = today();
    const key = weekKey(currentDate);
    const existing = db.bodyMetrics.find((metric) => metric.week === key);
    const metric = {
      id: existing?.id || crypto.randomUUID(),
      week: key,
      date: currentDate,
      heightInches: Number(body.heightInches || db.user.heightInches || 0),
      weightPounds: Number(body.weightPounds || db.user.weightPounds || 0),
      note: String(body.note || "Weekly check-in")
    };
    if (existing) {
      Object.assign(existing, metric);
    } else {
      db.bodyMetrics.push(metric);
    }
    db.user.heightInches = metric.heightInches;
    db.user.weightPounds = metric.weightPounds;
    db.feed.unshift({
      id: crypto.randomUUID(),
      actor: db.user.name,
      text: "updated weekly body progress",
      meta: "just now",
      type: "body"
    });
    await writeDb(db);
    return json(response, 200, enrich(db));
  }

  if (request.method === "PATCH" && url.pathname.startsWith("/api/challenges/")) {
    const id = url.pathname.split("/").at(-1);
    const body = await parseBody(request);
    const challenge = db.challenges.find((item) => item.id === id);
    if (!challenge) return json(response, 404, { error: "Challenge not found" });
    if (body.action === "like") {
      challenge.likes = Number(challenge.likes || 0) + 1;
    } else {
      challenge.completed = true;
      challenge.completedBy = Array.from(new Set([...(challenge.completedBy || []), db.user.name]));
    }
    db.feed.unshift({
      id: crypto.randomUUID(),
      actor: db.user.name,
      text: body.action === "like" ? `liked "${challenge.title}"` : `completed "${challenge.title}"`,
      meta: "just now",
      type: "challenge"
    });
    await writeDb(db);
    return json(response, 200, enrich(db));
  }

  if (request.method === "POST" && url.pathname === "/api/challenges") {
    const body = await parseBody(request);
    const title = String(body.title || "").trim();
    const message = String(body.message || "").trim();
    if (!title || !message) return json(response, 400, { error: "Title and message are required." });
    const challenge = {
      id: crypto.randomUUID(),
      title,
      from: db.user.name,
      message,
      likes: 0,
      completedBy: [],
      completed: false
    };
    db.challenges.unshift(challenge);
    db.feed.unshift({
      id: crypto.randomUUID(),
      actor: db.user.name,
      text: `posted a challenge: "${title}"`,
      meta: "just now",
      type: "challenge"
    });
    await writeDb(db);
    return json(response, 201, enrich(db));
  }

  return json(response, 404, { error: "Not found" });
}

function serveStatic(request, response) {
  const url = new URL(request.url, `http://${request.headers.host}`);
  const requested = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const filePath = resolve(PUBLIC_DIR, `.${requested}`);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }
  if (!existsSync(filePath)) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }

  const contentTypes = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json",
    ".svg": "image/svg+xml"
  };
  response.writeHead(200, { "Content-Type": contentTypes[extname(filePath)] || "application/octet-stream" });
  createReadStream(filePath).pipe(response);
}

createServer(async (request, response) => {
  try {
    if (request.url.startsWith("/api/")) {
      await api(request, response);
    } else {
      serveStatic(request, response);
    }
  } catch (error) {
    console.error(error);
    await json(response, 500, { error: "Internal server error" });
  }
}).listen(PORT, () => {
  console.log(`FitRank running at http://localhost:${PORT}`);
});

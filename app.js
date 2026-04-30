import React, { useEffect, useMemo, useState } from "https://esm.sh/react@18.3.1";
import { createRoot } from "https://esm.sh/react-dom@18.3.1/client";

const iconPaths = {
  activity: ["M4 13h4l2-8 4 16 2-8h4"],
  bell: ["M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9", "M10 21h4"],
  check: ["M20 6 9 17l-5-5"],
  chevronUp: ["m18 15-6-6-6 6"],
  droplets: ["M12 2s6 7 6 12a6 6 0 0 1-12 0c0-5 6-12 6-12", "M7 19c-2-2-3-4-3-7"],
  flame: ["M12 22c4 0 7-3 7-7 0-2-1-4-3-6 0 2-1 3-3 4 1-4-1-8-5-11 1 5-4 7-4 13 0 4 4 7 8 7Z"],
  footprints: ["M8 13c-2 0-3 1-3 3 0 2 1 3 3 3s3-1 3-3c0-2-1-3-3-3Z", "M16 5c-2 0-3 1-3 3s1 3 3 3 3-1 3-3-1-3-3-3Z", "M8 13V7", "M16 11v6"],
  gem: ["M6 3h12l4 6-10 12L2 9l4-6Z", "M2 9h20", "M12 21 8 9l4-6 4 6-4 12Z"],
  medal: ["M8 2h8l-2 7h-4L8 2Z", "M12 22a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z"],
  crown: ["M3 8l4 4 5-8 5 8 4-4-2 11H5L3 8Z", "M5 19h14"],
  calendar: ["M8 2v4", "M16 2v4", "M3 10h18", "M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2Z"],
  image: ["M4 5h16v14H4V5Z", "M8 13l3-3 7 7", "M14 14l2-2 4 4", "M8 9h.01"],
  heart: ["M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 1 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"],
  ruler: ["M4 20 20 4", "M7 17l-2-2", "M11 13l-2-2", "M15 9l-2-2", "M19 5l-2-2"],
  scale: ["M6 20h12", "M12 4v16", "M7 4h10", "M5 8l-3 6h6L5 8Z", "M19 8l-3 6h6l-3-6Z"],
  moon: ["M21 14a8 8 0 0 1-11-11 9 9 0 1 0 11 11Z"],
  plus: ["M12 5v14", "M5 12h14"],
  share: ["M18 8a3 3 0 1 0-2.8-4", "M6 15a3 3 0 1 0 2.8 4", "M8.7 14.1l6.6 3.8", "M15.3 6.1 8.7 9.9"],
  shield: ["M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"],
  sparkles: ["M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3Z", "M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"],
  trophy: ["M8 4h8v5a4 4 0 0 1-8 0V4Z", "M6 5H3v2a4 4 0 0 0 4 4", "M18 5h3v2a4 4 0 0 1-4 4", "M12 13v5", "M8 21h8"],
  utensils: ["M4 3v8", "M8 3v8", "M6 3v18", "M14 3v18", "M14 3c4 2 6 5 6 9h-6"],
  zap: ["M13 2 3 14h8l-1 8 10-12h-8l1-8Z"]
};

function Icon({ name, size = 20, color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {iconPaths[name].map((path) => <path key={path} d={path} />)}
    </svg>
  );
}

const api = {
  async dashboard() {
    try {
      return await fetchJson("/api/dashboard");
    } catch {
      return staticDashboard();
    }
  },
  async saveToday(payload) {
    try {
      return await fetchJson("/api/today", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    } catch {
      return staticSaveToday(payload);
    }
  },
  async completeChallenge(id) {
    try {
      return await fetchJson(`/api/challenges/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "complete" })
      });
    } catch {
      return staticChallenge(id, "complete");
    }
  },
  async likeChallenge(id) {
    try {
      return await fetchJson(`/api/challenges/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "like" })
      });
    } catch {
      return staticChallenge(id, "like");
    }
  },
  async createChallenge(payload) {
    try {
      return await fetchJson("/api/challenges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    } catch {
      return staticCreateChallenge(payload);
    }
  },
  async saveBody(payload) {
    try {
      return await fetchJson("/api/body", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    } catch {
      return staticSaveBody(payload);
    }
  }
};

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response.json();
}

const STATIC_KEY = "fitrank-static-dashboard-v1";

function staticToday() {
  return new Date().toISOString().slice(0, 10);
}

function staticDateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function staticDashboard() {
  const saved = localStorage.getItem(STATIC_KEY);
  if (saved) return JSON.parse(saved);
  return persistStatic(enrichStatic(seedStatic()));
}

function persistStatic(dashboard) {
  localStorage.setItem(STATIC_KEY, JSON.stringify(dashboard));
  return dashboard;
}

function seedStatic() {
  const dates = Array.from({ length: 14 }, (_, index) => staticDateOffset(index - 13));
  const user = {
    id: "u-ethan",
    name: "Ethan",
    handle: "@ethan",
    avatar: "EG",
    level: 12,
    xp: 2551,
    streak: 7,
    heightInches: 70,
    weightPounds: 186,
    goals: { strengthMinutes: 90, waterOunces: 128, proteinGrams: 186, sleepHours: 7.5, steps: 10000 }
  };
  return {
    user,
    entries: dates.map((date, index) => ({
      id: `entry-${date}`,
      userId: user.id,
      date,
      strengthMinutes: [35, 70, 90, 45, 95, 75, 90][index % 7],
      waterOunces: [64, 96, 128, 84, 140, 118, 128][index % 7],
      proteinGrams: [125, 160, 186, 132, 176, 168, 186][index % 7],
      sleepHours: [6.1, 7.2, 7.8, 6.6, 8, 7.1, 7.5][index % 7],
      steps: [7200, 9800, 12600, 8300, 11100, 10400, 10000][index % 7]
    })),
    bodyMetrics: [
      { id: "body-1", date: staticDateOffset(-14), heightInches: 70, weightPounds: 188.4, note: "Starting baseline" },
      { id: "body-2", date: staticDateOffset(-7), heightInches: 70, weightPounds: 186.8, note: "Better hydration and steps" },
      { id: "body-3", date: staticToday(), heightInches: 70, weightPounds: 186, note: "Current check-in" }
    ],
    progressPhotos: [
      { id: "p-1", title: "Strength baseline", caption: "Form, posture, and weekly check-in photo", image: "assets/progress-strength.svg" },
      { id: "p-2", title: "Hydration streak", caption: "Daily consistency snapshot", image: "assets/progress-hydration.svg" },
      { id: "p-3", title: "Activity wins", caption: "Steps, walks, and recovery trend", image: "assets/progress-activity.svg" }
    ],
    leaderboard: [],
    friends: [
      { id: "u-sarah", name: "Sarah", handle: "@sarah", score: 92, rank: "Diamond", streak: 11, xp: 3190 },
      { id: "u-maya", name: "Maya", handle: "@maya", score: 86, rank: "Diamond", streak: 6, xp: 2880 },
      { id: "u-jordan", name: "Jordan", handle: "@jordan", score: 75, rank: "Gold", streak: 4, xp: 2260 }
    ],
    challenges: [
      { id: "c-1", title: "Drink 1 gallon today", from: "Sarah", message: "I am calling a hydration run today. Who is in?", likes: 8, completedBy: ["Maya"], completed: false },
      { id: "c-2", title: "10k steps before dinner", from: "Maya", message: "Ten thousand before dinner. Screenshots or it did not happen.", likes: 12, completedBy: ["Ethan", "Sarah"], completed: true }
    ],
    feed: [
      { id: "f-1", actor: "Ethan", text: "completed all habits today", meta: "2 min ago", type: "score" },
      { id: "f-2", actor: "Sarah", text: "reached Diamond rank", meta: "18 min ago", type: "rank" }
    ]
  };
}

function enrichStatic(db) {
  const user = db.user;
  const entries = db.entries.map((entry) => {
    const score = scoreForm(entry, user.goals);
    return { ...entry, score, baseScore: score, rank: rankFor(score), breakdown: staticBreakdown(entry, user.goals) };
  });
  const today = entries.find((entry) => entry.date === staticToday()) || entries.at(-1);
  const weekly = entries.slice(-7);
  const monthly = entries.filter((entry) => entry.date.slice(0, 7) === staticToday().slice(0, 7));
  const weeklyAverage = Math.round(average(weekly.map((entry) => entry.score)));
  const monthlyAverage = Math.round(average(monthly.map((entry) => entry.score)));
  const bodyMetrics = db.bodyMetrics.toSorted((a, b) => a.date.localeCompare(b.date));
  const currentBody = bodyMetrics.at(-1);
  const previousBody = bodyMetrics.at(-2) || currentBody;
  const selected = new Map(entries.map((entry) => [entry.date, entry]));
  const leaderboard = [
    ...db.friends,
    { id: user.id, name: user.name, handle: user.handle, score: today.score, rank: today.rank.name, streak: user.streak, xp: user.xp }
  ].toSorted((a, b) => b.score - a.score);
  const weakness = today.breakdown.toSorted((a, b) => a.value - b.value)[0];
  return {
    ...db,
    user: {
      ...user,
      score: today.score,
      rank: today.rank,
      weeklyAverage,
      weeklyTotal: weekly.reduce((sum, entry) => sum + entry.score, 0),
      weeklyRank: rankFor(weeklyAverage),
      monthlyAverage,
      monthlyTotal: monthly.reduce((sum, entry) => sum + entry.score, 0),
      monthlyRank: rankFor(monthlyAverage),
      predictedScore: Math.min(today.score + 8, 100),
      weakness: weakness.label,
      heightInches: currentBody.heightInches,
      weightPounds: currentBody.weightPounds,
      weightDelta: Number((currentBody.weightPounds - previousBody.weightPounds).toFixed(1))
    },
    today,
    editableDates: [staticToday(), staticDateOffset(-1)].map((date) => ({ date, label: date === staticToday() ? "Today" : "Yesterday", entry: selected.get(date) })),
    entries,
    weekly,
    monthly,
    bodyMetrics,
    leaderboard,
    coach: staticCoach(today, user.goals)
  };
}

function staticBreakdown(entry, goals) {
  return [
    { key: "strength", label: "Strength", value: Math.round(Math.min((entry.strengthMinutes || 0) / goals.strengthMinutes, 1) * 20), max: 20 },
    { key: "water", label: "Hydration", value: Math.round(Math.min((entry.waterOunces || 0) / goals.waterOunces, 1) * 20), max: 20 },
    { key: "nutrition", label: "Nutrition", value: Math.round(Math.min((entry.proteinGrams || 0) / goals.proteinGrams, 1) * 20), max: 20 },
    { key: "sleep", label: "Sleep", value: Math.round(Math.min((entry.sleepHours || 0) / goals.sleepHours, 1) * 20), max: 20 },
    { key: "steps", label: "Activity", value: Math.round(Math.min((entry.steps || 0) / goals.steps, 1) * 20), max: 20 }
  ];
}

function staticCoach(today, goals) {
  const feedback = [];
  for (const item of today.breakdown) {
    if (item.value < 10) feedback.push(`${item.label} scored below 10 today. Make this tomorrow's first small win.`);
  }
  if (today.sleepHours < goals.sleepHours) feedback.push("Sleep is under target. Recovery is part of the score.");
  if (!feedback.length) feedback.push("Strong day. Keep the streak alive and protect tomorrow's first habit.");
  return feedback;
}

function average(values) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

function staticSaveToday(payload) {
  const db = staticDashboard();
  const index = db.entries.findIndex((entry) => entry.date === payload.date);
  const entry = { id: `entry-${payload.date}`, userId: db.user.id, ...payload };
  if (index >= 0) db.entries[index] = { ...db.entries[index], ...entry };
  else db.entries.push(entry);
  db.feed.unshift({ id: crypto.randomUUID(), actor: db.user.name, text: `logged a ${scoreForm(entry, db.user.goals)}-point day`, meta: "just now", type: "checkin" });
  return persistStatic(enrichStatic(db));
}

function staticSaveBody(payload) {
  const db = staticDashboard();
  const metric = { id: `body-${staticToday()}`, date: staticToday(), ...payload };
  db.bodyMetrics.push(metric);
  db.user.heightInches = Number(payload.heightInches);
  db.user.weightPounds = Number(payload.weightPounds);
  db.user.goals.proteinGrams = Math.round(Number(payload.weightPounds));
  return persistStatic(enrichStatic(db));
}

function staticChallenge(id, action) {
  const db = staticDashboard();
  const challenge = db.challenges.find((item) => item.id === id);
  if (!challenge) return db;
  if (action === "like") challenge.likes += 1;
  else {
    challenge.completed = true;
    challenge.completedBy = Array.from(new Set([...challenge.completedBy, db.user.name]));
  }
  return persistStatic(enrichStatic(db));
}

function staticCreateChallenge(payload) {
  const db = staticDashboard();
  db.challenges.unshift({ id: crypto.randomUUID(), from: db.user.name, likes: 0, completedBy: [], completed: false, ...payload });
  return persistStatic(enrichStatic(db));
}

function App() {
  const [dashboard, setDashboard] = useState(null);
  const [form, setForm] = useState(null);
  const [bodyForm, setBodyForm] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [active, setActive] = useState("today");
  const [saving, setSaving] = useState(false);
  const [savingBody, setSavingBody] = useState(false);
  const [view, setView] = useState("main");
  const [challengeForm, setChallengeForm] = useState({ title: "", message: "" });

  useEffect(() => {
    api.dashboard().then((data) => {
      setDashboard(data);
      setSelectedDate(data.editableDates[0].date);
      setForm(pickForm(data.editableDates[0].entry || data.today));
      setBodyForm(pickBody(data.user));
    });
  }, []);

  useEffect(() => {
    if (!dashboard || !selectedDate) return;
    const selected = dashboard.editableDates.find((item) => item.date === selectedDate);
    setForm(pickForm(selected?.entry || blankEntry(selectedDate)));
  }, [selectedDate, dashboard]);

  const liveScore = useMemo(() => {
    if (!dashboard || !form) return 0;
    return scoreForm(form, dashboard.user.goals);
  }, [dashboard, form]);

  if (!dashboard || !form || !bodyForm || !selectedDate) return <main className="loading">Loading FitRank...</main>;

  async function saveToday() {
    setSaving(true);
    try {
      const updated = await api.saveToday({ ...form, date: selectedDate });
      setDashboard(updated);
      const selected = updated.editableDates.find((item) => item.date === selectedDate);
      setForm(pickForm(selected?.entry || updated.today));
    } finally {
      setSaving(false);
    }
  }

  async function saveBody() {
    setSavingBody(true);
    try {
      const updated = await api.saveBody(bodyForm);
      setDashboard(updated);
      setBodyForm(pickBody(updated.user));
    } finally {
      setSavingBody(false);
    }
  }

  async function completeChallenge(id) {
    const updated = await api.completeChallenge(id);
    setDashboard(updated);
    setForm(pickForm(updated.today));
  }

  async function likeChallenge(id) {
    const updated = await api.likeChallenge(id);
    setDashboard(updated);
  }

  async function createChallenge(event) {
    event.preventDefault();
    const updated = await api.createChallenge(challengeForm);
    setDashboard(updated);
    setChallengeForm({ title: "", message: "" });
  }

  function changeView(nextView) {
    setView(nextView);
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  const rank = rankFor(liveScore);

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <div className="mark"><Icon name="zap" size={24} /></div>
          <div>
            <h1>FitRank</h1>
            <p>Habits, streaks, ranks, and friendly pressure.</p>
          </div>
        </div>
        <div className="profile-pill">
          <div className="avatar">{dashboard.user.avatar}</div>
          <div>
            <strong>{dashboard.user.name}</strong>
            <div className="subtle">Level {dashboard.user.level} · {dashboard.user.xp} XP</div>
          </div>
          <Icon name="bell" size={18} />
        </div>
      </header>

      {view === "progress" ? (
        <ProgressPage dashboard={dashboard} onBack={() => changeView("main")} />
      ) : (
      <>
      <section className="hero">
        <div>
          <p className="eyebrow">Today&apos;s mission</p>
          <h2>Earn your rank before the day gets away.</h2>
          <p className="hero-copy">
            Log the five habits that move the needle: strength, hydration, nutrition, sleep,
            and steps. FitRank turns consistency into score, XP, streaks, and social bragging rights.
          </p>
          <div className="metrics">
            <Stat label="Prediction" value={`${dashboard.user.predictedScore}/100`} />
            <Stat label="Weakness" value={dashboard.user.weakness} />
            <Stat label="Streak" value={`${dashboard.user.streak} days`} />
            <Stat label="Body weight" value={`${dashboard.user.weightPounds} lb`} />
          </div>
        </div>
        <div className="score-orbit">
          <div className="score-ring" style={{ "--score": liveScore, "--score-color": scoreColor(liveScore) }}>
            <div>
              <strong>{liveScore}</strong>
              <span>Daily score</span>
            </div>
          </div>
          <div className="rank-chip" style={{ color: rank.color }}>
            <RankIcon rank={rank.name} size={18} />
            {rank.name}
          </div>
        </div>
      </section>

      <section className="grid">
        <div className="stack">
          <section className="card" id="today">
            <CardHeader title="Daily Checklist" aside={`${liveScore}/100 live`} />
            <div className="date-switcher" aria-label="Editable check-in dates">
              {dashboard.editableDates.map((item) => (
                <button
                  key={item.date}
                  className={selectedDate === item.date ? "active" : ""}
                  onClick={() => setSelectedDate(item.date)}
                >
                  <Icon name="calendar" size={16} />
                  {item.label}
                </button>
              ))}
            </div>
            <p className="subtle edit-note">You can edit today or yesterday only, so an accidental strength-training tap is easy to fix.</p>
            <div className="checklist">
              <HabitNumber icon={<Icon name="activity" />} label="Strength training" note={`Goal ${dashboard.user.goals.strengthMinutes} min for full 20 pts`} value={form.strengthMinutes} onChange={(value) => setForm({ ...form, strengthMinutes: value })} suffix="minutes" />
              <HabitNumber icon={<Icon name="droplets" />} label="Hydration" note={`Goal ${dashboard.user.goals.waterOunces} oz`} value={form.waterOunces} onChange={(value) => setForm({ ...form, waterOunces: value })} suffix="oz" />
              <HabitNumber icon={<Icon name="utensils" />} label="Nutrition" note={`${dashboard.user.goals.proteinGrams}g protein, matched to body weight`} value={form.proteinGrams} onChange={(value) => setForm({ ...form, proteinGrams: value })} suffix="grams" />
              <HabitNumber icon={<Icon name="moon" />} label="Sleep" note={`Goal ${dashboard.user.goals.sleepHours} hours`} value={form.sleepHours} onChange={(value) => setForm({ ...form, sleepHours: value })} suffix="hrs" step="0.1" />
              <HabitNumber icon={<Icon name="footprints" />} label="Activity" note={`Goal ${dashboard.user.goals.steps.toLocaleString()} steps`} value={form.steps} onChange={(value) => setForm({ ...form, steps: value })} suffix="steps" />
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
              <button className="primary" onClick={saveToday} disabled={saving}>
                <Icon name="check" size={18} />
                {saving ? "Saving..." : "Save check-in"}
              </button>
              <button className="primary ghost" onClick={() => shareScore(liveScore, rank.name)}>
                <Icon name="share" size={18} />
                Share result
              </button>
            </div>
          </section>

          <section className="card" id="progress">
            <CardHeader title="Weekly Progress" aside={<button className="link-button" onClick={() => changeView("progress")}>Open charts</button>} />
            <div className="rank-summary">
              <SummaryTile label="Week points" value={`${dashboard.user.weeklyTotal}/700`} rank={dashboard.user.weeklyRank} />
              <SummaryTile label="Month points" value={`${dashboard.user.monthlyTotal}/${dashboard.monthly.length * 100}`} rank={dashboard.user.monthlyRank} />
            </div>
            <div className="chart" aria-label="Weekly score chart">
              {dashboard.weekly.map((entry) => (
                <div className="chart-column" key={entry.date}>
                  <div className="chart-bar" style={{ height: `${Math.max(entry.score, 8)}%`, "--score-color": scoreColor(entry.score) }} title={`${entry.score}/100`} />
                  <span>{new Date(`${entry.date}T12:00:00`).toLocaleDateString(undefined, { weekday: "short" })}</span>
                </div>
              ))}
            </div>
            <div className="bars">
              {dashboard.today.breakdown.map((item) => (
                <ProgressBar key={item.key} label={item.label} value={item.value} max={item.max} />
              ))}
            </div>
          </section>

          <section className="card">
            <CardHeader title="Badges" aside="Unlocked" />
            <div className="badges">
              <Badge icon={<Icon name="flame" />} title="7-day streak" text="Consistency badge" />
              <Badge icon={<Icon name="gem" />} title="Diamond day" text="81+ daily score" />
              <Badge icon={<Icon name="crown" />} title="Champion rank" text="96+ elite score" />
              <Badge icon={<Icon name="trophy" />} title="Challenge finisher" text="Bonus XP earned" />
            </div>
          </section>

          <section className="card" id="body">
            <CardHeader title="Body Progress" aside="Weekly check-in" />
            <div className="body-grid">
              <label>
                <span>Height</span>
                <div className="input-with-icon">
                  <Icon name="ruler" size={18} />
                  <input type="number" min="36" step="0.5" value={bodyForm.heightInches} onChange={(event) => setBodyForm({ ...bodyForm, heightInches: Number(event.target.value) })} />
                </div>
              </label>
              <label>
                <span>Body weight</span>
                <div className="input-with-icon">
                  <Icon name="scale" size={18} />
                  <input type="number" min="40" step="0.1" value={bodyForm.weightPounds} onChange={(event) => setBodyForm({ ...bodyForm, weightPounds: Number(event.target.value) })} />
                </div>
              </label>
            </div>
            <textarea value={bodyForm.note} onChange={(event) => setBodyForm({ ...bodyForm, note: event.target.value })} aria-label="Body progress note" />
            <div className="body-stats">
              <Stat label="Height" value={formatHeight(dashboard.user.heightInches)} />
              <Stat label="Weekly change" value={`${dashboard.user.weightDelta > 0 ? "+" : ""}${dashboard.user.weightDelta} lb`} />
            </div>
            <button className="primary" onClick={saveBody} disabled={savingBody}>
              <Icon name="scale" size={18} />
              {savingBody ? "Updating..." : "Update weekly body stats"}
            </button>
          </section>

          <section className="card">
            <CardHeader title="Progress Pictures" aside={<Icon name="image" size={18} />} />
            <div className="photo-grid">
              {dashboard.progressPhotos.map((photo) => (
                <figure className="photo-card" key={photo.id}>
                  <img src={photo.image} alt={photo.title} />
                  <figcaption>
                    <strong>{photo.title}</strong>
                    <span>{photo.caption}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        </div>

        <aside className="stack">
          <section className="card" id="leaderboard">
            <CardHeader title="Leaderboard" aside="Daily" />
            <div className="leaderboard">
              {dashboard.leaderboard.map((person, index) => (
                <div className="leader-item" key={person.id}>
                  <div className="leader-number">{index + 1}</div>
                  <div>
                    <strong>{person.name}</strong>
                    <div className="subtle">{person.rank} · {person.streak}-day streak</div>
                  </div>
                  <strong>{person.score}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="card" id="challenges">
            <CardHeader title="Challenges" aside="Social posts" />
            <form className="challenge-form" onSubmit={createChallenge}>
              <input value={challengeForm.title} onChange={(event) => setChallengeForm({ ...challengeForm, title: event.target.value })} placeholder="Challenge title" />
              <textarea value={challengeForm.message} onChange={(event) => setChallengeForm({ ...challengeForm, message: event.target.value })} placeholder="Post a challenge sentence like social media" />
              <button className="primary" type="submit"><Icon name="plus" size={18} /> Post challenge</button>
            </form>
            <div className="challenges">
              {dashboard.challenges.map((challenge) => (
                <div className="challenge" key={challenge.id}>
                  <div>
                    <strong>{challenge.title}</strong>
                    <p>{challenge.message}</p>
                    <div className="subtle">From {challenge.from} · {challenge.likes} likes · {challenge.completedBy.length} completed</div>
                  </div>
                  <div className="challenge-actions">
                    <button className="primary ghost" onClick={() => likeChallenge(challenge.id)}><Icon name="heart" size={16} /> Like</button>
                    <button className={`primary ${challenge.completed ? "ghost" : ""}`} onClick={() => completeChallenge(challenge.id)} disabled={challenge.completed}>
                      {challenge.completed ? "Done" : "Complete"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <CardHeader title="AI Coach" aside={<Icon name="sparkles" size={18} />} />
            <div className="coach">
              {dashboard.coach.map((line) => (
                <div className="coach-item" key={line}>
                  <Icon name="chevronUp" size={18} color="#54f58d" />
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <CardHeader title="Activity Feed" aside="Live" />
            <div className="feed">
              {dashboard.feed.map((item) => (
                <div className="feed-item" key={item.id}>
                  <div className="dot" />
                  <div>
                    <strong>{item.actor}</strong> {item.text}
                    <div className="subtle">{item.meta}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </section>

      <nav className="mobile-tabs">
        {[
          ["today", "check"],
          ["progress", "activity"],
          ["leaderboard", "trophy"],
          ["challenges", "flame"]
        ].map(([id, icon]) => (
          <button key={id} className={active === id ? "active" : ""} onClick={() => {
            setActive(id);
            document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
          }} aria-label={id}>
            <Icon name={icon} size={20} />
          </button>
        ))}
      </nav>
      </>
      )}
    </main>
  );
}

function pickForm(entry) {
  return {
    lifted: Boolean(entry.lifted),
    strengthMinutes: Number(entry.strengthMinutes || 0),
    waterOunces: Number(entry.waterOunces || 0),
    nutrition: Boolean(entry.nutrition),
    proteinGrams: Number(entry.proteinGrams || 0),
    sleepHours: Number(entry.sleepHours || 0),
    steps: Number(entry.steps || 0),
    challengeBonus: Number(entry.challengeBonus || 0)
  };
}

function blankEntry(date) {
  return {
    date,
    lifted: false,
    strengthMinutes: 0,
    waterOunces: 0,
    nutrition: false,
    proteinGrams: 0,
    sleepHours: 0,
    steps: 0,
    challengeBonus: 0
  };
}

function pickBody(user) {
  return {
    heightInches: Number(user.heightInches || 0),
    weightPounds: Number(user.weightPounds || 0),
    note: "Weekly check-in"
  };
}

function scoreForm(form, goals) {
  const strength = Math.round(Math.min(Number(form.strengthMinutes || 0) / goals.strengthMinutes, 1) * 20);
  const water = Math.round(Math.min(Number(form.waterOunces || 0) / goals.waterOunces, 1) * 20);
  const nutrition = Math.round(Math.min(Number(form.proteinGrams || 0) / goals.proteinGrams, 1) * 20);
  const sleep = Math.round(Math.min(Number(form.sleepHours || 0) / goals.sleepHours, 1) * 20);
  const steps = Math.round(Math.min(Number(form.steps || 0) / goals.steps, 1) * 20);
  return Math.min(strength + water + nutrition + sleep + steps, 100);
}

function rankFor(score) {
  if (score >= 96) return { name: "Champion", color: "#54f58d" };
  if (score >= 81) return { name: "Diamond", color: "#6ee7ff" };
  if (score >= 61) return { name: "Gold", color: "#facc15" };
  if (score >= 41) return { name: "Silver", color: "#cbd5e1" };
  return { name: "Bronze", color: "#d97706" };
}

function scoreColor(score) {
  if (score < 40) return "#ef4444";
  if (score < 60) return "#f97316";
  if (score < 80) return "#facc15";
  if (score < 90) return "#86efac";
  return "#22c55e";
}

function RankIcon({ rank, size = 16 }) {
  if (rank === "Champion") return <Icon name="crown" size={size} />;
  if (rank === "Diamond") return <Icon name="gem" size={size} />;
  if (rank === "Gold") return <Icon name="trophy" size={size} />;
  if (rank === "Silver") return <Icon name="medal" size={size} />;
  return <Icon name="shield" size={size} />;
}

function SummaryTile({ label, value, rank }) {
  return (
    <div className="summary-tile">
      <span>{label}</span>
      <strong>{value}</strong>
      <div className="rank-chip" style={{ color: rank.color }}>
        <RankIcon rank={rank.name} size={16} />
        {rank.name}
      </div>
    </div>
  );
}

function ProgressPage({ dashboard, onBack }) {
  return (
    <section className="progress-page">
      <div className="page-title">
        <div>
          <p className="eyebrow">Progress detail</p>
          <h2>Week and month score charts</h2>
        </div>
        <button className="primary ghost" onClick={onBack}><Icon name="chevronUp" size={18} /> Back to main</button>
      </div>

      <div className="rank-summary detail-summary">
        <SummaryTile label="Week average" value={`${dashboard.user.weeklyAverage}/100`} rank={dashboard.user.weeklyRank} />
        <SummaryTile label="Week total" value={`${dashboard.user.weeklyTotal}/700`} rank={dashboard.user.weeklyRank} />
        <SummaryTile label="Month average" value={`${dashboard.user.monthlyAverage}/100`} rank={dashboard.user.monthlyRank} />
        <SummaryTile label="Month total" value={`${dashboard.user.monthlyTotal}/${dashboard.monthly.length * 100}`} rank={dashboard.user.monthlyRank} />
      </div>

      <section className="card">
        <CardHeader title="This Week" aside={dashboard.user.weeklyRank.name} />
        <WideChart entries={dashboard.weekly} />
      </section>

      <section className="card">
        <CardHeader title="This Month" aside={dashboard.user.monthlyRank.name} />
        <WideChart entries={dashboard.monthly} monthly />
      </section>
    </section>
  );
}

function WideChart({ entries, monthly = false }) {
  return (
    <div className={`wide-chart ${monthly ? "monthly" : ""}`} style={{ "--columns": entries.length }}>
      {entries.map((entry) => (
        <div className="wide-chart-column" key={entry.date}>
          <span>{entry.score}</span>
          <div className="wide-chart-bar" style={{ height: `${Math.max(entry.score, 8)}%`, "--score-color": scoreColor(entry.score) }} />
          <small>{monthly ? new Date(`${entry.date}T12:00:00`).getDate() : new Date(`${entry.date}T12:00:00`).toLocaleDateString(undefined, { weekday: "short" })}</small>
        </div>
      ))}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function CardHeader({ title, aside }) {
  return (
    <div className="card-header">
      <h3 dangerouslySetInnerHTML={{ __html: title }} />
      <div className="subtle">{aside}</div>
    </div>
  );
}

function HabitToggle({ icon, label, note, active, onClick }) {
  return (
    <div className="habit">
      <button className={`check-button ${active ? "active" : ""}`} onClick={onClick} aria-label={label}>
        {active ? <Icon name="check" size={20} /> : icon}
      </button>
      <div>
        <strong>{label}</strong>
        <label>{note}</label>
      </div>
      <div className="subtle">{active ? "20 pts" : "0 pts"}</div>
    </div>
  );
}

function HabitNumber({ icon, label, note, value, onChange, suffix, step = "1" }) {
  return (
    <div className="habit">
      <div className="icon-button">{icon}</div>
      <div>
        <strong>{label}</strong>
        <label>{note}</label>
      </div>
      <input
        type="number"
        inputMode="decimal"
        min="0"
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label={`${label} ${suffix}`}
      />
    </div>
  );
}

function ProgressBar({ label, value, max, compact = false }) {
  const pct = Math.round(Math.min(value / max, 1) * 100);
  return (
    <div className="bar-row">
      {!compact && (
        <div className="bar-label">
          <span>{label}</span>
          <span>{value}/{max}</span>
        </div>
      )}
      <div className="bar">
        <div style={{ width: `${pct}%`, "--score-color": scoreColor(pct) }} />
      </div>
    </div>
  );
}

function Badge({ icon, title, text }) {
  return (
    <div className="badge">
      {icon}
      <strong>{title}</strong>
      <div className="subtle">{text}</div>
    </div>
  );
}

function formatHeight(inches) {
  const feet = Math.floor(inches / 12);
  const remaining = Number((inches - feet * 12).toFixed(1));
  return `${feet}'${remaining}"`;
}

function shareScore(score, rank) {
  const text = `I scored ${score}/100 and hit ${rank} rank on FitRank today.`;
  if (navigator.share) {
    navigator.share({ title: "FitRank", text }).catch(() => {});
  } else {
    navigator.clipboard?.writeText(text);
  }
}

createRoot(document.getElementById("root")).render(<App />);

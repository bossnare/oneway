import { createElement } from "./createElement";
import {
  clampMinutes,
  computePlan,
  dayLabel,
  formatClock,
  formatDuration,
  formatMinutes,
  getPhase,
  summaryText,
  type Plan,
} from "./calc";
import {
  HISTORY_LIMIT,
  storage,
  type Favorite,
  type Form,
  type HistoryEntry,
  type Theme,
} from "./storage";

const $ = <T extends HTMLElement>(selector: string): T => {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el;
};

const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

/* ---------------------------------------------------------------- theme */

const themeToggle = $<HTMLButtonElement>("#theme-toggle");

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute(
    "aria-label",
    theme === "dark" ? "Switch to light mode" : "Switch to dark mode",
  );
}

applyTheme(
  storage.loadTheme() ??
    (window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark"),
);

themeToggle.addEventListener("click", () => {
  const next: Theme =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  storage.saveTheme(next);
});

/* ----------------------------------------------------------- hero ticket */

// The leave time rolls through random digits, then settles on the real one.
function flap(el: HTMLElement) {
  const value = el.dataset.value ?? el.textContent ?? "";
  if (reduceMotion) return;

  el.textContent = "";
  const slots = [...value].map((char) => {
    const span = createElement("span", "flap", char);
    el.append(span);
    return { span, char, isDigit: /\d/.test(char) };
  });

  const started = performance.now();
  const timer = setInterval(() => {
    const elapsed = performance.now() - started;
    let done = true;
    slots.forEach((slot, index) => {
      if (!slot.isDigit) return;
      if (elapsed >= 650 + index * 220) {
        slot.span.textContent = slot.char;
      } else {
        slot.span.textContent = String(Math.floor(Math.random() * 10));
        done = false;
      }
    });
    if (done) clearInterval(timer);
  }, 60);
}

flap($("#ticket-time"));

/* --------------------------------------------------------------- planner */

const els = {
  form: $<HTMLFormElement>("#planner-form"),
  destination: $<HTMLInputElement>("#destination"),
  meeting: $<HTMLInputElement>("#meeting"),
  travel: $<HTMLInputElement>("#travel"),
  prep: $<HTMLInputElement>("#prep"),
  buffer: $<HTMLInputElement>("#buffer"),
  presets: $("#buffer-presets"),
  saveFavorite: $<HTMLButtonElement>("#save-favorite"),
  favoriteStatus: $("#favorite-status"),
  favoritesList: $("#favorites-list"),
  favoritesEmpty: $("#favorites-empty"),
  resultEmpty: $("#result-empty"),
  resultBody: $("#result-body"),
  leaveTime: $("#leave-time"),
  leaveDay: $("#leave-day"),
  summary: $("#summary"),
  countdownLabel: $("#countdown-label"),
  countdown: $("#countdown"),
  segments: $("#segments"),
  timeline: $("#timeline"),
  copy: $<HTMLButtonElement>("#copy"),
  copyLabel: $("#copy-label"),
  remind: $<HTMLButtonElement>("#remind"),
  remindStatus: $("#remind-status"),
  historyList: $("#history-list"),
  historyEmpty: $("#history-empty"),
  clearHistory: $<HTMLButtonElement>("#clear-history"),
};

let plan: Plan | null = null;
let favorites: Favorite[] = storage.loadFavorites();
let history: HistoryEntry[] = storage.loadHistory();
let remindersOn = false;
let reminderTimers: number[] = [];

function readForm(): Form {
  return {
    destination: els.destination.value.trim(),
    meeting: els.meeting.value,
    travel: clampMinutes(els.travel.value, 1440),
    prep: clampMinutes(els.prep.value, 720),
    buffer: clampMinutes(els.buffer.value, 240),
  };
}

function writeForm(form: Form) {
  els.destination.value = form.destination;
  els.meeting.value = form.meeting;
  els.travel.value = String(form.travel);
  els.prep.value = String(form.prep);
  els.buffer.value = String(form.buffer);
}

/* ---- buffer presets */

const BUFFER_PRESETS = [0, 5, 10, 15, 20];

BUFFER_PRESETS.forEach((minutes) => {
  const chip = createElement(
    "button",
    "chip",
    minutes === 0 ? "None" : `${minutes} min`,
    {
      "data-minutes": String(minutes),
      "aria-pressed": "false",
    },
  );
  chip.addEventListener("click", () => {
    els.buffer.value = String(minutes);
    update(true);
  });
  els.presets.append(chip);
});

function syncPresets(buffer: number) {
  els.presets.querySelectorAll<HTMLElement>(".chip").forEach((chip) => {
    chip.setAttribute(
      "aria-pressed",
      String(Number(chip.dataset.minutes) === buffer),
    );
  });
}

/* ---- result rendering */

const SEGMENT_CLASS = {
  prep: "seg-prep",
  travel: "seg-travel",
  buffer: "seg-buffer",
} as const;

function addSegment(kind: keyof typeof SEGMENT_CLASS, minutes: number) {
  if (minutes <= 0) return;
  const seg = createElement("span", `segment ${SEGMENT_CLASS[kind]}`);
  seg.style.flexGrow = String(minutes);
  els.segments.append(seg);
}

function addRow(
  time: string,
  label: string,
  detail: string,
  kind?: keyof typeof SEGMENT_CLASS,
) {
  const row = createElement("li", "timeline-row");
  row.append(
    createElement("span", "timeline-time", time),
    createElement("span", "timeline-label", label),
    createElement("span", "timeline-detail", detail),
  );
  if (kind) {
    const swatch = createElement("span", `swatch ${SEGMENT_CLASS[kind]}`);
    swatch.setAttribute("aria-hidden", "true");
    row.prepend(swatch);
  } else {
    row.prepend(createElement("span", "swatch swatch-none"));
  }
  els.timeline.append(row);
}

function renderPlan(form: Form) {
  const hasPlan = plan !== null;
  els.resultEmpty.hidden = hasPlan;
  els.resultBody.hidden = !hasPlan;
  if (!plan) return;

  const now = new Date();
  els.leaveTime.textContent = formatClock(plan.leaveAt);
  els.leaveDay.textContent = dayLabel(plan.leaveAt, now);
  els.summary.textContent = summaryText(form, plan, form.destination);

  els.segments.replaceChildren();
  addSegment("prep", form.prep);
  addSegment("travel", form.travel);
  addSegment("buffer", form.buffer);

  els.timeline.replaceChildren();
  if (form.prep > 0)
    addRow(
      formatClock(plan.prepAt),
      "Start getting ready",
      formatMinutes(form.prep),
      "prep",
    );
  addRow(
    formatClock(plan.leaveAt),
    "Leave",
    `${formatMinutes(form.travel)} of travel`,
    "travel",
  );
  if (form.buffer > 0)
    addRow(
      formatClock(plan.arriveAt),
      "Arrive",
      `${formatMinutes(form.buffer)} of buffer`,
      "buffer",
    );
  addRow(formatClock(plan.meetingAt), "Meeting", "");

  renderCountdown();
}

function renderCountdown() {
  if (!plan) return;
  const now = new Date();
  const phase = getPhase(plan, now);

  if (phase === "over") {
    els.countdownLabel.textContent = "This meeting time has passed";
    els.countdown.textContent = "Set a new time";
  } else if (phase === "late") {
    els.countdownLabel.textContent = "You should have left";
    els.countdown.textContent = `${formatDuration(now.getTime() - plan.leaveAt.getTime())} ago`;
  } else {
    els.countdownLabel.textContent =
      phase === "preparing" ? "Time to get ready. Leave in" : "Leave in";
    els.countdown.textContent = formatDuration(
      plan.leaveAt.getTime() - now.getTime(),
    );
  }
  els.countdown.dataset.phase = phase;
}

setInterval(renderCountdown, 1000);

/* ---- update loop */

function update(commit: boolean) {
  const form = readForm();
  storage.saveForm(form);
  plan = computePlan(form);
  syncPresets(form.buffer);
  els.saveFavorite.disabled = form.destination === "";
  renderPlan(form);
  scheduleReminders(form);
  if (commit && plan) addHistory(form);
}

els.form.addEventListener("submit", (event) => event.preventDefault());
els.form.addEventListener("input", () => update(false));
els.form.addEventListener("change", () => update(true));

/* ---- copy result */

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = createElement("textarea", "visually-hidden");
    area.setAttribute("aria-hidden", "true");
    (area as HTMLTextAreaElement).value = text;
    document.body.append(area);
    (area as HTMLTextAreaElement).select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

let copyTimer = 0;

els.copy.addEventListener("click", async () => {
  if (!plan) return;
  const form = readForm();
  const ok = await copyText(summaryText(form, plan, form.destination));
  els.copyLabel.textContent = ok
    ? "Copied"
    : "Copy failed. Select the text above";
  clearTimeout(copyTimer);
  copyTimer = window.setTimeout(
    () => (els.copyLabel.textContent = "Copy result"),
    1800,
  );
  if (ok) addHistory(form);
});

/* ---- reminders */

function clearReminders() {
  reminderTimers.forEach((id) => clearTimeout(id));
  reminderTimers = [];
}

function notify(title: string, body: string) {
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(title, { body, icon: "./assets/icons/icon.svg" });
  }
}

function scheduleReminders(form: Form) {
  clearReminders();
  if (!remindersOn || !plan) {
    els.remindStatus.textContent = "";
    return;
  }

  const now = Date.now();
  const where = form.destination ? ` for ${form.destination}` : "";
  const slots: string[] = [];

  const add = (at: Date, title: string, body: string) => {
    const delay = at.getTime() - now;
    if (delay <= 0) return;
    reminderTimers.push(window.setTimeout(() => notify(title, body), delay));
    slots.push(formatClock(at));
  };

  if (form.prep > 0)
    add(
      plan.prepAt,
      "Time to get ready",
      `Leave at ${formatClock(plan.leaveAt)}${where}.`,
    );
  add(
    plan.leaveAt,
    "Time to leave",
    `Your ${form.meeting} meeting${where} is coming up.`,
  );

  els.remindStatus.textContent = slots.length
    ? `Reminders set for ${slots.join(" and ")}. Keep this tab open.`
    : "Both times have already passed, so there is nothing to remind you about.";
}

function setReminders(on: boolean) {
  remindersOn = on;
  els.remind.setAttribute("aria-pressed", String(on));
  els.remind.textContent = on ? "Reminders on" : "Remind me";
}

els.remind.addEventListener("click", async () => {
  if (remindersOn) {
    setReminders(false);
    scheduleReminders(readForm());
    return;
  }

  if (!("Notification" in window)) {
    els.remindStatus.textContent =
      "This browser does not support notifications. The countdown still works.";
    return;
  }

  const permission =
    Notification.permission === "default"
      ? await Notification.requestPermission()
      : Notification.permission;
  if (permission !== "granted") {
    els.remindStatus.textContent =
      "Notifications are blocked. Allow them in your browser settings to get reminders.";
    return;
  }

  setReminders(true);
  scheduleReminders(readForm());
});

/* ---- favorites */

function renderFavorites() {
  els.favoritesList.replaceChildren();
  els.favoritesEmpty.hidden = favorites.length > 0;

  favorites.forEach((favorite) => {
    const item = createElement("li", "chip-item");
    const use = createElement("button", "chip chip-wide", favorite.name);
    use.append(createElement("span", "chip-meta", `${favorite.travel} min`));
    use.addEventListener("click", () => {
      els.destination.value = favorite.name;
      els.travel.value = String(favorite.travel);
      update(true);
    });

    const remove = createElement("button", "chip-remove", "×", {
      "aria-label": `Remove ${favorite.name}`,
    });
    remove.addEventListener("click", () => {
      favorites = favorites.filter((f) => f.name !== favorite.name);
      storage.saveFavorites(favorites);
      renderFavorites();
    });

    item.append(use, remove);
    els.favoritesList.append(item);
  });
}

els.saveFavorite.addEventListener("click", () => {
  const form = readForm();
  if (!form.destination) return;
  const existing = favorites.find(
    (f) => f.name.toLowerCase() === form.destination.toLowerCase(),
  );
  if (existing) {
    existing.travel = form.travel;
  } else {
    favorites.push({ name: form.destination, travel: form.travel });
  }
  storage.saveFavorites(favorites);
  renderFavorites();
  els.favoriteStatus.textContent = `${form.destination} saved with ${form.travel} min of travel.`;
});

els.destination.addEventListener(
  "input",
  () => (els.favoriteStatus.textContent = ""),
);

/* ---- history */

function addHistory(form: Form) {
  const same = (entry: HistoryEntry) =>
    entry.destination === form.destination &&
    entry.meeting === form.meeting &&
    entry.travel === form.travel &&
    entry.prep === form.prep &&
    entry.buffer === form.buffer;

  history = [
    { ...form, savedAt: Date.now() },
    ...history.filter((entry) => !same(entry)),
  ].slice(0, HISTORY_LIMIT);
  storage.saveHistory(history);
  renderHistory();
}

function renderHistory() {
  els.historyList.replaceChildren();
  els.historyEmpty.hidden = history.length > 0;
  els.clearHistory.hidden = history.length === 0;

  history.forEach((entry) => {
    const item = createElement("li", "history-item");
    const button = createElement("button", "history-button");
    const parts = [`${entry.travel} min travel`];
    if (entry.prep > 0) parts.push(`${entry.prep} min prep`);
    if (entry.buffer > 0) parts.push(`${entry.buffer} min buffer`);

    button.append(
      createElement("span", "history-time", entry.meeting),
      createElement(
        "span",
        "history-name",
        entry.destination || "No destination",
      ),
      createElement("span", "history-detail", parts.join(", ")),
    );
    button.addEventListener("click", () => {
      writeForm(entry);
      update(false);
      $("#planner").scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
      });
    });

    item.append(button);
    els.historyList.append(item);
  });
}

els.clearHistory.addEventListener("click", () => {
  history = [];
  storage.saveHistory(history);
  renderHistory();
});

/* ------------------------------------------------------------------ boot */

const saved = storage.loadForm();
writeForm({
  destination: saved.destination ?? "",
  meeting: saved.meeting ?? "",
  travel: saved.travel ?? 25,
  prep: saved.prep ?? 30,
  buffer: saved.buffer ?? 10,
});
renderFavorites();
renderHistory();
update(false);

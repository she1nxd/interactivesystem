function createRooms(floorNumber, roomNumbers, positions) {
  return roomNumbers.map((roomNumber, index) => {
    const name = typeof roomNumber === "number" ? `U${floorNumber}${roomNumber}` : roomNumber;
    const importedRoom = (window.bakalariRooms || []).find((room) => room.code === name);
    const position = positions[index];

    return {
      id: name,
      name,
      floorNumber,
      roomNumber,
      x: position.x,
      y: position.y,
      width: position.width,
      height: position.height,
      hasData: Boolean(importedRoom),
      schedule: importedRoom ? importedRoom.schedule : []
    };
  });
}

const translations = {
  en: {
    siteEyebrow: "Interactive School System",
    appTitle: "Classroom availability",
    pageTitle: "Classroom Availability",
    chooseLanguage: "Choose language",
    mapControls: "Map controls",
    selectFloor: "Select floor",
    floorMapLabel: "Interactive floor plan",
    searchRoom: "Search room",
    roomPlaceholder: "e.g. U21",
    statusLegend: "Room status legend",
    freeLegend: "Free according to timetable",
    greenPeriodsLegend: "Green rooms show free lesson periods",
    occupiedLegend: "Occupied during lessons and scheduled breaks",
    unavailableLegend: "No timetable data",
    firstFloor: "First floor",
    secondFloor: "Second floor",
    roomLegend: "Room legend",
    goToRoom: "Go to",
    showFreePeriods: "Show free periods",
    showSchedule: "Show today's schedule",
    freePeriodsShown: "free periods shown",
    rooms: "rooms",
    withoutData: "without data",
    free: "Free",
    occupied: "Occupied",
    noTimetableData: "No timetable data",
    freePeriodsStatus: "Free periods",
    classroom: "Classroom",
    floor: "Floor",
    roomNumber: "Room number",
    currentStatus: "Current status",
    betweenLessons: "Between lessons",
    noScheduledLesson: "No scheduled lesson",
    freeLessonPeriods: "Free lesson periods",
    todaySchedule: "Today's schedule",
    noFreePeriods: "No free periods",
    freePrefix: "- free;",
    noLessonsToday: "No lessons scheduled for this room today.",
    importPrompt: "Run import-bakalari.ps1 to load this week's timetable.",
    nextLesson: "Next lesson:",
    at: "at",
    selectClassroom: "Select a classroom",
    selectClassroomHelp: "Click a room on the map to see its schedule and availability.",
    importTimetable: "Import timetable",
    importButton: "Import Bakalari data",
    importViaServer: "Start serve-local.ps1 to import from this page.",
    importing: "Importing Bakalari timetable…",
    importComplete: "Import complete. Reloading timetable…",
    importFailed: "Import failed. Check the local server window for details."
  },
  cs: {
    siteEyebrow: "Interaktivní školní systém",
    appTitle: "Dostupnost učeben",
    pageTitle: "Dostupnost učeben",
    chooseLanguage: "Vyberte jazyk",
    mapControls: "Ovládání mapy",
    selectFloor: "Vyberte patro",
    floorMapLabel: "Interaktivní mapa učeben",
    searchRoom: "Hledat učebnu",
    roomPlaceholder: "např. U21",
    statusLegend: "Legenda dostupnosti učeben",
    freeLegend: "Volná podle rozvrhu",
    greenPeriodsLegend: "Zelené učebny zobrazují volné hodiny",
    occupiedLegend: "Obsazená během výuky a přestávek",
    unavailableLegend: "Chybí rozvrh",
    firstFloor: "1. patro",
    secondFloor: "2. patro",
    roomLegend: "Legenda místností",
    goToRoom: "Přejít",
    showFreePeriods: "Zobrazit volné hodiny",
    showSchedule: "Zobrazit dnešní rozvrh",
    freePeriodsShown: "zobrazeny volné hodiny",
    rooms: "učeben",
    withoutData: "bez rozvrhu",
    free: "Volná",
    occupied: "Obsazená",
    noTimetableData: "Chybí rozvrh",
    freePeriodsStatus: "Volné hodiny",
    classroom: "Učebna",
    floor: "Patro",
    roomNumber: "Číslo učebny",
    currentStatus: "Aktuální stav",
    betweenLessons: "Mezi hodinami",
    noScheduledLesson: "Nyní není rozvrhovaná hodina",
    freeLessonPeriods: "Volné hodiny",
    todaySchedule: "Dnešní rozvrh",
    noFreePeriods: "Žádné volné hodiny",
    freePrefix: "- volno;",
    noLessonsToday: "Dnes zde nejsou naplánované hodiny.",
    importPrompt: "Spusťte import-bakalari.ps1 pro načtení rozvrhu na tento týden.",
    nextLesson: "Další hodina:",
    at: "v",
    selectClassroom: "Vyberte učebnu",
    selectClassroomHelp: "Kliknutím na učebnu v mapě zobrazíte její rozvrh a dostupnost.",
    importTimetable: "Načíst rozvrh",
    importButton: "Načíst rozvrh z Bakalářů",
    importViaServer: "Pro import spusťte serve-local.ps1.",
    importing: "Načítám rozvrh z Bakalářů…",
    importComplete: "Import dokončen. Aktualizuji rozvrh…",
    importFailed: "Import se nezdařil. Podrobnosti najdete v okně místního serveru."
  }
};

const englishSubjects = {
  "Anglický jazyk": "English",
  "Anglický seminář": "English Seminar",
  "Automatizace": "Automation",
  "Automatizace a robotika": "Automation and Robotics",
  "Český jazyk a literatura": "Czech Language and Literature",
  "Chemie": "Chemistry",
  "Dějepis": "History",
  "Ekonomika": "Economics",
  "Ekonomika podniku": "Business Economics",
  "Elektrotechnika": "Electrical Engineering",
  "Fyzika": "Physics",
  "Hardware": "Hardware",
  "Logistika": "Logistics",
  "Matematický seminář": "Mathematics Seminar",
  "Matematika": "Mathematics",
  "Materiály": "Materials",
  "Mechanika": "Mechanics",
  "Mechatronika": "Mechatronics",
  "Německý jazyk": "German",
  "Občanská nauka": "Civics",
  "Obchodní právo": "Commercial Law",
  "Operační systémy": "Operating Systems",
  "Počítačové sítě": "Computer Networks",
  "Řízení jakosti": "Quality Management",
  "Speciální technologie": "Special Technologies",
  "Stavba a provoz strojů": "Machine Construction and Operation",
  "Strojírenská technologie": "Manufacturing Technology",
  "Strojnictví": "Mechanical Engineering",
  "Technická dokumentace": "Technical Documentation",
  "Technické kreslení": "Technical Drawing",
  "Technické materiály": "Engineering Materials",
  "Technologie": "Technology",
  "Třídnická hodina": "Homeroom",
  "Výrobky a formy": "Products and Molds",
  "Základy ekologie": "Basics of Ecology",
  "Základy práva": "Basics of Law"
};

const floors = [
  {
    id: 0,
    nameKey: "firstFloor",
    rooms: createRooms(1, [1, 2, 3, 4, "KOM1", "KOM2"], [
      { x: 79, y: 63, width: 14, height: 28 },
      { x: 60, y: 63, width: 14, height: 28 },
      { x: 41, y: 63, width: 14, height: 28 },
      { x: 22, y: 63, width: 14, height: 28 },
      { x: 68, y: 7, width: 14, height: 34 },
      { x: 83, y: 7, width: 14, height: 34 }
    ])
  },
  {
    id: 1,
    nameKey: "secondFloor",
    rooms: createRooms(2, [1, 2, 3, 4, 5], [
      { x: 79, y: 63, width: 16, height: 28 },
      { x: 60, y: 63, width: 16, height: 28 },
      { x: 41, y: 63, width: 16, height: 28 },
      { x: 22, y: 63, width: 16, height: 28 },
      { x: 3, y: 63, width: 16, height: 28 }
    ])
  }
];

function getInitialLanguage() {
  try {
    return window.localStorage.getItem("classroom-language") === "cs" ? "cs" : "en";
  } catch (error) {
    console.warn("Could not read the saved language preference.", error);
    return "en";
  }
}

const state = {
  selectedFloor: 0,
  selectedRoom: null,
  showRoomLegend: false,
  search: "",
  showFreePeriods: false,
  language: getInitialLanguage(),
  importStatus: ""
};

const elements = {
  siteEyebrow: document.querySelector("#site-eyebrow"),
  appTitle: document.querySelector("#app-title"),
  languagePicker: document.querySelector("#language-picker"),
  languageButtons: document.querySelectorAll("[data-language]"),
  mapControls: document.querySelector("#map-controls"),
  floorTabs: document.querySelector("#floor-tabs"),
  floorTitle: document.querySelector("#floor-title"),
  floorMap: document.querySelector("#floor-map"),
  mapSummary: document.querySelector("#map-summary"),
  roomLocationButton: document.querySelector("#room-location-button"),
  roomLocationList: document.querySelector("#room-location-list"),
  roomDetails: document.querySelector("#room-details"),
  search: document.querySelector("#room-search"),
  searchLabel: document.querySelector("#search-label"),
  statusLegend: document.querySelector("#status-legend"),
  freePeriodsToggle: document.querySelector("#free-periods-toggle"),
  importButton: document.querySelector("#import-bakalari"),
  importStatus: document.querySelector("#import-status"),
  freeLegendText: document.querySelector("#free-legend-text"),
  occupiedLegendText: document.querySelector("#occupied-legend-text"),
  unavailableLegendText: document.querySelector("#unavailable-legend-text"),
  occupiedLegend: document.querySelector("#occupied-legend"),
  currentDate: document.querySelector("#current-date"),
  currentTime: document.querySelector("#current-time")
};

function t(key) {
  return translations[state.language][key];
}

function translateSubject(subject) {
  return state.language === "en" ? englishSubjects[subject] || subject : subject;
}

function applyLanguage() {
  document.documentElement.lang = state.language;
  document.title = t("pageTitle");
  elements.siteEyebrow.textContent = t("siteEyebrow");
  elements.appTitle.textContent = t("appTitle");
  elements.languagePicker.setAttribute("aria-label", t("chooseLanguage"));
  elements.languageButtons.forEach((button) => {
    const active = button.dataset.language === state.language;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  elements.mapControls.setAttribute("aria-label", t("mapControls"));
  elements.floorTabs.setAttribute("aria-label", t("selectFloor"));
  elements.floorMap.setAttribute("aria-label", t("floorMapLabel"));
  elements.searchLabel.textContent = t("searchRoom");
  elements.search.placeholder = t("roomPlaceholder");
  elements.statusLegend.setAttribute("aria-label", t("statusLegend"));
  elements.freeLegendText.textContent = state.showFreePeriods ? t("greenPeriodsLegend") : t("freeLegend");
  elements.occupiedLegendText.textContent = t("occupiedLegend");
  elements.unavailableLegendText.textContent = t("unavailableLegend");
  elements.importButton.textContent = t("importButton");
  elements.importStatus.textContent = state.importStatus ? t(state.importStatus) : "";
  updateClock();
  render();
}

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function timeToMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function getTodaysSchedule(room, now = new Date()) {
  const today = localDateString(now);
  return room.schedule.filter((lesson) => lesson.date === today);
}

function getFreePeriods(room, now = new Date()) {
  const occupiedPeriods = new Set(getTodaysSchedule(room, now).map((lesson) => lesson.period));
  return (window.bakalariPeriods || []).filter((period) => !occupiedPeriods.has(period));
}

function formatPeriod(period) {
  if (state.language === "cs") {
    return `${period}.`;
  }

  const lastTwoDigits = period % 100;
  const suffix = lastTwoDigits >= 11 && lastTwoDigits <= 13
    ? "th"
    : ({ 1: "st", 2: "nd", 3: "rd" }[period % 10] || "th");
  return `${period}${suffix}`;
}

function formatPeriodList(periods) {
  if (!periods.length) {
    return t("noFreePeriods");
  }

  return `${t("freePrefix")} ${periods.map(formatPeriod).join(", ")}`;
}

function getCurrentBreak(room, now = new Date()) {
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const lessons = getTodaysSchedule(room, now)
    .slice()
    .sort((left, right) => timeToMinutes(left.start) - timeToMinutes(right.start));

  for (let index = 0; index < lessons.length - 1; index += 1) {
    const previousEnd = timeToMinutes(lessons[index].end);
    const nextStart = timeToMinutes(lessons[index + 1].start);
    const breakLength = nextStart - previousEnd;

    if (
      [5, 10, 15].includes(breakLength) &&
      currentMinutes >= previousEnd &&
      currentMinutes < nextStart
    ) {
      return { start: lessons[index].end, end: lessons[index + 1].start };
    }
  }
}

function getRoomStatus(room, now = new Date()) {
  if (!room.hasData) {
    return "unavailable";
  }

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const isInLesson = getTodaysSchedule(room, now).some((lesson) => (
    currentMinutes >= timeToMinutes(lesson.start) &&
    currentMinutes < timeToMinutes(lesson.end)
  ));
  return isInLesson || getCurrentBreak(room, now) ? "occupied" : "free";
}

function getCurrentLesson(room, now = new Date()) {
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return getTodaysSchedule(room, now).find((lesson) => (
    currentMinutes >= timeToMinutes(lesson.start) &&
    currentMinutes < timeToMinutes(lesson.end)
  ));
}

function getNextLesson(room, now = new Date()) {
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return getTodaysSchedule(room, now).find((lesson) => timeToMinutes(lesson.start) > currentMinutes);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[character]);
}

function renderFloorTabs() {
  elements.floorTabs.innerHTML = floors.map((floor, index) => `
    <button class="floor-tab ${index === state.selectedFloor ? "active" : ""}"
      type="button" role="tab" aria-label="${t(floor.nameKey)}" aria-selected="${index === state.selectedFloor}" data-floor="${index}">
      ${t(floor.nameKey)}
    </button>
  `).join("");

  elements.floorTabs.querySelectorAll("[data-floor]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedFloor = Number(button.dataset.floor);
      state.selectedRoom = null;
      render();
    });
  });
}

function renderRoomLegend() {
  elements.roomLocationButton.textContent = t("roomLegend");
  elements.roomLocationButton.setAttribute("aria-expanded", String(state.showRoomLegend));
  elements.roomLocationList.hidden = !state.showRoomLegend;
  if (!state.showRoomLegend) {
    elements.roomLocationList.innerHTML = "";
    return;
  }

  elements.roomLocationList.innerHTML = floors.map((floor, floorIndex) => {
    const rows = new Map();
    floor.rooms.forEach((room) => {
      if (!rows.has(room.y)) rows.set(room.y, []);
      rows.get(room.y).push(room);
    });

    return `
      <section class="room-location-floor">
        <h3>${t(floor.nameKey)}</h3>
        ${Array.from(rows.values()).sort((a, b) => a[0].y - b[0].y).map((rooms) => `
          <ul class="room-location-row">
            ${rooms.sort((a, b) => a.x - b.x).map((room) => `
              <li class="room-location-item" data-preview-room="${escapeHtml(room.id)}"
                data-floor-index="${floorIndex}">
                <button class="room-location-name" type="button">${escapeHtml(room.name)}</button>
                <button class="room-go-to" type="button"
                  aria-label="${t("goToRoom")} ${escapeHtml(room.name)}">${t("goToRoom")}</button>
              </li>
            `).join("")}
          </ul>
        `).join("")}
      </section>
    `;
  }).join("");

  const previewRoom = (item) => {
    state.selectedFloor = Number(item.dataset.floorIndex);
    state.selectedRoom = item.dataset.previewRoom;
    state.search = "";
    elements.search.value = "";
    renderFloorTabs();
    renderMap();
    renderDetails();
  };

  const goToRoom = (item) => {
    state.selectedFloor = Number(item.dataset.floorIndex);
    state.selectedRoom = item.dataset.previewRoom;
    state.search = "";
    elements.search.value = "";
    state.showRoomLegend = false;
    render();

    const roomButton = Array.from(elements.floorMap.querySelectorAll("[data-room]"))
      .find((room) => room.dataset.room === state.selectedRoom);
    if (roomButton) {
      roomButton.scrollIntoView({ behavior: "smooth", block: "center" });
      roomButton.focus();
    }
  };

  elements.roomLocationList.querySelectorAll(".room-location-item").forEach((item) => {
    item.addEventListener("mouseenter", () => previewRoom(item));
    item.addEventListener("focusin", () => previewRoom(item));
    item.addEventListener("click", () => goToRoom(item));
  });
}

function renderMap() {
  const floor = floors[state.selectedFloor];
  const now = new Date();
  const rooms = floor.rooms.filter((room) => room.name.toLowerCase().includes(state.search.toLowerCase()));
  const statuses = floor.rooms.map((room) => getRoomStatus(room, now));
  const occupied = statuses.filter((status) => status === "occupied").length;
  const free = statuses.filter((status) => status === "free").length;
  const unknown = statuses.filter((status) => status === "unavailable").length;

  elements.freePeriodsToggle.setAttribute("aria-pressed", String(state.showFreePeriods));
  elements.freePeriodsToggle.textContent = state.showFreePeriods ? t("showSchedule") : t("showFreePeriods");
  elements.freeLegendText.textContent = state.showFreePeriods ? t("greenPeriodsLegend") : t("freeLegend");
  elements.occupiedLegend.hidden = state.showFreePeriods;
  elements.floorTitle.textContent = t(floor.nameKey);
  elements.mapSummary.textContent = state.showFreePeriods
    ? `${floor.rooms.filter((room) => room.hasData).length} ${t("rooms")} · ${t("freePeriodsShown")} · ${unknown} ${t("withoutData")}`
    : state.language === "cs"
      ? `${free} volných · ${occupied} obsazených · ${unknown} ${t("withoutData")}`
      : `${free} free · ${occupied} occupied · ${unknown} ${t("withoutData")}`;
  elements.floorMap.innerHTML = `
    <div class="map-wall horizontal" aria-hidden="true"></div>
    <div class="map-wall vertical" aria-hidden="true"></div>
    ${rooms.map((room) => {
      const status = state.showFreePeriods && room.hasData ? "free" : getRoomStatus(room, now);
      const todaySchedule = getTodaysSchedule(room, now);
      const scheduleText = !room.hasData
        ? t("importTimetable")
        : state.showFreePeriods
          ? formatPeriodList(getFreePeriods(room, now))
          : todaySchedule.length
            ? todaySchedule.map((lesson) => `${lesson.start}–${lesson.end} ${escapeHtml(translateSubject(lesson.subject))}`).join("<br>")
            : t("noLessonsToday");
      const ariaStatus = state.showFreePeriods && room.hasData
        ? t("freePeriodsStatus")
        : status === "unavailable" ? t("noTimetableData") : t(status);
      return `
        <button class="room ${status} ${state.selectedRoom === room.id ? "selected" : ""}"
          type="button" data-room="${room.id}" aria-label="${t("classroom")} ${room.name}, ${ariaStatus}"
          style="left:${room.x}%;top:${room.y}%;width:${room.width}%;height:${room.height}%">
          <span class="room-label">${room.name}</span>
          <span class="room-status">${scheduleText}</span>
        </button>
      `;
    }).join("")}
  `;

  elements.floorMap.querySelectorAll("[data-room]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedRoom = button.dataset.room;
      render();
    });
  });
}

function renderDetails() {
  const room = floors[state.selectedFloor].rooms.find((item) => item.id === state.selectedRoom);
  if (!room) {
    elements.roomDetails.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">?</span>
        <h2>${t("selectClassroom")}</h2>
        <p>${t("selectClassroomHelp")}</p>
      </div>
    `;
    return;
  }

  const liveStatus = getRoomStatus(room);
  const status = state.showFreePeriods && room.hasData ? "free" : liveStatus;
  const currentLesson = getCurrentLesson(room);
  const currentBreak = getCurrentBreak(room);
  const nextLesson = getNextLesson(room);
  const todaySchedule = getTodaysSchedule(room);
  const statusLabel = state.showFreePeriods && room.hasData
    ? t("freePeriodsStatus")
    : t(status === "unavailable" ? "noTimetableData" : status);
  const currentStatusText = currentLesson
    ? `${currentLesson.start}–${currentLesson.end}`
    : currentBreak
      ? `${t("betweenLessons")} (${currentBreak.start}–${currentBreak.end})`
      : t("noScheduledLesson");
  const scheduleDetails = !room.hasData
    ? `<p class="schedule-meta">${t("importPrompt")}</p>`
    : state.showFreePeriods
      ? `<p class="schedule-meta">${formatPeriodList(getFreePeriods(room))}</p>`
      : todaySchedule.length
        ? todaySchedule.map((lesson) => `
          <div class="schedule-item">
            <span class="schedule-time">${lesson.start}–${lesson.end}</span>
            <div>
              <div class="schedule-subject">${escapeHtml(translateSubject(lesson.subject))}</div>
              <div class="schedule-meta">${escapeHtml(lesson.className)}</div>
            </div>
          </div>
        `).join("")
        : `<p class="schedule-meta">${t("noLessonsToday")}</p>`;

  elements.roomDetails.innerHTML = `
    <div class="room-header">
      <div>
        <p class="eyebrow">${t(floors[state.selectedFloor].nameKey)} · ${t("classroom")}</p>
        <h2>${t("classroom")} ${room.name}</h2>
      </div>
      <span class="status-badge ${status}">${statusLabel}</span>
    </div>
    <dl class="detail-list">
      <div><dt>${t("floor")}</dt><dd>${room.floorNumber}</dd></div>
      <div><dt>${t("roomNumber")}</dt><dd>${room.roomNumber}</dd></div>
      <div><dt>${t("currentStatus")}</dt><dd>${currentStatusText}</dd></div>
    </dl>
    <h3 class="schedule-title">${state.showFreePeriods ? t("freeLessonPeriods") : t("todaySchedule")}</h3>
    ${scheduleDetails}
    ${nextLesson ? `<p class="schedule-meta">${t("nextLesson")} <strong>${escapeHtml(translateSubject(nextLesson.subject))}</strong> ${t("at")} ${nextLesson.start}.</p>` : ""}
  `;
}

function updateClock() {
  const now = new Date();
  const locale = state.language === "cs" ? "cs-CZ" : "en-GB";
  elements.currentDate.textContent = now.toLocaleDateString(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
  elements.currentTime.textContent = now.toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
}

function render() {
  renderFloorTabs();
  renderMap();
  renderRoomLegend();
  renderDetails();
}

elements.search.addEventListener("input", (event) => {
  state.search = event.target.value.trim();
  renderMap();
});

elements.freePeriodsToggle.addEventListener("click", () => {
  state.showFreePeriods = !state.showFreePeriods;
  render();
});

elements.roomLocationButton.addEventListener("click", () => {
  state.showRoomLegend = !state.showRoomLegend;
  renderRoomLegend();
});

elements.languageButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.language = button.dataset.language;
    try {
      window.localStorage.setItem("classroom-language", state.language);
    } catch (error) {
      console.warn("Could not save the language preference.", error);
    }
    applyLanguage();
  });
});

elements.importButton.addEventListener("click", async () => {
  if (window.location.protocol === "file:") {
    state.importStatus = "importViaServer";
    elements.importStatus.textContent = t(state.importStatus);
    return;
  }

  elements.importButton.disabled = true;
  state.importStatus = "importing";
  elements.importStatus.textContent = t(state.importStatus);
  try {
    const response = await fetch("/api/import", { method: "POST" });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      throw new Error(result.message || "The timetable import failed.");
    }

    state.importStatus = "importComplete";
    elements.importStatus.textContent = t(state.importStatus);
    window.setTimeout(() => window.location.reload(), 500);
  } catch (error) {
    console.error("Bakalari timetable import failed.", error);
    state.importStatus = "importFailed";
    elements.importStatus.textContent = t(state.importStatus);
    elements.importButton.disabled = false;
  }
});

applyLanguage();
setInterval(() => {
  renderMap();
  renderDetails();
}, 30000);
setInterval(updateClock, 1000);

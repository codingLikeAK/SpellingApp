const STORAGE_KEY = "wortweise-progress-v1";
const LISTS_KEY = "wortweise-word-lists-v1";
const ACTIVE_LIST_KEY = "wortweise-active-list-v1";
const SPEECH_SETTINGS_KEY = "wortweise-speech-settings-v1";
const STACK_COUNT_KEY = "wortweise-stack-count-v1";
const CIRCULATION_LIMIT_KEY = "wortweise-circulation-limit-v1";
const THEME_KEY = "wortweise-theme-v1";
const DEFAULT_CIRCULATION_LIMIT = 10;
const MIN_CIRCULATION_LIMIT = 1;
const MAX_CIRCULATION_LIMIT = 1000;
const DEFAULT_STACK_COUNT = 5;
const MIN_STACK_COUNT = 3;
const MAX_STACK_COUNT = 5;
const LEGACY_MAX_STACK_COUNT = 7;
const ERROR_RETRY_DELAY = 2;
const PROMOTION_COOLDOWN_DELAY = 2;
const DEFAULT_SPEECH_SETTINGS = { voiceURI: "", rate: 0.9 };
const elements = {
  stackList: document.querySelector("#stack-list"),
  stackCountInput: document.querySelector("#stack-count-input"),
  circulationLimitInput: document.querySelector("#circulation-limit-input"),
  stackCountDefault: document.querySelector("#stack-count-default"),
  stackDialog: document.querySelector("#stack-dialog"),
  stackDialogClose: document.querySelector("#stack-dialog-close"),
  stackDialogHeading: document.querySelector("#stack-dialog-heading"),
  stackDialogCaption: document.querySelector("#stack-dialog-caption"),
  stackDialogWords: document.querySelector("#stack-dialog-words"),
  totalCount: document.querySelector("#total-count"),
  progressCaption: document.querySelector("#progress-caption"),
  currentStackLabel: document.querySelector("#current-stack-label"),
  wordPrompt: document.querySelector("#word-prompt"),
  wordHint: document.querySelector("#word-hint"),
  answerInput: document.querySelector("#answer-input"),
  answerForm: document.querySelector("#answer-form"),
  checkButton: document.querySelector("#check-button"),
  listenButton: document.querySelector("#listen-button"),
  correctionCard: document.querySelector("#correction-card"),
  submittedWord: document.querySelector("#submitted-word"),
  correctWord: document.querySelector("#correct-word"),
  voiceSelect: document.querySelector("#voice-select"),
  rateSlider: document.querySelector("#rate-slider"),
  rateValue: document.querySelector("#rate-value"),
  speechNote: document.querySelector("#speech-note"),
  feedback: document.querySelector("#feedback"),
  successCard: document.querySelector("#success-card"),
  successWord: document.querySelector("#success-word"),
  saveStatus: document.querySelector("#save-status"),
  wordFile: document.querySelector("#word-file"),
  wordList: document.querySelector("#word-list"),
  wordEntryForm: document.querySelector("#word-entry-form"),
  wordListName: document.querySelector("#word-list-name"),
  wordListSelect: document.querySelector("#word-list-select"),
  deleteListButton: document.querySelector("#delete-list-button"),
  themeToggle: document.querySelector("#theme-toggle"),
  wordOverviewToggle: document.querySelector("#word-overview-toggle"),
  wordOverview: document.querySelector("#word-overview"),
  wordOverviewCount: document.querySelector("#word-overview-count"),
  wordOverviewList: document.querySelector("#word-overview-list"),
  exportButton: document.querySelector("#export-button"),
  resetProgressButton: document.querySelector("#reset-progress-button"),
  backupFile: document.querySelector("#backup-file"),
  backupMessage: document.querySelector("#backup-message"),
};

let savedStackCount = DEFAULT_STACK_COUNT;
let stackCount = loadStackCount();
let circulationLimit = loadCirculationLimit();
let lists = loadLists();
let activeListId = loadActiveListId();
let words = getActiveList()?.words ?? [];
let speechSettings = loadSpeechSettings();
let currentWordId = null;
let feedbackTimer;
let successTimer;
let speechStartTimer = null;
let studyTurns = 0;
const retryQueue = [];
const promotionQueue = [];

function clearStudyQueues() {
  retryQueue.length = 0;
  promotionQueue.length = 0;
}

function removeQueueEntries(wordId) {
  retryQueue.splice(0, retryQueue.length, ...retryQueue.filter((retry) => retry.id !== wordId));
  promotionQueue.splice(0, promotionQueue.length, ...promotionQueue.filter((promotion) => promotion.id !== wordId));
}

function removePromotionEntry(wordId) {
  promotionQueue.splice(0, promotionQueue.length, ...promotionQueue.filter((promotion) => promotion.id !== wordId));
}

function loadTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch (error) {
    console.error("Das Theme konnte nicht geladen werden.", error);
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = theme;
  elements.themeToggle.setAttribute("aria-pressed", String(isDark));
  elements.themeToggle.setAttribute("aria-label", isDark ? "Light Mode einschalten" : "Dark Mode einschalten");
  elements.themeToggle.querySelector(".theme-icon").textContent = isDark ? "☀" : "☾";
  elements.themeToggle.querySelector(".theme-label").textContent = isDark ? "Light" : "Dark";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isDark ? "#151915" : "#f5f6f2");
}

let theme = loadTheme();
applyTheme(theme);

function loadStackCount() {
  try {
    const stored = localStorage.getItem(STACK_COUNT_KEY);
    if (stored === null) return DEFAULT_STACK_COUNT;
    const saved = Number(stored);
    if (!Number.isInteger(saved)) return DEFAULT_STACK_COUNT;
    savedStackCount = Math.min(LEGACY_MAX_STACK_COUNT, Math.max(MIN_STACK_COUNT, saved));
    return Math.min(MAX_STACK_COUNT, Math.max(MIN_STACK_COUNT, saved));
  } catch (error) {
    console.error("Die Stapelanzahl konnte nicht geladen werden.", error);
    return DEFAULT_STACK_COUNT;
  }
}

function saveStackCount() {
  try {
    localStorage.setItem(STACK_COUNT_KEY, String(stackCount));
  } catch (error) {
    console.error("Die Stapelanzahl konnte nicht gespeichert werden.", error);
    elements.saveStatus.textContent = "Einstellungen konnten nicht gespeichert werden";
  }
}

function loadCirculationLimit() {
  try {
    const stored = localStorage.getItem(CIRCULATION_LIMIT_KEY);
    if (stored === null) return DEFAULT_CIRCULATION_LIMIT;
    const saved = Number(stored);
    if (!Number.isInteger(saved)) return DEFAULT_CIRCULATION_LIMIT;
    return Math.min(MAX_CIRCULATION_LIMIT, Math.max(MIN_CIRCULATION_LIMIT, saved));
  } catch (error) {
    console.error("Das Umlauflimit konnte nicht geladen werden.", error);
    return DEFAULT_CIRCULATION_LIMIT;
  }
}

function saveCirculationLimit() {
  try {
    localStorage.setItem(CIRCULATION_LIMIT_KEY, String(circulationLimit));
  } catch (error) {
    console.error("Das Umlauflimit konnte nicht gespeichert werden.", error);
    elements.saveStatus.textContent = "Einstellungen konnten nicht gespeichert werden";
  }
}

function setCirculationLimit(nextLimit) {
  const parsedLimit = Number(nextLimit);
  if (!Number.isInteger(parsedLimit) || nextLimit === "") {
    elements.circulationLimitInput.value = String(circulationLimit);
    return;
  }
  circulationLimit = Math.min(
    MAX_CIRCULATION_LIMIT,
    Math.max(MIN_CIRCULATION_LIMIT, parsedLimit),
  );
  elements.circulationLimitInput.value = String(circulationLimit);
  saveCirculationLimit();
  renderStudy();
  setFeedback(`${circulationLimit} Wörter können maximal im Umlauf sein.`);
}

function setStackCount(nextCount) {
  const parsedCount = Number(nextCount);
  if (!Number.isInteger(parsedCount) || nextCount === "") {
    elements.stackCountInput.value = String(stackCount);
    return;
  }
  const normalized = Math.min(
    MAX_STACK_COUNT,
    Math.max(MIN_STACK_COUNT, parsedCount),
  );
  if (normalized === stackCount) {
    elements.stackCountInput.value = String(stackCount);
    return;
  }

  const previousCount = stackCount;
  lists.forEach((list) => {
    list.words.forEach((word) => {
      word.stack = remapStackIndex(word.stack, previousCount, normalized);
    });
  });

  stackCount = normalized;
  elements.stackCountInput.value = String(stackCount);
  saveStackCount();
  saveProgress();
  currentWordId = null;
  clearStudyQueues();
  studyTurns = 0;
  renderStudy();
  setFeedback(`${stackCount} Ablageflächen aktiviert.`);
}

function remapStackIndex(stackIndex, previousCount, nextCount) {
  if (stackIndex === 0) return 0;
  if (stackIndex === previousCount - 1) return nextCount - 1;
  if (nextCount > previousCount) return stackIndex;

  const remapped = Math.round((stackIndex * (nextCount - 2)) / (previousCount - 2));
  return Math.min(nextCount - 2, Math.max(1, remapped));
}

function getStacks() {
  return Array.from({ length: stackCount }, (_, index) => {
    if (index === 0) return { name: "Vorrat", description: "Neue Wörter" };
    if (index === stackCount - 1) return { name: "Tresor", description: "Gelernt" };
    return { name: `Stapel ${index + 1}`, description: "Wiederholen" };
  });
}

function loadProgress() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new Error("Ungültiges Datenformat.");
    return parsed
      .filter((word) => isValidWord(word, savedStackCount))
      .map((word) => ({
        ...word,
        stack: remapStackIndex(word.stack, savedStackCount, stackCount),
      }));
  } catch (error) {
    console.error("Der gespeicherte Lernstand konnte nicht gelesen werden.", error);
    elements.saveStatus.textContent = "Lernstand konnte nicht geladen werden";
    return [];
  }
}

function loadLists() {
  try {
    const saved = localStorage.getItem(LISTS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length) {
        const validLists = parsed.filter((list) =>
          list
          && typeof list.id === "string"
          && typeof list.name === "string"
          && Array.isArray(list.words)
          && list.words.every((word) => isValidWord(word, savedStackCount)));
        if (validLists.length) {
          return validLists.map((list) => ({
            ...list,
            words: list.words.map((word) => ({
              ...word,
              stack: remapStackIndex(word.stack, savedStackCount, stackCount),
            })),
          }));
        }
      }
    }
  } catch (error) {
    console.error("Die Wortlisten konnten nicht geladen werden.", error);
  }

  const legacyWords = loadProgress();
  return [{
    id: crypto.randomUUID(),
    name: "Meine Wortliste",
    words: legacyWords,
  }];
}

function loadActiveListId() {
  try {
    const saved = localStorage.getItem(ACTIVE_LIST_KEY);
    if (saved && lists.some((list) => list.id === saved)) return saved;
  } catch (error) {
    console.error("Die aktive Wortliste konnte nicht geladen werden.", error);
  }
  return lists[0]?.id ?? null;
}

function getActiveList() {
  return lists.find((list) => list.id === activeListId) ?? lists[0] ?? null;
}

function saveLists() {
  try {
    localStorage.setItem(LISTS_KEY, JSON.stringify(lists));
    if (activeListId) localStorage.setItem(ACTIVE_LIST_KEY, activeListId);
    return true;
  } catch (error) {
    console.error("Die Wortlisten konnten nicht gespeichert werden.", error);
    elements.saveStatus.textContent = "Wortlisten konnten nicht gespeichert werden";
    return false;
  }
}

function isValidWord(word, maxStackCount = stackCount) {
  return word
    && typeof word.id === "string"
    && typeof word.text === "string"
    && word.text.trim().length > 0
    && Number.isInteger(word.stack)
    && word.stack >= 0
    && word.stack < maxStackCount;
}

function loadSpeechSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SPEECH_SETTINGS_KEY));
    if (!saved || typeof saved !== "object") return { ...DEFAULT_SPEECH_SETTINGS };
    const rate = Number(saved.rate);
    return {
      voiceURI: typeof saved.voiceURI === "string" ? saved.voiceURI : "",
      rate: Number.isFinite(rate) ? Math.min(1.2, Math.max(0.5, rate)) : DEFAULT_SPEECH_SETTINGS.rate,
    };
  } catch (error) {
    console.error("Die Spracheinstellungen konnten nicht geladen werden.", error);
    return { ...DEFAULT_SPEECH_SETTINGS };
  }
}

function saveSpeechSettings() {
  try {
    localStorage.setItem(SPEECH_SETTINGS_KEY, JSON.stringify(speechSettings));
  } catch (error) {
    console.error("Die Spracheinstellungen konnten nicht gespeichert werden.", error);
    elements.saveStatus.textContent = "Einstellungen konnten nicht gespeichert werden";
  }
}

function updateRateLabel() {
  elements.rateValue.textContent = `${speechSettings.rate.toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}×`;
}

function refreshVoiceOptions() {
  if (!("speechSynthesis" in window)) {
    elements.voiceSelect.disabled = true;
    elements.rateSlider.disabled = true;
    elements.speechNote.textContent = "Dieser Browser unterstützt keine Sprachausgabe.";
    return;
  }

  const voices = window.speechSynthesis.getVoices()
    .filter((voice) => voice.lang.toLocaleLowerCase("de-DE").startsWith("de"))
    .sort((a, b) => a.name.localeCompare(b.name, "de"));

  elements.voiceSelect.replaceChildren(new Option("Automatisch (Deutsch)", ""));
  if (speechSettings.voiceURI && voices.length === 0) {
    elements.voiceSelect.add(new Option("Gespeicherte Stimme wird geladen …", speechSettings.voiceURI));
  }
  voices.forEach((voice) => {
    elements.voiceSelect.add(new Option(`${voice.name} (${voice.lang})`, voice.voiceURI));
  });

  if (speechSettings.voiceURI && voices.length > 0
    && !voices.some((voice) => voice.voiceURI === speechSettings.voiceURI)) {
    speechSettings.voiceURI = "";
    saveSpeechSettings();
  }
  elements.voiceSelect.value = speechSettings.voiceURI;
  elements.speechNote.textContent = voices.length
    ? `${voices.length} deutsche ${voices.length === 1 ? "Stimme ist" : "Stimmen sind"} auf diesem Gerät verfügbar.`
    : speechSettings.voiceURI
      ? "Gespeicherte Stimme wird vom Browser geladen."
      : "Keine deutsche Stimme gefunden. Es wird die Browser-Standardstimme verwendet.";
}

function isValidBackup(backup) {
  const backupStackCount = backup.stackCount ?? DEFAULT_STACK_COUNT;
  const hasCirculationLimit = backup.circulationLimit !== undefined;
  const backupCirculationLimit = hasCirculationLimit
    ? backup.circulationLimit
    : DEFAULT_CIRCULATION_LIMIT;
  if (!Number.isInteger(backupStackCount)
    || backupStackCount < MIN_STACK_COUNT
    || backupStackCount > LEGACY_MAX_STACK_COUNT
    || (hasCirculationLimit
      && (!Number.isInteger(backupCirculationLimit)
        || backupCirculationLimit < MIN_CIRCULATION_LIMIT
        || backupCirculationLimit > MAX_CIRCULATION_LIMIT))
    || backup.format !== "wortweise-backup"
    || backup.version !== 1
    || !Array.isArray(backup.words)
    || !backup.words.every((word) => isValidWord(word, backupStackCount))) {
    return false;
  }

  const ids = new Set(backup.words.map((word) => word.id));
  if (ids.size !== backup.words.length) return false;

  if (backup.lists !== undefined) {
    if (!Array.isArray(backup.lists) || !backup.lists.length) return false;
    const listIds = new Set();
    for (const list of backup.lists) {
      if (!list
        || typeof list.id !== "string"
        || typeof list.name !== "string"
        || !list.name.trim()
        || !Array.isArray(list.words)
        || !list.words.every((word) => isValidWord(word, backupStackCount))) return false;
      if (listIds.has(list.id)) return false;
      listIds.add(list.id);
    }
  }

  const listsToCheck = Array.isArray(backup.lists) ? backup.lists : [{ words: backup.words }];
  if (hasCirculationLimit) {
    return listsToCheck.every((list) =>
      list.words.filter((word) =>
        word.stack > 0 && word.stack < backupStackCount - 1).length <= backupCirculationLimit);
  }

  return listsToCheck.every((list) =>
    Array.from({ length: backupStackCount - 2 }, (_, index) => index + 1).every((stack) =>
      list.words.filter((word) => word.stack === stack).length <= 10));
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(words));
    if (saveLists()) {
      elements.saveStatus.textContent = "Lokal gespeichert";
    }
  } catch (error) {
    console.error("Der Lernstand konnte nicht gespeichert werden.", error);
    elements.saveStatus.textContent = "Speichern fehlgeschlagen";
  }
}

function getStackCounts() {
  return getStacks().map((_, index) => words.filter((word) => word.stack === index).length);
}

function getCirculationCount() {
  return words.filter((word) =>
    word.stack > 0 && word.stack < stackCount - 1).length;
}

function selectNextWord() {
  const circulationCount = getCirculationCount();
  const canSelectRetry = (candidate) =>
    candidate && (candidate.stack !== 0 || circulationCount < circulationLimit);
  const promotedIdsDue = new Set(
    promotionQueue
      .filter((promotion) => promotion.dueTurn <= studyTurns)
      .map((promotion) => promotion.id),
  );
  const promotedIds = new Set(promotionQueue.map((promotion) => promotion.id));

  while (retryQueue.length) {
    const dueRetryIndex = retryQueue.findIndex((retry) => {
      if (retry.dueTurn > studyTurns) return false;
      const candidate = words.find((word) => word.id === retry.id);
      return canSelectRetry(candidate);
    });
    if (dueRetryIndex < 0) break;
    const [retry] = retryQueue.splice(dueRetryIndex, 1);
    const candidate = words.find((word) => word.id === retry.id);
    if (candidate) return candidate;
  }

  const queuedIds = new Set(retryQueue.map((retry) => retry.id));
  const counts = getStackCounts();
  for (let stack = 0; stack < stackCount - 1; stack += 1) {
    if (stack > 0 && counts[stack] === 0) continue;
    if (stack === 0 && circulationCount >= circulationLimit) continue;
    const candidate = words.find((word) =>
      word.stack === stack
      && !queuedIds.has(word.id)
      && (!promotedIds.has(word.id) || promotedIdsDue.has(word.id)));
    if (candidate) {
      removePromotionEntry(candidate.id);
      return candidate;
    }
  }

  if (circulationCount === 1) {
    const soleCandidate = words.find((word) =>
      word.stack > 0 && word.stack < stackCount - 1);
    if (soleCandidate) {
      removePromotionEntry(soleCandidate.id);
      return soleCandidate;
    }
  }

  while (retryQueue.length) {
    const retryIndex = retryQueue.findIndex((retry) =>
      canSelectRetry(words.find((word) => word.id === retry.id)));
    if (retryIndex < 0) break;
    const [retry] = retryQueue.splice(retryIndex, 1);
    const candidate = words.find((word) => word.id === retry.id);
    if (candidate) return candidate;
  }
  return null;
}

function renderStacks() {
  const counts = getStackCounts();
  elements.stackList.replaceChildren();
  elements.stackList.style.gridTemplateColumns = `repeat(${stackCount}, minmax(0, 1fr))`;
  elements.stackCountInput.value = String(stackCount);
  elements.circulationLimitInput.value = String(circulationLimit);

  getStacks().forEach((stack, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "stack-card";
    card.setAttribute("aria-label", `${stack.name}: ${counts[index]} Wörter. Wortliste ansehen.`);
    card.addEventListener("click", () => openStackWords(index));
    if (currentWordId && words.find((word) => word.id === currentWordId)?.stack === index) {
      card.classList.add("is-active");
    }
    if (index === stackCount - 1) card.classList.add("is-learned");

    const heading = document.createElement("div");
    heading.className = "stack-card-top";
    const name = document.createElement("span");
    name.textContent = stack.name;
    const description = document.createElement("span");
    description.textContent = stack.description;
    heading.append(name, description);

    const count = document.createElement("div");
    count.className = "stack-count";
    count.textContent = String(counts[index]);
    const capacity = document.createElement("div");
    capacity.className = "stack-capacity";
    capacity.textContent = index > 0 && index < stackCount - 1
      ? "im Umlauf"
      : "Wörter";

    card.append(heading, count, capacity);
    elements.stackList.append(card);
  });

  const learned = counts[stackCount - 1];
  elements.totalCount.textContent = `${words.length} ${words.length === 1 ? "Wort" : "Wörter"}`;
  elements.progressCaption.textContent = words.length
    ? `${learned} von ${words.length} Wörtern im Tresor`
    : "Lade deine erste Wortliste und leg los.";
  renderListPicker();
  renderWordOverview();
}

function openStackWords(stackIndex) {
  const stack = getStacks()[stackIndex];
  if (!stack) return;

  const stackWords = words
    .filter((word) => word.stack === stackIndex)
    .slice()
    .sort((a, b) => a.text.localeCompare(b.text, "de"));

  elements.stackDialogHeading.textContent = stack.name;
  elements.stackDialogCaption.textContent = `${stackWords.length} ${stackWords.length === 1 ? "Wort" : "Wörter"} in diesem Stapel`;
  elements.stackDialogWords.replaceChildren();

  if (!stackWords.length) {
    const empty = document.createElement("li");
    empty.className = "stack-dialog-empty";
    empty.textContent = "In diesem Stapel liegen noch keine Wörter.";
    elements.stackDialogWords.append(empty);
  } else {
    stackWords.forEach((word) => {
      const item = document.createElement("li");
      item.className = "stack-dialog-word";

      const text = document.createElement("span");
      text.className = "stack-dialog-word-text";
      text.textContent = word.text;
      item.append(text);

      if (stackIndex !== 0) {
        const resetButton = document.createElement("button");
        resetButton.type = "button";
        resetButton.className = "stack-dialog-reset-button";
        resetButton.textContent = "In den Vorrat zurück";
        resetButton.setAttribute("aria-label", `${word.text} in den Vorrat zurücksetzen`);
        resetButton.addEventListener("click", () => resetWordToStock(word.id, stackIndex));
        item.append(resetButton);
      }

      elements.stackDialogWords.append(item);
    });
  }

  elements.stackDialog.showModal();
}

function renderListPicker() {
  elements.wordListSelect.replaceChildren();
  lists.forEach((list) => {
    const option = new Option(`${list.name} (${list.words.length})`, list.id);
    elements.wordListSelect.add(option);
  });
  elements.wordListSelect.value = activeListId;
}

function selectList(listId) {
  if (!lists.some((list) => list.id === listId)) return;
  activeListId = listId;
  words = getActiveList().words;
  currentWordId = null;
  clearStudyQueues();
  studyTurns = 0;
  hideSpellingCorrection();
  saveLists();
  renderStudy();
  if (currentWordId) speakCurrentWord();
  setFeedback(`${getActiveList().name} ausgewählt.`);
}

function renderWordOverview() {
  elements.wordOverviewList.replaceChildren();
  elements.wordOverviewCount.textContent = `${words.length} ${words.length === 1 ? "Wort" : "Wörter"}`;

  if (!words.length) {
    const empty = document.createElement("li");
    empty.className = "word-overview-empty";
    empty.textContent = "Noch keine Wörter in deiner Liste.";
    elements.wordOverviewList.append(empty);
    return;
  }

  words.slice()
    .sort((a, b) => a.stack - b.stack)
    .forEach((word) => {
      const item = document.createElement("li");
      item.className = "word-overview-item";

      const textContainer = document.createElement("span");
      textContainer.className = "word-overview-text";
      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "word-edit-button";
      editButton.textContent = word.text;
      editButton.title = "Wort korrigieren";
      editButton.addEventListener("click", () => startWordEdit(word, textContainer));

      const label = document.createElement("span");
      label.className = "word-stack-label";
      label.textContent = getStacks()[word.stack].name;

      const actions = document.createElement("span");
      actions.className = "word-overview-actions";
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "word-delete-button";
      deleteButton.textContent = "Löschen";
      deleteButton.setAttribute("aria-label", `${word.text} löschen`);
      deleteButton.addEventListener("click", () => deleteWord(word.id));

      textContainer.append(editButton);
      actions.append(label, deleteButton);
      item.append(textContainer, actions);
      elements.wordOverviewList.append(item);
    });
}

function startWordEdit(word, textContainer) {
  const input = document.createElement("input");
  input.className = "word-edit-input";
  input.type = "text";
  input.value = word.text;
  input.setAttribute("aria-label", "Korrigiertes Wort");

  const saveButton = document.createElement("button");
  saveButton.type = "button";
  saveButton.className = "word-edit-save";
  saveButton.textContent = "Speichern";

  const cancelButton = document.createElement("button");
  cancelButton.type = "button";
  cancelButton.className = "word-edit-cancel";
  cancelButton.textContent = "Abbrechen";

  const finishEdit = (save) => {
    if (!save) {
      renderWordOverview();
      return;
    }

    const corrected = input.value.trim();
    if (!corrected) {
      setFeedback("Das Wort darf nicht leer sein.", true);
      input.focus();
      return;
    }

    const duplicate = words.some((candidate) =>
      candidate.id !== word.id
      && candidate.text.toLocaleLowerCase("de-DE") === corrected.toLocaleLowerCase("de-DE"));
    if (duplicate) {
      setFeedback("Dieses Wort ist bereits in der Liste vorhanden.", true);
      input.focus();
      return;
    }

    word.text = corrected;
    saveProgress();
    renderStudy();
    renderWordOverview();
    setFeedback("Das Wort wurde korrigiert.");
  };

  saveButton.addEventListener("click", () => finishEdit(true));
  cancelButton.addEventListener("click", () => finishEdit(false));
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") finishEdit(true);
    if (event.key === "Escape") finishEdit(false);
  });

  textContainer.replaceChildren(input, saveButton, cancelButton);
  input.focus();
  input.select();
}

function resetWordToStock(wordId, stackIndex) {
  const word = words.find((item) => item.id === wordId);
  if (!word || word.stack === 0) return;

  word.stack = 0;
  removeQueueEntries(wordId);
  if (currentWordId === wordId) {
    currentWordId = null;
  }

  hideSpellingCorrection();
  hideCorrectAnswer();
  saveProgress();
  renderStudy();
  renderWordOverview();
  openStackWords(stackIndex);
  setFeedback(`${word.text} wurde in den Vorrat zurückgesetzt.`);
}

function deleteWord(wordId) {
  const index = words.findIndex((word) => word.id === wordId);
  if (index < 0) return;
  const [deletedWord] = words.splice(index, 1);
  removeQueueEntries(wordId);
  if (currentWordId === wordId) currentWordId = null;
  saveProgress();
  renderStudy();
  renderWordOverview();
  setFeedback(`${deletedWord.text} wurde gelöscht.`);
}

function resetLearningProgress() {
  const activeList = getActiveList();
  if (!activeList) return;
  if (!window.confirm(`Den Lernfortschritt der Wortliste „${activeList.name}“ wirklich zurücksetzen? Die Wörter bleiben erhalten.`)) return;

  activeList.words.forEach((word) => {
    word.stack = 0;
  });

  words = activeList.words;
  currentWordId = null;
  clearStudyQueues();
  studyTurns = 0;
  hideSpellingCorrection();
  hideCorrectAnswer();
  saveProgress();
  renderStudy();
  renderWordOverview();
  elements.backupMessage.textContent = `Der Lernfortschritt der Wortliste „${activeList.name}“ wurde zurückgesetzt.`;
  elements.backupMessage.classList.remove("is-error");
  setFeedback("Der Lernfortschritt wurde zurückgesetzt.");
}

function deleteActiveList() {
  const activeList = getActiveList();
  if (!activeList) return;
  if (!window.confirm(`Die Wortliste „${activeList.name}“ wirklich löschen?`)) return;

  const index = lists.findIndex((list) => list.id === activeList.id);
  lists.splice(index, 1);
  if (!lists.length) {
    const fallback = { id: crypto.randomUUID(), name: "Meine Wortliste", words: [] };
    lists.push(fallback);
  }
  activeListId = lists[Math.min(index, lists.length - 1)].id;
  words = getActiveList().words;
  currentWordId = null;
  clearStudyQueues();
  studyTurns = 0;
  hideSpellingCorrection();
  saveLists();
  saveProgress();
  renderStudy();
  setFeedback(`Die Wortliste „${activeList.name}“ wurde gelöscht.`);
}

function renderStudy() {
  const word = words.find((item) => item.id === currentWordId);
  if (!word) {
    const nextWord = selectNextWord();
    currentWordId = nextWord?.id ?? null;
  }

  const current = words.find((item) => item.id === currentWordId);
  if (!current) {
    const counts = getStackCounts();
    const allLearned = words.length > 0 && counts[stackCount - 1] === words.length;
    elements.currentStackLabel.textContent = allLearned ? "Tresor" : "Vorrat";
    elements.wordPrompt.textContent = allLearned ? "Alle Wörter im Tresor!" : "Deine Wörter warten schon.";
    elements.wordHint.textContent = allLearned
      ? "Großartig – du hast deine ganze Liste gemeistert."
      : words.length
        ? "Die nächsten Wörter sind bereit, sobald in den Lernstapeln Platz ist."
        : "Lade eine Liste hoch oder füge Wörter ein.";
    elements.answerInput.disabled = true;
    elements.checkButton.disabled = true;
    elements.listenButton.disabled = true;
  } else {
    elements.currentStackLabel.textContent = `Stapel ${current.stack + 1}`;
    elements.wordPrompt.textContent = "Welches Wort hörst du?";
    elements.wordHint.textContent = "Höre genau hin und schreibe das Wort auf.";
    elements.answerInput.disabled = false;
    elements.checkButton.disabled = false;
    elements.listenButton.disabled = !("speechSynthesis" in window);
  }

  renderStacks();
}

function speakCurrentWord() {
  const current = words.find((item) => item.id === currentWordId);
  if (!current || !("speechSynthesis" in window)) return;

  const synthesis = window.speechSynthesis;
  const waitForCancellation = synthesis.speaking || synthesis.pending || speechStartTimer !== null;
  if (speechStartTimer !== null) {
    window.clearTimeout(speechStartTimer);
    speechStartTimer = null;
  }
  if (synthesis.speaking || synthesis.pending) synthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(current.text);
  const voice = synthesis.getVoices()
    .find((item) => item.voiceURI === speechSettings.voiceURI);
  utterance.voice = voice || null;
  utterance.lang = voice?.lang || "de-DE";
  utterance.rate = speechSettings.rate;

  if (waitForCancellation) {
    speechStartTimer = window.setTimeout(() => {
      speechStartTimer = null;
      synthesis.speak(utterance);
    }, 100);
  } else {
    synthesis.speak(utterance);
  }
}

function getSpellingDifferences(expected, actual) {
  const expectedCharacters = Array.from(expected);
  const actualCharacters = Array.from(actual);
  const wrongExpected = new Set();
  const wrongActual = new Set();

  if (expectedCharacters.length * actualCharacters.length > 100000) {
    expectedCharacters.forEach((_, index) => wrongExpected.add(index));
    actualCharacters.forEach((_, index) => wrongActual.add(index));
    return { expectedCharacters, actualCharacters, wrongExpected, wrongActual };
  }

  const distances = Array.from(
    { length: expectedCharacters.length + 1 },
    () => Array(actualCharacters.length + 1).fill(0),
  );
  for (let index = 0; index <= expectedCharacters.length; index += 1) {
    distances[index][0] = index;
  }
  for (let index = 0; index <= actualCharacters.length; index += 1) {
    distances[0][index] = index;
  }

  for (let expectedIndex = 1; expectedIndex <= expectedCharacters.length; expectedIndex += 1) {
    for (let actualIndex = 1; actualIndex <= actualCharacters.length; actualIndex += 1) {
      const substitutionCost = expectedCharacters[expectedIndex - 1] === actualCharacters[actualIndex - 1]
        ? 0
        : 1;
      distances[expectedIndex][actualIndex] = Math.min(
        distances[expectedIndex - 1][actualIndex] + 1,
        distances[expectedIndex][actualIndex - 1] + 1,
        distances[expectedIndex - 1][actualIndex - 1] + substitutionCost,
      );
    }
  }

  let expectedIndex = expectedCharacters.length;
  let actualIndex = actualCharacters.length;
  while (expectedIndex > 0 || actualIndex > 0) {
    if (expectedIndex > 0 && actualIndex > 0
      && expectedCharacters[expectedIndex - 1] === actualCharacters[actualIndex - 1]
      && distances[expectedIndex][actualIndex] === distances[expectedIndex - 1][actualIndex - 1]) {
      expectedIndex -= 1;
      actualIndex -= 1;
    } else if (expectedIndex > 0 && actualIndex > 0
      && distances[expectedIndex][actualIndex] === distances[expectedIndex - 1][actualIndex - 1] + 1) {
      wrongExpected.add(expectedIndex - 1);
      wrongActual.add(actualIndex - 1);
      expectedIndex -= 1;
      actualIndex -= 1;
    } else if (actualIndex > 0
      && distances[expectedIndex][actualIndex] === distances[expectedIndex][actualIndex - 1] + 1) {
      wrongActual.add(actualIndex - 1);
      actualIndex -= 1;
    } else {
      wrongExpected.add(expectedIndex - 1);
      expectedIndex -= 1;
    }
  }

  return { expectedCharacters, actualCharacters, wrongExpected, wrongActual };
}

function renderMarkedWord(container, characters, wrongIndices) {
  container.replaceChildren();
  characters.forEach((character, index) => {
    if (wrongIndices.has(index)) {
      const mark = document.createElement("span");
      mark.className = "spelling-error";
      mark.textContent = character;
      container.append(mark);
    } else {
      container.append(document.createTextNode(character));
    }
  });
}

function showSpellingCorrection(expected, actual) {
  const differences = getSpellingDifferences(expected, actual);
  renderMarkedWord(elements.submittedWord, differences.actualCharacters, differences.wrongActual);
  renderMarkedWord(elements.correctWord, differences.expectedCharacters, differences.wrongExpected);
  elements.correctionCard.hidden = false;
}

function showCorrectAnswer(answer) {
  window.clearTimeout(successTimer);
  elements.successWord.textContent = answer;
  elements.successCard.hidden = false;
  successTimer = window.setTimeout(() => {
    elements.successCard.hidden = true;
  }, 3500);
}

function hideCorrectAnswer() {
  window.clearTimeout(successTimer);
  elements.successCard.hidden = true;
}

function hideSpellingCorrection() {
  elements.correctionCard.hidden = true;
}

function setFeedback(message, isError = false) {
  window.clearTimeout(feedbackTimer);
  elements.feedback.textContent = message;
  elements.feedback.classList.toggle("is-error", isError);
  if (message) {
    feedbackTimer = window.setTimeout(() => {
      elements.feedback.textContent = "";
      elements.feedback.classList.remove("is-error");
    }, 3500);
  }
}

function advanceToNextWord() {
  currentWordId = null;
  elements.answerInput.value = "";
  renderStudy();
  if (currentWordId) speakCurrentWord();
  elements.answerInput.focus();
}

function addWords(text, listName = "") {
  const normalizedListName = listName.trim();
  let targetList = getActiveList();

  if (normalizedListName) {
    const existingList = lists.find((list) =>
      list.name.toLocaleLowerCase("de-DE") === normalizedListName.toLocaleLowerCase("de-DE"));
    if (existingList) {
      targetList = existingList;
    } else {
      targetList = { id: crypto.randomUUID(), name: normalizedListName, words: [] };
      lists.push(targetList);
    }
  }

  if (!targetList) {
    targetList = { id: crypto.randomUUID(), name: "Meine Wortliste", words: [] };
    lists.push(targetList);
  }

  const existing = new Set(targetList.words.map((word) => word.text.toLocaleLowerCase("de-DE")));
  const additions = text
    .split(/\r?\n/)
    .map((word) => word.trim())
    .filter((word) => {
      const normalized = word.toLocaleLowerCase("de-DE");
      if (!word || existing.has(normalized)) return false;
      existing.add(normalized);
      return true;
    });

  additions.forEach((text) => {
    existing.add(text.toLocaleLowerCase("de-DE"));
    targetList.words.push({ id: crypto.randomUUID(), text, stack: 0 });
  });

  if (additions.length) {
    activeListId = targetList.id;
    words = targetList.words;
    currentWordId = null;
    clearStudyQueues();
    studyTurns = 0;
    saveLists();
    saveProgress();
    renderStudy();
    speakCurrentWord();
  }

  return additions.length;
}

elements.answerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const current = words.find((item) => item.id === currentWordId);
  const answer = elements.answerInput.value.trim();
  if (!current || !answer) {
    setFeedback("Bitte schreibe zuerst ein Wort auf.", true);
    return;
  }
  hideCorrectAnswer();
  studyTurns += 1;

  if (answer !== current.text) {
    if (current.stack > 0) {
      current.stack -= 1;
    }
    removeQueueEntries(current.id);
    const stackName = getStacks()[current.stack].name;
    const location = current.stack === 0 ? "im Vorrat"
      : current.stack === stackCount - 1 ? "im Tresor"
        : `in ${stackName}`;
    setFeedback(`Noch nicht ganz. Das Wort rückt zurück ${location} und wird unabhängig vom Stapel erneut vorgelegt.`, true);
    retryQueue.push({ id: current.id, dueTurn: studyTurns + ERROR_RETRY_DELAY });
    showSpellingCorrection(current.text, answer);
    const currentIndex = words.indexOf(current);
    words.splice(currentIndex, 1);
    words.push(current);
    saveProgress();
    advanceToNextWord();
    return;
  }

  hideSpellingCorrection();
  if (current.stack < stackCount - 1) {
    if (current.stack === 0 && getCirculationCount() >= circulationLimit) {
      showCorrectAnswer(current.text);
      setFeedback(`Richtig! Das Umlauflimit von ${circulationLimit} Wörter ist erreicht. Das Wort bleibt im Vorrat.`);
      advanceToNextWord();
      return;
    }
    current.stack += 1;
    removePromotionEntry(current.id);
    promotionQueue.push({
      id: current.id,
      dueTurn: studyTurns + PROMOTION_COOLDOWN_DELAY,
    });
  }

  showCorrectAnswer(current.text);
  setFeedback(current.stack === stackCount - 1 ? "Richtig – dieses Wort sitzt!" : "Richtig! Das Wort rückt einen Stapel weiter.");
  saveProgress();
  advanceToNextWord();
});

elements.listenButton.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "mouse" && document.activeElement === elements.answerInput) {
    event.preventDefault();
  }
});

elements.listenButton.addEventListener("click", () => {
  elements.answerInput.focus({ preventScroll: true });
  speakCurrentWord();
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowUp"
    || event.repeat
    || event.altKey
    || event.ctrlKey
    || event.metaKey
    || event.shiftKey
    || !currentWordId
    || !("speechSynthesis" in window)) return;

  const target = event.target;
  if (target instanceof HTMLElement
    && target !== elements.answerInput
    && (target.isContentEditable || target.closest("input, textarea, select"))) return;

  event.preventDefault();
  speakCurrentWord();
});

elements.stackCountInput.addEventListener("change", () => {
  setStackCount(elements.stackCountInput.value);
});

elements.circulationLimitInput.addEventListener("change", () => {
  setCirculationLimit(elements.circulationLimitInput.value);
});

elements.stackCountDefault.addEventListener("click", () => {
  setStackCount(DEFAULT_STACK_COUNT);
  setCirculationLimit(DEFAULT_CIRCULATION_LIMIT);
});

elements.stackDialogClose.addEventListener("click", () => {
  elements.stackDialog.close();
});

elements.wordListSelect.addEventListener("change", () => {
  selectList(elements.wordListSelect.value);
});

elements.deleteListButton.addEventListener("click", deleteActiveList);
elements.resetProgressButton.addEventListener("click", resetLearningProgress);

elements.themeToggle.addEventListener("click", () => {
  theme = theme === "dark" ? "light" : "dark";
  applyTheme(theme);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    console.error("Das Theme konnte nicht gespeichert werden.", error);
  }
});

elements.wordOverviewToggle.addEventListener("click", () => {
  const isExpanded = elements.wordOverviewToggle.getAttribute("aria-expanded") === "true";
  elements.wordOverview.hidden = isExpanded;
  elements.wordOverviewToggle.setAttribute("aria-expanded", String(!isExpanded));
  elements.wordOverviewToggle.textContent = isExpanded ? "Wörter ansehen" : "Wörter verbergen";
  renderWordOverview();
});

elements.voiceSelect.addEventListener("change", () => {
  speechSettings.voiceURI = elements.voiceSelect.value;
  saveSpeechSettings();
});

elements.rateSlider.value = String(speechSettings.rate);
updateRateLabel();
elements.rateSlider.addEventListener("input", () => {
  speechSettings.rate = Number(elements.rateSlider.value);
  updateRateLabel();
  saveSpeechSettings();
});

refreshVoiceOptions();
if ("speechSynthesis" in window) {
  window.speechSynthesis.addEventListener("voiceschanged", refreshVoiceOptions);
}

elements.wordEntryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const count = addWords(elements.wordList.value, elements.wordListName.value);
  if (!count) {
    setFeedback("Bitte gib mindestens ein neues Wort ein.", true);
    return;
  }
  elements.wordList.value = "";
  elements.wordListName.value = "";
  setFeedback(`${count} ${count === 1 ? "Wort wurde" : "Wörter wurden"} hinzugefügt.`);
});

elements.wordFile.addEventListener("change", async () => {
  const [file] = elements.wordFile.files;
  if (!file) return;
  const fileName = file.name.replace(/\.(txt|csv)$/i, "").trim();
  const count = addWords(await file.text(), fileName || "Importierte Liste");
  setFeedback(
    count ? `${count} ${count === 1 ? "Wort wurde" : "Wörter wurden"} hinzugefügt.`
      : "Die Datei enthält keine neuen Wörter.",
    count === 0,
  );
  elements.wordFile.value = "";
});

elements.exportButton.addEventListener("click", () => {
  const backup = {
    format: "wortweise-backup",
    version: 1,
    exportedAt: new Date().toISOString(),
    stackCount,
    circulationLimit,
    activeListId,
    lists,
    words,
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "wortweise-sicherung.json";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  elements.backupMessage.textContent = "Deine Sicherung wurde heruntergeladen.";
  elements.backupMessage.classList.remove("is-error");
});

elements.backupFile.addEventListener("change", async () => {
  const [file] = elements.backupFile.files;
  if (!file) return;
  try {
    const backup = JSON.parse(await file.text());
    if (!isValidBackup(backup)) {
      throw new Error("Die Datei hat nicht das erwartete Sicherungsformat.");
    }
    const importedStackCount = backup.stackCount ?? DEFAULT_STACK_COUNT;
    stackCount = Math.min(MAX_STACK_COUNT, importedStackCount);
    circulationLimit = Math.min(
      MAX_CIRCULATION_LIMIT,
      Math.max(MIN_CIRCULATION_LIMIT, backup.circulationLimit ?? DEFAULT_CIRCULATION_LIMIT),
    );
    if (Array.isArray(backup.lists) && backup.lists.length) {
      lists = backup.lists.map((list) => ({
        ...list,
        words: list.words.map((word) => ({
          ...word,
          stack: remapStackIndex(word.stack, importedStackCount, stackCount),
        })),
      }));
      activeListId = backup.activeListId && backup.lists.some((list) => list.id === backup.activeListId)
        ? backup.activeListId
        : lists[0].id;
      words = getActiveList().words;
    } else {
      words = backup.words.map((word) => ({
        ...word,
        stack: remapStackIndex(word.stack, importedStackCount, stackCount),
      }));
      const activeList = getActiveList();
      if (activeList) activeList.words = words;
    }
    saveStackCount();
    saveCirculationLimit();
    currentWordId = null;
    studyTurns = 0;
    clearStudyQueues();
    saveProgress();
    renderStudy();
    speakCurrentWord();
    elements.backupMessage.textContent = `${words.length} ${words.length === 1 ? "Wort wurde" : "Wörter wurden"} wiederhergestellt.`;
    elements.backupMessage.classList.remove("is-error");
  } catch (error) {
    console.error("Die Sicherung konnte nicht importiert werden.", error);
    elements.backupMessage.textContent = "Die Sicherung ist ungültig oder konnte nicht gelesen werden.";
    elements.backupMessage.classList.add("is-error");
  }
  elements.backupFile.value = "";
});

if (savedStackCount > stackCount) {
  saveStackCount();
  saveLists();
}

renderStudy();

const SITE_PASSWORD = "松松大王";
const ACCESS_KEY = "this-is-song-unlocked-until";
const CUSTOM_ENTRIES_KEY = "this-is-song-custom-entries";
const FILTER_KEY = "this-is-song-filter";
const ACCESS_TTL = 3 * 24 * 60 * 60 * 1000;

const iconMap = {
  trash: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 7h16"></path>
      <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"></path>
      <path d="M8 7h8l-.7 12H8.7L8 7Z"></path>
      <path d="M10 10v5"></path>
      <path d="M14 10v5"></path>
    </svg>
  `,
};

const seedEntries = normalizeSeedEntries([
  {
    title: "橙子便利店-海盐奥利奥蛋糕",
    tag: "小田必吃榜",
    createdAt: "2026-05-29T20:25:00",
  },
  {
    title: "橙子便利店-茉莉花味蛋糕",
    tag: "小田必吃榜",
    createdAt: "2026-05-29T20:26:00",
  },
  {
    title: "711-巧克力雪糕",
    tag: "小田必吃榜",
    createdAt: "2026-05-29T20:27:00",
  },
  {
    title: "星巴克-红颜草莓星冰乐（少糖）",
    tag: "小田必吃榜",
    createdAt: "2026-05-30T14:33:00",
  },
  {
    title: "薛记-红薯条",
    tag: "小田必吃榜",
    createdAt: "2026-05-30T14:50:00",
  },
  {
    title: "不在淄博的好吃烧烤",
    tag: "小田必吃榜",
    createdAt: "2026-05-31T18:01:00",
  },
  {
    title: "玫瑰帅狗",
    tag: "小田摄影集",
    imageUrl: "./img/玫瑰帅狗.jpg",
    createdAt: "2026-05-29T19:22:00",
  },
  {
    title: "小区小猫",
    tag: "小田摄影集",
    imageUrl: "./img/小区小猫.jpg",
    createdAt: "2026-05-29T19:38:00",
  },
  {
    title: "大大蒲公英",
    tag: "小田摄影集",
    imageUrl: "./img/大大蒲公英.jpg",
    createdAt: "2026-05-30T19:38:00",
  },
  {
    title: "帅狗",
    tag: "小田摄影集",
    imageUrl: "./img/帅狗.jpg",
    createdAt: "2026-05-30T15:31:00",
  },
  {
    title: "茉莉小猫",
    tag: "小田摄影集",
    imageUrl: "./img/茉莉小猫.jpg",
    createdAt: "2026-05-30T15:32:00",
  },
  {
    title: "围巾小猫",
    tag: "小田摄影集",
    imageUrl: "./img/围巾小猫.jpg",
    createdAt: "2026-05-30T15:33:00",
  },
  {
    title: "看 小田美照 读后感1000字",
    tag: "松松小作文",
    body: "在路上，广告之后更精彩",
    createdAt: "2026-05-31T19:50:00",
  },
  {
    title: "小田喜欢阳光向日葵",
    tag: "松松小作文",
    body: "码住",
    createdAt: "2026-06-01T19:50:00",
  },

]);

const state = {
  filter: loadFilter(),
  customEntries: loadCustomEntries(),
};

const els = {};

document.addEventListener("DOMContentLoaded", () => {
  cacheElements();
  hydrateScenes();
  hydrateFormDefaults();
  bindEvents();

  if (isUnlocked()) {
    showApp();
  } else {
    showGate();
  }

  render();
});

function cacheElements() {
  els.gate = document.getElementById("gate");
  els.app = document.getElementById("app");
  els.gateForm = document.getElementById("gate-form");
  els.passwordInput = document.getElementById("password-input");
  els.gateMessage = document.getElementById("gate-message");
  els.lockButton = document.getElementById("lock-button");
  els.entryForm = document.getElementById("entry-form");
  els.entryTitle = document.getElementById("entry-title");
  els.entryDate = document.getElementById("entry-date");
  els.entryTag = document.getElementById("entry-tag");
  els.entryBody = document.getElementById("entry-body");
  els.entryImage = document.getElementById("entry-image");
  els.composerMessage = document.getElementById("composer-message");
  els.entryList = document.getElementById("entry-list");
  els.entryCount = document.getElementById("entry-count");
  els.filterGroup = document.getElementById("filter-group");
  els.statTotal = document.getElementById("stat-total");
  els.statLocal = document.getElementById("stat-local");
  els.statImage = document.getElementById("stat-image");
  els.lockStatus = document.getElementById("lock-status");
}

function bindEvents() {
  els.gateForm.addEventListener("submit", handleUnlock);
  els.lockButton?.addEventListener("click", lockSite);
  els.entryForm?.addEventListener("submit", handleEntrySubmit);
  els.entryList.addEventListener("click", handleEntryListClick);
  els.filterGroup?.addEventListener("click", handleFilterClick);
}

function hydrateScenes() {
  document.querySelectorAll('[data-scene="bundle"]').forEach((node) => {
    node.innerHTML = heroSceneSvg();
  });
}

function hydrateFormDefaults() {
  if (els.entryDate) {
    els.entryDate.value = todayValue();
  }
}

function render() {
  const entries = sortEntries([...state.customEntries, ...seedEntries]);
  const filtered = state.filter === "all" ? entries : entries.filter((entry) => normalizeTag(entry.tag) === state.filter);

  renderEntries(filtered);
  renderStats(entries);
  renderFilterState();
  els.entryCount.textContent = `${filtered.length} 条记录`;
}

function renderEntries(entries) {
  if (!entries.length) {
    els.entryList.innerHTML = `
      <div class="entry entry--empty">
        没有符合这个筛选的记录。
      </div>
    `;
    return;
  }

  els.entryList.innerHTML = entries.map(renderEntry).join("");
}

function normalizeSeedEntries(entries) {
  return entries.map((entry, index) => {
    const createdAt = parseEntryTime(entry.createdAt);

    return {
      ...entry,
      id: entry.id || makeSeedId(entry, index),
      tag: normalizeTag(entry.tag),
      date: entry.date || dateValueFromTimestamp(createdAt),
      imageUrl: sanitizeImageUrl(entry.imageUrl || ""),
      createdAt,
    };
  });
}

function makeSeedId(entry, index) {
  return `seed-${index + 1}-${hashString(`${entry.tag}|${entry.title}|${entry.createdAt}`)}`;
}

function renderEntry(entry) {
  const imageUrl = sanitizeImageUrl(entry.imageUrl);
  const media = imageUrl
    ? `<div class="entry__media"><img src="${escapeAttr(imageUrl)}" alt="${escapeAttr(entry.title)}" loading="lazy" /></div>`
    : "";
  const body = normalizeTag(entry.tag) === "松松小作文" && entry.body ? `<p class="entry__body">${formatBody(entry.body)}</p>` : "";

  const deleteButton =
    entry.source === "custom"
      ? `<button class="icon-button" type="button" data-delete-id="${escapeAttr(entry.id)}" aria-label="删除这条记录">${iconMap.trash}</button>`
      : "";

  return `
    <article class="entry${media ? "" : " entry--no-media"}" data-entry-id="${escapeAttr(entry.id)}">
      <div class="entry__content">
        <div class="entry__meta">
          <div class="entry__meta-left">
            <span class="tag">${escapeHtml(entry.tag)}</span>
            <time datetime="${escapeAttr(entry.date)}">${escapeHtml(entry.date)}</time>
          </div>
          ${deleteButton}
        </div>
        <h3 class="entry__title">${escapeHtml(entry.title)}</h3>
        ${body}
      </div>
      ${media}
    </article>
  `;
}

function renderStats(entries) {
  if (!els.statTotal || !els.statLocal || !els.statImage) return;

  els.statTotal.textContent = String(entries.length);
  els.statLocal.textContent = String(state.customEntries.length);
  els.statImage.textContent = String(entries.filter((entry) => Boolean(entry.imageUrl)).length);
}

function renderFilterState() {
  if (!els.filterGroup) return;

  els.filterGroup.querySelectorAll(".segment").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.filter === state.filter);
  });
}

function handleFilterClick(event) {
  const button = event.target.closest(".segment");
  if (!button) return;

  state.filter = button.dataset.filter || "all";
  storageSet(FILTER_KEY, state.filter);
  render();
}

function handleUnlock(event) {
  event.preventDefault();

  const value = els.passwordInput.value.trim();
  if (value !== SITE_PASSWORD) {
    els.gateMessage.textContent = "NO NO NO 好好想想我是谁";
    els.passwordInput.select();
    return;
  }

  const expiry = String(Date.now() + ACCESS_TTL);
  storageSet(ACCESS_KEY, expiry);
  els.gateMessage.textContent = "";
  showApp();
}

function showApp() {
  els.gate.hidden = true;
  els.app.hidden = false;
  if (els.lockStatus) {
    els.lockStatus.textContent = "已解锁";
  }
}

function showGate() {
  els.gate.hidden = false;
  els.app.hidden = true;
  if (els.lockStatus) {
    els.lockStatus.textContent = "已上锁";
  }
  window.requestAnimationFrame(() => {
    els.passwordInput.focus();
  });
}

function lockSite() {
  storageRemove(ACCESS_KEY);
  showGate();
}

function isUnlocked() {
  const expiry = Number(storageGet(ACCESS_KEY));
  return Number.isFinite(expiry) && expiry > Date.now();
}

function handleEntrySubmit(event) {
  event.preventDefault();

  const title = els.entryTitle.value.trim();
  const body = els.entryBody.value.trim();
  const tag = els.entryTag.value;
  const date = els.entryDate.value || todayValue();
  const imageUrl = sanitizeImageUrl(els.entryImage.value.trim());

  if (!title || !body) {
    els.composerMessage.textContent = "标题和内容都要填一下。";
    return;
  }

  const entry = {
    id: `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    body,
    tag,
    date,
    imageUrl,
    art: tagToArt(tag),
    createdAt: Date.now(),
    source: "custom",
  };

  state.customEntries = [entry, ...state.customEntries];
  saveCustomEntries(state.customEntries);

  els.entryForm.reset();
  hydrateFormDefaults();
  els.composerMessage.textContent = "已经放进本地记录里了。";

  render();
}

function handleEntryListClick(event) {
  const button = event.target.closest("[data-delete-id]");
  if (!button) return;

  const id = button.dataset.deleteId;
  const next = state.customEntries.filter((entry) => entry.id !== id);
  if (next.length === state.customEntries.length) return;

  state.customEntries = next;
  saveCustomEntries(state.customEntries);
  render();
}

function loadCustomEntries() {
  try {
    const raw = storageGet(CUSTOM_ENTRIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry) => entry && typeof entry.title === "string" && typeof entry.body === "string")
      .map((entry) => {
        const createdAt = parseEntryTime(entry.createdAt);

        return {
          id: String(entry.id || `custom-${Date.now()}`),
          title: entry.title,
          body: entry.body,
          tag: normalizeTag(entry.tag),
          date: validDate(entry.date) ? entry.date : dateValueFromTimestamp(createdAt),
          imageUrl: sanitizeImageUrl(entry.imageUrl || ""),
          art: tagToArt(normalizeTag(entry.tag)),
          createdAt,
          source: "custom",
        };
      });
  } catch {
    return [];
  }
}

function saveCustomEntries(entries) {
  storageSet(CUSTOM_ENTRIES_KEY, JSON.stringify(entries));
}

function loadFilter() {
  const value = storageGet(FILTER_KEY);
  if (value === "吃的") return "小田必吃榜";
  if (value === "照片") return "小田摄影集";
  if (value === "文章") return "松松小作文";
  return ["all", "小田必吃榜", "小田摄影集", "松松小作文"].includes(value) ? value : "all";
}

function sortEntries(entries) {
  return entries.sort((a, b) => {
    return parseEntryTime(b.createdAt) - parseEntryTime(a.createdAt);
  });
}

function tagToArt(tag) {
  switch (normalizeTag(tag)) {
    case "小田必吃榜":
      return "cake";
    case "小田摄影集":
      return "photo";
    case "松松小作文":
      return "bundle";
    default:
      return "cat";
  }
}

function normalizeTag(tag) {
  if (tag === "吃的") return "小田必吃榜";
  if (tag === "照片") return "小田摄影集";
  if (tag === "文章") return "松松小作文";
  return ["小田必吃榜", "小田摄影集", "松松小作文"].includes(tag) ? tag : "小田必吃榜";
}

function validDate(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function parseEntryTime(value) {
  const timestamp = typeof value === "number" ? value : Date.parse(String(value || ""));
  return Number.isFinite(timestamp) ? timestamp : Date.now();
}

function dateValueFromTimestamp(timestamp) {
  const date = new Date(timestamp);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function hashString(value) {
  let hash = 0;
  for (const char of String(value)) {
    hash = (hash << 5) - hash + char.charCodeAt(0);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

function todayValue() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function sanitizeImageUrl(value) {
  const url = String(value || "").trim();
  if (!url) return "";
  if (/^(https?:|data:image\/|\.{1,2}\/|\/)/i.test(url)) return url;
  return "";
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttr(value) {
  return escapeHtml(value);
}

function formatBody(value) {
  return escapeHtml(value).replace(/\n/g, "<br />");
}

function miniArtSvg(kind) {
  switch (kind) {
    case "dog":
      return `
        <svg viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="小狗插画">
          <rect width="320" height="240" rx="24" fill="#FFF8F0" />
          <rect x="28" y="174" width="264" height="26" rx="13" fill="#D9B08E" />
          <ellipse cx="160" cy="126" rx="66" ry="64" fill="#F6D59D" stroke="#8B6654" stroke-width="4" />
          <ellipse cx="116" cy="112" rx="18" ry="28" fill="#E7B66D" stroke="#8B6654" stroke-width="4" transform="rotate(-18 116 112)" />
          <ellipse cx="204" cy="112" rx="18" ry="28" fill="#E7B66D" stroke="#8B6654" stroke-width="4" transform="rotate(18 204 112)" />
          <circle cx="139" cy="120" r="8" fill="#3F332D" />
          <circle cx="181" cy="120" r="8" fill="#3F332D" />
          <ellipse cx="160" cy="138" rx="14" ry="10" fill="#3F332D" />
          <path d="M160 148c-7 0-11 6-11 6s4 8 11 8 11-8 11-8-4-6-11-6Z" fill="#FFF0D8" stroke="#8B6654" stroke-width="3" />
          <circle cx="124" cy="136" r="10" fill="#F1A1A8" opacity=".55" />
          <circle cx="196" cy="136" r="10" fill="#F1A1A8" opacity=".55" />
          <path d="M116 170c8 12 25 17 44 17s36-5 44-17" fill="none" stroke="#8B6654" stroke-width="4" stroke-linecap="round" />
          <path d="M205 152c26 8 36 26 36 26" fill="none" stroke="#8B6654" stroke-width="5" stroke-linecap="round" />
          <path d="M102 154c-25 12-34 28-34 28" fill="none" stroke="#8B6654" stroke-width="5" stroke-linecap="round" />
        </svg>
      `;
    case "cake":
      return `
        <svg viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="小蛋糕插画">
          <rect width="320" height="240" rx="24" fill="#FFF8F0" />
          <rect x="28" y="178" width="264" height="22" rx="11" fill="#D9B08E" />
          <ellipse cx="160" cy="178" rx="82" ry="16" fill="#EEDCCB" />
          <rect x="104" y="84" width="112" height="28" rx="10" fill="#EFCB7D" stroke="#8B6654" stroke-width="4" />
          <rect x="96" y="108" width="128" height="42" rx="12" fill="#F9D8A0" stroke="#8B6654" stroke-width="4" />
          <rect x="88" y="150" width="144" height="28" rx="12" fill="#F4B8C0" stroke="#8B6654" stroke-width="4" />
          <path d="M92 112c10 8 18 8 28 0s18-8 28 0 18 8 28 0 18-8 28 0 18 8 28 0" fill="none" stroke="#FFF8F0" stroke-width="8" stroke-linecap="round" />
          <path d="M84 154c12 10 20 10 32 0s20-10 32 0 20 10 32 0 20-10 32 0 20 10 32 0" fill="none" stroke="#FFF8F0" stroke-width="8" stroke-linecap="round" />
          <circle cx="160" cy="72" r="10" fill="#E68CA0" stroke="#8B6654" stroke-width="4" />
          <path d="M160 62v-16" stroke="#8B6654" stroke-width="4" stroke-linecap="round" />
          <circle cx="142" cy="93" r="4" fill="#8B6654" />
          <circle cx="178" cy="93" r="4" fill="#8B6654" />
        </svg>
      `;
    case "photo":
      return `
        <svg viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="照片插画">
          <rect width="320" height="240" rx="24" fill="#FFF8F0" />
          <rect x="58" y="38" width="204" height="164" rx="16" fill="#FFFDF8" stroke="#8B6654" stroke-width="4" />
          <rect x="76" y="56" width="168" height="126" rx="10" fill="#D8ECF7" />
          <path d="M78 154c22-20 38-30 54-30s26 11 34 18 18 15 34 15 29-11 44-27v46H76v-22Z" fill="#A8D6B5" />
          <circle cx="226" cy="84" r="20" fill="#F0CF86" />
          <path d="M96 164l34-36 28 28 18-20 34 28H96Z" fill="#7FA7C7" />
          <rect x="28" y="176" width="264" height="24" rx="12" fill="#D9B08E" />
        </svg>
      `;
    case "bundle":
      return `
        <svg viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="小小合照插画">
          <rect width="320" height="240" rx="24" fill="#FFF8F0" />
          <rect x="28" y="174" width="264" height="26" rx="13" fill="#D9B08E" />
          <ellipse cx="88" cy="124" rx="48" ry="46" fill="#F3C9D5" stroke="#8B6654" stroke-width="4" />
          <path d="M62 86 52 58l24 14Z" fill="#F3C9D5" stroke="#8B6654" stroke-width="4" stroke-linejoin="round" />
          <path d="M114 86 126 58l-24 14Z" fill="#F3C9D5" stroke="#8B6654" stroke-width="4" stroke-linejoin="round" />
          <circle cx="72" cy="122" r="6" fill="#3F332D" />
          <circle cx="104" cy="122" r="6" fill="#3F332D" />
          <path d="M88 132c-5 0-8 4-8 4s3 6 8 6 8-6 8-6-3-4-8-4Z" fill="#3F332D" />
          <circle cx="88" cy="140" r="10" fill="#F1A1A8" opacity=".55" />
          <rect x="122" y="116" width="76" height="54" rx="14" fill="#F0CF86" stroke="#8B6654" stroke-width="4" />
          <path d="M126 132h68" stroke="#FFF8F0" stroke-width="8" stroke-linecap="round" />
          <path d="M126 148h68" stroke="#FFF8F0" stroke-width="8" stroke-linecap="round" />
          <circle cx="160" cy="108" r="8" fill="#E68CA0" stroke="#8B6654" stroke-width="4" />
          <path d="M160 100v-14" stroke="#8B6654" stroke-width="4" stroke-linecap="round" />
          <ellipse cx="244" cy="126" rx="40" ry="36" fill="#F6D59D" stroke="#8B6654" stroke-width="4" />
          <ellipse cx="220" cy="110" rx="12" ry="22" fill="#E7B66D" stroke="#8B6654" stroke-width="4" transform="rotate(-20 220 110)" />
          <ellipse cx="268" cy="110" rx="12" ry="22" fill="#E7B66D" stroke="#8B6654" stroke-width="4" transform="rotate(18 268 110)" />
          <circle cx="232" cy="126" r="5" fill="#3F332D" />
          <circle cx="256" cy="126" r="5" fill="#3F332D" />
          <ellipse cx="244" cy="138" rx="10" ry="7" fill="#3F332D" />
        </svg>
      `;
    default:
      return miniArtSvg("cat");
  }
}

function heroSceneSvg() {
  return `
    <svg viewBox="0 0 960 600" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="猫猫狗狗和小蛋糕">
      <rect width="960" height="600" rx="24" fill="#FFF8F0" />
      <rect x="64" y="432" width="832" height="42" rx="21" fill="#D9B08E" />
      <ellipse cx="220" cy="372" rx="116" ry="104" fill="#F3C9D5" stroke="#8B6654" stroke-width="6" />
      <path d="M168 236 142 166l52 30Z" fill="#F3C9D5" stroke="#8B6654" stroke-width="6" stroke-linejoin="round" />
      <path d="M274 236 302 166l-54 30Z" fill="#F3C9D5" stroke="#8B6654" stroke-width="6" stroke-linejoin="round" />
      <circle cx="188" cy="365" r="10" fill="#3F332D" />
      <circle cx="252" cy="365" r="10" fill="#3F332D" />
      <path d="M219 386c-9 0-14 7-14 7s5 10 14 10 14-10 14-10-5-7-14-7Z" fill="#3F332D" />
      <circle cx="180" cy="388" r="14" fill="#F1A1A8" opacity=".55" />
      <circle cx="260" cy="388" r="14" fill="#F1A1A8" opacity=".55" />
      <path d="M220 402c-10 16-28 20-50 18" fill="none" stroke="#8B6654" stroke-width="6" stroke-linecap="round" />
      <path d="M220 402c10 16 28 20 50 18" fill="none" stroke="#8B6654" stroke-width="6" stroke-linecap="round" />
      <path d="M120 378c-30 14-48 36-58 62" fill="none" stroke="#8B6654" stroke-width="7" stroke-linecap="round" />
      <ellipse cx="480" cy="360" rx="108" ry="96" fill="#F0CF86" stroke="#8B6654" stroke-width="6" />
      <rect x="404" y="278" width="152" height="50" rx="16" fill="#F4B8C0" stroke="#8B6654" stroke-width="6" />
      <rect x="388" y="328" width="184" height="52" rx="18" fill="#F9D8A0" stroke="#8B6654" stroke-width="6" />
      <rect x="376" y="380" width="208" height="36" rx="16" fill="#F2B7C2" stroke="#8B6654" stroke-width="6" />
      <path d="M392 332c12 10 22 10 34 0s22-10 34 0 22 10 34 0 22-10 34 0 22 10 34 0" fill="none" stroke="#FFF8F0" stroke-width="10" stroke-linecap="round" />
      <path d="M384 384c14 12 24 12 38 0s24-12 38 0 24 12 38 0 24-12 38 0 24 12 38 0 24-12 38 0" fill="none" stroke="#FFF8F0" stroke-width="10" stroke-linecap="round" />
      <circle cx="480" cy="246" r="14" fill="#E68CA0" stroke="#8B6654" stroke-width="6" />
      <path d="M480 232v-28" stroke="#8B6654" stroke-width="6" stroke-linecap="round" />
      <circle cx="700" cy="372" r="96" fill="#F6D59D" stroke="#8B6654" stroke-width="6" />
      <ellipse cx="644" cy="332" rx="24" ry="42" fill="#E7B66D" stroke="#8B6654" stroke-width="6" transform="rotate(-18 644 332)" />
      <ellipse cx="756" cy="332" rx="24" ry="42" fill="#E7B66D" stroke="#8B6654" stroke-width="6" transform="rotate(18 756 332)" />
      <circle cx="666" cy="372" r="10" fill="#3F332D" />
      <circle cx="734" cy="372" r="10" fill="#3F332D" />
      <ellipse cx="700" cy="392" rx="18" ry="12" fill="#3F332D" />
      <circle cx="668" cy="390" r="12" fill="#F1A1A8" opacity=".55" />
      <circle cx="732" cy="390" r="12" fill="#F1A1A8" opacity=".55" />
      <path d="M700 404c-10 18-30 22-54 20" fill="none" stroke="#8B6654" stroke-width="6" stroke-linecap="round" />
      <path d="M700 404c10 18 30 22 54 20" fill="none" stroke="#8B6654" stroke-width="6" stroke-linecap="round" />
    </svg>
  `;
}

function storageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage failures; the page still works for this session.
  }
}

function storageRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage failures.
  }
}

function svgDataUri(svg) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

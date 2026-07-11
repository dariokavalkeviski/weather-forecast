/* ============================================================
   Céu Aberto · Previsão do Tempo
   API: Open-Meteo (gratuita, sem chave) — https://open-meteo.com
   ============================================================ */

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";
const DEFAULT_CITY = { name: "São Paulo", admin1: "São Paulo", country: "Brasil", latitude: -23.55, longitude: -46.63 };

/* ---------- Ícones SVG ---------- */

const STROKE = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';

const sunCore = `<g class="icon-sun" style="color:#fbbf24"><circle cx="16" cy="16" r="6" fill="currentColor"/><g ${STROKE}><path d="M16 3v3M16 26v3M3 16h3M26 16h3M6.8 6.8l2.1 2.1M23.1 23.1l2.1 2.1M25.2 6.8l-2.1 2.1M8.9 23.1l-2.1 2.1"/></g></g>`;
const moonCore = `<path class="icon-float" d="M22 19.5A9.5 9.5 0 0 1 12.6 8a9.5 9.5 0 1 0 9.4 11.5Z" fill="#e2e8f0"/>`;
const cloudShape = (color, cls = "icon-float") => `<path class="${cls}" d="M9 24a5.5 5.5 0 0 1-.6-11 7.5 7.5 0 0 1 14.6 1.6A4.7 4.7 0 0 1 22.6 24H9Z" fill="${color}"/>`;
const dropLines = (color) => `<g ${STROKE} style="color:${color}"><path d="M11 26.5v2.5M16 26.5v3.5M21 26.5v2.5"/></g>`;

const ICONS = {
  "clear-day": `<svg viewBox="0 0 32 32">${sunCore}</svg>`,
  "clear-night": `<svg viewBox="0 0 32 32">${moonCore}</svg>`,
  "partly-day": `<svg viewBox="0 0 32 36"><g transform="translate(6,-2) scale(0.62)">${sunCore}</g>${cloudShape("#e2e8f0")}</svg>`,
  "partly-night": `<svg viewBox="0 0 32 36"><g transform="translate(10,-1) scale(0.6)">${moonCore}</g>${cloudShape("#cbd5e1")}</svg>`,
  cloudy: `<svg viewBox="0 0 32 36">${cloudShape("#94a3b8", "")}<g transform="translate(-3,4) scale(0.9)">${cloudShape("#e2e8f0")}</g></svg>`,
  fog: `<svg viewBox="0 0 32 36"><g transform="translate(0,-3)">${cloudShape("#cbd5e1")}</g><g ${STROKE} style="color:#94a3b8"><path class="icon-float" d="M7 27h18M10 31h12"/></g></svg>`,
  drizzle: `<svg viewBox="0 0 32 36">${cloudShape("#cbd5e1")}${dropLines("#7dd3fc")}</svg>`,
  rain: `<svg viewBox="0 0 32 36">${cloudShape("#94a3b8")}${dropLines("#38bdf8")}</svg>`,
  snow: `<svg viewBox="0 0 32 36">${cloudShape("#e2e8f0")}<g fill="#fff"><circle cx="11" cy="28" r="1.4"/><circle cx="16" cy="31" r="1.4"/><circle cx="21" cy="28" r="1.4"/></g></svg>`,
  thunder: `<svg viewBox="0 0 32 36">${cloudShape("#64748b")}<path class="icon-bolt" d="M15 24l-3 6h3.4l-1.4 5 5.6-7h-3.4l2-4Z" fill="#facc15"/></svg>`,
};

/* ---------- Códigos WMO → descrição, ícone e tema ---------- */

const WMO = {
  0:  { d: "céu limpo",              i: "clear",  t: "clear" },
  1:  { d: "predominantemente limpo", i: "clear",  t: "clear" },
  2:  { d: "parcialmente nublado",   i: "partly", t: "cloudy" },
  3:  { d: "nublado",                i: "cloudy", t: "cloudy" },
  45: { d: "neblina",                i: "fog",    t: "fog" },
  48: { d: "nevoeiro com geada",     i: "fog",    t: "fog" },
  51: { d: "garoa fraca",            i: "drizzle", t: "rain" },
  53: { d: "garoa moderada",         i: "drizzle", t: "rain" },
  55: { d: "garoa intensa",          i: "drizzle", t: "rain" },
  56: { d: "garoa congelante",       i: "drizzle", t: "rain" },
  57: { d: "garoa congelante forte", i: "drizzle", t: "rain" },
  61: { d: "chuva fraca",            i: "rain",   t: "rain" },
  63: { d: "chuva moderada",         i: "rain",   t: "rain" },
  65: { d: "chuva forte",            i: "rain",   t: "rain" },
  66: { d: "chuva congelante",       i: "rain",   t: "rain" },
  67: { d: "chuva congelante forte", i: "rain",   t: "rain" },
  71: { d: "neve fraca",             i: "snow",   t: "snow" },
  73: { d: "neve moderada",          i: "snow",   t: "snow" },
  75: { d: "neve forte",             i: "snow",   t: "snow" },
  77: { d: "grãos de neve",          i: "snow",   t: "snow" },
  80: { d: "pancadas de chuva fracas",    i: "rain", t: "rain" },
  81: { d: "pancadas de chuva moderadas", i: "rain", t: "rain" },
  82: { d: "pancadas de chuva violentas", i: "rain", t: "rain" },
  85: { d: "pancadas de neve fracas", i: "snow",  t: "snow" },
  86: { d: "pancadas de neve fortes", i: "snow",  t: "snow" },
  95: { d: "trovoada",               i: "thunder", t: "thunder" },
  96: { d: "trovoada com granizo",   i: "thunder", t: "thunder" },
  99: { d: "trovoada com granizo forte", i: "thunder", t: "thunder" },
};

function wmoInfo(code) {
  return WMO[code] || { d: "condição desconhecida", i: "cloudy", t: "cloudy" };
}

function iconFor(code, isDay) {
  const { i } = wmoInfo(code);
  if (i === "clear") return ICONS[isDay ? "clear-day" : "clear-night"];
  if (i === "partly") return ICONS[isDay ? "partly-day" : "partly-night"];
  return ICONS[i];
}

function themeFor(code, isDay) {
  const { t } = wmoInfo(code);
  if (t === "clear") return isDay ? "theme-clear-day" : "theme-clear-night";
  if (t === "cloudy") return isDay ? "theme-cloudy-day" : "theme-cloudy-night";
  return `theme-${t}`;
}

/* ---------- Elementos ---------- */

const $ = (id) => document.getElementById(id);
const els = {
  input: $("city-input"),
  geoBtn: $("geo-btn"),
  suggestions: $("suggestions"),
  status: $("status"),
  content: $("content"),
};

/* ---------- Estado de carregamento / erro ---------- */

function showStatus(html, isError = false) {
  els.status.innerHTML = html;
  els.status.classList.toggle("is-error", isError);
  els.status.hidden = false;
  els.content.hidden = true;
}

function showLoading(msg = "Carregando previsão…") {
  showStatus(`<span class="spinner" aria-hidden="true"></span> ${msg}`);
}

function showContent() {
  els.status.hidden = true;
  els.content.hidden = false;
}

/* ---------- Formatação ---------- */

const fmtDeg = (v) => `${Math.round(v)}°`;

function fmtDate(date, tz) {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long", day: "numeric", month: "long", timeZone: tz,
  }).format(date);
}

function fmtHour(iso) {
  return iso.slice(11, 16);
}

function weekdayLabel(isoDate, index) {
  if (index === 0) return { main: "Hoje", sub: isoDate.slice(8, 10) + "/" + isoDate.slice(5, 7) };
  const d = new Date(isoDate + "T12:00:00");
  const wd = new Intl.DateTimeFormat("pt-BR", { weekday: "long" }).format(d).replace("-feira", "");
  return { main: wd, sub: isoDate.slice(8, 10) + "/" + isoDate.slice(5, 7) };
}

function windDirection(deg) {
  const dirs = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"];
  return dirs[Math.round(deg / 45) % 8];
}

function uvLabel(uv) {
  if (uv < 3) return "baixo";
  if (uv < 6) return "moderado";
  if (uv < 8) return "alto";
  if (uv < 11) return "muito alto";
  return "extremo";
}

/* ---------- Busca de dados ---------- */

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Falha na requisição (${res.status})`);
  return res.json();
}

async function searchCities(query, count = 6) {
  const url = `${GEO_URL}?name=${encodeURIComponent(query)}&count=${count}&language=pt&format=json`;
  const data = await fetchJson(url);
  return data.results || [];
}

async function loadWeather(place) {
  showLoading();
  try {
    const params = new URLSearchParams({
      latitude: place.latitude,
      longitude: place.longitude,
      timezone: "auto",
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m",
      hourly: "temperature_2m,precipitation_probability,weather_code,is_day",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max",
      forecast_days: "7",
    });
    const data = await fetchJson(`${WEATHER_URL}?${params}`);
    render(place, data);
  } catch (err) {
    showStatus(`Não foi possível carregar a previsão. ${err.message}`, true);
  }
}

/* ---------- Renderização ---------- */

function render(place, data) {
  const cur = data.current;
  const daily = data.daily;
  const info = wmoInfo(cur.weather_code);
  const isDay = cur.is_day === 1;

  // tema de fundo
  document.body.className = themeFor(cur.weather_code, isDay);

  // hero
  const region = [place.admin1, place.country].filter(Boolean).filter((v) => v !== place.name).join(", ");
  $("place-name").textContent = region ? `${place.name}, ${region}` : place.name;
  $("date-now").textContent = fmtDate(new Date(), data.timezone);
  $("hero-icon").innerHTML = iconFor(cur.weather_code, isDay);
  $("temp-now").textContent = Math.round(cur.temperature_2m);
  $("weather-desc").textContent = info.d;
  $("feels-like").textContent = fmtDeg(cur.apparent_temperature);
  $("temp-max").textContent = fmtDeg(daily.temperature_2m_max[0]);
  $("temp-min").textContent = fmtDeg(daily.temperature_2m_min[0]);

  // destaques
  $("humidity").textContent = `${cur.relative_humidity_2m}%`;
  $("wind").textContent = `${Math.round(cur.wind_speed_10m)} km/h ${windDirection(cur.wind_direction_10m)}`;
  const uv = daily.uv_index_max[0];
  $("uv").textContent = uv != null ? `${uv.toFixed(1)} · ${uvLabel(uv)}` : "–";
  $("pressure").textContent = `${Math.round(cur.surface_pressure)} hPa`;
  $("precip").textContent = `${cur.precipitation ?? 0} mm`;
  $("sun").textContent = `${fmtHour(daily.sunrise[0])} / ${fmtHour(daily.sunset[0])}`;

  renderHourly(data);
  renderDaily(data);
  showContent();
}

function renderHourly(data) {
  const { time, temperature_2m, precipitation_probability, weather_code, is_day } = data.hourly;

  // começa na hora atual do local (API retorna horários no fuso do lugar)
  const nowIso = data.current.time.slice(0, 13);
  let start = time.findIndex((t) => t.slice(0, 13) === nowIso);
  if (start < 0) start = 0;

  const items = [];
  for (let i = start; i < Math.min(start + 24, time.length); i++) {
    const rain = precipitation_probability?.[i];
    items.push(`
      <div class="hourly__item${i === start ? " is-now" : ""}">
        <span class="hourly__hour">${i === start ? "Agora" : fmtHour(time[i])}</span>
        <span class="hourly__icon">${iconFor(weather_code[i], is_day[i] === 1)}</span>
        <span class="hourly__temp">${fmtDeg(temperature_2m[i])}</span>
        <span class="hourly__rain">${rain >= 15 ? `💧${rain}%` : ""}</span>
      </div>`);
  }
  $("hourly").innerHTML = items.join("");
}

function renderDaily(data) {
  const { time, weather_code, temperature_2m_max, temperature_2m_min, precipitation_probability_max } = data.daily;

  const weekMin = Math.min(...temperature_2m_min);
  const weekMax = Math.max(...temperature_2m_max);
  const span = Math.max(weekMax - weekMin, 1);

  const rows = time.map((date, i) => {
    const label = weekdayLabel(date, i);
    const left = ((temperature_2m_min[i] - weekMin) / span) * 100;
    const width = ((temperature_2m_max[i] - temperature_2m_min[i]) / span) * 100;
    const rain = precipitation_probability_max?.[i];
    return `
      <li class="daily__row" title="${wmoInfo(weather_code[i]).d}">
        <span class="daily__day">${label.main}<small>${label.sub}</small></span>
        <span class="daily__icon">${iconFor(weather_code[i], true)}</span>
        <span class="daily__range">
          <span class="daily__min">${fmtDeg(temperature_2m_min[i])}</span>
          <span class="daily__bar"><span style="left:${left}%;width:${Math.max(width, 4)}%"></span></span>
          <span class="daily__max">${fmtDeg(temperature_2m_max[i])}</span>
        </span>
        <span class="daily__rain">${rain >= 15 ? `💧 ${rain}%` : ""}</span>
      </li>`;
  });
  $("daily").innerHTML = rows.join("");
}

/* ---------- Autocomplete ---------- */

let debounceTimer;
let activeIndex = -1;
let currentResults = [];

function hideSuggestions() {
  els.suggestions.hidden = true;
  els.suggestions.innerHTML = "";
  activeIndex = -1;
  currentResults = [];
}

function placeLabel(r) {
  return [r.admin1, r.country].filter(Boolean).join(", ");
}

function renderSuggestions(results) {
  currentResults = results;
  activeIndex = -1;
  if (!results.length) return hideSuggestions();
  els.suggestions.innerHTML = results
    .map((r, i) => `<li role="option" data-i="${i}">${r.name}<span>${placeLabel(r)}</span></li>`)
    .join("");
  els.suggestions.hidden = false;
}

function choosePlace(r) {
  hideSuggestions();
  els.input.value = r.name;
  els.input.blur();
  loadWeather({ name: r.name, admin1: r.admin1, country: r.country, latitude: r.latitude, longitude: r.longitude });
}

els.input.addEventListener("input", () => {
  clearTimeout(debounceTimer);
  const q = els.input.value.trim();
  if (q.length < 2) return hideSuggestions();
  debounceTimer = setTimeout(async () => {
    try {
      renderSuggestions(await searchCities(q));
    } catch {
      hideSuggestions();
    }
  }, 300);
});

els.input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    if (activeIndex >= 0 && currentResults[activeIndex]) return choosePlace(currentResults[activeIndex]);
    const q = els.input.value.trim();
    if (!q) return;
    hideSuggestions();
    searchCities(q, 1)
      .then((r) => (r.length ? choosePlace(r[0]) : showStatus(`Nenhuma cidade encontrada para “${q}”.`, true)))
      .catch(() => showStatus("Erro ao buscar a cidade. Tente novamente.", true));
    return;
  }
  if (els.suggestions.hidden) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const delta = e.key === "ArrowDown" ? 1 : -1;
    activeIndex = (activeIndex + delta + currentResults.length) % currentResults.length;
    [...els.suggestions.children].forEach((li, i) =>
      li.setAttribute("aria-selected", i === activeIndex ? "true" : "false")
    );
  } else if (e.key === "Escape") {
    hideSuggestions();
  }
});

els.suggestions.addEventListener("mousedown", (e) => {
  const li = e.target.closest("li[data-i]");
  if (li) choosePlace(currentResults[Number(li.dataset.i)]);
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".search")) hideSuggestions();
});

/* ---------- Geolocalização ---------- */

async function loadByCoords(latitude, longitude) {
  // geocodificação reversa (BigDataCloud, gratuita e sem chave) para mostrar o nome do lugar
  let place = { name: "Sua localização", latitude, longitude };
  try {
    const rev = await fetchJson(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=pt`
    );
    if (rev.city || rev.locality) {
      place = {
        name: rev.city || rev.locality,
        admin1: rev.principalSubdivision,
        country: rev.countryName,
        latitude, longitude,
      };
    }
  } catch { /* segue com nome genérico */ }
  loadWeather(place);
}

function requestGeolocation({ silentFallback }) {
  if (!navigator.geolocation) {
    if (silentFallback) loadWeather(DEFAULT_CITY);
    else showStatus("Geolocalização não é suportada por este navegador.", true);
    return;
  }
  showLoading("Localizando você…");
  navigator.geolocation.getCurrentPosition(
    (pos) => loadByCoords(pos.coords.latitude, pos.coords.longitude),
    () => {
      if (silentFallback) loadWeather(DEFAULT_CITY);
      else showStatus("Não foi possível obter sua localização. Verifique as permissões do navegador.", true);
    },
    { timeout: 8000 }
  );
}

els.geoBtn.addEventListener("click", () => requestGeolocation({ silentFallback: false }));

/* ---------- Início ---------- */

requestGeolocation({ silentFallback: true });

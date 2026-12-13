/* ===========================================================
   موقع مهرا — السكربت
   =========================================================== */

/* الكود متخزن هنا كـ hash (SHA-256) ومش موجود مكتوب في الملف.
   عشان تغيّره: افتح الترمنال واكتب
   printf 'الكودالجديد' | sha256sum
   وحط الناتج مكان القيمة اللي تحت. */
const GATE_HASH = "44c59909f17c296d6f2ec4a53efac3a951add75aa67616d9c5d9d2f5fbb44f04";

/* ---------- فتح الموقع بالكود ---------- */
(function gate() {
  const gateEl = document.getElementById("gate");
  const form = document.getElementById("gate-form");
  const input = document.getElementById("gate-code");
  const error = document.getElementById("gate-error");
  if (!gateEl || !form || !input) return;

  function reveal() {
    document.documentElement.classList.add("is-unlocked");
    document.body.classList.add("unlocked");
    try { sessionStorage.setItem("mahra-unlocked", "1"); } catch (e) {}
    setTimeout(() => { gateEl.setAttribute("hidden", ""); }, 700);
  }

  if (document.documentElement.classList.contains("is-unlocked")) {
    gateEl.setAttribute("hidden", "");
    return;
  }

  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";

  function normalize(value) {
    let out = "";
    for (const ch of value.trim()) {
      const i = arabicDigits.indexOf(ch);
      if (i > -1) { out += String(i); continue; }
      if (ch >= "0" && ch <= "9") out += ch;
    }
    return out;
  }

  async function sha256Hex(text) {
    if (!window.crypto || !window.crypto.subtle) return null;
    const bytes = new TextEncoder().encode(text);
    const buf = await window.crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const code = normalize(input.value);
    if (code.length !== 4) {
      error.textContent = "اكتب ٤ أرقام.";
      return;
    }
    const hash = await sha256Hex(code);
    if (!hash) {
      error.textContent = "المتصفح ده مش بيدعم الفتح من غير إنترنت. جرّب متصفح تاني.";
      return;
    }
    if (hash === GATE_HASH) {
      error.textContent = "";
      reveal();
    } else {
      error.textContent = "الكود غلط، جرّب تاني.";
      gateEl.classList.add("is-wrong");
      setTimeout(() => gateEl.classList.remove("is-wrong"), 450);
      input.select();
    }
  });

  input.focus({ preventScroll: true });
})();

/* ---------- العدّاد ---------- */
(function counter() {
  const els = {
    days: document.getElementById("cd-days"),
    hours: document.getElementById("cd-hours"),
    mins: document.getElementById("cd-mins"),
    secs: document.getElementById("cd-secs"),
  };
  if (!els.days) return;

  const DAY = 21;   // يوم الموعد
  const MONTH = 12; // شهر الموعد (١٢ = ديسمبر)

  function nextTarget(now) {
    let year = now.getFullYear();
    let target = new Date(year, MONTH - 1, DAY, 0, 0, 0, 0);
    if (target.getTime() <= now.getTime()) {
      target = new Date(year + 1, MONTH - 1, DAY, 0, 0, 0, 0);
    }
    return target;
  }

  const pad = (n) => String(n).padStart(2, "0");
  const toArabic = (s) => s.replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);

  let target = nextTarget(new Date());

  function tick() {
    const now = Date.now();
    let diff = target.getTime() - now;
    if (diff <= 0) {
      target = nextTarget(new Date(now + 1000));
      diff = target.getTime() - now;
    }
    const total = Math.floor(diff / 1000);
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    els.days.textContent = toArabic(pad(days));
    els.hours.textContent = toArabic(pad(hours));
    els.mins.textContent = toArabic(pad(mins));
    els.secs.textContent = toArabic(pad(secs));
  }

  tick();
  setInterval(tick, 1000);
})();

/* ---------- نجوم صغيرة في الخلفية ---------- */
(function sparkles() {
  const layer = document.getElementById("sparkles");
  if (!layer) return;
  const count = window.matchMedia("(max-width: 640px)").matches ? 16 : 26;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i += 1) {
    const dot = document.createElement("span");
    dot.className = "sparkle";
    dot.style.left = `${(Math.random() * 96 + 2).toFixed(2)}%`;
    dot.style.top = `${(Math.random() * 96 + 2).toFixed(2)}%`;
    dot.style.setProperty("--dur", `${(4.5 + Math.random() * 5).toFixed(2)}s`);
    dot.style.setProperty("--delay", `${(Math.random() * 6).toFixed(2)}s`);
    dot.style.opacity = "0.25";
    const size = Math.random() < 0.25 ? 4 : 2.5;
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    frag.appendChild(dot);
  }
  layer.appendChild(frag);
})();

/* ---------- ظهور العناصر مع السكرول ---------- */
(function revealOnScroll() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
  );
  items.forEach((el) => io.observe(el));
})();

/* ---------- عرض الصور كبيرة ---------- */
(function lightbox() {
  const box = document.getElementById("lightbox");
  const img = document.getElementById("lb-img");
  const cap = document.getElementById("lb-cap");
  const btnClose = document.getElementById("lb-close");
  const btnPrev = document.getElementById("lb-prev");
  const btnNext = document.getElementById("lb-next");
  const shots = Array.from(document.querySelectorAll(".shot__btn"));
  if (!box || !shots.length) return;

  let current = 0;

  function show(index) {
    const total = shots.length;
    current = (index + total) % total;
    const btn = shots[current];
    const source = btn.querySelector("img");
    const figure = btn.closest(".shot");
    const caption = figure ? figure.querySelector("figcaption") : null;
    img.src = source.getAttribute("src");
    img.alt = source.getAttribute("alt") || "";
    cap.textContent = caption ? caption.textContent : "";
    box.classList.add("is-open");
    box.removeAttribute("hidden");
    document.body.style.overflow = "hidden";
    btnClose.focus({ preventScroll: true });
  }

  function hide() {
    box.classList.remove("is-open");
    box.setAttribute("hidden", "");
    document.body.style.overflow = "";
    shots[current].focus({ preventScroll: true });
  }

  shots.forEach((btn, index) => {
    btn.addEventListener("click", () => show(index));
  });

  btnClose.addEventListener("click", hide);
  btnPrev.addEventListener("click", () => show(current - 1));
  btnNext.addEventListener("click", () => show(current + 1));
  box.addEventListener("click", (event) => { if (event.target === box) hide(); });

  document.addEventListener("keydown", (event) => {
    if (!box.classList.contains("is-open")) return;
    if (event.key === "Escape") hide();
    if (event.key === "ArrowRight") show(current - 1);
    if (event.key === "ArrowLeft") show(current + 1);
  });
})();

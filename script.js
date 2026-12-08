/* الصور متخزنة كنص base64 في ملفات .b64 - بنحولها لصور وقت التحميل */
document.querySelectorAll('img[data-b64]').forEach(function (img) {
  fetch(img.dataset.b64).then(function (r) { return r.text(); }).then(function (txt) {
    img.src = 'data:image/webp;base64,' + txt.trim();
  }).catch(function () { });
});

/* ====== إعدادات ====== */
const WHATSAPP = "201015776031"; // رقم استقبال حجوزات الصالون
const INFO_MSG = "السلام عليكم، عايزة أعرف تفاصيل الحجز في صالون لمسة";

const ar = (n) => String(n).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
const waUrl = (t) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

$$(".wa-link").forEach((a) => {
  a.href = waUrl(INFO_MSG);
  a.target = "_blank";
  a.rel = "noopener";
});

/* هيدر */
const header = $("#header"), burger = $("#burger"), nav = $("#nav");
burger?.addEventListener("click", () => {
  const open = burger.getAttribute("aria-expanded") === "true";
  burger.setAttribute("aria-expanded", String(!open));
  nav.classList.toggle("is-open", !open);
});
$$("#nav a").forEach((a) => a.addEventListener("click", () => {
  nav.classList.remove("is-open");
  burger?.setAttribute("aria-expanded", "false");
}));
const onScroll = () => header?.classList.toggle("is-stuck", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* فلتر الخدمات */
const chips = $$(".chip");
const dishes = $$(".dish");
chips.forEach((chip) => chip.addEventListener("click", () => {
  chips.forEach((c) => {
    const on = c === chip;
    c.classList.toggle("is-on", on);
    c.setAttribute("aria-selected", String(on));
  });
  const cat = chip.dataset.cat;
  dishes.forEach((d) => { d.hidden = cat !== "all" && d.dataset.cat !== cat; });
}));

/* النموذج */
const form = $("#bookForm");
const success = $("#bookSuccess");
const successText = $("#bookSuccessText");
const waLink = $("#bookWaLink");
const dateInput = $("#date");
const phoneOk = (v) => /^01[0125][0-9]{8}$/.test(v.replace(/[\s-]/g, ""));

const iso = (d) => d.toISOString().slice(0, 10);
dateInput.min = iso(new Date());

const AR_DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
function arDate(v) {
  const d = new Date(v + "T00:00:00");
  if (isNaN(d)) return v;
  return `${AR_DAYS[d.getDay()]} ${ar(d.getDate())} ${AR_MONTHS[d.getMonth()]}`;
}

function setErr(name, msg) {
  const box = form.querySelector(`[data-err-for="${name}"]`);
  if (box) box.textContent = msg || "";
  form.querySelector(`[name="${name}"]`)?.closest(".field")?.classList.toggle("has-err", Boolean(msg));
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  let ok = true;

  if (!data.name || data.name.trim().length < 2) { setErr("name", "اكتبي اسمك"); ok = false; } else setErr("name", "");
  if (!phoneOk(data.phone || "")) { setErr("phone", "رقم الموبايل لازم ١١ رقم ويبدأ بـ 01"); ok = false; } else setErr("phone", "");
  if (!data.service) { setErr("service", "اختاري الخدمة"); ok = false; } else setErr("service", "");
  if (!data.date) { setErr("date", "اختاري اليوم"); ok = false; }
  else if (data.date < iso(new Date())) { setErr("date", "اختاري يوم من النهاردة ورايح"); ok = false; }
  else setErr("date", "");
  if (!data.time) { setErr("time", "اختاري الوقت"); ok = false; } else setErr("time", "");

  if (!ok) {
    form.querySelector(".has-err input, .has-err select")?.focus();
    return;
  }

  const when = arDate(data.date);
  let msg =
    `طلب حجز في صالون لمسة\n` +
    `الاسم: ${data.name.trim()}\n` +
    `الموبايل: ${data.phone.trim()}\n` +
    `الخدمة: ${data.service}\n` +
    `اليوم: ${when}\n` +
    `الوقت: ${data.time}`;
  if (data.notes && data.notes.trim()) msg += `\nملاحظات: ${data.notes.trim()}`;

  successText.textContent = `سجلنا حجز ${data.service} باسم ${data.name.trim()} يوم ${when} الساعة ${data.time}. اضغطي الزرار وابعتيلنا الرسالة على واتساب وهنأكدلك الميعاد.`;
  waLink.href = waUrl(msg);
  form.hidden = true;
  success.hidden = false;
  success.scrollIntoView({ behavior: "smooth", block: "center" });
  window.open(waUrl(msg), "_blank", "noopener");
});

$("#bookAgain")?.addEventListener("click", () => {
  form.reset();
  form.hidden = false;
  success.hidden = true;
  form.scrollIntoView({ behavior: "smooth", block: "center" });
});

$("#year").textContent = ar(new Date().getFullYear());

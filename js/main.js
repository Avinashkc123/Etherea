/**
 * ETHEREA Journeys — main.js
 *
 * All editable content lives in the CONFIG object at the top.
 * To change destinations, experiences, images or form options, edit CONFIG only.
 *
 * Form submissions are sent to the Google Apps Script web app configured below.
 */

const GOOGLE_APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzRQLd8-OvDLGtqH4zhPVtTB-FeufnMwO67u_i9f30SDLY4F8R7G-WJ1nboyQIefNlm/exec";

// ─── CONFIGURATION ────────────────────────────────────────────────────────────

const CONFIG = {

  // ── Images ──
  // Swap any URL or set use_local: true and point to a local path.
  images: {
    // Hero — swap url to replace hero photography
    hero: {
      url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=2400&q=90",
      alt: "Golden light over a vast dramatic natural landscape — mountains and mist",
    },
    // Travel mode panels (Escape, Discover, Indulge, Reconnect)
    travelModes: [
      {
        url: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1400&q=82",
        alt: "A serene infinity pool overlooking a lush tropical valley at sunset",
      },
      {
        url: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1400&q=82",
        alt: "A lantern-lit temple pathway at dusk in Kyoto",
      },
      {
        url: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1400&q=82",
        alt: "An elegant suite with floor-to-ceiling windows overlooking the ocean",
      },
      {
        url: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1400&q=82",
        alt: "A quiet mountain trail at golden hour",
      },
    ],
    // Experience grid images (Private, Culture, Food, Nature)
    experiences: [
      {
        url: "https://images.unsplash.com/photo-1517760444937-f6397edcbbcd?auto=format&fit=crop&w=1400&q=82",
        alt: "A private boat on still water at dawn",
      },
      {
        url: "https://images.unsplash.com/photo-1533050487297-09b450131914?auto=format&fit=crop&w=1400&q=82",
        alt: "A craftsperson at work in a quiet workshop",
      },
      {
        url: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=82",
        alt: "A beautifully composed plate of local cuisine on a sunlit table",
      },
      {
        url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1400&q=82",
        alt: "Sunlight filtering through an ancient forest",
      },
    ],
    // Wellness section image
    wellness: {
      url: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1400&q=85",
      alt: "A serene wellness retreat surrounded by still water and morning mist",
    },
    // Destination cards
    destinations: [
      {
        url: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=900&q=82",
        alt: "Japan — a quiet shrine path lined with maple trees",
      },
      {
        url: "https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&w=900&q=82",
        alt: "Italy — warm golden light over Venetian waterways",
      },
      {
        url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=82",
        alt: "Bhutan — mountain monastery in the Himalayan mist",
      },
      {
        url: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=82",
        alt: "Kerala — a houseboat drifting through the backwaters at golden hour",
      },
    ],
    // Final cinematic CTA image
    finalCta: {
      url: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=2400&q=88",
      alt: "A lone traveller on a mountain path at golden hour",
    },
  },

  // ── Travel modes ──
  travelModes: [
    {
      title: "Escape",
      text: "Slow down. Breathe. Be somewhere else.",
      value: "escape",
    },
    {
      title: "Discover",
      text: "Go deeper into places, cultures and experiences.",
      value: "discover",
    },
    {
      title: "Indulge",
      text: "Beautiful stays, exceptional food and considered luxury.",
      value: "indulge",
    },
    {
      title: "Reconnect",
      text: "Create meaningful time with yourself and the people who matter.",
      value: "reconnect",
    },
  ],

  // ── Experiences ──
  experiences: [
    {
      title: "Private Moments",
      text: "Places and experiences away from the obvious.",
    },
    {
      title: "Culture & Craft",
      text: "Discover the people, traditions and stories behind a place.",
    },
    {
      title: "Food & Flavour",
      text: "Experience destinations through their food and local flavours.",
    },
    {
      title: "Nature & Adventure",
      text: "From quiet landscapes to extraordinary encounters.",
    },
  ],

  // ── Wellness ──
  wellness: [
    {
      title: "Restore",
      text: "Slow down and reset.",
    },
    {
      title: "Renew",
      text: "Reconnect with movement, nourishment and mindful living.",
    },
    {
      title: "Reconnect",
      text: "Create space for yourself and what matters.",
    },
  ],

  // ── Destinations ──
  destinations: [
    {
      name: "Japan",
      caption: "The art of slowing down.",
    },
    {
      name: "Italy",
      caption: "Slow days, beautiful places and unforgettable flavours.",
    },
    {
      name: "Bhutan",
      caption: "Mountain air, culture and stillness.",
    },
    {
      name: "Kerala",
      caption: "Backwaters, nature and restorative journeys.",
    },
  ],

  // ── Form options ──
  form: {
    travellers: [
      { value: "solo", label: "Solo" },
      { value: "couple", label: "Couple" },
      { value: "family", label: "Family" },
      { value: "friends", label: "Friends" },
      { value: "celebration", label: "Celebration" },
      { value: "other", label: "Other" },
    ],
    looking: [
      { value: "escape", label: "Escape" },
      { value: "adventure", label: "Adventure" },
      { value: "culture", label: "Culture" },
      { value: "luxury", label: "Luxury" },
      { value: "wellness", label: "Wellness" },
      { value: "food", label: "Food" },
      { value: "nature", label: "Nature" },
      { value: "romance", label: "Romance" },
      { value: "family_time", label: "Family time" },
      { value: "something_different", label: "Something different" },
    ],
    region: [
      { value: "india", label: "India" },
      { value: "asia", label: "Asia" },
      { value: "europe", label: "Europe" },
      { value: "middle_east", label: "Middle East" },
      { value: "africa", label: "Africa" },
      { value: "americas", label: "Americas" },
      { value: "not_sure", label: "Not sure yet" },
    ],
    when: [
      { value: "1_3_months", label: "Next 1–3 months" },
      { value: "3_6_months", label: "3–6 months" },
      { value: "6_12_months", label: "6–12 months" },
      { value: "exploring", label: "Just exploring" },
    ],
    feel: [
      { value: "relaxed", label: "Relaxed" },
      { value: "luxurious", label: "Luxurious" },
      { value: "adventurous", label: "Adventurous" },
      { value: "romantic", label: "Romantic" },
      { value: "cultural", label: "Cultural" },
      { value: "slow", label: "Slow" },
      { value: "energising", label: "Energising" },
      { value: "private", label: "Private" },
    ],
  },
};

// ─── FORM SUBMISSION ──────────────────────────────────────────────────────────

const FORM_SUBMIT_ERROR =
  "We couldn't send your journey request right now. Please try again or contact us directly.";

function buildSubmissionPayload(formData, reference) {
  return {
    reference,
    name: (formData.get("name") || "").trim(),
    phone: (formData.get("phone") || "").trim(),
    email: (formData.get("email") || "").trim(),
    travellingWith: formData.get("travellers") || "",
    lookingFor: formData.getAll("looking").join(", "),
    destination: formData.get("region") || "",
    when: formData.get("when") || "",
    feeling: formData.getAll("feel").join(", "),
    message: (formData.get("aspiration") || "").trim(),
  };
}

async function submitForm(payload) {
  const response = await fetch(GOOGLE_APPS_SCRIPT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=utf-8",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Submission failed");
  }

  return response;
}

function getOrCreateFormSubmitError(form) {
  let el = form.querySelector(".form-submit-error");
  if (!el) {
    el = document.createElement("p");
    el.className = "form-submit-error field-error";
    el.setAttribute("role", "alert");
    el.hidden = true;
    const submitBtn = form.querySelector("[type='submit']");
    form.insertBefore(el, submitBtn);
  }
  return el;
}

function showFormSubmitError(form, message) {
  const el = getOrCreateFormSubmitError(form);
  el.textContent = message;
  el.hidden = false;
}

function clearFormSubmitError(form) {
  const el = form.querySelector(".form-submit-error");
  if (el) {
    el.hidden = true;
    el.textContent = "";
  }
}

// ─── ID GENERATION ────────────────────────────────────────────────────────────

let _counter = 1;

function generateRef() {
  const stored = parseInt(sessionStorage.getItem("eth_counter") || "0", 10);
  _counter = stored + 1;
  sessionStorage.setItem("eth_counter", String(_counter));
  return `ETH-${String(_counter).padStart(6, "0")}`;
}

// ─── VALIDATION ───────────────────────────────────────────────────────────────

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DIGITS_RE = /\D/g;

function getDigits(str) {
  return str.replace(DIGITS_RE, "");
}

function validateForm(form) {
  const errors = {};
  const raw = new FormData(form);

  const aspiration = (raw.get("aspiration") || "").trim();
  if (!aspiration) errors.aspiration = "Tell us a little about what you're imagining.";
  else if (aspiration.length > 4000) errors.aspiration = "Please keep this a little shorter.";

  const name = (raw.get("name") || "").trim();
  if (!name) errors.name = "Please tell us your name.";

  const phone = (raw.get("phone") || "").trim();
  const digits = getDigits(phone);
  if (!phone) errors.phone = "A phone or WhatsApp number helps us reach you.";
  else if (digits.length < 7 || digits.length > 15) errors.phone = "Please enter a valid phone number.";

  const email = (raw.get("email") || "").trim();
  if (!email) errors.email = "We'll need an email address.";
  else if (!EMAIL_RE.test(email)) errors.email = "Please enter a valid email address.";

  return errors;
}

function showErrors(form, errors) {
  form.querySelectorAll("[data-error]").forEach((el) => {
    const key = el.dataset.error;
    if (errors[key]) {
      el.textContent = errors[key];
      el.hidden = false;
      el.closest(".field")?.classList.add("has-error");
    } else {
      el.hidden = true;
      el.textContent = "";
      el.closest(".field")?.classList.remove("has-error");
    }
  });

  const firstError = form.querySelector(".field.has-error input, .field.has-error textarea");
  firstError?.focus();
}

// ─── RENDER HELPERS ───────────────────────────────────────────────────────────

function buildPills(container, options, isMulti) {
  if (!container) return;
  const type = isMulti ? "checkbox" : "radio";
  const name = container.dataset.field;
  container.innerHTML = options
    .map(
      (opt) => `
    <label class="pill">
      <input type="${type}" name="${name}" value="${opt.value}" aria-label="${opt.label}">
      <span>${opt.label}</span>
    </label>`
    )
    .join("");
}

function buildTravelModes() {
  const grid = document.getElementById("travel-modes");
  if (!grid) return;
  CONFIG.travelModes.forEach((mode, i) => {
    const img = CONFIG.images.travelModes[i] || {};
    const el = document.createElement("button");
    el.className = "editorial-block reveal";
    el.type = "button";
    el.dataset.intent = mode.value;
    el.setAttribute("aria-pressed", "false");
    el.innerHTML = `
      <img src="${img.url}" alt="${img.alt}" loading="lazy" width="700" height="933">
      <div class="editorial-copy">
        <h3>${mode.title}</h3>
        <p>${mode.text}</p>
      </div>`;
    el.addEventListener("click", () => {
      grid.querySelectorAll(".editorial-block").forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-pressed", "false");
      });
      el.classList.add("is-active");
      el.setAttribute("aria-pressed", "true");

      // Sync with form "feel" pills
      const pill = document.querySelector(`.pill input[value="${mode.value}"]`);
      if (pill) { pill.checked = true; }
    });
    grid.appendChild(el);
  });
}

function buildExperiences(items) {
  const grid = document.getElementById("experience-list");
  if (!grid) return;
  const list = items || window.EthereaContent?.fallbackContent().experiences || [];
  const html = window.EthereaContent?.escapeHtml || ((value) => value);

  list.forEach((exp, i) => {
    const fallback = (CONFIG.images.experiences || [])[i] || {};
    const imageUrl = exp.image || fallback.url || "";
    const el = document.createElement("article");
    el.className = "pillar-item reveal";
    if (imageUrl) {
      el.innerHTML = `
        <img src="${html(imageUrl)}" alt="${html(exp.imageAlt || exp.title || "")}" loading="lazy" width="700" height="438">
        <div class="pillar-copy">
          <h3>${html(exp.title)}</h3>
          <p>${html(exp.description)}</p>
        </div>`;
      window.EthereaContent?.attachImageFallback(el.querySelector("img"), fallback.url);
    } else {
      el.innerHTML = `<div class="pillar-copy" style="position:static;color:var(--charcoal);padding:1.5rem"><h3>${html(exp.title)}</h3><p>${html(exp.description)}</p></div>`;
    }
    grid.appendChild(el);
  });
}

function buildWellness(items) {
  const grid = document.getElementById("wellness-list");
  if (!grid) return;
  const list = items || window.EthereaContent?.fallbackContent().wellness || [];
  const html = window.EthereaContent?.escapeHtml || ((value) => value);

  list.forEach((item) => {
    const el = document.createElement("article");
    el.className = "wellness-item reveal";
    el.innerHTML = `<h3>${html(item.title)}</h3><p>${html(item.description)}</p>`;
    grid.appendChild(el);
  });

  const wellnessImg = document.getElementById("wellness-img");
  const sheetImage = list.find((item) => item.image)?.image;
  if (wellnessImg && sheetImage && sheetImage !== wellnessImg.src) {
    const original = CONFIG.images.wellness?.url || wellnessImg.src;
    wellnessImg.src = sheetImage;
    window.EthereaContent?.attachImageFallback(wellnessImg, original);
  }
}

function buildDestinations(items) {
  const grid = document.getElementById("destination-list");
  if (!grid) return;
  const list = items || window.EthereaContent?.fallbackContent().journeys || [];
  const html = window.EthereaContent?.escapeHtml || ((value) => value);

  list.forEach((dest, i) => {
    const fallback = CONFIG.images.destinations[i] || {};
    const imageUrl = dest.image || fallback.url || "";
    const el = document.createElement("a");
    el.className = "journey-card reveal";
    el.href = "#design";
    el.innerHTML = `
      <div class="media">
        <img src="${html(imageUrl)}" alt="${html(dest.imageAlt || dest.title)}" loading="lazy" width="600" height="750">
      </div>
      <h3>${html(dest.title)}</h3>
      <p>${html(dest.headline)}</p>
      <span class="link">${html(dest.cta || "Explore the possibility →")}</span>`;
    window.EthereaContent?.attachImageFallback(el.querySelector("img"), fallback.url);
    grid.appendChild(el);
  });
}

function buildForm() {
  const { travellers, looking, region, when, feel } = CONFIG.form;
  buildPills(document.querySelector("[data-field='travellers']"), travellers, false);
  buildPills(document.querySelector("[data-field='looking']"), looking, true);
  buildPills(document.querySelector("[data-field='region']"), region, false);
  buildPills(document.querySelector("[data-field='when']"), when, false);
  buildPills(document.querySelector("[data-field='feel']"), feel, true);
}

// ─── SCROLL & HEADER ─────────────────────────────────────────────────────────

function initHeader() {
  const header = document.querySelector(".site-header");
  if (!header) return;
  // Switch to fixed+frosted only after the hero viewport is passed
  const threshold = () => Math.max(window.innerHeight * 0.7, 80);
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > threshold());
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

// ─── MOBILE MENU ─────────────────────────────────────────────────────────────

function initMenu() {
  const toggle = document.querySelector(".nav-toggle");
  const panel = document.getElementById("nav-panel");
  if (!toggle || !panel) return;

  const close = () => {
    toggle.classList.remove("is-open");
    panel.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };

  toggle.addEventListener("click", () => {
    const open = !panel.classList.contains("is-open");
    toggle.classList.toggle("is-open", open);
    panel.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  });

  panel.querySelectorAll("a").forEach((link) => link.addEventListener("click", close));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
}

// ─── REVEAL ON SCROLL ─────────────────────────────────────────────────────────

function initReveal() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

// ─── FORM ─────────────────────────────────────────────────────────────────────

function initFormSubmit() {
  const form = document.getElementById("journey-form");
  const successPanel = document.getElementById("success-panel");
  const refEl = document.getElementById("journey-ref");
  const resetBtn = document.getElementById("reset-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const errors = validateForm(form);
    if (Object.keys(errors).length > 0) {
      showErrors(form, errors);
      return;
    }

    // Clear any prior errors
    showErrors(form, {});
    clearFormSubmitError(form);

    const submitBtn = form.querySelector("[type='submit']");
    if (submitBtn) submitBtn.disabled = true;

    try {
      const formData = new FormData(form);
      const reference = generateRef();
      const payload = buildSubmissionPayload(formData, reference);

      await submitForm(payload);

      if (refEl) refEl.textContent = reference;
      form.reset();
      form.hidden = true;
      if (successPanel) {
        successPanel.hidden = false;
        successPanel.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    } catch {
      showFormSubmitError(form, FORM_SUBMIT_ERROR);
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      form.reset();
      form.hidden = false;
      if (successPanel) successPanel.hidden = true;
      form.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
}

// ─── IMAGES ───────────────────────────────────────────────────────────────────
// Hero image is set in HTML; this function allows CONFIG overrides at runtime.

function initImages() {
  const heroImg = document.getElementById("hero-img");
  if (heroImg) {
    heroImg.src = CONFIG.images.hero.url;
    heroImg.alt = CONFIG.images.hero.alt;
  }

  const wellnessImg = document.getElementById("wellness-img");
  if (wellnessImg && CONFIG.images.wellness) {
    wellnessImg.src = CONFIG.images.wellness.url;
    wellnessImg.alt = CONFIG.images.wellness.alt;
  }

  const finalCtaImg = document.getElementById("final-cta-img");
  if (finalCtaImg && CONFIG.images.finalCta) {
    finalCtaImg.src = CONFIG.images.finalCta.url;
    finalCtaImg.alt = CONFIG.images.finalCta.alt;
  }
}

// kept for backward compat — does nothing now that img tag is used
function initHero() {}

// ─── INIT ─────────────────────────────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", async () => {
  initImages();
  initHero();
  buildTravelModes();
  buildForm();
  initHeader();
  initMenu();
  initFormSubmit();

  const content = window.EthereaContent
    ? await window.EthereaContent.load()
    : null;

  buildExperiences(content?.experiences);
  buildWellness(content?.wellness);
  buildDestinations(content?.journeys);
  initReveal();
});

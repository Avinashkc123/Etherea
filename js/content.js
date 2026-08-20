/**
 * ETHEREA Journeys — content loader
 *
 * Loads Journeys, Experiences and Wellness from a read-only Google Apps Script API.
 * If the API is missing, slow, or returns invalid data, hardcoded CONFIG content is used.
 *
 * After deploying the content web app, paste the URL into ETHEREA_CONTENT_API_URL.
 * Leave it empty to always use fallback content (safe for local development).
 */

const ETHEREA_CONTENT_API_URL = "https://script.google.com/macros/s/AKfycbwM5VheYNk8cAa9wA_dAOcdlnKW7gU-HB38vHX0E4pP1nSOHtPkkpOlQyXsB1le03s/exec";

const CONTENT_LOAD_TIMEOUT_MS = 6000;

const FALLBACK_CTA = "Explore the possibility →";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isActiveFlag(value) {
  const text = String(value ?? "").trim().toLowerCase();
  return text === "true" || text === "1" || text === "yes";
}

function isHttpsImageUrl(value) {
  try {
    const url = new URL(String(value ?? "").trim());
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

function byOrder(a, b) {
  return (Number(a.order) || 0) - (Number(b.order) || 0);
}

function fallbackContent() {
  const destinations = CONFIG.destinations || [];
  const destinationImages = CONFIG.images?.destinations || [];
  const experiences = CONFIG.experiences || [];
  const experienceImages = CONFIG.images?.experiences || [];
  const wellness = CONFIG.wellness || [];
  const wellnessHero = CONFIG.images?.wellness || {};

  return {
    journeys: destinations.map((item, index) => ({
      id: String(item.name || `journey-${index + 1}`).toLowerCase(),
      title: item.name || "",
      headline: item.caption || "",
      description: item.caption || "",
      location: item.name || "",
      image: destinationImages[index]?.url || "",
      imageAlt: destinationImages[index]?.alt || item.name || "",
      cta: FALLBACK_CTA,
      order: index + 1,
    })),
    experiences: experiences.map((item, index) => ({
      id: String(item.title || `experience-${index + 1}`)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, ""),
      title: item.title || "",
      description: item.text || "",
      image: experienceImages[index]?.url || "",
      imageAlt: experienceImages[index]?.alt || item.title || "",
      order: index + 1,
    })),
    wellness: wellness.map((item, index) => ({
      id: String(item.title || `wellness-${index + 1}`).toLowerCase(),
      title: item.title || "",
      description: item.text || "",
      image: index === 0 ? wellnessHero.url || "" : "",
      imageAlt: wellnessHero.alt || item.title || "",
      order: index + 1,
    })),
  };
}

function fallbackImageFor(kind, id, index) {
  const fallback = fallbackContent();
  const list = fallback[kind] || [];
  const byId = list.find((item) => item.id === id);
  if (byId?.image) return byId;
  return list[index] || null;
}

function pickImageUrl(candidate, fallbackUrl) {
  if (isHttpsImageUrl(candidate)) return candidate.trim();
  if (isHttpsImageUrl(fallbackUrl)) return fallbackUrl.trim();
  return "";
}

function normalizeJourneys(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return fallbackContent().journeys;
  const fallback = fallbackContent().journeys;
  return rows
    .filter((row) => isActiveFlag(row.active))
    .map((row, index) => {
      const id = String(row.id || "").trim().toLowerCase();
      const match = fallbackImageFor("journeys", id, index);
      return {
        id: id || `journey-${index + 1}`,
        title: String(row.title || match?.title || "").trim(),
        headline: String(row.headline || row.description || match?.headline || "").trim(),
        description: String(row.description || row.headline || match?.description || "").trim(),
        location: String(row.location || "").trim(),
        image: pickImageUrl(row.image, match?.image),
        imageAlt: String(row.location || row.title || match?.imageAlt || "").trim(),
        cta: String(row.cta || FALLBACK_CTA).trim() || FALLBACK_CTA,
        order: Number(row.order) || index + 1,
      };
    })
    .filter((row) => row.title)
    .sort(byOrder);
}

function normalizeExperiences(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return fallbackContent().experiences;
  const fallback = fallbackContent().experiences;
  return rows
    .filter((row) => isActiveFlag(row.active))
    .map((row, index) => {
      const id = String(row.id || "").trim().toLowerCase();
      const match = fallbackImageFor("experiences", id, index);
      return {
        id: id || `experience-${index + 1}`,
        title: String(row.title || match?.title || "").trim(),
        description: String(row.description || match?.description || "").trim(),
        image: pickImageUrl(row.image, match?.image),
        imageAlt: String(row.title || match?.imageAlt || "").trim(),
        order: Number(row.order) || index + 1,
      };
    })
    .filter((row) => row.title)
    .sort(byOrder);
}

function normalizeWellness(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return fallbackContent().wellness;
  const fallback = fallbackContent().wellness;
  return rows
    .filter((row) => isActiveFlag(row.active))
    .map((row, index) => {
      const id = String(row.id || "").trim().toLowerCase();
      const match = fallbackImageFor("wellness", id, index);
      return {
        id: id || `wellness-${index + 1}`,
        title: String(row.title || match?.title || "").trim(),
        description: String(row.description || match?.description || "").trim(),
        image: pickImageUrl(row.image, match?.image),
        imageAlt: String(row.title || match?.imageAlt || "").trim(),
        order: Number(row.order) || index + 1,
      };
    })
    .filter((row) => row.title)
    .sort(byOrder);
}

function normalizePayload(data) {
  const fallback = fallbackContent();
  if (!data || typeof data !== "object") return fallback;
  return {
    journeys: normalizeJourneys(data.journeys),
    experiences: normalizeExperiences(data.experiences),
    wellness: normalizeWellness(data.wellness),
  };
}

function attachImageFallback(img, fallbackUrl) {
  if (!img) return;
  const fallback = isHttpsImageUrl(fallbackUrl) ? fallbackUrl.trim() : "";
  img.addEventListener("error", () => {
    if (fallback && img.src !== fallback) {
      img.src = fallback;
      return;
    }
    img.removeAttribute("src");
    img.alt = "";
    img.style.visibility = "hidden";
  });
}

async function fetchSheetContent() {
  if (!ETHEREA_CONTENT_API_URL) {
    console.info("ETHEREA content: using fallback (no content API URL)");
    return fallbackContent();
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CONTENT_LOAD_TIMEOUT_MS);

  try {
    const response = await fetch(ETHEREA_CONTENT_API_URL, {
      method: "GET",
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("Content API unavailable");
    const data = await response.json();
    const content = normalizePayload(data);
    console.info("ETHEREA content: loaded from Google Sheet");
    return content;
  } catch (error) {
    console.info("ETHEREA content: using fallback (sheet unavailable)", error);
    return fallbackContent();
  } finally {
    clearTimeout(timer);
  }
}

window.EthereaContent = {
  escapeHtml,
  attachImageFallback,
  fallbackContent,
  load: fetchSheetContent,
};

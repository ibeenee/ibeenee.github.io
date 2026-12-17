"use strict";

const GA_MEASUREMENT_ID = "G-P9SRKG54P1";

if (
  (location.protocol === "file:" || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) &&
  !new URLSearchParams(location.search).has("ga_debug")
) {
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
}

window.dataLayer = window.dataLayer || [];
function gtag() {
  window.dataLayer.push(arguments);
}
window.gtag = gtag;
gtag("js", new Date());
gtag("config", GA_MEASUREMENT_ID);

function trackEvent(eventName, params = {}) {
  if (typeof window.gtag !== "function") return;
  try {
    window.gtag("event", eventName, params);
  } catch {
    // Ignore analytics errors (e.g., ad blockers)
  }
}

function getPaperParams(element) {
  const paper = element.closest(".paper");
  if (!paper) return {};

  const heading = paper.querySelector("h4");
  const rawId = paper.getAttribute("aria-labelledby") || (heading && heading.id) || "";
  return {
    paper_id: rawId.replace(/^title-/, "") || "unknown",
    paper_title: heading ? heading.textContent.trim() : "",
  };
}

document.querySelectorAll("button[data-copy]").forEach((button) => {
  button.hidden = false;
  button.addEventListener("click", async () => {
    const citation = document.getElementById(button.dataset.copy);
    const status = button.closest(".citation-tools").querySelector(".copy-status");
    if (!citation || !status) return;

    try {
      await navigator.clipboard.writeText(citation.textContent.trimEnd() + "\n");
      status.textContent = "Citation copied.";
      trackEvent("paper_bibtex_copy", getPaperParams(button));
    } catch {
      status.textContent = "Could not copy. Please select the citation or download the file.";
    }
  });
});

document.querySelectorAll(".paper details").forEach((details) => {
  details.addEventListener("toggle", () => {
    if (!details.open) return;

    if (details.querySelector(".paper-abstract")) {
      trackEvent("paper_abstract_open", getPaperParams(details));
    } else if (details.querySelector(".citation-panel")) {
      trackEvent("paper_bibtex_open", getPaperParams(details));
    }
  });
});

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (!link) return;

  if (link.closest(".paper")) {
    const href = link.getAttribute("href") || "";
    if (link.hasAttribute("download") || href.endsWith(".bib")) {
      trackEvent("paper_bibtex_download", {
        ...getPaperParams(link),
        link_url: link.href,
      });
    } else if (/\.pdf($|[?#])/i.test(href) || link.textContent.trim().startsWith("PDF")) {
      trackEvent("paper_pdf_click", {
        ...getPaperParams(link),
        link_url: link.href,
      });
    }
    return;
  }

  if (link.classList.contains("advisor-link")) {
    trackEvent("contact_click", {
      contact_type: "advisor",
      link_url: link.href,
    });
  } else if (link.closest("#contact") || link.protocol === "mailto:") {
    const label = link.textContent.replace(/[@↗]/g, "").trim().toLowerCase().replace(/\s+/g, "_");
    trackEvent("contact_click", {
      contact_type: link.protocol === "mailto:" ? "email" : label || "contact",
      link_url: link.href,
    });
  }
});

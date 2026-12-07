/* =========================================================
   Prince Errol Raymundo | Personal E-Portfolio
   Main JavaScript file
   ========================================================= */

"use strict";

// Add a class so reveal animations only hide content when JavaScript is available.
document.documentElement.classList.add("js");

/* ---------- Small helpers ---------- */
const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    // Storage may be unavailable in private mode. The site still works without it.
  }
}

/* =========================================================
   1. Theme toggle (light / dark mode)
   ========================================================= */
const themeToggle = $("#theme-toggle");
const themeMeta = $('meta[name="theme-color"]');

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  if (themeToggle) {
    const isDark = theme === "dark";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  }
  if (themeMeta) {
    themeMeta.setAttribute("content", theme === "dark" ? "#2a1220" : "#C2577F");
  }
}

const savedTheme = readStorage("portfolio-theme");
applyTheme(savedTheme === "dark" ? "dark" : "light");

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    writeStorage("portfolio-theme", next);
  });
}

/* Background music */
const musicToggle = $("#music-toggle");
const backgroundMusic = $("#background-music");

function setMusicPlaying(isPlaying) {
  if (musicToggle) {
    musicToggle.setAttribute("aria-pressed", String(isPlaying));
    musicToggle.setAttribute("aria-label", isPlaying ? "Pause background music" : "Play background music");
  }

  if (!backgroundMusic) return;

  if (isPlaying) {
    backgroundMusic.volume = 0.35;
    backgroundMusic.play().catch(() => {
      // Autoplay may be blocked until the visitor interacts with the page.
      if (musicToggle) {
        musicToggle.setAttribute("aria-pressed", "false");
        musicToggle.setAttribute("aria-label", "Play background music");
      }
    });
  } else {
    backgroundMusic.pause();
  }
}

if (musicToggle && backgroundMusic) {
  musicToggle.addEventListener("click", () => {
    const isPlaying = musicToggle.getAttribute("aria-pressed") === "true";
    setMusicPlaying(!isPlaying);
  });
}

/* =========================================================
   2. Responsive navigation menu
   ========================================================= */
const header = $("#site-header");
const navToggle = $("#nav-toggle");
const primaryNav = $("#primary-nav");

function closeMenu() {
  if (!header || !navToggle) return;
  header.classList.remove("nav-open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Open navigation menu");
  document.body.classList.remove("menu-open");
}

function openMenu() {
  if (!header || !navToggle) return;
  header.classList.add("nav-open");
  navToggle.setAttribute("aria-expanded", "true");
  navToggle.setAttribute("aria-label", "Close navigation menu");
  document.body.classList.add("menu-open");
}

if (navToggle) {
  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });
}

if (primaryNav) {
  primaryNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });
}

window.addEventListener("resize", () => {
  if (window.innerWidth > 1120) closeMenu();
});

/* =========================================================
   3. Smooth scrolling for internal links
   ========================================================= */
$$('a[href^="#"]:not(.skip-link)').forEach((link) => {
  link.addEventListener("click", (event) => {
    const hash = link.getAttribute("href");
    if (!hash || hash === "#") return;

    const target = document.querySelector(hash);
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start"
    });
    closeMenu();
  });
});

/* =========================================================
   4. Active navigation link + sticky header state
   ========================================================= */
const navLinks = $$(".nav-link");
const navLinkById = new Map();

navLinks.forEach((link) => {
  const id = link.getAttribute("href")?.replace("#", "");
  if (id) navLinkById.set(id, link);
});

function setActiveNav(id) {
  navLinks.forEach((link) => {
    link.classList.toggle("active", link === navLinkById.get(id));
  });
}

const observedSections = $$("main section[id]");
if ("IntersectionObserver" in window && observedSections.length) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveNav(entry.target.id);
      });
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
  );

  observedSections.forEach((section) => sectionObserver.observe(section));
}

const backToTop = $("#back-to-top");

function handleScroll() {
  const scrollY = window.scrollY || window.pageYOffset;
  if (header) header.classList.toggle("scrolled", scrollY > 10);
  if (backToTop) backToTop.classList.toggle("visible", scrollY > 450);
}

window.addEventListener("scroll", handleScroll, { passive: true });
handleScroll();

/* =========================================================
   5. Scroll-to-top button
   ========================================================= */
if (backToTop) {
  backToTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? "auto" : "smooth"
    });
  });
}

/* =========================================================
   6. Typing animation in the hero section
   ========================================================= */
const typingElement = $("#typing-text");
const typingPhrases = [
  "Computer Engineering Graduate",
  "Aspiring Web Developer",
  "Technology Enthusiast",
  "Future IT Professional"
];

if (typingElement) {
  if (reduceMotion) {
    typingElement.textContent = typingPhrases[0];
  } else {
    let phraseIndex = 0;
    let characterIndex = 0;
    let deleting = false;

    const runTyping = () => {
      const phrase = typingPhrases[phraseIndex];

      if (!deleting) {
        characterIndex += 1;
        typingElement.textContent = phrase.slice(0, characterIndex);

        if (characterIndex === phrase.length) {
          deleting = true;
          window.setTimeout(runTyping, 1700);
          return;
        }
        window.setTimeout(runTyping, 75);
      } else {
        characterIndex -= 1;
        typingElement.textContent = phrase.slice(0, characterIndex);

        if (characterIndex === 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % typingPhrases.length;
          window.setTimeout(runTyping, 350);
          return;
        }
        window.setTimeout(runTyping, 38);
      }
    };

    runTyping();
  }
}

/* =========================================================
   7. Scroll-triggered reveal animations
   ========================================================= */
const revealElements = $$("[data-reveal]");

if (reduceMotion) {
  revealElements.forEach((element) => element.classList.add("revealed"));
} else if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("revealed");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -50px 0px" }
  );

  revealElements.forEach((element) => {
    const delay = element.dataset.revealDelay;
    if (delay) element.style.setProperty("--reveal-delay", `${delay}ms`);
    revealObserver.observe(element);
  });
} else {
  revealElements.forEach((element) => element.classList.add("revealed"));
}

/* =========================================================
   8. Animated skill progress bars
   ========================================================= */
const skillRows = $$(".skill-row");

if ("IntersectionObserver" in window && skillRows.length) {
  const skillObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const row = entry.target;
        const level = Math.min(100, Math.max(0, Number(row.dataset.level) || 0));
        const fill = $(".skill-fill", row);

        if (fill) fill.style.width = `${level}%`;
        skillObserver.unobserve(row);
      });
    },
    { threshold: 0.35 }
  );

  skillRows.forEach((row) => skillObserver.observe(row));
} else {
  skillRows.forEach((row) => {
    const level = Math.min(100, Math.max(0, Number(row.dataset.level) || 0));
    const fill = $(".skill-fill", row);
    if (fill) fill.style.width = `${level}%`;
  });
}

/* =========================================================
   9. Animated hero statistics
   ========================================================= */
function animateCount(element) {
  const target = Number(element.dataset.count) || 0;
  const duration = 900;
  let startTime = null;

  const step = (timestamp) => {
    if (!startTime) startTime = timestamp;
    const progress = Math.min((timestamp - startTime) / duration, 1);
    element.textContent = String(Math.round(progress * target));

    if (progress < 1) requestAnimationFrame(step);
  };

  requestAnimationFrame(step);
}

const counterElements = $$("[data-count]");
if (!reduceMotion && "IntersectionObserver" in window && counterElements.length) {
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        counterObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.5 }
  );

  counterElements.forEach((counter) => counterObserver.observe(counter));
}

/* =========================================================
   10. Project filtering
   ========================================================= */
const filterButtons = $$(".filter-btn");
const projectCards = $$(".project-card");
const projectEmpty = $("#project-empty");

filterButtons.forEach((button) => {
  button.setAttribute("aria-pressed", String(button.classList.contains("active")));

  button.addEventListener("click", () => {
    const filter = button.dataset.filter || "all";

    filterButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    let visibleCount = 0;

    projectCards.forEach((card) => {
      const show = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("is-hidden", !show);

      if (show) {
        visibleCount += 1;
        // Restart the card entrance animation after filtering.
        card.style.animation = "none";
        void card.offsetWidth;
        card.style.animation = "";
      }
    });

    if (projectEmpty) projectEmpty.hidden = visibleCount !== 0;
  });
});

/* =========================================================
   11. Project details modal
   ========================================================= */
const projectData = {
  taxcycle: {
    title: "TAXCYCLE",
    subtitle: "An Innovative Tricycle Metering System for Fair Fare Monitoring",
    category: "Embedded Systems",
    image: "images/taxcycle.svg",
    description:
      "An embedded-system-based tricycle fare metering solution designed to improve fare transparency, distance monitoring, and accurate fare computation.",
    tech: ["ESP32", "GPS NEO-M8N", "C/C++", "GLCD 128×64", "DS3231 RTC"],
    contribution: "System design, hardware integration, programming, and project documentation.",
    detailSummary:
      "TAXCYCLE explores how affordable embedded hardware can make tricycle fares easier to understand and verify for both drivers and passengers.",
    highlights: [
      "Designed a fare-monitoring concept for tricycle transport.",
      "Integrated the ESP32 with GPS NEO-M8N, GLCD 128×64, and DS3231 RTC.",
      "Focused on fare transparency, distance monitoring, and accurate computation.",
      "Handled system design, hardware integration, programming, and documentation."
    ]
  },
  "logic-gates": {
    title: "Interactive Logic Gates Learning System",
    subtitle: "A visual way to learn digital logic",
    category: "Web Development",
    image: "images/logic-gates.svg",
    description:
      "An interactive educational web application designed to help students understand digital logic gates through truth tables, Boolean expressions, and Karnaugh maps.",
    tech: ["HTML", "CSS", "JavaScript"],
    contribution: "Interface design and development of interactive learning features.",
    detailSummary:
      "This project turns abstract digital logic concepts into an interactive study tool for students who learn best by experimenting.",
    highlights: [
      "Created an interactive learning interface for digital logic gates.",
      "Included truth tables, Boolean expressions, and Karnaugh maps.",
      "Built with HTML, CSS, and JavaScript without a framework.",
      "Contributed interface design and interactive learning features."
    ]
  },
  birthday: {
    title: "Interactive Birthday Invitation Website",
    subtitle: "A small idea with a lot of personality",
    category: "Web Development",
    image: "images/birthday-website.svg",
    description:
      "A creative and interactive website featuring an animated birthday greeting, personalized messages, and interactive buttons.",
    tech: ["HTML", "CSS", "JavaScript"],
    contribution: "Web design, front-end development, and interactive functionality.",
    detailSummary:
      "A playful front-end project that uses animation and interaction to turn a simple invitation into a memorable experience.",
    highlights: [
      "Created an animated birthday greeting with personalized messages.",
      "Added interactive buttons and playful visual effects.",
      "Built with HTML, CSS, and JavaScript.",
      "Contributed web design, front-end development, and interactivity."
    ]
  }
};

const projectModal = $("#project-modal");
const modalDialog = $(".modal-dialog", projectModal);
const modalImage = $("#modal-image");
const modalCategory = $("#modal-category");
const modalTitle = $("#modal-title");
const modalSubtitle = $("#modal-subtitle");
const modalDescription = $("#modal-description");
const modalTech = $("#modal-tech");
const modalContribution = $("#modal-contribution");
const modalDetailSummary = $("#modal-detail-summary");
const modalHighlights = $("#modal-highlights");
const modalTabButtons = $$("[data-modal-tab-btn]", projectModal);
const modalPanels = $$(".modal-panel", projectModal);
let lastFocusedElement = null;

function setModalTab(tabName) {
  modalTabButtons.forEach((button) => {
    const isActive = button.dataset.modalTabBtn === tabName;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-selected", String(isActive));
  });

  modalPanels.forEach((panel) => {
    panel.hidden = panel.id !== `modal-${tabName}`;
  });
}

function openProjectModal(projectId, tabName = "overview") {
  const project = projectData[projectId];
  if (!project || !projectModal) return;

  lastFocusedElement = document.activeElement;

  if (modalImage) {
    modalImage.src = project.image;
    modalImage.alt = `${project.title} project preview`;
  }
  if (modalCategory) modalCategory.textContent = project.category;
  if (modalTitle) modalTitle.textContent = project.title;
  if (modalSubtitle) modalSubtitle.textContent = project.subtitle;
  if (modalDescription) modalDescription.textContent = project.description;
  if (modalContribution) modalContribution.textContent = project.contribution;
  if (modalDetailSummary) modalDetailSummary.textContent = project.detailSummary;

  if (modalTech) {
    modalTech.replaceChildren(
      ...project.tech.map((item) => {
        const tag = document.createElement("span");
        tag.textContent = item;
        return tag;
      })
    );
  }

  if (modalHighlights) {
    modalHighlights.replaceChildren(
      ...project.highlights.map((item) => {
        const listItem = document.createElement("li");
        listItem.textContent = item;
        return listItem;
      })
    );
  }

  setModalTab(tabName);
  projectModal.classList.add("open");
  projectModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");

  const closeButton = $(".modal-close", projectModal);
  if (closeButton) closeButton.focus();
}

function closeProjectModal() {
  if (!projectModal) return;
  projectModal.classList.remove("open");
  projectModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");

  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
  }
}

$$("[data-modal-open]").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    openProjectModal(trigger.dataset.modalOpen, trigger.dataset.modalTab || "overview");
  });
});

$$("[data-modal-close]", projectModal).forEach((closer) => {
  closer.addEventListener("click", closeProjectModal);
});

modalTabButtons.forEach((button) => {
  button.addEventListener("click", () => setModalTab(button.dataset.modalTabBtn));
});

function trapModalFocus(event) {
  if (!projectModal || !projectModal.classList.contains("open") || event.key !== "Tab") return;

  const focusable = $$(
    'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
    modalDialog
  ).filter((element) => element.offsetParent !== null);

  if (!focusable.length) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

/* =========================================================
   12. Contact form validation
   ========================================================= */
const contactForm = $("#contact-form");
const formStatus = $("#form-status");
const formFields = contactForm ? $$("input, textarea", contactForm) : [];

function getFieldError(field) {
  const value = field.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!value) return "This field is required.";

  if (field.id === "full-name" && value.length < 2) {
    return "Please enter your full name.";
  }
  if (field.id === "email" && !emailPattern.test(value)) {
    return "Please enter a valid email address.";
  }
  if (field.id === "subject" && value.length < 3) {
    return "Please add a short subject.";
  }
  if (field.id === "message" && value.length < 10) {
    return "Please write at least 10 characters.";
  }

  return "";
}

function showFieldError(field, message) {
  const errorElement = document.getElementById(`${field.id}-error`);
  field.classList.toggle("invalid", Boolean(message));
  field.setAttribute("aria-invalid", message ? "true" : "false");

  if (errorElement) errorElement.textContent = message;
}

function validateField(field) {
  const message = getFieldError(field);
  showFieldError(field, message);
  return !message;
}

function setFormStatus(message, type) {
  if (!formStatus) return;
  formStatus.textContent = message;
  formStatus.className = `form-status show ${type}`;
}

if (contactForm) {
  formFields.forEach((field) => {
    field.addEventListener("input", () => {
      if (field.classList.contains("invalid")) showFieldError(field, "");
    });

    field.addEventListener("blur", () => {
      if (field.value.trim()) validateField(field);
    });
  });

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    // Validate every field so all errors are visible at once.
    const results = formFields.map((field) => validateField(field));
    const isValid = results.every(Boolean);

    if (!isValid) {
      setFormStatus("Please review the highlighted fields and try again.", "error");
      const firstInvalid = formFields.find((field) => field.classList.contains("invalid"));
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const submitButton = contactForm.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;
    setFormStatus("Sending your message...", "success");

    try {
      // Formspree endpoint is set on the form's action attribute.
      const response = await fetch(contactForm.action, {
        method: "POST",
        body: new FormData(contactForm),
        headers: { Accept: "application/json" },
      });

      if (!response.ok) throw new Error("Request failed");

      setFormStatus("Thank you! Your message has been sent.", "success");
      contactForm.reset();
      formFields.forEach((field) => showFieldError(field, ""));
    } catch (error) {
      setFormStatus(
        "Sorry, something went wrong. Please try again or email me directly at princeerrolmodimelraymundo@sksu.edu.ph.",
        "error"
      );
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}

/* Direct email option: opens the visitor's email app with the message prefilled. */
const directEmailButton = $("#email-direct");

if (directEmailButton && contactForm) {
  directEmailButton.addEventListener("click", () => {
    const name = $("#full-name")?.value.trim() ?? "";
    const email = $("#email")?.value.trim() ?? "";
    const subject = $("#subject")?.value.trim() || "Message from your e-portfolio";
    const message = $("#message")?.value.trim() ?? "";
    const body = [message, "", name ? `From: ${name}` : "", email ? `Reply to: ${email}` : ""]
      .join("\n")
      .trim();

    const mailto = `mailto:princeerrolmodimelraymundo@sksu.edu.ph?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
  });
}

/* =========================================================
   13. Global keyboard behaviour
   ========================================================= */
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (projectModal && projectModal.classList.contains("open")) {
      closeProjectModal();
    } else {
      closeMenu();
    }
  }

  trapModalFocus(event);
});

/* =========================================================
   14. Footer year and small UI feedback
   ========================================================= */
const yearElement = $("#current-year");
if (yearElement) yearElement.textContent = String(new Date().getFullYear());

const toast = $("#toast");
let toastTimer = null;

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

$$('a[download]').forEach((link) => {
  link.addEventListener("click", () => showToast("Your resume download is starting."));
});

/* =========================================================
   15. Floating heart interactions
   ========================================================= */
const heartGlyphs = ["♡", "♥", "💗", "💕"];
const heartColors = ["#EC8EAD", "#F8BBD0", "#D96C93", "#C2577F", "#F4A7C2"];
const maxHearts = 60;

function activeHeartCount() {
  return document.querySelectorAll(".click-heart").length;
}

function spawnHeart(x, y, options = {}) {
  if (activeHeartCount() >= maxHearts) return;

  const heart = document.createElement("span");
  const size = options.size ?? 12 + Math.random() * 18;
  const duration = options.duration ?? 0.9 + Math.random() * 0.7;

  heart.className = "click-heart";
  heart.textContent = heartGlyphs[Math.floor(Math.random() * heartGlyphs.length)];
  heart.setAttribute("aria-hidden", "true");
  heart.style.left = `${x}px`;
  heart.style.top = `${y}px`;
  heart.style.fontSize = `${size}px`;
  heart.style.color = heartColors[Math.floor(Math.random() * heartColors.length)];
  heart.style.setProperty("--drift", `${(Math.random() - 0.5) * (options.drift ?? 110)}px`);
  heart.style.setProperty("--rot", `${(Math.random() - 0.5) * 80}deg`);
  heart.style.animationDuration = `${duration}s`;

  document.body.appendChild(heart);

  // Remove after the animation so hearts never accumulate in the DOM.
  heart.addEventListener("animationend", () => heart.remove(), { once: true });
  window.setTimeout(() => heart.remove(), (duration + 0.5) * 1000);
}

function heartBurst(x, y, count) {
  for (let i = 0; i < count; i += 1) {
    window.setTimeout(() => {
      spawnHeart(x, y, { size: 14 + Math.random() * 14, drift: 140 });
    }, i * 45);
  }
}

document.addEventListener("pointerdown", (event) => {
  if (reduceMotion) return;

  const clickable = event.target.closest(
    'a, button, .project-card, .filter-btn, .theme-toggle, .nav-toggle, [role="button"]'
  );

  if (clickable) {
    heartBurst(event.clientX, event.clientY, 5);
  } else {
    const tinyCount = 1 + Math.floor(Math.random() * 2);
    for (let i = 0; i < tinyCount; i += 1) {
      spawnHeart(event.clientX, event.clientY, { size: 9 + Math.random() * 7, drift: 60 });
    }
  }
});

/* Subtle ambient hearts drifting in the hero background */
function initBackgroundHearts() {
  if (reduceMotion) return;
  const layer = $(".hero-bg");
  if (!layer) return;

  const colors = ["rgba(236, 142, 173, 0.18)", "rgba(248, 187, 208, 0.22)", "rgba(194, 87, 127, 0.12)"];

  for (let i = 0; i < 8; i += 1) {
    const heart = document.createElement("span");
    heart.className = "bg-heart";
    heart.setAttribute("aria-hidden", "true");
    heart.textContent = i % 2 ? "♡" : "♥";
    heart.style.left = `${Math.random() * 96}%`;
    heart.style.fontSize = `${12 + Math.random() * 20}px`;
    heart.style.color = colors[Math.floor(Math.random() * colors.length)];
    heart.style.setProperty("--x", `${(Math.random() - 0.5) * 120}px`);
    heart.style.setProperty("--r", `${(Math.random() - 0.5) * 90}deg`);
    heart.style.animationDuration = `${16 + Math.random() * 14}s`;
    heart.style.animationDelay = `${-Math.random() * 20}s`;
    layer.appendChild(heart);
  }
}

initBackgroundHearts();

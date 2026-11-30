const themeToggle = document.querySelector(".theme-toggle");
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

const updateThemeControl = (theme) => {
  document.documentElement.dataset.theme = theme;
  if (themeToggle) themeToggle.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} mode`);
  if (themeColorMeta) themeColorMeta.setAttribute("content", theme === "dark" ? "#0b1017" : "#f4ede0");
};

updateThemeControl(document.documentElement.dataset.theme === "dark" ? "dark" : "light");

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    updateThemeControl(nextTheme);
    try {
      localStorage.setItem("hammad-theme", nextTheme);
    } catch {
      // The theme still works for this visit if storage is unavailable.
    }
  });
}

const cookieBanner = document.querySelector(".cookie-banner");
if (cookieBanner) {
  let savedCookieChoice = null;
  try {
    savedCookieChoice = localStorage.getItem("hammad-cookie-consent");
  } catch {
    // Consent can still be chosen for this visit if storage is unavailable.
  }

  if (savedCookieChoice) {
    cookieBanner.hidden = true;
  } else {
    cookieBanner.hidden = false;

    const revealCookieBanner = () => {
      window.setTimeout(() => cookieBanner.classList.add("is-visible"), 1200);
    };

    if (document.readyState === "complete") {
      revealCookieBanner();
    } else {
      window.addEventListener("load", revealCookieBanner, { once: true });
    }

    cookieBanner.addEventListener("click", (event) => {
      const choiceButton = event.target.closest("[data-cookie-choice]");
      if (!choiceButton || !cookieBanner.classList.contains("is-visible")) return;

      try {
        localStorage.setItem("hammad-cookie-consent", choiceButton.dataset.cookieChoice);
      } catch {
        // The banner still dismisses for this visit if storage is unavailable.
      }

      const hideAfterTransition = (transitionEvent) => {
        if (transitionEvent.target !== cookieBanner || transitionEvent.propertyName !== "opacity") return;
        cookieBanner.removeEventListener("transitionend", hideAfterTransition);
        cookieBanner.hidden = true;
      };

      cookieBanner.addEventListener("transitionend", hideAfterTransition);
      cookieBanner.classList.remove("is-visible");
      window.setTimeout(() => {
        cookieBanner.removeEventListener("transitionend", hideAfterTransition);
        cookieBanner.hidden = true;
      }, 600);
    });
  }
}

const menuButton = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");
const navLinks = [...document.querySelectorAll('.primary-nav a[href^="#"]')];

if (menuButton && primaryNav) {
  const closeMenu = () => {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
    primaryNav.classList.remove("is-open");
  };

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    primaryNav.classList.toggle("is-open", !isOpen);
  });

  navLinks.forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
}

const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const updateActiveNav = () => {
  const focusLine = Math.min(window.innerHeight * 0.32, 250);
  const currentSection = sections
    .filter((section) => {
      const bounds = section.getBoundingClientRect();
      return bounds.top <= focusLine && bounds.bottom > focusLine;
    })
    .sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top)[0];

  navLinks.forEach((link) => {
    if (currentSection && link.hash === `#${currentSection.id}`) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
};

window.addEventListener("scroll", updateActiveNav, { passive: true });
window.addEventListener("resize", updateActiveNav);
updateActiveNav();

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

const progressFill = document.querySelector(".scroll-progress span");
const updateScrollProgress = () => {
  if (!progressFill) return;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? Math.max(0, Math.min(window.scrollY / scrollable, 1)) : 0;
  progressFill.style.transform = `scaleX(${progress})`;
};

window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("resize", updateScrollProgress);
updateScrollProgress();

const revealSelector = [
  "main > section:not(.hero)",
  ".site-footer",
  ".section-kicker",
  "main > section:not(.hero) h2",
  "main > section:not(.hero) h3",
  ".about-grid > *",
  ".fields-heading > *",
  ".field-row",
  ".fields-footnote",
  ".projects-heading > *",
  ".empty-projects > *",
  ".project-format",
  ".notes-grid > *",
  ".notes-intro > *",
  ".deployment-panel > *",
  ".deployment-spec > div",
  ".connect-heading > *",
  ".connect-card",
  ".contact-inner > *",
  ".footer-main > *",
  ".footer-bottom > *"
].join(",");
const revealTargets = [...document.querySelectorAll(revealSelector)];
const popTargets = [...document.querySelectorAll("button:not(.theme-toggle), .nav-contact, .text-link, .round-link, .connect-card, .contact-button")];
const spotlightCards = [...document.querySelectorAll(".hero-note, .field-row, .empty-projects, .notebook-empty, .deployment-panel, .connect-card")];

spotlightCards.forEach((card) => {
  card.classList.add("spotlight-card");
  card.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    const bounds = card.getBoundingClientRect();
    card.style.setProperty("--mouse-x", `${event.clientX - bounds.left}px`);
    card.style.setProperty("--mouse-y", `${event.clientY - bounds.top}px`);
  });
});

if ("IntersectionObserver" in window && (revealTargets.length || popTargets.length)) {
  revealTargets.forEach((element) => element.classList.add("scroll-reveal"));

  const staggerGroups = [
    ".field-list > *",
    ".connect-grid > *",
    ".deployment-spec > div",
    ".about-grid > *",
    ".projects-heading > *",
    ".empty-projects > *",
    ".notes-grid > *",
    ".deployment-panel > *",
    ".contact-inner > *",
    ".footer-main > *",
    ".footer-bottom > *"
  ];
  staggerGroups.forEach((selector) => {
    document.querySelectorAll(selector).forEach((element, index) => {
      if (element.classList.contains("scroll-reveal")) {
        element.style.setProperty("--reveal-delay", `${Math.min(index, 5) * 90}ms`);
      }
    });
  });

  const revealSet = new Set(revealTargets);
  const popSet = new Set(popTargets);
  const observerTargets = new Set([...revealTargets, ...popTargets]);
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const { target, isIntersecting } = entry;

      if (revealSet.has(target)) {
        target.classList.toggle("visible", isIntersecting);
      }
      if (popSet.has(target)) {
        target.classList.toggle("scroll-pop", isIntersecting);
      }
    });
  }, { threshold: 0, rootMargin: "0px" });

  observerTargets.forEach((element) => revealObserver.observe(element));
} else {
  // Keep all content available where IntersectionObserver is unavailable.
  revealTargets.forEach((element) => element.classList.add("scroll-reveal", "visible"));
}

const rippleSelector = "button:not(.theme-toggle), .connect-card, .round-link, .nav-contact, .contact-button";
document.addEventListener("click", (event) => {
  const control = event.target.closest(rippleSelector);
  if (!control) return;

  const bounds = control.getBoundingClientRect();
  const diameter = Math.ceil(Math.hypot(bounds.width, bounds.height) * 1.5);
  const ripple = document.createElement("span");
  ripple.className = "click-ripple";
  ripple.style.width = `${diameter}px`;
  ripple.style.height = `${diameter}px`;
  ripple.style.left = `${event.clientX - bounds.left - diameter / 2}px`;
  ripple.style.top = `${event.clientY - bounds.top - diameter / 2}px`;
  control.append(ripple);
  ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
  window.setTimeout(() => ripple.remove(), 800);
});

(() => {
  const cylConnectSection = document.querySelector("#connect");
  if (!cylConnectSection) return;

  const cylConnectCarousel = cylConnectSection.querySelector(".cyl-connect-carousel");
  const cylConnectStageWrap = cylConnectSection.querySelector(".cyl-connect-stage-wrap");
  const cylConnectStage = cylConnectSection.querySelector(".cyl-connect-stage");
  const cylConnectViewport = cylConnectSection.querySelector(".cyl-connect-viewport");
  const cylConnectCylinder = cylConnectSection.querySelector(".cyl-connect-cylinder");
  const cylConnectCards = [...cylConnectSection.querySelectorAll(".cyl-connect-card")];
  const cylConnectLayoutQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const cylConnectMobileQuery = window.matchMedia("(max-width: 768px)");
  const cylConnectMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (!cylConnectCarousel || !cylConnectStageWrap || !cylConnectStage || !cylConnectViewport || !cylConnectCylinder || !cylConnectCards.length) return;

  let cylConnectOnscreen = false;
  let cylConnectActive = false;
  let cylConnectFallback = cylConnectLayoutQuery.matches;
  let cylConnectFrame = 0;
  let cylConnectLastFrameTime = 0;
  let cylConnectCurrentAngle = 0;
  let cylConnectTargetAngle = 0;
  let cylConnectVelocity = 0;
  let cylConnectPointerId = null;
  let cylConnectPointerStartX = 0;
  let cylConnectPointerLastX = 0;
  let cylConnectPointerLastTime = 0;
  let cylConnectPointerStartAngle = 0;
  let cylConnectPointerMoved = false;
  let cylConnectSuppressClickUntil = 0;
  let cylConnectFallbackIndex = 0;
  let cylConnectFallbackCheckFrame = 0;

  const cylConnectStep = 360 / cylConnectCards.length;

  const cylConnectSetFallback = () => {
    const cylConnectWasFallback = cylConnectFallback;
    cylConnectFallback = cylConnectLayoutQuery.matches;
    cylConnectCarousel.classList.toggle("cyl-connect-fallback", cylConnectFallback);
    cylConnectCarousel.dataset.cylConnectMode = cylConnectFallback ? "fallback" : "cylinder";
    if (cylConnectFallback !== cylConnectWasFallback) {
      cylConnectCurrentAngle = -cylConnectFallbackIndex * cylConnectStep;
      cylConnectTargetAngle = cylConnectCurrentAngle;
      cylConnectVelocity = 0;
      if (cylConnectFallback && cylConnectFrame) {
        window.cancelAnimationFrame(cylConnectFrame);
        cylConnectFrame = 0;
        cylConnectLastFrameTime = 0;
      } else if (!cylConnectFallback && cylConnectActive) cylConnectScheduleFrame();
    }
  };

  const cylConnectRender = () => {
    if (cylConnectFallback) return;
    const cylConnectIsMobile = cylConnectMobileQuery.matches;
    const cylConnectWidth = cylConnectIsMobile
      ? Math.min(280, Math.max(180, cylConnectViewport.clientWidth * 0.78))
      : Math.min(280, Math.max(220, cylConnectViewport.clientWidth * 0.42));
    const cylConnectRadius = cylConnectWidth / (2 * Math.tan(Math.PI / cylConnectCards.length));
    if (cylConnectIsMobile) {
      const cylConnectHeight = cylConnectWidth * (160 / 260);
      cylConnectViewport.style.height = `${cylConnectHeight + Math.max(78, cylConnectWidth * 0.35)}px`;
      cylConnectViewport.style.perspective = `${cylConnectWidth * (1150 / 260)}px`;
      cylConnectCylinder.style.height = `${cylConnectWidth * (190 / 260)}px`;
      cylConnectCards.forEach((cylConnectCard) => {
        cylConnectCard.style.height = `${cylConnectHeight}px`;
        cylConnectCard.style.minHeight = `${cylConnectHeight}px`;
      });
    } else {
      cylConnectViewport.style.removeProperty("height");
      cylConnectViewport.style.removeProperty("perspective");
      cylConnectCylinder.style.removeProperty("height");
      cylConnectCards.forEach((cylConnectCard) => {
        cylConnectCard.style.removeProperty("height");
        cylConnectCard.style.removeProperty("min-height");
      });
    }
    cylConnectCylinder.style.width = `${cylConnectWidth}px`;
    cylConnectCylinder.style.transform = `translate(-50%, -50%) rotateY(${cylConnectCurrentAngle}deg)`;
    cylConnectCards.forEach((cylConnectCard, cylConnectIndex) => {
      cylConnectCard.style.width = `${cylConnectWidth}px`;
      cylConnectCard.style.setProperty("--cyl-connect-angle", `${cylConnectIndex * cylConnectStep}deg`);
      cylConnectCard.style.setProperty("--cyl-connect-radius", `${cylConnectRadius}px`);
    });

    const cylConnectNormalized = ((-cylConnectCurrentAngle % 360) + 360) % 360;
    const cylConnectCurrentIndex = Math.round(cylConnectNormalized / cylConnectStep) % cylConnectCards.length;
    cylConnectCards.forEach((cylConnectCard, cylConnectIndex) => {
      if (cylConnectIndex === cylConnectCurrentIndex) cylConnectCard.setAttribute("aria-current", "true");
      else cylConnectCard.removeAttribute("aria-current");
    });
    cylConnectFallbackIndex = cylConnectCurrentIndex;
  };

  const cylConnectScheduleFrame = () => {
    if (cylConnectFrame || !cylConnectActive || cylConnectFallback) return;
    cylConnectFrame = window.requestAnimationFrame(cylConnectAnimate);
  };

  const cylConnectAnimate = (cylConnectTimestamp) => {
    cylConnectFrame = 0;
    if (!cylConnectActive || !cylConnectOnscreen || cylConnectFallback) return;

    const cylConnectDeltaTime = cylConnectLastFrameTime ? Math.min(cylConnectTimestamp - cylConnectLastFrameTime, 40) : 16;
    cylConnectLastFrameTime = cylConnectTimestamp;
    if (cylConnectPointerId === null) {
      cylConnectTargetAngle += cylConnectVelocity * cylConnectDeltaTime;
      cylConnectVelocity *= Math.exp(-cylConnectDeltaTime / 420);
      if (Math.abs(cylConnectVelocity) < 0.002) cylConnectVelocity = 0;
    }
    cylConnectCurrentAngle += (cylConnectTargetAngle - cylConnectCurrentAngle) * (1 - Math.exp(-cylConnectDeltaTime / 82));
    if (Math.abs(cylConnectTargetAngle - cylConnectCurrentAngle) < 0.025 && cylConnectVelocity === 0) cylConnectCurrentAngle = cylConnectTargetAngle;
    cylConnectRender();

    if (Math.abs(cylConnectTargetAngle - cylConnectCurrentAngle) > 0.025 || cylConnectVelocity !== 0 || cylConnectPointerId !== null) cylConnectScheduleFrame();
    else cylConnectLastFrameTime = 0;
  };

  const cylConnectRotateBy = (cylConnectDirection) => {
    if (cylConnectFallback) {
      cylConnectFallbackIndex = (cylConnectFallbackIndex + cylConnectDirection + cylConnectCards.length) % cylConnectCards.length;
      const cylConnectCard = cylConnectCards[cylConnectFallbackIndex];
      const cylConnectScrollLeft = cylConnectCard.offsetLeft - (cylConnectViewport.clientWidth - cylConnectCard.offsetWidth) / 2;
      cylConnectViewport.scrollTo({ left: cylConnectScrollLeft, behavior: cylConnectMotionQuery.matches ? "auto" : "smooth" });
      return;
    }
    cylConnectTargetAngle -= cylConnectDirection * cylConnectStep;
    cylConnectScheduleFrame();
  };

  const cylConnectPointerMove = (cylConnectEvent) => {
    if (cylConnectPointerId !== cylConnectEvent.pointerId) return;
    const cylConnectDeltaFromStart = cylConnectEvent.clientX - cylConnectPointerStartX;
    const cylConnectDragThreshold = cylConnectMobileQuery.matches ? 8 : 6;
    if (!cylConnectPointerMoved && Math.abs(cylConnectDeltaFromStart) >= cylConnectDragThreshold) {
      cylConnectPointerMoved = true;
      cylConnectViewport.classList.add("cyl-connect-dragging");
    }
    if (!cylConnectPointerMoved) return;

    const cylConnectNow = performance.now();
    const cylConnectElapsed = Math.max(1, cylConnectNow - cylConnectPointerLastTime);
    const cylConnectDeltaX = cylConnectEvent.clientX - cylConnectPointerLastX;
    cylConnectTargetAngle = cylConnectPointerStartAngle + cylConnectDeltaFromStart * 0.48;
    cylConnectVelocity = (cylConnectDeltaX * 0.48) / cylConnectElapsed;
    cylConnectPointerLastX = cylConnectEvent.clientX;
    cylConnectPointerLastTime = cylConnectNow;
    if (cylConnectEvent.cancelable) cylConnectEvent.preventDefault();
    cylConnectScheduleFrame();
  };

  const cylConnectRemovePointerListeners = () => {
    window.removeEventListener("pointermove", cylConnectPointerMove);
    window.removeEventListener("pointerup", cylConnectPointerUp);
    window.removeEventListener("pointercancel", cylConnectPointerUp);
  };

  const cylConnectPointerUp = (cylConnectEvent) => {
    if (cylConnectPointerId !== cylConnectEvent.pointerId) return;
    if (cylConnectPointerMoved) cylConnectSuppressClickUntil = performance.now() + 500;
    cylConnectPointerId = null;
    cylConnectViewport.classList.remove("cyl-connect-dragging");
    cylConnectPointerMoved = false;
    cylConnectRemovePointerListeners();
    cylConnectScheduleFrame();
  };

  const cylConnectPointerDown = (cylConnectEvent) => {
    if (cylConnectFallback || (cylConnectMobileQuery.matches && (cylConnectPointerId !== null || cylConnectEvent.isPrimary === false)) || (cylConnectEvent.pointerType === "mouse" && cylConnectEvent.button !== 0)) return;
    if (cylConnectMobileQuery.matches) cylConnectSuppressClickUntil = 0;
    cylConnectPointerId = cylConnectEvent.pointerId;
    cylConnectPointerStartX = cylConnectEvent.clientX;
    cylConnectPointerLastX = cylConnectEvent.clientX;
    cylConnectPointerLastTime = performance.now();
    cylConnectPointerStartAngle = cylConnectTargetAngle;
    cylConnectPointerMoved = false;
    cylConnectVelocity = 0;
    window.addEventListener("pointermove", cylConnectPointerMove, { passive: false });
    window.addEventListener("pointerup", cylConnectPointerUp);
    window.addEventListener("pointercancel", cylConnectPointerUp);
  };

  const cylConnectWheel = (cylConnectEvent) => {
    if (cylConnectFallback) return;
    const cylConnectWheelDelta = cylConnectEvent.deltaX || (cylConnectEvent.shiftKey ? cylConnectEvent.deltaY : 0);
    if (!cylConnectWheelDelta) return;
    cylConnectTargetAngle -= cylConnectWheelDelta * 0.3;
    cylConnectScheduleFrame();
    if (cylConnectEvent.cancelable) cylConnectEvent.preventDefault();
  };

  const cylConnectKeydown = (cylConnectEvent) => {
    if (cylConnectEvent.key === "ArrowRight") {
      cylConnectEvent.preventDefault();
      cylConnectRotateBy(1);
    } else if (cylConnectEvent.key === "ArrowLeft") {
      cylConnectEvent.preventDefault();
      cylConnectRotateBy(-1);
    }
  };

  const cylConnectFallbackScroll = () => {
    if (!cylConnectFallback) return;
    const cylConnectCenter = cylConnectViewport.scrollLeft + cylConnectViewport.clientWidth / 2;
    cylConnectFallbackIndex = cylConnectCards.reduce((cylConnectClosest, cylConnectCard, cylConnectIndex) => {
      const cylConnectDistance = Math.abs(cylConnectCard.offsetLeft + cylConnectCard.offsetWidth / 2 - cylConnectCenter);
      return cylConnectDistance < cylConnectClosest.distance ? { index: cylConnectIndex, distance: cylConnectDistance } : cylConnectClosest;
    }, { index: 0, distance: Infinity }).index;
  };

  const cylConnectFocusIn = (cylConnectEvent) => {
    const cylConnectCard = cylConnectEvent.target.closest(".cyl-connect-card");
    if (!cylConnectCard || cylConnectFallback) return;
    const cylConnectIndex = Number(cylConnectCard.dataset.cylConnectIndex);
    if (!Number.isInteger(cylConnectIndex)) return;
    cylConnectTargetAngle = -cylConnectIndex * cylConnectStep;
    cylConnectVelocity = 0;
    cylConnectScheduleFrame();
  };

  const cylConnectStartActivity = () => {
    if (cylConnectActive || !cylConnectOnscreen || document.hidden) return;
    cylConnectActive = true;
    cylConnectSetFallback();
    cylConnectViewport.addEventListener("pointerdown", cylConnectPointerDown);
    cylConnectViewport.addEventListener("wheel", cylConnectWheel, { passive: false });
    cylConnectViewport.addEventListener("keydown", cylConnectKeydown);
    cylConnectViewport.addEventListener("scroll", cylConnectFallbackScroll, { passive: true });
    cylConnectViewport.addEventListener("focusin", cylConnectFocusIn);
    cylConnectCarousel.addEventListener("click", cylConnectClick);
    window.addEventListener("resize", cylConnectHandleResize);
    if (cylConnectFallback) cylConnectFallbackScroll();
    else {
      cylConnectRender();
      cylConnectScheduleFrame();
    }
  };

  const cylConnectStopActivity = () => {
    if (cylConnectFrame) window.cancelAnimationFrame(cylConnectFrame);
    cylConnectFrame = 0;
    cylConnectLastFrameTime = 0;
    if (!cylConnectActive) return;
    cylConnectActive = false;
    cylConnectViewport.removeEventListener("pointerdown", cylConnectPointerDown);
    cylConnectViewport.removeEventListener("wheel", cylConnectWheel);
    cylConnectViewport.removeEventListener("keydown", cylConnectKeydown);
    cylConnectViewport.removeEventListener("scroll", cylConnectFallbackScroll);
    cylConnectViewport.removeEventListener("focusin", cylConnectFocusIn);
    cylConnectCarousel.removeEventListener("click", cylConnectClick);
    window.removeEventListener("resize", cylConnectHandleResize);
    cylConnectRemovePointerListeners();
    cylConnectPointerId = null;
    cylConnectPointerMoved = false;
    cylConnectViewport.classList.remove("cyl-connect-dragging");
  };

  const cylConnectSyncActivity = () => {
    if (!cylConnectSection.isConnected) {
      cylConnectTeardown();
      return;
    }
    if (cylConnectOnscreen && !document.hidden) cylConnectStartActivity();
    else cylConnectStopActivity();
  };

  const cylConnectHandleResize = () => {
    cylConnectSetFallback();
    if (cylConnectActive && !cylConnectFallback) cylConnectRender();
  };

  const cylConnectClick = (cylConnectEvent) => {
    const cylConnectAction = cylConnectEvent.target.closest("[data-cyl-connect-action]");
    if (cylConnectAction && cylConnectCarousel.contains(cylConnectAction)) {
      cylConnectEvent.preventDefault();
      if (cylConnectAction.dataset.cylConnectAction === "previous") cylConnectRotateBy(-1);
      if (cylConnectAction.dataset.cylConnectAction === "next") cylConnectRotateBy(1);
      return;
    }
    const cylConnectCard = cylConnectEvent.target.closest(".cyl-connect-card");
    if (cylConnectCard && performance.now() < cylConnectSuppressClickUntil) {
      cylConnectEvent.preventDefault();
      cylConnectEvent.stopPropagation();
      cylConnectSuppressClickUntil = 0;
    }
  };

  const cylConnectFallbackScrollCheck = () => {
    const cylConnectBounds = cylConnectStageWrap.getBoundingClientRect();
    cylConnectOnscreen = cylConnectBounds.height > 0 && cylConnectBounds.bottom > 0 && cylConnectBounds.top < window.innerHeight;
    cylConnectSyncActivity();
  };

  const cylConnectVisibilityChange = () => cylConnectSyncActivity();
  const cylConnectMediaChange = () => {
    cylConnectSetFallback();
    if (cylConnectActive && !cylConnectFallback) cylConnectRender();
  };
  const cylConnectMobileChange = () => {
    if (cylConnectActive && !cylConnectFallback) cylConnectRender();
  };
  const cylConnectIntersectionObserver = "IntersectionObserver" in window ? new IntersectionObserver((cylConnectEntries) => {
    cylConnectEntries.forEach((cylConnectEntry) => {
      if (cylConnectEntry.target !== cylConnectStageWrap) return;
      const cylConnectBounds = cylConnectStageWrap.getBoundingClientRect();
      cylConnectOnscreen = cylConnectEntry.isIntersecting && cylConnectBounds.height > 0;
      cylConnectSyncActivity();
    });
  }, { threshold: 0, rootMargin: "0px" }) : null;

  let cylConnectMutationObserver = null;
  const cylConnectTeardown = () => {
    cylConnectStopActivity();
    window.removeEventListener("scroll", cylConnectFallbackScrollCheck);
    window.removeEventListener("resize", cylConnectFallbackScrollCheck);
    if (cylConnectFallbackCheckFrame) window.cancelAnimationFrame(cylConnectFallbackCheckFrame);
    cylConnectFallbackCheckFrame = 0;
    cylConnectIntersectionObserver?.disconnect();
    cylConnectMutationObserver?.disconnect();
    document.removeEventListener("visibilitychange", cylConnectVisibilityChange);
    cylConnectCarousel.removeEventListener("click", cylConnectClick);
    if (cylConnectLayoutQuery.removeEventListener) cylConnectLayoutQuery.removeEventListener("change", cylConnectMediaChange);
    else cylConnectLayoutQuery.removeListener(cylConnectMediaChange);
    if (cylConnectMobileQuery.removeEventListener) cylConnectMobileQuery.removeEventListener("change", cylConnectMobileChange);
    else cylConnectMobileQuery.removeListener(cylConnectMobileChange);
  };

  cylConnectCarousel.classList.add("cyl-connect-enhanced");
  cylConnectSetFallback();
  document.addEventListener("visibilitychange", cylConnectVisibilityChange);
  if (cylConnectIntersectionObserver) cylConnectIntersectionObserver.observe(cylConnectStageWrap);
  else {
    window.addEventListener("scroll", cylConnectFallbackScrollCheck, { passive: true });
    window.addEventListener("resize", cylConnectFallbackScrollCheck);
    cylConnectFallbackCheckFrame = window.requestAnimationFrame(() => {
      cylConnectFallbackCheckFrame = 0;
      cylConnectFallbackScrollCheck();
    });
  }
  if (cylConnectLayoutQuery.addEventListener) cylConnectLayoutQuery.addEventListener("change", cylConnectMediaChange);
  else cylConnectLayoutQuery.addListener(cylConnectMediaChange);
  if (cylConnectMobileQuery.addEventListener) cylConnectMobileQuery.addEventListener("change", cylConnectMobileChange);
  else cylConnectMobileQuery.addListener(cylConnectMobileChange);
  if ("MutationObserver" in window) {
    cylConnectMutationObserver = new MutationObserver(() => {
      if (!cylConnectSection.isConnected) cylConnectTeardown();
    });
    cylConnectMutationObserver.observe(document.documentElement, { childList: true, subtree: true });
  }
})();

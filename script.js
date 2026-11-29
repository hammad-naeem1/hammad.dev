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
  const cylSection = document.querySelector("#deployments");
  if (!cylSection) return;

  const cylToggle = cylSection.querySelector(".cyl-toggle");
  const cylCarousel = cylSection.querySelector(".cyl-carousel");
  const cylStage = cylSection.querySelector(".cyl-stage");
  const cylViewport = cylSection.querySelector(".cyl-viewport");
  const cylCylinder = cylSection.querySelector(".cyl-cylinder");
  const cylCards = [...cylSection.querySelectorAll(".cyl-card")];
  const cylDetail = cylSection.querySelector(".cyl-detail");
  const cylDetailContent = cylSection.querySelector(".cyl-detail-content");
  const cylBack = cylSection.querySelector('.cyl-back[data-cyl-action="close"]');
  const cylReducedMotion = window.matchMedia("(max-width: 768px), (prefers-reduced-motion: reduce)");

  if (!cylToggle || !cylCarousel || !cylStage || !cylViewport || !cylCylinder || !cylCards.length || !cylDetail || !cylDetailContent || !cylBack) return;

  let cylExpanded = false;
  let cylIsOnscreen = false;
  let cylIsActive = false;
  let cylFallback = false;
  let cylFrame = 0;
  let cylLastFrameTime = 0;
  let cylCurrentAngle = 0;
  let cylTargetAngle = 0;
  let cylVelocity = 0;
  let cylPointerId = null;
  let cylPointerStartX = 0;
  let cylPointerLastX = 0;
  let cylPointerLastTime = 0;
  let cylPointerStartAngle = 0;
  let cylPointerMoved = false;
  let cylSuppressClickUntil = 0;
  let cylFallbackIndex = 0;
  let cylSelectedCard = null;

  const cylRefreshMode = () => {
    cylFallback = cylReducedMotion.matches;
    cylCarousel.classList.toggle("cyl-fallback", cylFallback);
    if (cylIsActive) {
      if (cylFallback && cylFrame) {
        window.cancelAnimationFrame(cylFrame);
        cylFrame = 0;
      } else if (!cylFallback) {
        cylScheduleFrame();
      }
    }
  };

  const cylUpdateCurrentCard = () => {
    if (cylFallback) return;
    const cylStep = 360 / cylCards.length;
    let cylClosestIndex = 0;
    let cylClosestDistance = Infinity;
    cylCards.forEach((cylCard, cylIndex) => {
      const cylAngle = ((cylIndex * cylStep + cylCurrentAngle + 180) % 360 + 360) % 360 - 180;
      const cylDistance = Math.abs(cylAngle);
      if (cylDistance < cylClosestDistance) {
        cylClosestDistance = cylDistance;
        cylClosestIndex = cylIndex;
      }
    });
    cylCards.forEach((cylCard, cylIndex) => {
      if (cylIndex === cylClosestIndex) cylCard.setAttribute("aria-current", "true");
      else cylCard.removeAttribute("aria-current");
    });
  };

  const cylRenderCylinder = () => {
    const cylStep = 360 / cylCards.length;
    const cylWidth = Math.min(230, Math.max(190, cylViewport.clientWidth * 0.58));
    const cylRadius = cylWidth / (2 * Math.tan(Math.PI / cylCards.length));
    cylCylinder.style.width = `${cylWidth}px`;
    cylCards.forEach((cylCard, cylIndex) => {
      cylCard.style.setProperty("--cyl-angle", `${cylIndex * cylStep}deg`);
      cylCard.style.setProperty("--cyl-facing", `${-(cylIndex * cylStep + cylCurrentAngle)}deg`);
      cylCard.style.setProperty("--cyl-radius", `${cylRadius}px`);
    });
    cylCylinder.style.transform = `translate(-50%, -50%) rotateY(${cylCurrentAngle}deg)`;
    cylUpdateCurrentCard();
  };

  const cylScheduleFrame = () => {
    if (cylFrame || !cylIsActive || cylFallback) return;
    cylFrame = window.requestAnimationFrame(cylAnimate);
  };

  const cylAnimate = (cylTimestamp) => {
    cylFrame = 0;
    if (!cylIsActive || !cylExpanded || !cylIsOnscreen || cylFallback) return;

    const cylDeltaTime = cylLastFrameTime ? Math.min(cylTimestamp - cylLastFrameTime, 40) : 16;
    cylLastFrameTime = cylTimestamp;
    if (cylPointerId === null) {
      cylTargetAngle += cylVelocity * cylDeltaTime;
      cylVelocity *= Math.exp(-cylDeltaTime / 390);
      if (Math.abs(cylVelocity) < 0.002) cylVelocity = 0;
    }
    cylCurrentAngle += (cylTargetAngle - cylCurrentAngle) * (1 - Math.exp(-cylDeltaTime / 82));
    if (Math.abs(cylTargetAngle - cylCurrentAngle) < 0.025 && cylVelocity === 0) cylCurrentAngle = cylTargetAngle;
    cylRenderCylinder();

    if (Math.abs(cylTargetAngle - cylCurrentAngle) > 0.025 || cylVelocity !== 0 || cylPointerId !== null) cylScheduleFrame();
    else cylLastFrameTime = 0;
  };

  const cylRotateBy = (cylDirection) => {
    if (cylFallback) {
      cylFallbackIndex = (cylFallbackIndex + cylDirection + cylCards.length) % cylCards.length;
      const cylCard = cylCards[cylFallbackIndex];
      const cylScrollLeft = cylCard.offsetLeft - (cylViewport.clientWidth - cylCard.offsetWidth) / 2;
      cylViewport.scrollTo({ left: cylScrollLeft, behavior: cylReducedMotion.matches ? "auto" : "smooth" });
      return;
    }
    cylTargetAngle -= cylDirection * (360 / cylCards.length);
    cylScheduleFrame();
  };

  const cylShowDetail = (cylCard) => {
    cylSelectedCard = cylCard;
    const cylCardIndex = Number(cylCard.dataset.cylIndex);
    if (Number.isInteger(cylCardIndex) && cylCardIndex >= 0 && cylCardIndex < cylCards.length) cylFallbackIndex = cylCardIndex;
    cylCards.forEach((cylEntry) => cylEntry.setAttribute("aria-expanded", String(cylEntry === cylCard)));
    cylDetailContent.replaceChildren();

    const cylNumber = document.createElement("span");
    cylNumber.textContent = cylCard.querySelector("span")?.textContent || "";
    const cylTitle = document.createElement("h3");
    cylTitle.className = "cyl-detail-title";
    cylTitle.textContent = cylCard.querySelector("strong")?.textContent || "";
    const cylDescription = cylSection.querySelector(".deployment-copy > p:last-child")?.cloneNode(true);
    if (cylDescription) cylDescription.classList.add("cyl-detail-copy");

    cylDetailContent.append(cylNumber, cylTitle);
    if (cylDescription) cylDetailContent.append(cylDescription);
    cylDetail.hidden = false;
    cylCarousel.dataset.cylView = "detail";
    cylBack.focus();
  };

  const cylHideDetail = (cylRestoreFocus = true) => {
    const cylRestoreTarget = cylSelectedCard;
    if (cylRestoreTarget) cylRestoreTarget.setAttribute("aria-expanded", "false");
    cylSelectedCard = null;
    cylDetail.hidden = true;
    cylDetailContent.replaceChildren();
    cylCarousel.dataset.cylView = "carousel";
    if (cylRestoreFocus && cylExpanded) (cylRestoreTarget || cylCards[cylFallbackIndex])?.focus();
  };

  const cylPointerDown = (cylEvent) => {
    if (cylFallback || (cylEvent.pointerType === "mouse" && cylEvent.button !== 0)) return;
    cylPointerId = cylEvent.pointerId;
    cylPointerStartX = cylEvent.clientX;
    cylPointerLastX = cylEvent.clientX;
    cylPointerLastTime = performance.now();
    cylPointerStartAngle = cylTargetAngle;
    cylPointerMoved = false;
    cylVelocity = 0;
    cylViewport.setPointerCapture(cylEvent.pointerId);
  };

  const cylPointerMove = (cylEvent) => {
    if (cylPointerId !== cylEvent.pointerId) return;
    const cylDeltaFromStart = cylEvent.clientX - cylPointerStartX;
    if (!cylPointerMoved && Math.abs(cylDeltaFromStart) >= 7) {
      cylPointerMoved = true;
      cylViewport.classList.add("cyl-dragging");
    }
    if (!cylPointerMoved) return;

    const cylNow = performance.now();
    const cylElapsed = Math.max(1, cylNow - cylPointerLastTime);
    const cylDeltaX = cylEvent.clientX - cylPointerLastX;
    cylTargetAngle = cylPointerStartAngle + cylDeltaFromStart * 0.46;
    cylVelocity = (cylDeltaX * 0.46) / cylElapsed;
    cylPointerLastX = cylEvent.clientX;
    cylPointerLastTime = cylNow;
    if (cylEvent.cancelable) cylEvent.preventDefault();
    cylScheduleFrame();
  };

  const cylPointerUp = (cylEvent) => {
    if (cylPointerId !== cylEvent.pointerId) return;
    if (cylPointerMoved) cylSuppressClickUntil = performance.now() + 420;
    cylPointerId = null;
    cylViewport.classList.remove("cyl-dragging");
    if (cylViewport.hasPointerCapture(cylEvent.pointerId)) cylViewport.releasePointerCapture(cylEvent.pointerId);
    cylPointerMoved = false;
    cylScheduleFrame();
  };

  const cylWheel = (cylEvent) => {
    if (cylFallback) {
      const cylMaxScroll = cylViewport.scrollWidth - cylViewport.clientWidth;
      if (cylMaxScroll <= 0) return;
      const cylWheelDelta = Math.abs(cylEvent.deltaX) > Math.abs(cylEvent.deltaY) ? cylEvent.deltaX : cylEvent.deltaY;
      const cylNextScroll = Math.max(0, Math.min(cylMaxScroll, cylViewport.scrollLeft + cylWheelDelta));
      if (cylNextScroll !== cylViewport.scrollLeft) {
        cylViewport.scrollLeft = cylNextScroll;
        cylEvent.preventDefault();
      }
      return;
    }
    const cylWheelDelta = Math.abs(cylEvent.deltaX) > Math.abs(cylEvent.deltaY) ? cylEvent.deltaX : cylEvent.deltaY;
    if (!cylWheelDelta) return;
    cylTargetAngle -= cylWheelDelta * 0.32;
    cylScheduleFrame();
    cylEvent.preventDefault();
  };

  const cylViewportKeydown = (cylEvent) => {
    if (cylEvent.key === "ArrowRight") {
      cylEvent.preventDefault();
      cylRotateBy(1);
    } else if (cylEvent.key === "ArrowLeft") {
      cylEvent.preventDefault();
      cylRotateBy(-1);
    }
  };

  const cylFallbackScroll = () => {
    if (!cylFallback) return;
    const cylCenter = cylViewport.scrollLeft + cylViewport.clientWidth / 2;
    cylFallbackIndex = cylCards.reduce((cylClosest, cylCard, cylIndex) => {
      const cylDistance = Math.abs(cylCard.offsetLeft + cylCard.offsetWidth / 2 - cylCenter);
      return cylDistance < cylClosest.distance ? { index: cylIndex, distance: cylDistance } : cylClosest;
    }, { index: 0, distance: Infinity }).index;
  };

  const cylStartActivity = () => {
    if (cylIsActive || !cylExpanded || !cylIsOnscreen || document.hidden) return;
    cylIsActive = true;
    cylRefreshMode();
    cylViewport.addEventListener("pointerdown", cylPointerDown);
    cylViewport.addEventListener("pointermove", cylPointerMove);
    cylViewport.addEventListener("pointerup", cylPointerUp);
    cylViewport.addEventListener("pointercancel", cylPointerUp);
    cylViewport.addEventListener("wheel", cylWheel, { passive: false });
    cylViewport.addEventListener("keydown", cylViewportKeydown);
    cylViewport.addEventListener("scroll", cylFallbackScroll, { passive: true });
    window.addEventListener("resize", cylHandleResize);
    if (!cylFallback) {
      cylRenderCylinder();
      cylScheduleFrame();
    }
  };

  const cylStopActivity = () => {
    if (cylFrame) window.cancelAnimationFrame(cylFrame);
    cylFrame = 0;
    cylLastFrameTime = 0;
    if (!cylIsActive) return;
    cylIsActive = false;
    cylViewport.removeEventListener("pointerdown", cylPointerDown);
    cylViewport.removeEventListener("pointermove", cylPointerMove);
    cylViewport.removeEventListener("pointerup", cylPointerUp);
    cylViewport.removeEventListener("pointercancel", cylPointerUp);
    cylViewport.removeEventListener("wheel", cylWheel);
    cylViewport.removeEventListener("keydown", cylViewportKeydown);
    cylViewport.removeEventListener("scroll", cylFallbackScroll);
    window.removeEventListener("resize", cylHandleResize);
    if (cylPointerId !== null && cylViewport.hasPointerCapture(cylPointerId)) cylViewport.releasePointerCapture(cylPointerId);
    cylPointerId = null;
    cylPointerMoved = false;
    cylViewport.classList.remove("cyl-dragging");
  };

  const cylSyncActivity = () => {
    if (!cylSection.isConnected) {
      cylTeardown();
      return;
    }
    if (cylExpanded && cylIsOnscreen && !document.hidden) cylStartActivity();
    else cylStopActivity();
  };

  const cylHandleResize = () => {
    cylRefreshMode();
    if (cylIsActive && !cylFallback) cylRenderCylinder();
  };

  const cylToggleExpanded = () => {
    cylExpanded = !cylExpanded;
    cylToggle.setAttribute("aria-expanded", String(cylExpanded));
    cylCarousel.dataset.cylExpanded = String(cylExpanded);
    cylStage.setAttribute("aria-hidden", String(!cylExpanded));
    cylStage.inert = !cylExpanded;
    if (!cylIntersectionObserver) {
      if (cylExpanded) {
        window.addEventListener("scroll", cylFallbackScrollCheck, { passive: true });
        cylFallbackScrollCheck();
      } else {
        window.removeEventListener("scroll", cylFallbackScrollCheck);
      }
    }
    if (!cylExpanded) cylHideDetail(false);
    cylSyncActivity();
  };

  const cylClick = (cylEvent) => {
    const cylAction = cylEvent.target.closest("[data-cyl-action]");
    if (cylAction && cylCarousel.contains(cylAction)) {
      if (cylAction.dataset.cylAction === "previous") cylRotateBy(-1);
      if (cylAction.dataset.cylAction === "next") cylRotateBy(1);
      if (cylAction.dataset.cylAction === "close") cylHideDetail();
      return;
    }

    const cylCard = cylEvent.target.closest(".cyl-card");
    if (!cylCard || !cylCarousel.contains(cylCard)) return;
    if (performance.now() < cylSuppressClickUntil) {
      cylEvent.preventDefault();
      cylEvent.stopPropagation();
      cylSuppressClickUntil = 0;
      return;
    }
    cylShowDetail(cylCard);
  };

  const cylRootKeydown = (cylEvent) => {
    if (cylEvent.key === "Escape" && !cylDetail.hidden) {
      cylEvent.preventDefault();
      cylHideDetail();
    }
  };

  const cylFallbackScrollCheck = () => {
    const cylBounds = cylSection.getBoundingClientRect();
    cylIsOnscreen = cylBounds.bottom > 0 && cylBounds.top < window.innerHeight;
    cylSyncActivity();
  };

  const cylVisibilityChange = () => cylSyncActivity();
  const cylMediaChange = () => cylHandleResize();
  const cylIntersectionObserver = "IntersectionObserver" in window ? new IntersectionObserver((cylEntries) => {
    cylEntries.forEach((cylEntry) => {
      if (cylEntry.target !== cylSection) return;
      cylIsOnscreen = cylEntry.isIntersecting;
      cylSyncActivity();
    });
  }, { threshold: 0, rootMargin: "0px" }) : null;

  let cylMutationObserver = null;
  const cylTeardown = () => {
    cylStopActivity();
    window.removeEventListener("scroll", cylFallbackScrollCheck);
    cylIntersectionObserver?.disconnect();
    cylMutationObserver?.disconnect();
    document.removeEventListener("visibilitychange", cylVisibilityChange);
    cylCarousel.removeEventListener("click", cylClick);
    cylCarousel.removeEventListener("keydown", cylRootKeydown);
    cylToggle.removeEventListener("click", cylToggleExpanded);
    if (cylReducedMotion.removeEventListener) cylReducedMotion.removeEventListener("change", cylMediaChange);
    else cylReducedMotion.removeListener(cylMediaChange);
  };

  cylRefreshMode();
  cylStage.setAttribute("aria-hidden", "true");
  cylStage.inert = true;
  cylToggle.addEventListener("click", cylToggleExpanded);
  cylCarousel.addEventListener("click", cylClick);
  cylCarousel.addEventListener("keydown", cylRootKeydown);
  document.addEventListener("visibilitychange", cylVisibilityChange);
  if (cylIntersectionObserver) cylIntersectionObserver.observe(cylSection);
  else {
    const cylBounds = cylSection.getBoundingClientRect();
    cylIsOnscreen = cylBounds.bottom > 0 && cylBounds.top < window.innerHeight;
  }
  if (cylReducedMotion.addEventListener) cylReducedMotion.addEventListener("change", cylMediaChange);
  else cylReducedMotion.addListener(cylMediaChange);
  if ("MutationObserver" in window) {
    cylMutationObserver = new MutationObserver(() => {
      if (!cylSection.isConnected) cylTeardown();
    });
    cylMutationObserver.observe(document.documentElement, { childList: true, subtree: true });
  }
})();

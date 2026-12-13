"use client";

import { useEffect } from "react";

const modalMessages = {
  download: [
    "Jaanify is launching soon",
    "The app is coming to Android and iOS. Download links will appear here as soon as it goes live in the app stores.",
  ],
  plan: [
    "Plans open at launch",
    "Plus and Premium become available when the Jaanify app launches. Pricing shown is launch pricing.",
  ],
  social: [
    "Social links coming soon",
    "Jaanify social media pages will be linked here once they are live.",
  ],
  privacy: [
    "Privacy Policy",
    "The full Privacy Policy will be published here before the app launches.",
  ],
  terms: [
    "Terms & Conditions",
    "The full Terms & Conditions will be published here before the app launches.",
  ],
};

const navigationSections = [
  "home",
  "about",
  "features",
  "premium",
  "faq",
  "contact",
];

export default function SiteInteractions() {
  useEffect(() => {
    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) =>
      Array.from(root.querySelectorAll(selector));
    const burger = $("#burger");
    const nav = $("#nav");
    const slider = $("#slider");
    const overlay = $("#ov");
    const modalTitle = $("#mt");
    const modalBody = $("#mb");
    const modalClose = $("#mx");

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let lastFocusedElement = null;
    let focusTimer = null;

    const setMenu = (open) => {
      if (!nav || !burger) return;
      nav.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };

    const openModal = (key, trigger) => {
      if (!overlay || !modalTitle || !modalBody) return;
      const message = modalMessages[key] || modalMessages.download;
      modalTitle.textContent = message[0];
      modalBody.textContent = message[1];
      lastFocusedElement = trigger;
      overlay.classList.add("show");
      overlay.setAttribute("aria-hidden", "false");
      focusTimer = window.setTimeout(() => modalClose.focus(), 30);
    };

    const closeModal = () => {
      if (!overlay) return;
      if (!overlay.classList.contains("show")) return;
      overlay.classList.remove("show");
      overlay.setAttribute("aria-hidden", "true");
      if (lastFocusedElement?.isConnected) lastFocusedElement.focus();
    };

    const scrollSlides = (direction) => {
      if (!slider) return;
      const slide = $(".slide", slider);
      if (!slide) {
        return;
      }
      slider.scrollBy({
        left: direction * (slide.offsetWidth + 20),
        behavior: reduceMotion ? "auto" : "smooth",
      });
    };

    const handleClick = (event) => {
      if (!(event.target instanceof Element)) return;

      const menuButton = event.target.closest("#burger");
      if (menuButton && nav) {
        setMenu(!nav.classList.contains("open"));
        return;
      }

      const modalTrigger = event.target.closest("[data-modal]");
      if (modalTrigger) {
        setMenu(false);
        openModal(modalTrigger.getAttribute("data-modal"), modalTrigger);
        return;
      }

      const navigationLink = event.target.closest("[data-go]");
      if (navigationLink) {
        event.preventDefault();
        setMenu(false);
        const destination = document.getElementById(
          navigationLink.getAttribute("data-go"),
        );
        destination?.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start",
        });
        return;
      }

      const faqButton = event.target.closest(".fq button");
      if (faqButton) {
        const faq = faqButton.closest(".fq");
        const wasOpen = faq.classList.contains("open");
        $$(".fq").forEach((item) => {
          item.classList.remove("open");
          $("button", item).setAttribute("aria-expanded", "false");
        });
        if (!wasOpen) {
          faq.classList.add("open");
          faqButton.setAttribute("aria-expanded", "true");
        }
        return;
      }

      if (event.target.closest("#prev")) {
        scrollSlides(-1);
        return;
      }

      if (event.target.closest("#next")) {
        scrollSlides(1);
        return;
      }

      if (event.target.closest("#mx") || event.target === overlay) {
        closeModal();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenu(false);
        closeModal();
      }
      if (
        event.target === slider &&
        (event.key === "ArrowRight" || event.key === "ArrowLeft")
      ) {
        event.preventDefault();
        scrollSlides(event.key === "ArrowRight" ? 1 : -1);
      }
    };

    const updateActiveSection = () => {
      const scrollPosition = window.scrollY + 140;
      let current = null;

      navigationSections.forEach((id) => {
        const section = document.getElementById(id);
        if (section && section.offsetTop <= scrollPosition) current = id;
      });

      if (
        window.innerHeight + window.scrollY >=
        document.body.scrollHeight - 4
      ) {
        current = "contact";
      }
      $$(".nav a.l[data-go]").forEach((link) => {
        link.classList.toggle("on", link.getAttribute("data-go") === current);
      });
    };

    const revealElements = $$(".rv");
    let observer;
    if ("IntersectionObserver" in window && !reduceMotion) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
      );
      revealElements.forEach((element) => observer.observe(element));
    } else {
      revealElements.forEach((element) => element.classList.add("in"));
    }

    document.addEventListener("click", handleClick);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    updateActiveSection();

    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", updateActiveSection);
      observer?.disconnect();
      if (focusTimer !== null) window.clearTimeout(focusTimer);
    };
  }, []);

  return null;
}

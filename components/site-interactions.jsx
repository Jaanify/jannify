"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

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
    if (window.location.pathname.startsWith("/x7-management") || window.location.pathname.startsWith("/admin")) {
      return undefined;
    }
    const pageScope = document.querySelector(".site") ?? document.body;
    const context = gsap.context(() => {}, pageScope);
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
    let wordTimer = null;
    let storyFrame = null;
    let clonedSlides = [];
    let refreshFrame = null;
    let wordTimeline = null;
    let isActive = true;
    const previewListeners = [];
    const sliderListeners = [];
    const imageListeners = [];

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

    const selectPreview = (screenIndex) => {
      const phoneIndexes = [0, 1, 2];
      const activePhoneIndex = phoneIndexes[screenIndex] ?? 0;
      $$(".stage [data-preview]").forEach((phone, index) => {
        phone.classList.toggle("is-active", index === activePhoneIndex);
        phone.classList.toggle("is-muted", index !== activePhoneIndex);
        phone.setAttribute("aria-pressed", String(index === activePhoneIndex));
      });
      $$(".cap [data-screen]").forEach((chip) => {
        const active = Number(chip.getAttribute("data-screen")) === screenIndex;
        chip.classList.toggle("active", active);
        chip.setAttribute("aria-selected", String(active));
      });
    };

    const scheduleScrollRefresh = () => {
      if (refreshFrame !== null) return;
      refreshFrame = window.requestAnimationFrame(() => {
        refreshFrame = null;
        ScrollTrigger.refresh();
      });
    };

    // Re-sync scroll triggers after bfcache restores or tab returns, so
    // animations never stay "stuck" from a previous page load/state.
    // Declared in the effect scope so both registration and cleanup can use it.
    const refreshOnLifecycle = () => {
      if (!isActive) return;
      scheduleScrollRefresh();
    };

    const handleClick = (event) => {
      if (!(event.target instanceof Element)) return;

      const previewTrigger = event.target.closest("[data-preview], [data-screen]");
      if (previewTrigger) {
        const previewIndex =
          previewTrigger.getAttribute("data-preview") ??
          previewTrigger.getAttribute("data-screen");
        selectPreview(Number(previewIndex));
        return;
      }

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

      if (event.target.closest(".nav a")) {
        setMenu(false);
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
        pauseForManual(1600);
        return;
      }

      if (event.target.closest("#next")) {
        scrollSlides(1);
        pauseForManual(1600);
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
        pauseForManual(1600);
        return;
      }
      if (
        event.target instanceof Element &&
        event.target.matches(".stage [role='button']") &&
        (event.key === "Enter" || event.key === " ")
      ) {
        event.preventDefault();
        selectPreview(Number(event.target.getAttribute("data-preview")));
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

    selectPreview(0);
    $$(".stage [data-preview]", pageScope).forEach((phone) => {
      const onPreviewFocus = () =>
        selectPreview(Number(phone.getAttribute("data-preview")));
      phone.addEventListener("mouseenter", onPreviewFocus);
      phone.addEventListener("focus", onPreviewFocus);
      previewListeners.push(() => {
        phone.removeEventListener("mouseenter", onPreviewFocus);
        phone.removeEventListener("focus", onPreviewFocus);
      });
    });
    $$(".cap [data-screen]", pageScope).forEach((chip) => {
      const onChipHover = () =>
        selectPreview(Number(chip.getAttribute("data-screen")));
      chip.addEventListener("mouseenter", onChipHover);
      previewListeners.push(() => chip.removeEventListener("mouseenter", onChipHover));
    });

    const processSteps = $$(".step", pageScope);

    if (!reduceMotion) {
      context.add(() => {
      const heroWord = $(".rotating-word");
      const heroWordSlot = $(".rotating-word-slot");
      if (heroWord && heroWordSlot) {
        let words = ["Hearts", "Couple", "Soul", "People"];
        const customWords = heroWord.getAttribute("data-words");
        if (customWords) {
          try {
            const parsed = JSON.parse(customWords);
            if (Array.isArray(parsed) && parsed.length > 0) {
              words = parsed.map((w) => String(w).trim()).filter(Boolean);
            }
          } catch {}
        }
        let wordIndex = 0;
        if (words.length > 1) {
          wordTimer = window.setInterval(() => {
            wordIndex = (wordIndex + 1) % words.length;
            const nextWord = words[wordIndex];
            const currentWidth = heroWordSlot.getBoundingClientRect().width;

            context.add(() => {
              wordTimeline?.kill();
              gsap.set(heroWordSlot, { width: currentWidth });
              wordTimeline = gsap.timeline({
                onComplete: () => {
                  gsap.set(heroWordSlot, { clearProps: "width" });
                },
              })
                .to(heroWord, {
                  yPercent: -65,
                  opacity: 0,
                  filter: "blur(3px)",
                  duration: 0.3,
                  ease: "power2.in",
                })
                .add(() => {
                  heroWord.textContent = nextWord;
                  const targetWidth = heroWord.getBoundingClientRect().width;
                  gsap.to(heroWordSlot, {
                    width: targetWidth,
                    duration: 0.38,
                    ease: "power3.out",
                  });
                })
                .fromTo(
                  heroWord,
                  { yPercent: 65, opacity: 0, filter: "blur(3px)" },
                  {
                    yPercent: 0,
                    opacity: 1,
                    filter: "blur(0px)",
                    duration: 0.45,
                    ease: "power3.out",
                  },
                );
            });
          }, 2500);
        }
      }

      $$(".fcard", pageScope).forEach((card, index) => {
        gsap.fromTo(card, {
          y: 20,
          opacity: 1,
        }, {
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            once: true,
          },
          y: 0,
          opacity: 1,
          immediateRender: false,
          clearProps: "transform",
          duration: 0.6,
          delay: (index % 4) * 0.08,
          ease: "power3.out",
        });
      });

      $$(".plan, .home-blog-card", pageScope).forEach((item, index) => {
        gsap.fromTo(item, {
          y: 15,
          opacity: 1,
        }, {
          scrollTrigger: { trigger: item, start: "top 88%", once: true },
          y: 0,
          opacity: 1,
          immediateRender: false,
          clearProps: "transform",
          duration: 0.6,
          delay: index % 2 * 0.1,
          ease: "power4.out",
        });
      });

      const stage = $(".stage");
      if (stage) {
        gsap.timeline({
          scrollTrigger: { trigger: stage, start: "top 82%", once: true },
        })
          .fromTo(".stage .screen", {
            y: 15,
            opacity: 1,
          }, {
            y: 0,
            opacity: 1,
            immediateRender: false,
            stagger: 0.14,
            duration: 0.6,
            ease: "power4.out",
          });
      }

      if (processSteps.length) {
        processSteps.forEach((step, index) => {
          gsap.fromTo(step, {
            y: 18,
            opacity: 1,
          }, {
            scrollTrigger: { trigger: step, start: "top 88%", once: true },
            y: 0,
            opacity: 1,
            immediateRender: false,
            clearProps: "transform",
            duration: 0.55,
            delay: (index % 4) * 0.08,
            ease: "power3.out",
          });
        });
      }

      const rewards = $("#rewards");
      if (rewards) {
        const isDesktopRewards = window.innerWidth > 900;
        const pointsValue = $(".pts-val", rewards);

        gsap.timeline({
          scrollTrigger: { trigger: rewards, start: "top 82%", once: true },
        })
          .fromTo(
            ".rewards-copy",
            { x: isDesktopRewards ? -32 : 0, y: 18, opacity: 0 },
            {
              x: 0,
              y: 0,
              opacity: 1,
              clearProps: "transform",
              duration: 0.75,
              ease: "power3.out",
            },
          )
          .fromTo(
            ".gifts span",
            { y: 14, scale: 0.94, opacity: 0 },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              clearProps: "transform",
              stagger: 0.07,
              duration: 0.5,
              ease: "power3.out",
            },
            "-=0.45",
          )
          .fromTo(
            ".rewards .rcard",
            {
              x: isDesktopRewards ? 68 : 0,
              y: isDesktopRewards ? 18 : 28,
              rotate: isDesktopRewards ? 3 : 0,
              scale: 0.94,
              opacity: 0,
            },
            {
              x: 0,
              y: 0,
              rotate: 0,
              scale: 1,
              opacity: 1,
              clearProps: "transform",
              duration: 0.9,
              ease: "power3.out",
            },
            0.12,
          )
          .fromTo(
            ".rewards .eq span",
            { y: 10, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              stagger: 0.08,
              duration: 0.45,
              ease: "power2.out",
            },
            "-=0.55",
          )
          .fromTo(
            ".rewards .pbar i",
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.9,
              ease: "power3.out",
            },
            "-=0.45",
          );

        if (pointsValue) {
          const targetPoints = Number(pointsValue.getAttribute("data-target")) || 50;
          const counter = { value: 0 };
          gsap.to(counter, {
            value: targetPoints,
            duration: 1.05,
            ease: "power2.out",
            scrollTrigger: { trigger: rewards, start: "top 82%", once: true },
            onUpdate: () => {
              pointsValue.textContent = String(Math.round(counter.value));
            },
          });
        }

        if (isDesktopRewards) {
          gsap.fromTo(
            ".rewards-visual",
            { y: 26 },
            {
              y: -22,
              ease: "none",
              scrollTrigger: {
                trigger: rewards,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.8,
              },
            },
          );
        }
      }

      const cta = $(".fbox");
      if (cta) {
        gsap.timeline({
          scrollTrigger: { trigger: cta, start: "top 82%", once: true },
        })
          .fromTo(".fbox h2 span", {
            y: 15,
            opacity: 1,
          }, {
            y: 0,
            opacity: 1,
            immediateRender: false,
            stagger: 0.12,
            duration: 0.55,
            ease: "power4.out",
          })
          .fromTo(".fbox .cta-copy, .fbox .btn", {
            y: 15,
            opacity: 1,
          }, {
            y: 0,
            opacity: 1,
            immediateRender: false,
            stagger: 0.1,
            duration: 0.55,
            ease: "power3.out",
          }, "-=0.25");
      }

      if (slider) {
        const originals = $$(".slide", slider);
        clonedSlides = originals.map((slide) => {
          const clone = slide.cloneNode(true);
          clone.setAttribute("aria-hidden", "true");
          slider.append(clone);
          return clone;
        });
        let storyPaused = false;
        let storyLast = 0;
        let scrollSpeed = 2;
        let manualPauseUntil = 0;
        const animateStories = (time) => {
          if (
            !storyPaused &&
            time - storyLast > 16 &&
            time > manualPauseUntil
          ) {
            storyLast = time;
            slider.scrollLeft += scrollSpeed;
            const midpoint = slider.scrollWidth / 2;
            if (slider.scrollLeft >= midpoint) slider.scrollLeft -= midpoint;
          }
          storyFrame = window.requestAnimationFrame(animateStories);
        };
        const pauseStories = () => { storyPaused = true; };
        const resumeStories = () => { storyPaused = false; };
        // After any manual interaction, let the user read before autoplay resumes.
        const pauseForManual = (ms = 1200) => {
          manualPauseUntil = Date.now() + ms;
        };
        slider.classList.add("is-autoplaying");
        slider.addEventListener("mouseenter", pauseStories);
        slider.addEventListener("mouseleave", resumeStories);
        slider.addEventListener("focusin", pauseStories);
        slider.addEventListener("focusout", resumeStories);
        slider.addEventListener("touchstart", pauseStories, { passive: true });
        slider.addEventListener("touchend", () => {
          resumeStories();
          pauseForManual(2500);
        }, { passive: true });
        slider.addEventListener("pointerdown", () => {
          pauseForManual(1200);
        }, { passive: true });
        sliderListeners.push(() => {
          slider.removeEventListener("mouseenter", pauseStories);
          slider.removeEventListener("mouseleave", resumeStories);
          slider.removeEventListener("focusin", pauseStories);
          slider.removeEventListener("focusout", resumeStories);
          slider.removeEventListener("touchstart", pauseStories);
          slider.removeEventListener("touchend", resumeStories);
          slider.removeEventListener("pointerdown", pauseForManual);
          slider.classList.remove("is-autoplaying");
        });
        storyFrame = window.requestAnimationFrame(animateStories);
      }
      scheduleScrollRefresh();
      // Re-sync scroll triggers after bfcache restores or tab returns.
      window.addEventListener("pageshow", refreshOnLifecycle);
      document.addEventListener("visibilitychange", refreshOnLifecycle);
      window.addEventListener("load", scheduleScrollRefresh, { once: true });
      pageScope.querySelectorAll("img").forEach((image) => {
        if (!image.complete) {
          image.addEventListener("load", scheduleScrollRefresh, { once: true });
          image.addEventListener("error", scheduleScrollRefresh, { once: true });
          imageListeners.push(() => {
            image.removeEventListener("load", scheduleScrollRefresh);
            image.removeEventListener("error", scheduleScrollRefresh);
          });
        }
      });
      document.fonts?.ready.then(() => {
        if (isActive) scheduleScrollRefresh();
      });
      });
    }

    document.addEventListener("click", handleClick);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    updateActiveSection();

    return () => {
      isActive = false;
      if (wordTimer !== null) window.clearInterval(wordTimer);
      wordTimeline?.kill();
      if (storyFrame !== null) window.cancelAnimationFrame(storyFrame);
      if (refreshFrame !== null) window.cancelAnimationFrame(refreshFrame);
      previewListeners.forEach((removeListener) => removeListener());
      sliderListeners.forEach((removeListener) => removeListener());
      imageListeners.forEach((removeListener) => removeListener());
      clonedSlides.forEach((slide) => slide.remove());
      window.removeEventListener("load", scheduleScrollRefresh);
      window.removeEventListener("pageshow", refreshOnLifecycle);
      document.removeEventListener("visibilitychange", refreshOnLifecycle);
      context.revert();
      document.removeEventListener("click", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", updateActiveSection);
      observer?.disconnect();
      if (focusTimer !== null) window.clearTimeout(focusTimer);
    };
  }, []);

  return null;
}

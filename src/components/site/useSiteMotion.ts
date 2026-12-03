import { useEffect } from "react";

/**
 * Scroll animations shared by the public pages. Everything is visible in the server HTML;
 * motion is only added in the browser and skipped when the visitor asks for reduced motion.
 *
 * data-reveal="up" | "cards"  fade in on entry
 * data-parallax               slow drift of the images inside
 * data-scrub                  words light up as the block scrolls
 * data-hscroll                pinned horizontal card track (large screens)
 * data-gantt                  timeline whose cursor follows the scroll
 */
export function useSiteMotion() {
  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);
        const root = document.querySelector<HTMLElement>(".brand-v2");
        if (!root) return;
        const all = (selector: string, scope: ParentNode = root) =>
          Array.from(scope.querySelectorAll<HTMLElement>(selector));
        const below = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.9;
        const mm = gsap.matchMedia();

        mm.add("(prefers-reduced-motion: no-preference)", () => {
          const explicit = all("[data-reveal]");
          // Pages without markers still get a gentle entry on each section's content.
          const automatic = explicit.length
            ? []
            : all("section > div:first-child").filter((el) => !el.closest("header"));

          [...explicit, ...automatic].filter(below).forEach((el) => {
            const cards = el.dataset["reveal"] === "cards";
            gsap.from(cards ? Array.from(el.children) : el, {
              opacity: 0,
              y: 40,
              duration: 0.7,
              ease: "power2.out",
              stagger: cards ? 0.15 : 0,
              clearProps: "opacity,transform",
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            });
          });

          all("[data-parallax]").forEach((el) => {
            gsap.fromTo(
              all("img", el),
              { scale: 1.15, yPercent: -6 },
              {
                yPercent: 6,
                ease: "none",
                scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.9 },
              },
            );
          });

          all("[data-scrub]").forEach((el) => {
            gsap.fromTo(
              all("[data-word]", el),
              { opacity: 0.18 },
              {
                opacity: 1,
                ease: "none",
                stagger: 0.1,
                scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 45%", scrub: 0.6 },
              },
            );
          });
        });

        mm.add(
          "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)",
          () => {
            const undo: (() => void)[] = [];

            all("[data-hscroll]").forEach((section) => {
              const sticky = section.querySelector<HTMLElement>("[data-hscroll-sticky]");
              const view = section.querySelector<HTMLElement>("[data-hscroll-view]");
              const track = section.querySelector<HTMLElement>("[data-hscroll-track]");
              if (!sticky || !view || !track) return;
              const cards = Array.from(track.children) as HTMLElement[];
              const tabs = all("[data-hscroll-tab]", section);
              section.classList.add("is-pinned");
              // The track starts inside the view's side padding, so scroll past both sides of it.
              const distance = () => {
                const style = getComputedStyle(view);
                const padding = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
                return Math.max(0, track.offsetWidth + padding - view.clientWidth);
              };
              const size = () => {
                section.style.height = `${sticky.offsetHeight + distance()}px`;
              };
              const mark = (progress: number) => {
                const position = progress * (tabs.length - 1);
                tabs.forEach((tab, i) => {
                  tab.style.setProperty("--fill", String(gsap.utils.clamp(0, 1, position - i + 1)));
                  tab.toggleAttribute("data-active", Math.round(position) === i);
                });
              };
              size();
              mark(0);
              ScrollTrigger.addEventListener("refreshInit", size);
              const direction = () => (getComputedStyle(section).direction === "rtl" ? 1 : -1);
              const tween = gsap.to(track, {
                x: () => direction() * distance(),
                ease: "none",
                scrollTrigger: {
                  trigger: section,
                  start: "top 88px",
                  end: () => `+=${distance()}`,
                  scrub: 0.6,
                  invalidateOnRefresh: true,
                  onUpdate: (self) => mark(self.progress),
                },
              });
              const goTo = (index: number) => {
                const trigger = tween.scrollTrigger;
                if (!trigger) return;
                const ratio = index / Math.max(1, cards.length - 1);
                window.scrollTo({ top: trigger.start + ratio * distance(), behavior: "smooth" });
              };
              const onClick = tabs.map((tab, i) => {
                const handler = () => goTo(i);
                tab.addEventListener("click", handler);
                return () => tab.removeEventListener("click", handler);
              });
              // Keyboard users reach off-screen cards: bring the focused one into view.
              const onFocus = (event: FocusEvent) => {
                view.scrollLeft = 0;
                const index = cards.findIndex((card) => card.contains(event.target as Node));
                if (index >= 0 && (event.target as HTMLElement).matches(":focus-visible"))
                  goTo(index);
              };
              track.addEventListener("focusin", onFocus);
              undo.push(() => {
                ScrollTrigger.removeEventListener("refreshInit", size);
                onClick.forEach((remove) => remove());
                track.removeEventListener("focusin", onFocus);
                section.classList.remove("is-pinned");
                section.style.height = "";
              });
            });

            all("[data-gantt]").forEach((chart) => {
              const cursor = chart.querySelector<HTMLElement>("[data-gantt-now]");
              const bars = all("[data-gantt-bar]", chart);
              const steps = all("[data-gantt-step]", chart);
              chart.classList.add("is-live");
              const mark = (progress: number) => {
                if (cursor) cursor.style.insetInlineStart = `${progress * 100}%`;
                const active = Math.min(bars.length - 1, Math.floor(progress * bars.length));
                [bars, steps].forEach((list) =>
                  list.forEach((el, i) => el.toggleAttribute("data-active", i === active)),
                );
              };
              mark(0);
              ScrollTrigger.create({
                trigger: chart,
                start: "top 70%",
                end: "bottom 60%",
                scrub: true,
                onUpdate: (self) => mark(self.progress),
              });
              undo.push(() => chart.classList.remove("is-live"));
            });

            return () => undo.forEach((fn) => fn());
          },
        );

        const refresh = () => ScrollTrigger.refresh();
        window.addEventListener("load", refresh);
        // Forms, accordions and late images change the page height: re-measure triggers.
        let timer = 0;
        let height = root.offsetHeight;
        const observer = new ResizeObserver(() => {
          if (Math.abs(root.offsetHeight - height) < 4) return;
          height = root.offsetHeight;
          window.clearTimeout(timer);
          timer = window.setTimeout(refresh, 250);
        });
        observer.observe(root);

        cleanup = () => {
          window.removeEventListener("load", refresh);
          window.clearTimeout(timer);
          observer.disconnect();
          mm.revert();
        };
      },
    );

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);
}

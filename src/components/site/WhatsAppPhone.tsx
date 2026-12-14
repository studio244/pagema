import { useEffect, useRef } from "react";
import type { Lang } from "@/lib/i18n";
import poolPhoto from "@/assets/home-v2/opportunite-entretien-piscine-targa.webp";
import symbol from "@/assets/home-v2/pagema-symbole.webp";
import "./whatsapp-phone.css";

const COPY = {
  fr: {
    chat: "Page.ma · Opportunités",
    title: "Nouvelle opportunité",
    body: "Piscine — entretien mensuel · Targa, Marrakech · Budget indicatif : 800–1\u00a0200 MAD/mois",
    voice: "Note vocale IA",
    input: "Type a message",
  },
  ar: {
    chat: "Page.ma · فرص جديدة",
    title: "فرصة جديدة",
    body: "مسبح — صيانة شهرية · تاركة، مراكش · ميزانية تقديرية: 800–1200 درهم في الشهر",
    voice: "ملاحظة صوتية بالذكاء الاصطناعي",
    input: "اكتب رسالة",
  },
} as const;

/** Length of the voice note, in seconds; the animation plays it faster. */
const VOICE_SECONDS = 50;
/** Waveform bar heights, in % of the track. */
const BARS = [
  14, 14, 18, 26, 40, 30, 52, 78, 46, 62, 96, 70, 44, 58, 34, 22, 14, 18, 30, 48, 72, 54, 88, 60,
  38, 50, 28, 18, 14, 24, 42, 64, 90, 56, 36, 46, 26, 16, 20, 14,
];
/** Stacked slices that give the body its thickness when the phone turns. */
const SLICES = Array.from({ length: 12 }, (_, i) => i);

const clock = (seconds: number) => `0:${String(Math.round(seconds)).padStart(2, "0")}`;

/**
 * 3D phone showing an opportunity arriving on WhatsApp: the request, then its voice note
 * being played. The server HTML shows the finished conversation; the animation only runs in
 * the browser, while the phone is on screen, and not for visitors who prefer reduced motion.
 */
export function WhatsAppPhone({
  lang,
  label,
  side,
  className = "",
}: {
  lang: Lang;
  /** Text alternative for the whole illustration. */
  label: string;
  /** Column the phone stands in; it turns towards the text on the other side. */
  side: "start" | "end";
  className?: string;
}) {
  const copy = COPY[lang];
  const rootRef = useRef<HTMLDivElement>(null);
  const turn = (side === "end") === (lang === "fr") ? -18 : 18;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    void import("gsap").then(({ gsap }) => {
      if (cancelled) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);
        const time = root.querySelector<HTMLElement>(".wp-clock");
        const voice = { p: 0 };
        const showVoice = () => {
          root.style.setProperty("--wp-played", String(voice.p));
          const playing = voice.p > 0 && voice.p < 1;
          if (time) time.textContent = clock(playing ? voice.p * VOICE_SECONDS : VOICE_SECONDS);
          root.toggleAttribute("data-playing", playing);
        };
        const origin = lang === "ar" ? "100% 0%" : "0% 0%";
        const pop = { autoAlpha: 1, scale: 1, y: 0, duration: 0.55, ease: "back.out(1.5)" };

        const tl = gsap.timeline({ paused: true, repeat: -1, defaults: { ease: "power2.out" } });
        tl.set(q(".wp-msg"), { autoAlpha: 0, scale: 0.7, y: 24, transformOrigin: origin }, 0)
          .set(q(".wp-typing"), { autoAlpha: 0, scale: 0.6, transformOrigin: origin }, 0)
          .set(q(".wp-photo img"), { scale: 1.25, filter: "blur(10px)" }, 0)
          .set(q(".wp-line"), { autoAlpha: 0, y: 8 }, 0)
          .set(q(".wp-bar"), { scaleY: 0.1 }, 0)
          // The request arrives.
          .to(q(".wp-typing-1"), { autoAlpha: 1, scale: 1, duration: 0.3 }, 0.4)
          .to(q(".wp-typing-1"), { autoAlpha: 0, duration: 0.15 }, 1.7)
          .to(q(".wp-msg-1"), pop, 1.8)
          .to(
            q(".wp-buzz"),
            { keyframes: { x: [0, -3, 3, -3, 3, -1, 0] }, duration: 0.4, ease: "none" },
            1.85,
          )
          .to(q(".wp-photo img"), { scale: 1, filter: "blur(0px)", duration: 1.1 }, 1.95)
          .to(q(".wp-line"), { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.18 }, 2.2)
          .to(
            q(".wp-bell"),
            {
              keyframes: { rotation: [0, 22, -18, 14, -10, 5, 0] },
              duration: 0.9,
              ease: "none",
            },
            2.4,
          )
          // Then its voice note, which plays.
          .to(q(".wp-typing-2"), { autoAlpha: 1, scale: 1, duration: 0.3 }, 4)
          .to(q(".wp-typing-2"), { autoAlpha: 0, duration: 0.15 }, 5.1)
          .to(q(".wp-msg-2"), pop, 5.2)
          .to(q(".wp-bar"), { scaleY: 1, duration: 0.4, stagger: 0.012 }, 5.4)
          .to(q(".wp-play"), { keyframes: { scale: [1, 0.75, 1] }, duration: 0.35 }, 6.5)
          .to(voice, { p: 1, duration: 6, ease: "none", onUpdate: showVoice }, 6.7)
          .set(voice, { p: 0, onComplete: showVoice }, 12.8)
          .addLabel("hold", 12.9)
          .to(q(".wp-msg"), { autoAlpha: 0, y: -14, duration: 0.45, stagger: 0.06 }, 15.5)
          .to({}, { duration: 0.3 });

        // Already on screen: keep the finished conversation for a moment, then loop.
        const box = root.getBoundingClientRect();
        if (box.top < window.innerHeight && box.bottom > 0) {
          tl.seek("hold");
        } else {
          tl.seek(0.01);
        }
        showVoice();

        const float = gsap.to(q(".wp-float"), {
          y: -10,
          duration: 2.8,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          paused: true,
        });
        const observer = new IntersectionObserver(
          ([entry]) => {
            const visible = !!entry?.isIntersecting;
            tl.paused(!visible);
            float.paused(!visible);
            root.toggleAttribute("data-live", visible);
          },
          { threshold: 0.25 },
        );
        observer.observe(root);

        // The phone turns with the mouse, anywhere over its section.
        const area = root.closest("section") ?? root;
        const phone = q(".wp-phone")[0] as HTMLElement | undefined;
        const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
        let onMove: ((event: PointerEvent) => void) | undefined;
        let onLeave: (() => void) | undefined;
        if (phone && fine) {
          gsap.set(phone, { rotationX: 5, rotationY: turn });
          const tilt = { duration: 0.9, ease: "power3.out" };
          const toX = gsap.quickTo(phone, "rotationX", tilt);
          const toY = gsap.quickTo(phone, "rotationY", tilt);
          onMove = (event) => {
            const r = area.getBoundingClientRect();
            const x = (event.clientX - r.left) / r.width - 0.5;
            const y = (event.clientY - r.top) / r.height - 0.5;
            toY(turn + x * 26);
            toX(5 - y * 16);
          };
          onLeave = () => {
            toX(5);
            toY(turn);
          };
          area.addEventListener("pointermove", onMove);
          area.addEventListener("pointerleave", onLeave);
        }

        return () => {
          observer.disconnect();
          if (onMove) area.removeEventListener("pointermove", onMove);
          if (onLeave) area.removeEventListener("pointerleave", onLeave);
          root.removeAttribute("data-live");
          voice.p = 0;
          showVoice();
        };
      });
      cleanup = () => mm.revert();
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [lang, turn]);

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={label}
      className={`wp ${className}`}
      style={{ "--wp-turn": `${turn}deg` } as React.CSSProperties}
    >
      <div className="wp-stage" aria-hidden="true">
        <div className="wp-shadow" />
        <div className="wp-float">
          <div className="wp-buzz">
            <div className="wp-phone">
              {SLICES.map((i) => (
                <span
                  key={i}
                  className="wp-slice"
                  style={{ transform: `translateZ(${-0.09 * (i + 1)}em)` }}
                />
              ))}
              <span className="wp-key wp-key-power" />
              <span className="wp-key wp-key-up" />
              <span className="wp-key wp-key-down" />
              <div className="wp-body">
                <div className="wp-screen">
                  <div className="wp-status" dir="ltr">
                    <span>1:42</span>
                    <span className="wp-camera" />
                    <span className="wp-status-icons">
                      <Icon d="M2 22h20V2z" />
                      <Icon d="M16 4h-2V2h-4v2H8a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1z" />
                    </span>
                  </div>
                  <div className="wp-head">
                    <Icon
                      className="wp-back"
                      d="M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z"
                    />
                    <span className="wp-avatar">
                      <img src={symbol} alt="" width={102} height={120} />
                    </span>
                    <span className="wp-name">{copy.chat}</span>
                    <svg viewBox="0 0 24 24" className="wp-verified">
                      <path
                        fill="#1d9bf0"
                        d="m12 1 2.9 2.2 3.6-.2 1 3.5 3 2-1.2 3.5 1.2 3.5-3 2-1 3.5-3.6-.2L12 23l-2.9-2.2-3.6.2-1-3.5-3-2L2.7 12 1.5 8.5l3-2 1-3.5 3.6.2z"
                      />
                      <path fill="#fff" d="m10.5 16.2-3.7-3.7 1.4-1.4 2.3 2.3 5.3-5.3 1.4 1.4z" />
                    </svg>
                    <Icon
                      className="wp-call"
                      d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02z"
                    />
                    <Icon d="M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" />
                  </div>

                  <div className="wp-chat">
                    <div className="wp-slot">
                      <Typing className="wp-typing-1" />
                      <div className="wp-bubble wp-msg wp-msg-1">
                        <div className="wp-photo">
                          <img src={poolPhoto} alt="" width={800} height={415} />
                        </div>
                        <p className="wp-line">
                          <span className="wp-bell">🔔</span> {copy.title}
                        </p>
                        <p className="wp-line wp-text">{copy.body}</p>
                        <p className="wp-line wp-time" dir="ltr">
                          11.14 AM
                        </p>
                      </div>
                    </div>
                    <div className="wp-slot">
                      <Typing className="wp-typing-2" />
                      <div className="wp-bubble wp-msg wp-msg-2">
                        <p className="wp-voice-title">{copy.voice}</p>
                        <div className="wp-voice" dir="ltr">
                          <span className="wp-play">
                            <Icon className="wp-icon-play" d="M7 4v16l13-8z" />
                            <Icon className="wp-icon-pause" d="M6 4h4v16H6zm8 0h4v16h-4z" />
                          </span>
                          <div className="wp-track">
                            <Wave />
                            <Wave played />
                            <span className="wp-knob" />
                          </div>
                          <span className="wp-mic">
                            <MicIcon />
                          </span>
                          <span className="wp-clock">{clock(VOICE_SECONDS)}</span>
                          <span className="wp-voice-time">11.14 AM</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="wp-foot">
                    <div className="wp-input">
                      <Icon d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zM8.5 11a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm7 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM12 17.5c2.3 0 4.3-1.5 5.1-3.5H6.9c.8 2 2.8 3.5 5.1 3.5z" />
                      <span>{copy.input}</span>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      >
                        <path d="m20 11-8.5 8.5a5 5 0 0 1-7-7L13 4a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.6 1.6 0 0 1-2.3-2.3l7.7-7.7" />
                      </svg>
                      <Icon d="M9 3 7.2 5H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3zm3 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-2a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
                    </div>
                    <span className="wp-send">
                      <MicIcon />
                    </span>
                  </div>
                </div>
                <span className="wp-glare" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d={d} />
    </svg>
  );
}

function MicIcon() {
  return (
    <Icon d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11z" />
  );
}

function Typing({ className }: { className: string }) {
  return (
    <span className={`wp-bubble wp-typing ${className}`}>
      <i />
      <i />
      <i />
    </span>
  );
}

function Wave({ played = false }: { played?: boolean }) {
  return (
    <span className={`wp-wave ${played ? "wp-wave-played" : ""}`}>
      {BARS.map((height, i) => (
        <span key={i} className="wp-bar" style={{ height: `${height}%` }} />
      ))}
    </span>
  );
}

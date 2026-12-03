import { Facebook, Instagram, Linkedin } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { trackSocialClick } from "@/lib/social-tracking";
import { BrandMark, Reveal } from "@/components/brand";
import logoAsset from "@/assets/pagema-logo-white.png";
import { footerGroups, siteCopy } from "./nav";

const SOCIALS = [
  {
    name: "facebook",
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61594526347174",
    Icon: Facebook,
  },
  {
    name: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/page.ma01/",
    Icon: Instagram,
  },
  {
    name: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/showcase/page-ma/",
    Icon: Linkedin,
  },
] as const;

/** Footer shared by the public pages: brand block, then Page.ma / Services / Professionnels / Informations. */
export function SiteFooter({
  lang,
  page,
}: {
  lang: Lang;
  /** Page name sent with social-link clicks (Google Analytics). */
  page: string;
}) {
  const c = siteCopy(lang).footer;
  return (
    <footer className="av-footer">
      <Reveal className="mx-auto max-w-[1320px] px-5 pt-14 pb-6 sm:px-8 lg:px-12 lg:pt-16">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)] lg:gap-10">
          <div className="sm:col-span-2 lg:col-span-1 lg:pe-4">
            <img src={logoAsset} alt="Page.ma" className="h-9 w-auto" dir="ltr" />
            <p className="mt-6 max-w-prose leading-relaxed text-white/80 text-pretty">{c.about}</p>
            <div className="mt-6 flex items-center gap-3">
              {SOCIALS.map(({ name, label, href, Icon }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackSocialClick(name, page)}
                  aria-label={`${c.on} ${label}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#184646] transition-all duration-200 hover:-translate-y-0.5 hover:bg-terra motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <Icon size={18} strokeWidth={2} />
                </a>
              ))}
            </div>
          </div>

          {footerGroups(lang).map((group) => (
            <nav key={group.id} aria-label={group.label}>
              <h2 className="flex items-center gap-2 !font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-terra">
                <BrandMark className="h-3 w-auto shrink-0" />
                <span>{group.label}</span>
              </h2>
              <ul className="mt-6 space-y-3">
                {group.links.map((link) => {
                  const external = link.href.startsWith("https://");
                  return (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                        className="inline-flex items-center text-sm leading-snug text-white/85 transition-colors duration-200 hover:text-terra motion-reduce:transition-none"
                      >
                        {link.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-white/65">
            © 2026 PAGE.MA ·
          </span>
          <span className="flex items-center gap-4 font-mono text-[11px] font-semibold uppercase tracking-wide text-white/65">
            <span>{c.legal}</span>
            <span>
              Powered by{" "}
              <a
                href="https://hoverswitch.net/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-terra underline decoration-terra/50 underline-offset-2 transition-colors duration-200 hover:text-white motion-reduce:transition-none"
              >
                HoverSwitch
              </a>
            </span>
          </span>
        </div>
      </Reveal>

      {/* Decorative: the lower half is cut off by the bottom of the footer. */}
      <p aria-hidden="true" className="av-wordmark" dir="ltr">
        page.ma
      </p>
    </footer>
  );
}

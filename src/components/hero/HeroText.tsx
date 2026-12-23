import clsx from "clsx";
import type { ReactNode } from "react";
import { ArrowDown, ArrowUpRight, FileText, Globe, Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { Button } from "@/components/ui/Button";
import type { SiteView } from "@/data/view";

const HERO_REVEAL_SCRIPT =
  "try{var d=document.documentElement,h=document.getElementById('hero-title');if(h&&d.getAttribute('data-js')==='pending'){var done=false,go=function(){if(!done){done=true;d.setAttribute('data-js','ready')}};setTimeout(go,450);var f=getComputedStyle(h).fontFamily.split(',')[0];(document.fonts&&document.fonts.load?document.fonts.load('800 1em '+f):Promise.resolve()).then(go,go)}}catch(e){}";

const PILL = "label-mono inline-flex min-h-11 max-w-full items-center gap-2 rounded-3xl border border-line px-3.5 py-1.5 text-text/90";

/**
 * The hero's words (server-rendered; the H1 is the LCP element). Its own component so the in-page editor can swap it for
 * the draft while the 3D tower beside it keeps running; `action` is the editor's button.
 */
export function HeroText({ view, action }: { view: SiteView; action?: ReactNode }) {
  const { profile, links } = view;
  const { latest } = profile;
  const profiles = [
    { href: links.github.href, label: "GitHub profile", Icon: GithubIcon },
    { href: links.linkedin.href, label: "LinkedIn profile", Icon: LinkedinIcon },
    { href: links.site.href, label: `Personal site (${links.site.label})`, Icon: Globe },
  ];
  // "Now" is dropped on the narrowest phones; "Latest" never is: without it a past role would read as the current one
  const pill = (
    <>
      <span className={clsx("size-1.5 shrink-0 rounded-full", latest.current ? "bg-mint" : "bg-muted")} aria-hidden="true" />
      <span className={clsx("shrink-0 text-muted", latest.current && "hidden xs:inline")}>{latest.label}</span>
      <span className="wrap-anywhere min-w-0">
        {latest.role} @ {latest.company}
      </span>
    </>
  );
  return (
    <div data-hero-text className="relative mt-4 flex min-w-0 flex-1 flex-col justify-center lg:order-1 lg:col-span-7 lg:mt-0">
      <p className="label-mono wrap-anywhere text-muted" data-hero-secondary>
        {profile.eyebrow}
      </p>
      <h1 id="hero-title" className="font-display text-hero mt-4 font-extrabold text-text">
        <span className="hero-line">
          <span>{profile.firstName}</span>
        </span>
        <span className="hero-line">
          <span>{profile.lastName}</span>
        </span>
      </h1>
      {/* Runs as soon as the <h1> is parsed: reveal once its display font is loaded (450 ms cap). Not in the editor's
          preview: the headline is up by then, and React does not run scripts it renders in the browser. */}
      {action ? <div className="mt-4">{action}</div> : <script dangerouslySetInnerHTML={{ __html: HERO_REVEAL_SCRIPT }} />}
      <p className="text-step-0 md:text-step-1 wrap-anywhere mt-6 max-w-[42ch] text-muted" data-hero-secondary>
        {profile.hook}
      </p>

      <div className="mt-8 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center" data-hero-secondary>
        <Button href="#projects" size="lg" icon={<ArrowDown />}>
          See projects
        </Button>
        <Button href={`mailto:${profile.email}`} variant="outline" size="lg" icon={<Mail />} iconPosition="left">
          Email me
        </Button>
        <Button href={profile.resumePdf} variant="ghost" size="lg" icon={<FileText />} iconPosition="left" target="_blank" rel="noopener noreferrer">
          Résumé (PDF)
        </Button>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3" data-hero-secondary>
        {latest.href ? (
          <a href={latest.href} target="_blank" rel="noopener noreferrer" className={`pressable ${PILL} hover:border-mint/50`}>
            {pill}
            <ArrowUpRight size={14} className="shrink-0" aria-hidden="true" />
          </a>
        ) : (
          <p className={PILL}>{pill}</p>
        )}
        <ul className="flex items-center" aria-label="Profiles">
          {profiles.map(({ href, label, Icon }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="pressable flex size-11 items-center justify-center rounded-full text-muted hover:text-text"
              >
                <Icon size={20} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X, Sparkles } from "lucide-react";
import { useExperience } from "@/components/experience-settings";
import {
  MotionNavigationMenu,
  MotionNavigationMenuList,
  MotionNavigationMenuItem,
  MotionNavigationMenuLink,
} from "@/components/unlumen-ui/motion-navigation-menu";
const links = [
  ["Work", "projects"],
  ["About", "about"],
  ["Toolkit", "skills"],
  ["Contact", "connect"],
];
export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { reduced, toggle } = useExperience();
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  const href = (id: string) => (pathname === "/" ? `#${id}` : `/#${id}`);
  return (
    <header className="site-header">
      <Link href="/" className="identity" aria-label="Muhammad Ibrahim, home">
        <span className="identity-symbol">
          i<span>.</span>
        </span>
        <span>
          Muhammad
          <br />
          Ibrahim
        </span>
      </Link>
      <div className="desktop-nav">
        <MotionNavigationMenu
          aria-label="Main navigation"
          className="glass-nav"
          viewport={false}
        >
          <MotionNavigationMenuList highlightClassName="nav-highlight">
            {links.map(([label, id]) => (
              <MotionNavigationMenuItem key={id}>
                <MotionNavigationMenuLink href={href(id)} className="nav-link">
                  {label}
                </MotionNavigationMenuLink>
              </MotionNavigationMenuItem>
            ))}
          </MotionNavigationMenuList>
        </MotionNavigationMenu>
      </div>
      <div className="header-actions">
        <button
          className="effects-toggle"
          onClick={toggle}
          aria-pressed={!reduced}
          aria-label={
            reduced ? "Enable motion effects" : "Reduce motion effects"
          }
          title="Toggle motion effects"
        >
          <Sparkles size={15} />
          <span>FX {reduced ? "off" : "on"}</span>
        </button>
        <a
          href="/Muhammad_Ibrahim_resume.pdf"
          className="resume-link"
          download="Muhammad_Ibrahim-resume.pdf"
        >
          Resume <ArrowUpRight size={15} />
        </a>
        <button
          className="menu-toggle"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? "Close navigation" : "Open navigation"}
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
      {open && (
        <nav
          id="mobile-navigation"
          className="mobile-navigation"
          aria-label="Mobile navigation"
        >
          {links.map(([label, id]) => (
            <a key={id} href={href(id)} onClick={() => setOpen(false)}>
              {label}
              <ArrowUpRight size={20} />
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}

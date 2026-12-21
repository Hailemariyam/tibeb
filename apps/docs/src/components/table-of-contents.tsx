import { cn } from "@tibeb-ui/utils";
import { useEffect, useState, type MouseEvent } from "react";
import { href } from "../router.js";

interface Heading {
  id: string;
  title: string;
}

function readSection(): string | null {
  const query = window.location.hash.split("?")[1] ?? "";
  return new URLSearchParams(query).get("section");
}

function scrollToSection(id: string, smooth: boolean) {
  const target = document.getElementById(id);
  if (!target) return false;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: smooth && !reduceMotion ? "smooth" : "auto", block: "start" });
  // Headings are not focusable by default; make this one focusable so keyboard users land on it.
  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
  return true;
}

/**
 * "On this page": the page's section headings (`h2[data-toc]`), found as the lazily loaded page
 * renders, with the section currently in view highlighted. Links carry `?section=` so they can be
 * shared or opened in a new tab; the hash itself holds the route.
 */
export function TableOfContents({ path }: { path: string }) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const main = document.getElementById("main");
    if (!main) return;
    let pendingSection = readSection();
    const collect = () => {
      const found = [...main.querySelectorAll<HTMLElement>("h2[data-toc][id]")].map((element) => ({
        id: element.id,
        title: element.textContent ?? "",
      }));
      setHeadings((current) =>
        current.length === found.length && current.every((item, i) => item.id === found[i]?.id)
          ? current
          : found,
      );
      if (pendingSection && scrollToSection(pendingSection, false)) pendingSection = null;
    };
    collect();
    const observer = new MutationObserver(collect);
    observer.observe(main, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [path]);

  useEffect(() => {
    if (headings.length === 0) return;
    // The active section is the last heading that has scrolled past the top band of the page,
    // or the first one before any has.
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      let current = headings[0]?.id ?? null;
      for (const heading of headings) {
        const element = document.getElementById(heading.id);
        if (element && element.getBoundingClientRect().top <= line) current = heading.id;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [headings]);

  if (headings.length < 2) return null;

  const onSelect = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    window.history.replaceState(null, "", `${href(path)}?section=${id}`);
    scrollToSection(id, true);
    setActive(id);
  };

  return (
    <nav aria-labelledby="toc-heading" className="space-y-2.5">
      <p id="toc-heading" className="text-xs font-medium text-muted-foreground">
        On this page
      </p>
      <ul className="space-y-0.5 border-s">
        {headings.map((heading) => (
          <li key={heading.id}>
            <a
              href={`${href(path)}?section=${heading.id}`}
              aria-current={active === heading.id ? "location" : undefined}
              onClick={(event) => onSelect(event, heading.id)}
              className={cn(
                "-ms-px block border-s border-transparent py-1 ps-3 text-[0.8125rem] leading-snug text-muted-foreground transition-colors hover:text-foreground",
                "rounded-e-sm outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
                active === heading.id && "border-foreground font-medium text-foreground",
              )}
            >
              {heading.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

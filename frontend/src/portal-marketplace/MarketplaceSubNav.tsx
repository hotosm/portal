import { useEffect, useRef, useState } from "react";
import Button from "../components/shared/Button";
import { m } from "../paraglide/messages";

// Sticky sub-nav height (61px: 43px item + 2 × 8px padding + 2 × 1px border) + 1px
const ACTIVE_OFFSET = 62;

export default function MarketplaceSubNav() {
  const items = [
    {
      id: "verified-mappers",
      label: m.marketplace_subnav_verified_mappers(),
      shortLabel: m.marketplace_subnav_verified_mappers_short(),
    },
    {
      id: "how-it-works",
      label: m.marketplace_subnav_how_it_works(),
      shortLabel: m.marketplace_subnav_how_it_works_short(),
    },
    {
      id: "faq",
      label: m.marketplace_subnav_faq(),
      shortLabel: m.marketplace_subnav_faq_short(),
    },
  ];
  const [activeId, setActiveId] = useState<string | null>(null);
  const ids = items.map((item) => item.id).join(",");
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sectionIds = ids.split(",");
    let frame = 0;

    function updateActive() {
      frame = 0;
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 1;
      if (atBottom) {
        setActiveId(sectionIds[sectionIds.length - 1] ?? null);
        return;
      }
      let current: string | null = null;
      for (const id of sectionIds) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= ACTIVE_OFFSET) current = id;
      }
      setActiveId(current);
    }

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(updateActive);
    }

    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ids]);

  // On narrow screens the nav scrolls horizontally: keep the active item in
  // view by scrolling only the nav (scrollIntoView would move the page too).
  useEffect(() => {
    const nav = navRef.current;
    const item = nav?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!nav || !item) return;
    const itemLeft = item.offsetLeft;
    const itemRight = itemLeft + item.offsetWidth;
    if (itemLeft >= nav.scrollLeft && itemRight <= nav.scrollLeft + nav.clientWidth) {
      return;
    }
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    nav.scrollTo({
      left: itemLeft - (nav.clientWidth - item.offsetWidth) / 2,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [activeId]);

  return (
    <nav
      ref={navRef}
      className="sticky top-0 z-10 flex w-full items-center [justify-content:safe_center] gap-0 overflow-x-auto bg-white py-xs border-y border-solid border-[var(--hot-color-neutral-50)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:gap-2xl md:overflow-visible"
      aria-label="Marketplace sections"
    >
      {items.map((item) => (
        <Button
          key={item.id}
          variant="neutral"
          appearance="plain"
          href={`#${item.id}`}
          aria-current={item.id === activeId ? "location" : undefined}
          className={`shrink-0 [&::part(button)]:h-[43px] max-md:[&::part(button)]:px-3 [&::part(label)]:whitespace-nowrap [&::part(label)]:font-sans [&::part(label)]:text-base [&::part(label)]:text-hot-neutral-950 ${
            item.id === activeId
              ? "font-bold [&::part(label)]:font-bold"
              : "[&::part(label)]:font-medium"
          }`}
        >
          <span className="md:hidden">{item.shortLabel}</span>
          <span className="hidden md:inline">{item.label}</span>
        </Button>
      ))}
    </nav>
  );
}

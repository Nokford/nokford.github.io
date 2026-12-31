"use client";
import { useEffect } from "react";

/* Text below the first screen fades in and rises as it is scrolled to.
   Without JavaScript, or when the reader asks for reduced motion, nothing
   is hidden. */
export default function Reveal({ select }: { select: string }) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add("in");
            seen.unobserve(e.target);
          }
      },
    );
    document.querySelectorAll<HTMLElement>(select).forEach((el) => {
      // What is already on screen stays as it is: hiding it would flash.
      if (el.getBoundingClientRect().top < innerHeight) return;
      const before = [...el.parentElement!.children].indexOf(el);
      el.style.transitionDelay = before * 90 + "ms";
      el.classList.add("reveal");
      seen.observe(el);
    });
    return () => seen.disconnect();
  }, [select]);
  return null;
}

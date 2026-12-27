import { useEffect, type RefObject } from "react";

export async function pressBookingOption(target: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    const { animate, utils } = await import("animejs");
    if (!target.isConnected || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    utils.remove(target);
    animate(target, { scale: [0.97, 1], duration: 180, ease: "outQuad", onComplete: () => { target.style.removeProperty("transform"); } });
  } catch { /* Selection remains usable if the optional motion cannot load. */ }
}

export function useBracketMotion(ref: RefObject<HTMLDivElement | null>, format: string, round: string) {
  useEffect(() => {
    const root = ref.current;
    if (!root || format !== "elim") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wide = window.matchMedia("(min-width: 768px)");
    const svgElement = root.querySelector<SVGSVGElement>(".bracket-connectors");
    if (!svgElement) return;
    let disposed = false;
    let entered = false;
    let anime: typeof import("animejs") | undefined;
    const animations: { revert(): unknown }[] = [];
    const pairs = () => Array.from(root.querySelectorAll<HTMLElement>(".pair"));
    function clearMotion() {
      animations.splice(0).forEach(animation => animation.revert());
      pairs().forEach(pair => { pair.style.removeProperty("opacity"); pair.style.removeProperty("transform"); });
    }
    function drawLines(draw = false) {
      if (!svgElement) return;
      svgElement.replaceChildren();
      if (!wide.matches) return;
      const box = root!.getBoundingClientRect();
      svgElement.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
      for (const [from, to] of [["quarters", "semis"], ["semis", "final"]]) {
        const sources = Array.from(root!.querySelectorAll<HTMLElement>(`.${from} .pair`));
        const destinations = Array.from(root!.querySelectorAll<HTMLElement>(`.${to} .pair`));
        sources.forEach((source, i) => {
          const dest = destinations[Math.floor(i / 2)];
          if (!dest) return;
          const a = source.getBoundingClientRect(), b = dest.getBoundingClientRect();
          const x1 = a.right - box.left, y1 = a.top + a.height / 2 - box.top;
          const x2 = b.left - box.left, y2 = b.top + b.height / 2 - box.top;
          const mid = (x1 + x2) / 2;
          const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("d", `M ${x1} ${y1} H ${mid} V ${y2} H ${x2}`);
          svgElement.append(path);
        });
      }
      if (draw && anime && !reduced.matches) {
        animations.push(anime.animate(anime.svg.createDrawable(svgElement.querySelectorAll("path")), {
          draw: ["0 0", "0 1"], duration: 450, delay: anime.stagger(70), ease: "outQuad",
        }));
      }
    }
    const observer = new IntersectionObserver(async entries => {
      if (entered || !entries.some(entry => entry.isIntersecting)) return;
      entered = true;
      observer.disconnect();
      if (reduced.matches) return;
      try {
        anime = await import("animejs");
        if (disposed || reduced.matches) return;
        drawLines(true);
        animations.push(anime.animate(pairs().filter(pair => pair.getClientRects().length > 0), {
          opacity: [0, 1], translateY: [12, 0], delay: anime.stagger(65), duration: 350, ease: "outQuad",
          onComplete: () => { if (!disposed) { pairs().forEach(pair => { pair.style.removeProperty("opacity"); pair.style.removeProperty("transform"); }); } },
        }));
        root.dataset["motion"] = "entered";
      } catch { clearMotion(); }
    }, { threshold: 0.15 });
    const resize = () => { clearMotion(); drawLines(); };
    const preference = () => { clearMotion(); drawLines(); };
    drawLines();
    observer.observe(root);
    const resizer = new ResizeObserver(resize);
    resizer.observe(root);
    window.addEventListener("resize", resize);
    reduced.addEventListener("change", preference);
    return () => {
      disposed = true; observer.disconnect(); resizer.disconnect(); clearMotion();
      window.removeEventListener("resize", resize); reduced.removeEventListener("change", preference);
    };
  }, [ref, format, round]);
}

import { useState, useEffect } from "react";

interface ScrollData {
  y: number;
  x: number;
  direction: "up" | "down";
  progress: number;
}

export function useScroll(): ScrollData {
  const [scrollData, setScrollData] = useState<ScrollData>({
    y: 0,
    x: 0,
    direction: "down",
    progress: 0,
  });

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const scrollX = window.scrollX;
      const direction = scrollY > lastScrollY ? "down" : "up";

      const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = documentHeight > 0 ? (scrollY / documentHeight) * 100 : 0;

      setScrollData({
        y: scrollY,
        x: scrollX,
        direction,
        progress,
      });

      lastScrollY = scrollY > 0 ? scrollY : 0;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return scrollData;
}

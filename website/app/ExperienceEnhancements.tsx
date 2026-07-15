"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

function StudentGalleryTools() {
  function move(direction: number) {
    const strip = document.querySelector<HTMLElement>(".student-strip");
    const card = strip?.querySelector<HTMLElement>("figure");
    strip?.scrollBy({ left: direction * ((card?.offsetWidth ?? 320) + 16), behavior: "smooth" });
  }
  return <div className="student-gallery-tools"><button className="submission-button" type="button" onClick={() => window.dispatchEvent(new CustomEvent("open-consult"))}>我要投稿 ↗</button><div className="student-gallery-nav"><button type="button" onClick={() => move(-1)} aria-label="上一张学生投稿">←</button><span>可左右滑动</span><button type="button" onClick={() => move(1)} aria-label="下一张学生投稿">→</button></div></div>;
}

export function ExperienceEnhancements() {
  const [galleryTarget, setGalleryTarget] = useState<Element | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setGalleryTarget(document.querySelector(".student-gallery-head"));
    });
    const strip = document.querySelector<HTMLElement>(".student-strip");
    if (!strip) return () => window.cancelAnimationFrame(frame);
    const timer = window.setInterval(() => {
      const card = strip.querySelector<HTMLElement>("figure");
      const step = (card?.offsetWidth ?? 320) + 16;
      const atEnd = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - step / 2;
      strip.scrollTo({ left: atEnd ? 0 : strip.scrollLeft + step, behavior: "smooth" });
    }, 5600);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearInterval(timer);
    };
  }, []);

  return <>{galleryTarget && createPortal(<StudentGalleryTools />, galleryTarget)}</>;
}

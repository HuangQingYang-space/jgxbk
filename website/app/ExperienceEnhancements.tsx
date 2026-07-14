"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

type MapMode = "core" | "learning" | "service";

const mapModes: { id: MapMode; label: string; note: string }[] = [
  { id: "core", label: "核心导览", note: "教学主轴、运动场与三个校门" },
  { id: "learning", label: "教学楼", note: "只保留主要教学建筑" },
  { id: "service", label: "场馆与食堂", note: "图书馆、体育场、活动中心与食堂" },
];

const mapPoints: Record<MapMode, { label: string; className: string; kind: string }[]> = {
  core: [
    { label: "主校门", className: "point-main-gate", kind: "gate" },
    { label: "主楼群", className: "point-main", kind: "learning" },
    { label: "公共教学楼", className: "point-public", kind: "learning" },
    { label: "运动场", className: "point-field", kind: "sport" },
    { label: "北校门", className: "point-north-gate", kind: "gate" },
    { label: "南校门", className: "point-south-gate", kind: "gate" },
  ],
  learning: [
    { label: "主楼群 1—5 号楼", className: "point-main", kind: "learning" },
    { label: "人文大楼", className: "point-humanities", kind: "learning" },
    { label: "经管大楼", className: "point-business", kind: "learning" },
    { label: "理工大楼", className: "point-science", kind: "learning" },
    { label: "生化大楼", className: "point-biochem", kind: "learning" },
    { label: "公共教学楼 1 号楼", className: "point-public", kind: "learning" },
  ],
  service: [
    { label: "图书馆", className: "point-library", kind: "venue" },
    { label: "学生活动中心", className: "point-activity", kind: "venue" },
    { label: "室内体育场", className: "point-gym", kind: "sport" },
    { label: "北区食堂", className: "point-north-food", kind: "food" },
    { label: "中区食堂", className: "point-mid-food", kind: "food" },
    { label: "南区食堂", className: "point-south-food", kind: "food" },
  ],
};

function SimplifiedCampusMap() {
  const [mode, setMode] = useState<MapMode>("core");
  const current = mapModes.find((item) => item.id === mode) ?? mapModes[0];
  return <div className="refined-map-grid">
    <div className="refined-map-panel">
      <div className="refined-map-tabs" aria-label="校园地图分类">{mapModes.map((item) => <button type="button" key={item.id} className={mode === item.id ? "active" : ""} onClick={() => setMode(item.id)}><strong>{item.label}</strong><small>{item.note}</small></button>)}</div>
      <div className={`refined-map-visual map-${mode}`} aria-label={`${current.label}简略图`}>
        <div className="map-water" />
        <div className="map-road road-one" /><div className="map-road road-two" /><div className="map-road road-three" />
        {mapPoints[mode].map((point) => <span key={point.label} className={`map-point ${point.className}`} data-kind={point.kind}><i /><b>{point.label}</b></span>)}
        <em>抽象方向图 · 不替代实时导航</em>
      </div>
    </div>
    <div className="refined-map-copy">
      <p className="kicker">VERIFIED CAMPUS MAP</p>
      <h2>学生版地图</h2>
      <p className="map-principle">准确比好看更重要</p>
      <p>地点名称依据学校官方平面图整理。为了让新生快速理解方向，先提供“核心导览、教学楼、场馆与食堂”三张简略图；不显示宿舍区，也不把抽象位置当作实时导航。</p>
      <ol><li><span>01</span>以官方地点清单建立分类</li><li><span>02</span>根据现有底图整理相对方向</li><li><span>03</span>实地核验后标注更新时间</li></ol>
      <a href="https://www.xujc.com/info/kx4yyd4o.html" target="_blank" rel="noreferrer">查看学校官方平面图 ↗</a>
    </div>
  </div>;
}

function StudentGalleryTools() {
  function move(direction: number) {
    const strip = document.querySelector<HTMLElement>(".student-strip");
    const card = strip?.querySelector<HTMLElement>("figure");
    strip?.scrollBy({ left: direction * ((card?.offsetWidth ?? 320) + 16), behavior: "smooth" });
  }
  return <div className="student-gallery-tools"><button className="submission-button" type="button" onClick={() => window.dispatchEvent(new CustomEvent("open-consult"))}>我要投稿 ↗</button><div className="student-gallery-nav"><button type="button" onClick={() => move(-1)} aria-label="上一张学生投稿">←</button><span>可左右滑动</span><button type="button" onClick={() => move(1)} aria-label="下一张学生投稿">→</button></div></div>;
}

export function ExperienceEnhancements() {
  const [mapTarget, setMapTarget] = useState<Element | null>(null);
  const [galleryTarget, setGalleryTarget] = useState<Element | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setMapTarget(document.querySelector(".map-section"));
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

  return <>{mapTarget && createPortal(<SimplifiedCampusMap />, mapTarget)}{galleryTarget && createPortal(<StudentGalleryTools />, galleryTarget)}</>;
}

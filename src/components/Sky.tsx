import { motion, useMotionTemplate, useTransform, type MotionValue } from "motion/react";
import { hash } from "../lib/time";

// Các mốc pha: bình minh → ban ngày → hoàng hôn → chạng vạng → đêm
const STOPS = [0, 0.3, 0.55, 0.78, 1];
const TOP = ["#2a1f5c", "#4b8fd0", "#b4504a", "#251c50", "#060a1b"];
const BOTTOM = ["#ee8d6c", "#f7e4c2", "#f5b267", "#97507a", "#131a3d"];
const HILL_BACK = ["#4b3a6e", "#6f9a8a", "#7a3f48", "#2c2150", "#0d1330"];
const HILL_FRONT = ["#2e2350", "#3f6b5c", "#4a2433", "#1a1438", "#070b1f"];

const STARS = Array.from({ length: 110 }, (_, i) => {
  const h = hash(`star-${i}`);
  return { x: (h % 1000) / 10, y: ((h >>> 10) % 650) / 10, s: 1 + ((h >>> 20) % 3) * 0.6, d: ((h >>> 4) % 50) / 10 };
});

export function Sky({ phase }: { phase: MotionValue<number> }) {
  const top = useTransform(phase, STOPS, TOP);
  const bottom = useTransform(phase, STOPS, BOTTOM);
  const background = useMotionTemplate`linear-gradient(180deg, ${top} 0%, ${bottom} 100%)`;

  // Mặt trời đi theo cung parabol từ trái sang phải trong khoảng pha 0 → 0.75
  const sunLeft = useTransform(phase, [0, 0.75], ["6vw", "86vw"]);
  const sunTop = useTransform(phase, (p) => `${68 - Math.sin(Math.min(p / 0.75, 1) * Math.PI) * 52}vh`);
  const sunOpacity = useTransform(phase, [0, 0.06, 0.68, 0.8], [0.4, 1, 1, 0]);
  const sunColor = useTransform(phase, [0, 0.3, 0.6], ["#ffb48c", "#fff1c1", "#ff9457"]);
  const moonOpacity = useTransform(phase, [0.74, 0.92], [0, 1]);
  const moonTop = useTransform(phase, [0.74, 1], ["40vh", "14vh"]);
  const starOpacity = useTransform(phase, [0.62, 0.9], [0, 1]);
  const cloudOpacity = useTransform(phase, [0, 0.2, 0.6, 0.85], [0.35, 0.8, 0.5, 0.08]);
  const hillBack = useTransform(phase, STOPS, HILL_BACK);
  const hillFront = useTransform(phase, STOPS, HILL_FRONT);

  return (
    <motion.div className="sky" style={{ background }} aria-hidden="true">
      <motion.div className="stars" style={{ opacity: starOpacity }}>
        {STARS.map((s, i) => (
          <span key={i} className="star" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${s.d}s` }} />
        ))}
      </motion.div>
      <motion.div className="sun" style={{ left: sunLeft, top: sunTop, opacity: sunOpacity, background: sunColor }} />
      <motion.div className="moon" style={{ top: moonTop, opacity: moonOpacity }} />
      <motion.div className="clouds" style={{ opacity: cloudOpacity }}>
        <span className="cloud c1" />
        <span className="cloud c2" />
        <span className="cloud c3" />
      </motion.div>
      <svg className="hills" viewBox="0 0 1440 260" preserveAspectRatio="none">
        <motion.path style={{ fill: hillBack }} d="M0 150 C 180 80, 360 90, 520 140 S 860 60, 1040 120 S 1320 70, 1440 110 V260 H0Z" />
        <motion.path style={{ fill: hillFront }} d="M0 210 C 220 150, 420 170, 620 200 S 980 140, 1200 190 S 1380 170, 1440 180 V260 H0Z" />
      </svg>
    </motion.div>
  );
}

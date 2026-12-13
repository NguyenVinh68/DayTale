import { useCallback, useEffect, useRef } from "react";
import { motion, useMotionValue, useScroll, useTransform } from "motion/react";
import { Sky } from "./components/Sky";
import { Story } from "./components/Story";
import { Planner } from "./components/Planner";
import { clockPhase } from "./lib/time";

export default function App() {
  const storyRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<HTMLElement>(null);

  // Pha bầu trời trong phần truyện chạy theo thanh cuộn (bình minh → đêm)...
  const { scrollYProgress: story } = useScroll({ target: storyRef, offset: ["start start", "end end"] });
  // ...còn khi tới trang làm việc thì bầu trời "quay về" đúng giờ thật của bạn.
  const { scrollYProgress: arrive } = useScroll({ target: appRef, offset: ["start end", "start 25%"] });
  const clock = useMotionValue(clockPhase());
  useEffect(() => {
    const id = window.setInterval(() => clock.set(clockPhase()), 60_000);
    return () => window.clearInterval(id);
  }, [clock]);
  const phase = useTransform(() => {
    const s = story.get();
    return s + (clock.get() - s) * arrive.get();
  });

  // Màu chữ phần truyện đổi theo nền trời để luôn đọc được
  const ink = useTransform(phase, [0, 0.1, 0.18, 0.5, 0.6, 1], ["#fbf3e6", "#fbf3e6", "#1c1633", "#1c1633", "#fbf3e6", "#fbf3e6"]);
  const progressBar = useTransform(story, [0, 1], [0, 1]);

  const begin = useCallback(() => appRef.current?.scrollIntoView({ behavior: "smooth" }), []);

  return (
    <>
      <Sky phase={phase} />
      <motion.div className="read-progress" style={{ scaleX: progressBar }} aria-hidden="true" />
      <nav className="topbar">
        <a className="logo" href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
          <span className="logo-sun" aria-hidden="true" /> DayTale
        </a>
        <button className="btn btn-ghost btn-sm" onClick={begin}>Bỏ qua câu chuyện →</button>
      </nav>
      <motion.main id="top" style={{ color: ink }}>
        <Story ref={storyRef} onBegin={begin} />
      </motion.main>
      <Planner ref={appRef} />
      <footer className="site-foot">DayTale · dữ liệu chỉ lưu trong trình duyệt của bạn</footer>
    </>
  );
}

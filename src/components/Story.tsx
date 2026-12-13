import { forwardRef, useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform, type Variants } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Tiêu đề hiện từng chữ khi cuộn tới */
function RevealWords({ text, as = "h2", className }: { text: string; as?: "h1" | "h2"; className?: string }) {
  const Tag = as === "h1" ? motion.h1 : motion.h2;
  const parent: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
  const child: Variants = {
    hidden: { opacity: 0, y: "0.6em", filter: "blur(8px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: EASE } },
  };
  return (
    <Tag className={className} variants={parent} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.6 }} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <motion.span key={i} className="word" variants={child} aria-hidden="true">
          {w}&nbsp;
        </motion.span>
      ))}
    </Tag>
  );
}

function Chapter({ num, kicker, title, body, art, flip }: { num: string; kicker: string; title: string; body: string; art: ReactNode; flip?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const numeralY = useTransform(scrollYProgress, [0, 1], [160, -160]);
  const artY = useTransform(scrollYProgress, [0, 1], [60, -60]);
  return (
    <section ref={ref} className={`chapter${flip ? " flip" : ""}`}>
      <motion.span className="numeral" style={{ y: numeralY }} aria-hidden="true">
        {num}
      </motion.span>
      <div className="chapter-text">
        <motion.p className="kicker" initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          {kicker}
        </motion.p>
        <RevealWords text={title} />
        <motion.p className="chapter-body" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.8 }} transition={{ duration: 0.8, delay: 0.4, ease: EASE }}>
          {body}
        </motion.p>
      </div>
      <motion.div className="chapter-art" style={{ y: artY }}>
        {art}
      </motion.div>
    </section>
  );
}

/* ---------- Minh họa cho từng chương ---------- */

function ArtPages() {
  const pages = [
    { t: "06:30 · Chạy bộ", r: -9, c: "var(--mint)" },
    { t: "08:30 · Báo cáo tuần", r: 2, c: "var(--amber)" },
    { t: "20:00 · Gọi cho mẹ", r: 10, c: "var(--rose)" },
  ];
  return (
    <div className="art-pages">
      {pages.map((p, i) => (
        <motion.div
          key={p.t}
          className="page-card"
          initial={{ opacity: 0, y: -90, rotate: 0 }}
          whileInView={{ opacity: 1, y: i * 18, rotate: p.r }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ type: "spring", stiffness: 120, damping: 14, delay: 0.25 + i * 0.22 }}
          style={{ zIndex: 3 - i, ["--c" as string]: p.c }}
        >
          <span className="page-dot" />
          <span className="page-line w80" />
          <span className="page-title">{p.t}</span>
          <span className="page-line w60" />
          <span className="page-line w40" />
        </motion.div>
      ))}
    </div>
  );
}

function ArtFocus() {
  return (
    <div className="art-focus">
      <svg viewBox="0 0 200 200" width="100%">
        <circle cx="100" cy="100" r="80" className="ring-track" />
        <motion.circle
          cx="100" cy="100" r="80" className="ring-fill"
          initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: false, amount: 0.6 }}
          transition={{ duration: 3.2, ease: "easeInOut" }}
          transform="rotate(-90 100 100)"
        />
      </svg>
      <motion.div className="focus-core" animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>
        <strong>25:00</strong>
        <span>hít vào · thở ra</span>
      </motion.div>
      <div className="orbit"><span /></div>
    </div>
  );
}

function ArtReview() {
  const data = [3, 4, 2, 5, 4, 2, 1];
  const done = [3, 3, 2, 4, 2, 1, 0];
  return (
    <div className="art-review">
      {data.map((v, i) => (
        <div key={i} className="rv-col">
          <div className="rv-bar">
            <motion.span className="rv-plan" initial={{ height: 0 }} whileInView={{ height: `${v * 18}%` }} viewport={{ once: true }} transition={{ duration: 0.9, delay: i * 0.08, ease: EASE }} />
            <motion.span className="rv-done" initial={{ height: 0 }} whileInView={{ height: `${done[i] * 18}%` }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.5 + i * 0.08, ease: EASE }} />
          </div>
          <small>{["T2", "T3", "T4", "T5", "T6", "T7", "CN"][i]}</small>
        </div>
      ))}
    </div>
  );
}

function ArtStars() {
  const pts = [[30, 140], [70, 90], [120, 110], [160, 50], [210, 80], [250, 40], [280, 120]];
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  return (
    <svg className="art-stars" viewBox="0 0 310 180" width="100%">
      <motion.path d={d} className="const-line" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 2.4, delay: 0.6, ease: "easeInOut" }} />
      {pts.map(([x, y], i) => (
        <motion.g key={i} initial={{ scale: 0, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 260, damping: 12, delay: 0.3 + i * 0.3 }} style={{ originX: `${x}px`, originY: `${y}px` }}>
          <circle cx={x} cy={y} r="11" className="const-glow" />
          <circle cx={x} cy={y} r="3.6" className="const-star" />
        </motion.g>
      ))}
    </svg>
  );
}

/* ---------- Toàn bộ phần kể chuyện ---------- */

export const Story = forwardRef<HTMLDivElement, { onBegin: () => void }>(function Story({ onBegin }, ref) {
  return (
    <div ref={ref} className="story">
      <section className="prologue">
        <motion.p className="kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 1 }}>
          Lời mở đầu
        </motion.p>
        <h1 className="brand-title" aria-label="DayTale">
          {"DayTale".split("").map((ch, i) => (
            <motion.span key={i} aria-hidden="true" initial={{ opacity: 0, y: 60, rotate: -12 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ type: "spring", stiffness: 140, damping: 13, delay: 0.35 + i * 0.07 }}>
              {ch}
            </motion.span>
          ))}
        </h1>
        <motion.p className="lede" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.9, ease: EASE }}>
          Mỗi ngày là một câu chuyện. Bạn là người viết — và mỗi việc làm xong sẽ thành một vì sao trên bầu trời đêm của bạn.
        </motion.p>
        <motion.div className="scroll-cue" initial={{ opacity: 0 }} animate={{ opacity: 1, y: [0, 10, 0] }} transition={{ opacity: { delay: 1.8 }, y: { repeat: Infinity, duration: 2.2, ease: "easeInOut" } }}>
          Cuộn để bắt đầu
          <span className="cue-line" />
        </motion.div>
      </section>

      <Chapter num="I" kicker="Chương I · Bình minh" title="Viết dàn ý cho ngày mới" art={<ArtPages />}
        body="Trước khi mặt trời lên cao, hãy đặt từng việc thành một chương: giờ nào, thuộc mạch truyện nào, quan trọng đến đâu. Một dàn ý tốt giúp ngày không trôi tuột đi." />
      <Chapter flip num="II" kicker="Chương II · Giữa trưa" title="Lặn sâu vào một việc duy nhất" art={<ArtFocus />}
        body="Khi nắng gắt nhất là lúc cần tập trung nhất. Bật phiên 25 phút, để vòng sáng chạy hết một vòng, rồi nghỉ ngắn. Lặp lại — câu chuyện tiến lên từng trang." />
      <Chapter num="III" kicker="Chương III · Hoàng hôn" title="Nhìn lại những trang đã qua" art={<ArtReview />}
        body="Chiều xuống, nhìn lại tuần qua: ngày nào bạn viết nhiều, ngày nào còn dang dở. Không để phán xét — chỉ để chương sau hay hơn." />
      <Chapter flip num="IV" kicker="Chương IV · Đêm" title="Mỗi việc xong là một vì sao" art={<ArtStars />}
        body="Mỗi lần bạn đánh dấu hoàn thành, một ngôi sao bay lên bầu trời tuần này. Cuối tuần, chúng nối thành chòm sao của riêng bạn." />

      <section className="epilogue">
        <RevealWords text="Trang hôm nay đang chờ bạn." />
        <motion.button className="btn btn-primary btn-lg" onClick={onBegin} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.5 }}>
          Mở trang hôm nay
        </motion.button>
      </section>
    </div>
  );
});

import { motion } from "motion/react";

export interface Point { x: number; y: number }
export interface BurstFx { id: number; at: Point; color: string }
export interface FlightFx { id: number; taskId: string; from: Point; to: Point }

/** Pháo sáng nhỏ tại ô checkbox khi hoàn thành */
export function Burst({ fx, onDone }: { fx: BurstFx; onDone: (id: number) => void }) {
  const N = 14;
  return (
    <div className="burst" style={{ left: fx.at.x, top: fx.at.y }} aria-hidden="true">
      {Array.from({ length: N }, (_, i) => {
        const a = (i / N) * Math.PI * 2;
        const dist = 38 + (i % 3) * 16;
        return (
          <motion.span
            key={i}
            className="spark"
            style={{ background: i % 2 ? fx.color : "var(--cream)" }}
            initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            animate={{ x: Math.cos(a) * dist, y: Math.sin(a) * dist, scale: 0, opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.2, 0.8, 0.3, 1] }}
            onAnimationComplete={i === 0 ? () => onDone(fx.id) : undefined}
          />
        );
      })}
    </div>
  );
}

/** Ngôi sao bay theo đường cong từ task lên chòm sao */
export function FlyingStar({ fx, onLanded }: { fx: FlightFx; onLanded: (fx: FlightFx) => void }) {
  const midX = (fx.from.x + fx.to.x) / 2;
  const midY = Math.min(fx.from.y, fx.to.y) - 140;
  return (
    <motion.div
      className="flying-star"
      aria-hidden="true"
      initial={{ x: fx.from.x, y: fx.from.y, scale: 0.4, opacity: 0 }}
      animate={{ x: [fx.from.x, midX, fx.to.x], y: [fx.from.y, midY, fx.to.y], scale: [0.4, 1.6, 0.9], opacity: [0, 1, 1] }}
      transition={{ duration: 1.15, ease: "easeInOut", times: [0, 0.45, 1] }}
      onAnimationComplete={() => onLanded(fx)}
    >
      ✦
    </motion.div>
  );
}

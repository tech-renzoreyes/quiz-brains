import React, { useEffect } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";

export default function Podium({ players }) {
  const sorted = [...players].sort((a, b) => b.score - a.score).slice(0, 3);
  const podiumOrder = [sorted[1], sorted[0], sorted[2]].filter(Boolean);
  const heights = ["h-32", "h-48", "h-24"];
  const bgColors = ["bg-gray-400", "bg-yellow-400", "bg-amber-700"];
  const positions = [2, 1, 3];

  useEffect(() => {
    const duration = 3000;
    const end = Date.now() + duration;
    const frame = () => {
      confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0 } });
      confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1 } });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  }, []);

  return (
    <div className="flex items-end justify-center gap-2 md:gap-4 mt-8">
      {podiumOrder.map((player, i) => (
        player && (
          <motion.div
            key={player.id}
            initial={{ y: 200, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 + i * 0.3, type: "spring", stiffness: 100 }}
            className="flex flex-col items-center"
          >
            <div className="text-4xl md:text-5xl mb-2">{player.avatar}</div>
            <p className="text-white font-bold text-sm md:text-base truncate max-w-[100px]">{player.name}</p>
            <p className="text-white/70 text-xs mb-2">{player.score} pts</p>
            <div className={`${heights[i]} w-16 sm:w-20 md:w-28 ${bgColors[i]} rounded-t-xl flex items-start justify-center pt-3`}>
              <span className="text-2xl md:text-3xl font-black text-white">{positions[i]}</span>
            </div>
          </motion.div>
        )
      ))}
    </div>
  );
}
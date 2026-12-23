/// <reference path="../../types/commonjs.d.ts" />
import React, { useEffect } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";

export default function Podium({ players = [] }) {
  const safePlayers = Array.isArray(players) ? players : [];
  const sorted = [...safePlayers]
    .filter(p => p && typeof p === "object")
    .sort((a, b) => (b.score || 0) - (a.score || 0))
    .slice(0, 3);
  
  const podiumIndices = [1, 0, 2].filter(index => sorted[index] !== undefined);

  const heights = {
    0: "h-48",   // 1st place (tallest, center)
    1: "h-32",   // 2nd place (medium, left)
    2: "h-24",   // 3rd place (shortest, right)
  };
  const bgColors = {
    0: "bg-yellow-400", // Gold
    1: "bg-gray-400",   // Silver
    2: "bg-amber-700",  // Bronze
  };
  const positions = {
    0: 1, // 1st
    1: 2, // 2nd
    2: 3, // 3rd
  };

  useEffect(() => {
    const duration = 3000;
    const end = Date.now() + duration;

    const interval = setInterval(() => {
      const timeLeft = end - Date.now();
      if (timeLeft <= 0) {
        clearInterval(interval);
        return;
      }
      
      try {
        if (typeof confetti === "function") {
          confetti({ particleCount: 15, angle: 60, spread: 55, origin: { x: 0 } });
          confetti({ particleCount: 15, angle: 120, spread: 55, origin: { x: 1 } });
        }
      } catch (err) {
        console.error("Confetti error:", err);
      }
    }, 250);

    return () => clearInterval(interval);
  }, []);

  if (sorted.length === 0) return null;

  return (
    <div className="flex items-end justify-center gap-2 md:gap-4 mt-8">
      {podiumIndices.map((originalIndex, i) => {
        const player = sorted[originalIndex];
        if (!player) return null;
        return (
          <motion.div
            key={player.id || `podium-${originalIndex}`}
            initial={{ y: 200, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 + i * 0.3, type: "spring", stiffness: 100 }}
            className="flex flex-col items-center"
          >
            <div className="text-4xl md:text-5xl mb-2">{player.avatar || "👤"}</div>
            <p className="text-white font-bold text-sm md:text-base truncate max-w-[100px]">{player.name || "Jugador"}</p>
            <p className="text-white/70 text-xs mb-2">{player.score || 0} pts</p>
            <div className={`${heights[originalIndex]} w-16 sm:w-20 md:w-28 ${bgColors[originalIndex]} rounded-t-xl flex items-start justify-center pt-3`}>
              <span className="text-2xl md:text-3xl font-black text-white">{positions[originalIndex]}</span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
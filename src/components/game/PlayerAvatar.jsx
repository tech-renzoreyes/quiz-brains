import React from "react";
import { motion } from "framer-motion";

export default function PlayerAvatar({ name, avatar, score, rank, size = "md" }) {
  const sizes = {
    sm: "w-10 h-10 text-lg",
    md: "w-14 h-14 text-2xl",
    lg: "w-20 h-20 text-4xl",
    xl: "w-28 h-28 text-5xl",
  };

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="flex flex-col items-center gap-1"
    >
      <div className={`${sizes[size]} bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm border-2 border-white/30`}>
        {avatar}
      </div>
      <span className="text-white font-bold text-sm truncate max-w-[80px]">{name}</span>
      {score !== undefined && (
        <span className="text-white/70 text-xs font-medium">{score} pts</span>
      )}
      {rank !== undefined && (
        <span className="text-yellow-400 text-xs font-bold">#{rank}</span>
      )}
    </motion.div>
  );
}
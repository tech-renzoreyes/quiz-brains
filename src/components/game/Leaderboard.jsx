import React from "react";
import { motion } from "framer-motion";
import { Trophy, Medal, Award } from "lucide-react";

const rankIcons = [
  <Trophy className="w-6 h-6 text-yellow-400" />,
  <Medal className="w-6 h-6 text-gray-300" />,
  <Award className="w-6 h-6 text-amber-600" />,
];

export default function Leaderboard({ players, maxShow = 5 }) {
  const sorted = [...players].sort((a, b) => b.score - a.score).slice(0, maxShow);

  return (
    <div className="w-full max-w-lg mx-auto space-y-3">
      {sorted.map((player, i) => (
        <motion.div
          key={player.id}
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: i * 0.1 }}
          className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/10"
        >
          <div className="w-8 flex justify-center">
            {i < 3 ? rankIcons[i] : <span className="text-white/60 font-bold">{i + 1}</span>}
          </div>
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-xl">
            {player.avatar}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white font-bold truncate">{player.name}</p>
            <p className="text-white/50 text-xs">{player.streak || 0} racha</p>
          </div>
          <div className="text-right">
            <p className="text-white font-black text-lg">{player.score}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
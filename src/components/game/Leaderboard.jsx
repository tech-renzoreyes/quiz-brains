import React from "react";
import { motion } from "framer-motion";
import { Trophy, Medal, Award, Flame, Zap } from "lucide-react";

const rankIcons = [
  <Trophy key="1" className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" />,
  <Medal key="2" className="w-5 h-5 sm:w-6 sm:h-6 text-gray-300" />,
  <Award key="3" className="w-5 h-5 sm:w-6 sm:h-6 text-amber-500" />,
];

export default function Leaderboard({
  players = [],
  maxShow = 6,
  highlightPlayerId = null,
  currentQuestionIndex = null
}) {
  const sorted = [...players].sort((a, b) => (b.score || 0) - (a.score || 0));
  const topList = sorted.slice(0, maxShow);
  
  const highlightRank = sorted.findIndex((p) => p.id === highlightPlayerId) + 1;
  const isHighlightOutside = highlightPlayerId && highlightRank > maxShow;
  const highlightedPlayer = isHighlightOutside ? sorted[highlightRank - 1] : null;

  const renderPlayerRow = (player, rank, isHighlighted, index) => {
    const roundAnswer = currentQuestionIndex !== null
      ? (player.answers || []).find((a) => a.question_index === currentQuestionIndex)
      : null;
    const roundPoints = roundAnswer?.points_earned || 0;

    return (
      <motion.div
        key={player.id}
        initial={{ x: -40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: index * 0.06 }}
        className={`flex items-center gap-2 sm:gap-3 rounded-2xl px-3 sm:px-4 py-2.5 sm:py-3 transition-all ${
          isHighlighted
            ? "bg-gradient-to-r from-yellow-500/20 via-amber-500/30 to-orange-500/20 border-2 border-yellow-400/80 shadow-lg shadow-yellow-500/20 scale-[1.02]"
            : "bg-white/10 backdrop-blur-sm border border-white/10"
        }`}
      >
        <div className="w-7 sm:w-8 flex justify-center items-center">
          {rank <= 3 ? (
            rankIcons[rank - 1]
          ) : (
            <span className="text-white/70 font-black text-sm sm:text-base">#{rank}</span>
          )}
        </div>

        <div className="w-9 h-9 sm:w-11 sm:h-11 bg-white/20 rounded-full flex items-center justify-center text-xl sm:text-2xl shrink-0">
          {player.avatar}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="text-white font-bold text-sm sm:text-base truncate">
              {player.name}
            </p>
            {isHighlighted && (
              <span className="bg-yellow-400 text-gray-950 font-black text-[10px] sm:text-xs px-1.5 py-0.5 rounded-md uppercase tracking-wider shrink-0">
                Tú
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            {player.streak > 1 && (
              <span className="flex items-center gap-0.5 text-yellow-400 font-bold text-[11px] sm:text-xs">
                <Flame className="w-3 h-3 text-orange-400" />
                {player.streak} racha
              </span>
            )}
            {roundPoints > 0 && (
              <span className="text-emerald-400 font-bold text-[11px] sm:text-xs flex items-center gap-0.5 animate-pulse">
                <Zap className="w-3 h-3" />
                +{roundPoints}
              </span>
            )}
          </div>
        </div>

        <div className="text-right shrink-0">
          <p className="text-white font-black text-base sm:text-xl tabular-nums">
            {player.score || 0}
          </p>
          <span className="text-white/40 text-[10px] sm:text-xs uppercase font-medium">pts</span>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="w-full max-w-lg mx-auto space-y-2 sm:space-y-2.5">
      {topList.map((player, i) =>
        renderPlayerRow(player, i + 1, player.id === highlightPlayerId, i)
      )}

      {isHighlightOutside && highlightedPlayer && (
        <>
          <div className="flex items-center justify-center py-1">
            <span className="text-white/40 tracking-[0.3em] font-bold text-xs">• • •</span>
          </div>
          {renderPlayerRow(highlightedPlayer, highlightRank, true, maxShow + 1)}
        </>
      )}
    </div>
  );
}
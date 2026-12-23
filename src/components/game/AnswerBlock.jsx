import React from "react";
import { Triangle, Diamond, Circle, Square } from "lucide-react";
import { ANSWER_COLORS } from "@/lib/gameUtils";

const iconMap = {
  triangle: Triangle,
  diamond: Diamond,
  circle: Circle,
  square: Square,
};

/** @param {any} props */
export default function AnswerBlock({ index, text, onClick, disabled, selected, showResult, isCorrect }) {
  const color = ANSWER_COLORS[index];
  const Icon = iconMap[color.icon];

  let classes = `${color.bg} text-white rounded-lg p-4 md:p-6 flex items-center gap-3 md:gap-4 cursor-pointer transition-all duration-200 w-full min-h-[70px] md:min-h-[90px]`;

  if (disabled && !selected) classes += " opacity-40 cursor-not-allowed";
  if (selected) classes += " ring-4 ring-white scale-[1.02]";
  if (showResult && isCorrect) classes += " ring-4 ring-white animate-pulse";
  if (showResult && selected && !isCorrect) classes += " opacity-50";
  if (!disabled) classes += ` ${color.hover} hover:scale-[1.02] active:scale-95`;

  return (
    <button className={classes} onClick={onClick} disabled={disabled}>
      <Icon className="w-6 h-6 md:w-8 md:h-8 flex-shrink-0" />
      <span className="text-base md:text-xl font-bold text-left leading-tight break-words flex-1">{text}</span>
    </button>
  );
}
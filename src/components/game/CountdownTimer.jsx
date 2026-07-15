import React from "react";

export default function CountdownTimer({ timeLeft, totalTime }) {
  const progress = (timeLeft / totalTime) * 100;
  const isUrgent = timeLeft <= 5;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`text-5xl md:text-7xl font-black tabular-nums transition-colors ${isUrgent ? "text-red-500 animate-pulse" : "text-white"}`}>
        {timeLeft}
      </div>
      <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-linear ${isUrgent ? "bg-red-500" : "bg-white"}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
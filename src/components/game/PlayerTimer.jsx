import React, { useState, useEffect } from "react";

export default function PlayerTimer({ startTime, timeLimit }) {
  const [timeLeft, setTimeLeft] = useState(timeLimit);

  useEffect(() => {
    const tick = () => {
      const elapsed = (Date.now() - new Date(startTime).getTime()) / 1000;
      const left = Math.max(0, Math.ceil(timeLimit - elapsed));
      setTimeLeft(left);
    };
    tick();
    const interval = setInterval(tick, 200);
    return () => clearInterval(interval);
  }, [startTime, timeLimit]);

  const progress = (timeLeft / timeLimit) * 100;
  const isUrgent = timeLeft <= 5;

  return (
    <div className="w-full max-w-md mx-auto mb-4">
      <div className={`text-4xl font-black tabular-nums text-center mb-2 ${isUrgent ? "text-red-400 animate-pulse" : "text-white"}`}>
        {timeLeft}
      </div>
      <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-200 ${isUrgent ? "bg-red-500" : "bg-white"}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
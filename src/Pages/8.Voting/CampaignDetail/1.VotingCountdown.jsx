import React, { useState, useEffect } from "react";

const VotingCountdown = ({ endDate }) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isClosed: false,
  });

  useEffect(() => {
    const end = new Date(endDate).getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const distance = end - now;

      if (distance <= 0) {
        setTimeLeft({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isClosed: true,
        });
        return;
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor(
          (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
        ),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
        isClosed: false,
      });
    };

    updateTimer();
    const intervalId = setInterval(updateTimer, 1000);

    return () => clearInterval(intervalId);
  }, [endDate]);

  if (timeLeft.isClosed) {
    return (
      <div className="flex flex-col items-center justify-center p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
        <span className="text-red-500 font-bold uppercase tracking-widest text-sm">
          Voting Closed
        </span>
      </div>
    );
  }

  const TimeBlock = ({ value, label }) => (
    <div className="flex flex-col items-center">
      <div className="w-14 h-16 sm:w-16 sm:h-20 bg-surface-elevated border border-border-default/50 rounded-xl flex items-center justify-center shadow-inner relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute top-0 inset-x-0 h-1/2 bg-linear-to-b from-white/5 to-transparent"></div>
        <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono drop-shadow-[0_0_12px_rgba(255,255,255,0.4)]">
          {value.toString().padStart(2, "0")}
        </span>
      </div>
      <span className="text-[10px] sm:text-xs text-text-muted uppercase tracking-widest font-bold mt-2">
        {label}
      </span>
    </div>
  );

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-text-secondary text-xs font-bold uppercase tracking-widest">
        Voting closes in
      </p>
      <div className="flex items-center gap-3 sm:gap-4">
        <TimeBlock value={timeLeft.days} label="Days" />
        <span className="text-2xl font-bold text-text-muted pb-6">:</span>
        <TimeBlock value={timeLeft.hours} label="Hours" />
        <span className="text-2xl font-bold text-text-muted pb-6">:</span>
        <TimeBlock value={timeLeft.minutes} label="Mins" />
        <span className="text-2xl font-bold text-text-muted pb-6">:</span>
        <TimeBlock value={timeLeft.seconds} label="Secs" />
      </div>
    </div>
  );
};

export default VotingCountdown;

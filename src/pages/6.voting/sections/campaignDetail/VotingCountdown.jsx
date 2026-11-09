/* Voting Countdown */
import { useState, useEffect } from "react";

import { campaignEndsAt } from "@/utils/voting";

// One unit of the countdown, always two digits.
const TimeBlock = ({ value, label }) => (
  <div className="flex flex-col items-center">
    <div className="w-14 h-16 sm:w-16 sm:h-20 bg-surface-elevated border border-border-default/50 rounded-xl flex items-center justify-center shadow-inner relative overflow-hidden">
      {/* Glow effect */}
      <div className="absolute top-0 inset-x-0 h-1/2 bg-linear-to-b from-white/5 to-transparent"></div>
      <span className="text-2xl sm:text-3xl font-bold text-white font-mono drop-shadow-[0_0_12px_rgba(255,255,255,0.4)]">
        {value.toString().padStart(2, "0")}
      </span>
    </div>
    <span className="text-xs sm:text-xs text-text-muted uppercase tracking-widest font-bold mt-2">
      {label}
    </span>
  </div>
);

const VotingCountdown = ({ endDate, endTime }) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isClosed: false,
  });

  useEffect(() => {
    // The campaign closes at its closing time, else 23:59:59, Kampala time, on its last day (see campaignEndsAt).
    const end = campaignEndsAt(endDate, endTime).getTime();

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

    // Tick once now so the numbers never show zeros for a second, then every second.
    updateTimer();
    const intervalId = setInterval(updateTimer, 1000);

    return () => clearInterval(intervalId);
  }, [endDate, endTime]);

  // Past the end: say so instead of a frozen 00:00:00:00.
  if (timeLeft.isClosed) {
    return (
      <div className="flex flex-col items-center justify-center p-4 bg-danger/10 border border-danger/30 rounded-xl">
        <span className="text-danger font-bold uppercase tracking-widest text-sm">
          Voting Closed
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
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

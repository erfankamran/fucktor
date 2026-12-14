import React, { useState, useEffect } from 'react';
import { Wifi, BatteryMedium, Signal } from 'lucide-react';
import { formatPersianNumber } from '../../data/mockData';

interface MobileShellProps {
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const MobileShell: React.FC<MobileShellProps> = ({ children, footer }) => {
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      setCurrentTime(formatPersianNumber(`${hours}:${minutes}`));
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EFEAF8] via-[#E8F6F2] to-[#FCEFF4] flex items-center justify-center p-0 sm:p-4 md:py-8 selection:bg-violet-300 selection:text-indigo-950">
      {/* Smartphone frame */}
      <div className="w-full max-w-[430px] h-dvh sm:h-[860px] sm:max-h-[92vh] bg-[#FAF8FF] flex flex-col relative sm:rounded-[44px] sm:shadow-[0_24px_60px_-15px_rgba(91,73,198,0.18)] sm:border-[8px] sm:border-[#E5DDF5] overflow-hidden font-sans">
        {/* Simulated Mobile Status Bar */}
        <div className="shrink-0 bg-[#FAF8FF]/95 backdrop-blur-md px-6 pt-2.5 pb-1.5 flex items-center justify-between text-xs text-[#2D245B] select-none z-30 border-b border-[#EDE8F8] sm:border-b-0">
          {/* Time */}
          <span className="font-bold text-xs font-mono tabular-nums">
            {currentTime || '۱۲:۳۰'}
          </span>

          {/* Dynamic Island / Pill Camera cutout on desktop preview */}
          <div className="hidden sm:block w-24 h-4 bg-[#D8CFF0] rounded-full mx-auto" />

          {/* Icons: Signal, WiFi, Battery */}
          <div className="flex items-center gap-1.5 text-[#524685]">
            <Signal className="w-3.5 h-3.5" />
            <Wifi className="w-3.5 h-3.5" />
            <BatteryMedium className="w-4 h-4 text-[#3D3175]" />
          </div>
        </div>

        {/* Scrollable Screen Content */}
        <div className="flex-1 flex flex-col overflow-y-auto overscroll-contain relative">
          {children}
        </div>

        {/* Persistent Mobile Footer */}
        {footer}

        {/* Simulated Bottom Home Indicator Pill */}
        <div className="hidden sm:block shrink-0 py-1.5 bg-white text-center">
          <div className="w-28 h-1 bg-[#D8CFF0] rounded-full mx-auto" />
        </div>
      </div>
    </div>
  );
};

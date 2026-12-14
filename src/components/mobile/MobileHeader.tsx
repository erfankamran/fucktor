import React from 'react';
import { useApp } from '../../context/AppContext';
import { ChevronRight } from 'lucide-react';

interface MobileHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  rightAction?: React.ReactNode;
}

export const MobileHeader: React.FC<MobileHeaderProps> = ({
  title,
  subtitle,
  showBack = false,
  onBack,
  rightAction,
}) => {
  const { navigate } = useApp();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate('home');
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#ECE7F8] px-4 py-3 shadow-2xs">
      <div className="flex items-center justify-between min-h-[40px]">
        {/* Left / Start: Title or Back */}
        <div className="flex items-center gap-2.5">
          {showBack && (
            <button
              onClick={handleBack}
              className="w-9 h-9 rounded-xl bg-[#F4F0FC] hover:bg-[#ECE6FE] active:scale-95 flex items-center justify-center text-[#5342B8] transition-colors"
              aria-label="بازگشت"
            >
              <ChevronRight className="w-5 h-5 stroke-[2.5]" />
            </button>
          )}

          <div>
            <h1 className="text-base font-black text-[#241D42] leading-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[11px] text-[#6A608E] mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>

        {/* Right Action */}
        {rightAction && (
          <div className="flex items-center gap-2">{rightAction}</div>
        )}
      </div>
    </header>
  );
};

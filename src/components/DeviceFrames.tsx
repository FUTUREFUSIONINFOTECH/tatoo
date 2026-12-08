import React from 'react';
import { Battery, ChevronLeft, Circle, Square, Wifi } from 'lucide-react';

interface MonitorScreenFrameProps {
  label: string;
  children: React.ReactNode;
}

/**
 * Realistic desktop monitor frame with a matte-black bezel and solid black monitor stand.
 */
export const MonitorScreenFrame: React.FC<MonitorScreenFrameProps> = ({
  label,
  children,
}) => {
  return (
    <div className="min-h-[calc(100vh-44px)] bg-[var(--ink-desk)] px-2 sm:px-6 lg:px-10 py-4 sm:py-6 flex flex-col items-center justify-start transition-colors duration-200">
      <div className="w-full max-w-[1400px] flex flex-col items-center">
        {/* Matte Black Monitor Bezel */}
        <div className="w-full bg-[#09090B] rounded-t-2xl rounded-b-xl p-2 sm:p-3 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.45)] border border-[#27272A]">
          {/* Top Webcam & Sensor Strip */}
          <div className="flex items-center justify-center gap-2 pb-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#27272A]" aria-hidden="true" />
            <span className="w-2 h-2 rounded-full bg-[#18181B] ring-1 ring-[#3F3F46]" aria-hidden="true" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#27272A]" aria-hidden="true" />
          </div>

          {/* Website App Viewport Inside Monitor */}
          <div className="w-full h-[76vh] min-h-[580px] max-h-[860px] bg-[var(--ink-canvas)] rounded-lg overflow-hidden flex flex-col shadow-inner border border-[#18181B]">
            {children}
          </div>

          {/* Bottom Matte Black Monitor Chin */}
          <div className="pt-2 pb-0.5 px-4 flex items-center justify-between text-[11px] text-[#A1A1AA]">
            <span className="tracking-[0.12em] uppercase font-medium text-[#71717A]">
              {label}
            </span>
            <span className="font-display text-sm tracking-wide text-[#D4D4D8]">
              INKSTUDIO
            </span>
            <span className="flex items-center gap-1.5 text-[10px] text-[#71717A]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3F3F46]" aria-hidden="true" />
              <span>27&quot; Studio Display</span>
            </span>
          </div>
        </div>

        {/* Solid Black Monitor Stand (Neck + Base Plate) */}
        <div
          className="flex flex-col items-center w-full pointer-events-none select-none"
          aria-hidden="true"
        >
          <div className="w-24 sm:w-28 h-10 sm:h-12 bg-gradient-to-b from-[#050507] via-[#141418] to-[#09090B] border-x border-[#27272A] shadow-inner" />
          <div className="w-36 sm:w-44 h-2 bg-[#141418] border-x border-t border-[#27272A] rounded-t-sm" />
          <div className="w-60 sm:w-80 h-3.5 bg-gradient-to-b from-[#18181B] to-[#050507] rounded-t-md rounded-b-lg border border-[#27272A] shadow-[0_10px_25px_rgba(0,0,0,0.45)]" />
          <div className="w-64 sm:w-84 h-2 bg-black/20 blur-sm rounded-full -mt-0.5" />
        </div>
      </div>
    </div>
  );
};

interface AndroidPhoneFrameProps {
  label: string;
  children: React.ReactNode;
}

/**
 * Full realistic Android smartphone frame with punch-hole camera, Android status bar,
 * physical side volume/power buttons, and Android 3-button navigation bar.
 */
export const AndroidPhoneFrame: React.FC<AndroidPhoneFrameProps> = ({
  label,
  children,
}) => {
  return (
    <div className="min-h-[calc(100vh-44px)] bg-[var(--ink-desk)] px-3 sm:px-6 py-5 sm:py-7 flex flex-col items-center justify-center gap-3 transition-colors duration-200">
      <div className="text-xs font-medium text-[#44403C] tracking-wide">
        {label}
      </div>

      {/* Android Smartphone Chassis */}
      <div className="relative w-[360px] sm:w-[392px] max-w-full">
        {/* Physical Side Buttons (Right Edge: Volume Rocker + Power Button) */}
        <div
          className="hidden sm:block absolute -right-[5px] top-28 w-[4px] h-20 bg-[#1F1F23] rounded-r-sm border-y border-r border-[#3F3F46]"
          aria-hidden="true"
        />
        <div
          className="hidden sm:block absolute -right-[5px] top-52 w-[4px] h-11 bg-[#991B1B] rounded-r-sm border-y border-r border-[#3F3F46]"
          aria-hidden="true"
        />

        {/* Matte Black Android Outer Bezel */}
        <div className="bg-[#0B0B0E] rounded-[42px] p-[11px] shadow-[0_30px_70px_-15px_rgba(0,0,0,0.55)] border-2 border-[#27272A]">
          {/* Speaker Slit on Top Bezel */}
          <div
            className="w-12 h-[3px] bg-[#27272A] rounded-full mx-auto mb-1.5"
            aria-hidden="true"
          />

          {/* Inner Android Screen Surface */}
          <div className="w-full h-[670px] sm:h-[710px] rounded-[31px] bg-[var(--ink-canvas)] overflow-hidden flex flex-col relative border border-[#18181B]">
            {/* Android System Status Bar with Center Punch-Hole Camera */}
            <div className="h-7 shrink-0 bg-[#111111] text-white px-5 flex items-center justify-between text-[11px] font-mono select-none">
              <span>21:58</span>
              {/* Android Punch-Hole Camera */}
              <div
                className="w-3.5 h-3.5 rounded-full bg-[#050507] ring-1 ring-[#3F3F46] flex items-center justify-center"
                aria-hidden="true"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#1E293B]" />
              </div>
              <div className="flex items-center gap-1.5 text-[#E4E4E7]">
                <span className="text-[10px]">5G</span>
                <Wifi className="w-3 h-3" />
                <Battery className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* App Viewport */}
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden relative">
              {children}
            </div>

            {/* Classic Android 3-Button Navigation Bar */}
            <div
              className="h-9 shrink-0 bg-[#0D0D10] text-[#A1A1AA] border-t border-[#222226] flex items-center justify-around px-10 select-none"
              aria-hidden="true"
            >
              <ChevronLeft className="w-4 h-4" />
              <Circle className="w-3.5 h-3.5" />
              <Square className="w-3 h-3" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

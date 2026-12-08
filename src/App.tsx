/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Monitor, RotateCcw, Shield, Smartphone } from 'lucide-react';
import { AdminMobileAppView } from './components/AdminMobileAppView';
import { AdminWebsite } from './components/AdminWebsite';
import { CustomerWebsite } from './components/CustomerWebsite';
import { AndroidPhoneFrame, MonitorScreenFrame } from './components/DeviceFrames';
import { MobileAppView } from './components/MobileAppView';
import { preloadAllModelPhotos } from './components/TattooArtwork';
import { InkStudioProvider, useInkStudio } from './context/InkStudioContext';
import { ThemePicker } from './components/ThemePicker';
import { DemoPlatform } from './types/inkstudio';

const PlatformWorkspace: React.FC = () => {
  const [platform, setPlatform] = useState<DemoPlatform>('website');
  const { resetDemoData } = useInkStudio();

  useEffect(() => {
    preloadAllModelPhotos();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--ink-desk)] transition-colors duration-200">
      {/* Slim Demo Platform Switcher Bar */}
      <div className="h-11 bg-[#111111] text-[#FAF9F7] px-3 sm:px-6 flex items-center justify-between gap-4 border-b border-[#27272A] shrink-0">
        <span className="text-xs font-medium tracking-wide text-[#D6D3CD] whitespace-nowrap shrink-0 hidden md:inline">
          InkStudio Suite
        </span>

        <div
          className="flex items-center gap-1 bg-[#1F1F23] p-0.5 rounded-md overflow-x-auto no-scrollbar"
          role="tablist"
          aria-label="Select InkStudio platform demo"
        >
          <button
            type="button"
            role="tab"
            aria-selected={platform === 'website'}
            onClick={() => setPlatform('website')}
            className={`px-3 py-1 text-xs font-medium rounded flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              platform === 'website'
                ? 'bg-[#FAF9F7] text-[#111111]'
                : 'text-[#D6D3CD] hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Customer Website</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={platform === 'mobile'}
            onClick={() => setPlatform('mobile')}
            className={`px-3 py-1 text-xs font-medium rounded flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              platform === 'mobile'
                ? 'bg-[#FAF9F7] text-[#111111]'
                : 'text-[#D6D3CD] hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Customer Mobile App</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={platform === 'admin'}
            onClick={() => setPlatform('admin')}
            className={`px-3 py-1 text-xs font-medium rounded flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              platform === 'admin'
                ? 'bg-[#FAF9F7] text-[#111111]'
                : 'text-[#D6D3CD] hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Super Admin Website</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={platform === 'admin-mobile'}
            onClick={() => setPlatform('admin-mobile')}
            className={`px-3 py-1 text-xs font-medium rounded flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              platform === 'admin-mobile'
                ? 'bg-[#FAF9F7] text-[#111111]'
                : 'text-[#D6D3CD] hover:text-white'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Super Admin Mobile App</span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ThemePicker variant="topbar" />
          <button
            type="button"
            onClick={resetDemoData}
            title="Reset demo records back to sample data"
            className="px-2.5 py-1 text-[11px] font-medium text-[#D6D3CD] hover:text-white border border-[#2E2E34] rounded flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden lg:inline">Reset Demo</span>
          </button>
        </div>
      </div>

      {/* Websites inside Black-Stand Monitor Frame · Mobile Apps inside Full Android Phone Frame */}
      <div className="flex-1">
        {platform === 'website' && (
          <MonitorScreenFrame label="Customer Website · Monitor Screen">
            <CustomerWebsite />
          </MonitorScreenFrame>
        )}

        {platform === 'mobile' && (
          <AndroidPhoneFrame label="Customer Mobile App · Android Screen">
            <MobileAppView onNavigatePlatform={(p) => setPlatform(p)} />
          </AndroidPhoneFrame>
        )}

        {platform === 'admin' && (
          <MonitorScreenFrame label="Super Admin Website · Monitor Screen">
            <AdminWebsite />
          </MonitorScreenFrame>
        )}

        {platform === 'admin-mobile' && (
          <AndroidPhoneFrame label="Super Admin Mobile App · Android Screen">
            <AdminMobileAppView onNavigatePlatform={(p) => setPlatform(p)} />
          </AndroidPhoneFrame>
        )}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <InkStudioProvider>
      <PlatformWorkspace />
    </InkStudioProvider>
  );
}

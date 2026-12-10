import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Maximize2,
  Move,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ArtworkKey,
  BodyPlacement,
  ComboLayout,
  InkMode,
  ModelGender,
  TattooDesign,
  TattooSize,
} from '../types/inkstudio';
import menFrontImg from '../assets/images/model_men_front_torso_1796708687882.jpg';
import menBackImg from '../assets/images/model_men_back_view_1796708687553.jpg';
import menLegImg from '../assets/images/model_men_leg_ankle_1796708687942.jpg';
import womenFrontImg from '../assets/images/model_women_front_modest_1796709574315.jpg';
import womenBackImg from '../assets/images/model_women_back_modest_1796709575461.jpg';
import womenLegImg from '../assets/images/model_women_leg_modest_1796709574261.jpg';

export interface TattooArtworkItem {
  artworkKey: ArtworkKey;
  customImageUrl?: string;
  inkPalette?: TattooDesign['inkPalette'];
}

interface TattooIllustrationProps {
  artworkKey: ArtworkKey;
  customImageUrl?: string;
  inkPalette?: TattooDesign['inkPalette'];
  isBlackAndWhite?: boolean;
  className?: string;
}

export const TattooIllustration: React.FC<TattooIllustrationProps> = ({
  artworkKey,
  customImageUrl,
  inkPalette,
  isBlackAndWhite = false,
  className = 'w-full h-full',
}) => {
  const uid = useId().replace(/:/g, '');
  const g1 = `g1_${uid}`;
  const g2 = `g2_${uid}`;
  const g3 = `g3_${uid}`;
  const bwClass =
    isBlackAndWhite || inkPalette === 'Black & Grey'
      ? 'grayscale contrast-125 brightness-95'
      : '';

  if (customImageUrl) {
    return (
      <img
        src={customImageUrl}
        alt="Tattoo flash artwork"
        className={`${className} ${bwClass} object-contain select-none`}
        draggable={false}
      />
    );
  }

  const renderSvg = () => {
    switch (artworkKey) {
    case 'crescent_wave':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={g1} x1="60" y1="40" x2="130" y2="150" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
            <linearGradient id={g2} x1="40" y1="110" x2="160" y2="155" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="50%" stopColor="#0D9488" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="76" stroke="#1E293B" strokeWidth="1" strokeDasharray="3 5" opacity="0.3" />
          <path
            d="M118 44C90 46 68 70 68 98C68 126 90 150 118 152C100 144 90 123 90 98C90 73 100 52 118 44Z"
            fill={`url(#${g1})`}
            stroke="#18181B"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M42 126C62 110 82 110 98 124C114 138 134 138 158 118"
            stroke={`url(#${g2})`}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M52 142C70 130 86 130 102 140C118 150 134 148 150 136"
            stroke="#0284C7"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path d="M132 52L135 61L144 64L135 67L132 76L129 67L120 64L129 61Z" fill="#F59E0B" stroke="#18181B" strokeWidth="1.2" />
          <circle cx="148" cy="84" r="3" fill="#38BDF8" stroke="#18181B" strokeWidth="1" />
        </svg>
      );

    case 'peony_botanical':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <defs>
            <radialGradient id={g1} cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="65%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#881337" />
            </radialGradient>
            <linearGradient id={g2} x1="65" y1="95" x2="135" y2="145" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#065F46" />
            </linearGradient>
          </defs>
          <path d="M100 168V96" stroke="#065F46" strokeWidth="3" strokeLinecap="round" />
          <path d="M100 144C80 140 66 124 64 108C82 110 96 125 100 144Z" fill={`url(#${g2})`} stroke="#18181B" strokeWidth="1.8" />
          <path d="M100 132C120 128 134 112 136 96C118 98 104 113 100 132Z" fill={`url(#${g2})`} stroke="#18181B" strokeWidth="1.8" />
          <path d="M72 78C54 76 52 50 74 44C84 42 90 50 92 58Z" fill={`url(#${g1})`} stroke="#18181B" strokeWidth="1.8" />
          <path d="M128 78C146 76 148 50 126 44C116 42 110 50 108 58Z" fill={`url(#${g1})`} stroke="#18181B" strokeWidth="1.8" />
          <path d="M74 86C62 98 74 114 92 106C98 102 100 94 100 88Z" fill={`url(#${g1})`} stroke="#18181B" strokeWidth="1.8" />
          <path d="M126 86C138 98 126 114 108 106C102 102 100 94 100 88Z" fill={`url(#${g1})`} stroke="#18181B" strokeWidth="1.8" />
          <circle cx="100" cy="70" r="24" fill={`url(#${g1})`} stroke="#18181B" strokeWidth="2" />
          <circle cx="100" cy="70" r="11" fill="#FBBF24" stroke="#18181B" strokeWidth="1.6" />
          <circle cx="96" cy="67" r="2" fill="#78350F" />
          <circle cx="104" cy="67" r="2" fill="#78350F" />
          <circle cx="100" cy="74" r="2" fill="#78350F" />
        </svg>
      );

    case 'sacred_mandala':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <defs>
            <radialGradient id={g1} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="50%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </radialGradient>
          </defs>
          <circle cx="100" cy="100" r="68" fill="#EFF6FF" stroke="#1E3A8A" strokeWidth="2.2" />
          <circle cx="100" cy="100" r="54" fill={`url(#${g1})`} fillOpacity="0.22" stroke="#2563EB" strokeWidth="1.6" strokeDasharray="4 3" />
          <polygon points="100,32 158,134 42,134" fill="#3B82F6" fillOpacity="0.22" stroke="#1E3A8A" strokeWidth="2" />
          <polygon points="100,168 158,66 42,66" fill="#F97316" fillOpacity="0.24" stroke="#9A3412" strokeWidth="2" />
          <circle cx="100" cy="100" r="24" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
          <circle cx="100" cy="100" r="9" fill="#DC2626" stroke="#18181B" strokeWidth="1.5" />
          <path d="M100 22L108 40L100 52L92 40Z" fill="#F59E0B" stroke="#18181B" strokeWidth="1.5" />
          <path d="M100 178L108 160L100 148L92 160Z" fill="#F59E0B" stroke="#18181B" strokeWidth="1.5" />
          <path d="M22 100L40 108L52 100L40 92Z" fill="#2563EB" stroke="#18181B" strokeWidth="1.5" />
          <path d="M178 100L160 108L148 100L160 92Z" fill="#2563EB" stroke="#18181B" strokeWidth="1.5" />
        </svg>
      );

    case 'dagger_rose':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={g1} x1="92" y1="26" x2="108" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="50%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <radialGradient id={g2} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F43F5E" />
              <stop offset="100%" stopColor="#9F1239" />
            </radialGradient>
          </defs>
          <path d="M70 96C54 90 54 74 68 70L84 88Z" fill="#10B981" stroke="#18181B" strokeWidth="1.8" />
          <path d="M130 96C146 90 146 74 132 70L116 88Z" fill="#10B981" stroke="#18181B" strokeWidth="1.8" />
          <path d="M100 24L110 120H90L100 24Z" fill={`url(#${g1})`} stroke="#18181B" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="100" y1="32" x2="100" y2="114" stroke="#18181B" strokeWidth="1.4" />
          <path d="M72 120H128L121 130H79L72 120Z" fill="#F59E0B" stroke="#18181B" strokeWidth="2" />
          <rect x="94" y="130" width="12" height="28" fill="#78350F" stroke="#18181B" strokeWidth="2" />
          <circle cx="100" cy="166" r="8" fill="#F59E0B" stroke="#18181B" strokeWidth="2" />
          <circle cx="100" cy="92" r="24" fill={`url(#${g2})`} stroke="#18181B" strokeWidth="2.2" />
          <path d="M100 76C110 76 116 84 112 94C108 104 92 104 88 94C84 84 94 76 100 76Z" fill="#FB7185" stroke="#18181B" strokeWidth="1.6" />
          <path d="M94 90C96 84 105 84 106 90C106 96 96 98 94 90Z" fill="#881337" stroke="#18181B" strokeWidth="1.4" />
        </svg>
      );

    case 'koi_ink':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={g1} x1="60" y1="40" x2="140" y2="160" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F97316" />
              <stop offset="55%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="68" fill="#ECFEFF" stroke="#06B6D4" strokeWidth="1.5" strokeDasharray="5 4" />
          <circle cx="62" cy="64" r="18" fill="#BAE6FD" fillOpacity="0.6" />
          <circle cx="140" cy="144" r="22" fill="#A5F3FC" fillOpacity="0.6" />
          <path d="M126 70C146 68 156 84 140 96Z" fill="#FB923C" stroke="#18181B" strokeWidth="1.8" />
          <path d="M90 92C72 90 66 106 80 116Z" fill="#FB923C" stroke="#18181B" strokeWidth="1.8" />
          <path
            d="M114 42C140 56 146 88 124 116C104 140 72 142 64 164C54 146 66 122 86 102C102 86 102 60 88 46C98 38 106 38 114 42Z"
            fill={`url(#${g1})`}
            stroke="#18181B"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="102" cy="76" r="7" fill="#18181B" opacity="0.75" />
          <circle cx="114" cy="96" r="5" fill="#FEF3C7" />
          <circle cx="111" cy="54" r="2.5" fill="#18181B" />
          <path d="M116 42C122 32 128 34 130 40" stroke="#EA580C" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M100 40C94 30 88 32 86 38" stroke="#EA580C" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'geometric_wolf':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <polygon points="52,40 74,78 44,94" fill="#0F766E" stroke="#18181B" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="148,40 126,78 156,94" fill="#0F766E" stroke="#18181B" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="74,78 126,78 100,106" fill="#2DD4BF" stroke="#18181B" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="44,94 74,78 78,130 100,160" fill="#1D4ED8" stroke="#18181B" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="156,94 126,78 122,130 100,160" fill="#1E40AF" stroke="#18181B" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="74,78 100,106 100,160 78,130" fill="#38BDF8" stroke="#18181B" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="126,78 100,106 100,160 122,130" fill="#0284C7" stroke="#18181B" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="92,140 108,140 100,152" fill="#F59E0B" stroke="#18181B" strokeWidth="1.5" />
          <circle cx="83" cy="96" r="3" fill="#FDE047" stroke="#18181B" strokeWidth="1.2" />
          <circle cx="117" cy="96" r="3" fill="#FDE047" stroke="#18181B" strokeWidth="1.2" />
        </svg>
      );

    case 'fineline_lotus':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={g1} x1="100" y1="40" x2="100" y2="128" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F472B6" />
              <stop offset="100%" stopColor="#BE185D" />
            </linearGradient>
          </defs>
          <path d="M100 124C62 126 42 102 52 76C68 86 84 104 100 124Z" fill="#FBCFE8" stroke="#18181B" strokeWidth="1.8" />
          <path d="M100 124C138 126 158 102 148 76C132 86 116 104 100 124Z" fill="#FBCFE8" stroke="#18181B" strokeWidth="1.8" />
          <path d="M100 124C74 114 62 82 74 56C88 72 96 96 100 124Z" fill="#F472B6" stroke="#18181B" strokeWidth="1.8" />
          <path d="M100 124C126 114 138 82 126 56C112 72 104 96 100 124Z" fill="#F472B6" stroke="#18181B" strokeWidth="1.8" />
          <path d="M100 40C118 66 118 102 100 124C82 102 82 66 100 40Z" fill={`url(#${g1})`} stroke="#18181B" strokeWidth="2" />
          <line x1="100" y1="124" x2="100" y2="166" stroke="#0D9488" strokeWidth="2" />
          <circle cx="100" cy="144" r="5" fill="#F59E0B" stroke="#18181B" strokeWidth="1.5" />
          <circle cx="100" cy="158" r="3" fill="#0D9488" stroke="#18181B" strokeWidth="1.2" />
          <path d="M82 138H118" stroke="#0D9488" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'neotrad_swallow':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <path
            d="M42 74C66 60 90 76 102 92C116 74 142 52 166 58C148 78 136 94 126 108C140 116 154 132 160 150C138 142 120 126 110 116C98 128 84 150 76 166C74 142 80 124 88 112C72 106 52 94 42 74Z"
            fill="#2563EB"
            stroke="#18181B"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M62 86C78 86 92 98 92 110C76 108 64 98 62 86Z" fill="#F97316" stroke="#18181B" strokeWidth="1.6" />
          <path d="M44 74L32 70L45 80" fill="#FBBF24" stroke="#18181B" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="70" cy="80" r="2.6" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.4" />
          <path d="M104 98C120 88 136 78 150 72" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'minimal_compass':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <circle cx="100" cy="100" r="58" fill="#FEF9C3" fillOpacity="0.45" stroke="#B45309" strokeWidth="2.2" />
          <circle cx="100" cy="100" r="46" stroke="#18181B" strokeWidth="1.2" strokeDasharray="3 4" />
          <polygon points="100,28 112,88 172,100 112,112 100,172 88,112 28,100 88,88" fill="#F59E0B" stroke="#18181B" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="100,28 112,88 100,100" fill="#DC2626" />
          <polygon points="100,172 88,112 100,100" fill="#1E293B" />
          <circle cx="100" cy="100" r="6" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" />
        </svg>
      );

    case 'realistic_owl':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <path
            d="M64 62C64 44 82 38 100 38C118 38 136 44 136 62L144 118C144 148 124 166 100 166C76 166 56 148 56 118L64 62Z"
            fill="#78716C"
            stroke="#18181B"
            strokeWidth="2.2"
          />
          <path d="M64 62L50 42L78 50" fill="#57534E" stroke="#18181B" strokeWidth="2" strokeLinejoin="round" />
          <path d="M136 62L150 42L122 50" fill="#57534E" stroke="#18181B" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="82" cy="80" r="15" fill="#FDE68A" stroke="#18181B" strokeWidth="2" />
          <circle cx="118" cy="80" r="15" fill="#FDE68A" stroke="#18181B" strokeWidth="2" />
          <circle cx="82" cy="80" r="8" fill="#D97706" />
          <circle cx="118" cy="80" r="8" fill="#D97706" />
          <circle cx="82" cy="80" r="4" fill="#18181B" />
          <circle cx="118" cy="80" r="4" fill="#18181B" />
          <polygon points="100,88 94,102 106,102" fill="#F59E0B" stroke="#18181B" strokeWidth="1.4" />
          <path d="M74 118C84 126 92 126 100 118C108 126 116 126 126 118" stroke="#E7E5E4" strokeWidth="2" strokeLinecap="round" />
          <path d="M70 134C82 142 92 142 100 134C108 142 118 142 130 134" stroke="#E7E5E4" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'sun_moon_celestial':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <circle cx="100" cy="100" r="64" fill="#1E1B4B" stroke="#18181B" strokeWidth="2" />
          <circle cx="100" cy="100" r="44" fill="#F59E0B" stroke="#18181B" strokeWidth="2" />
          <path d="M100 56C124 56 144 76 144 100C144 124 124 144 100 144C112 132 118 117 118 100C118 83 112 68 100 56Z" fill="#FEF08A" stroke="#18181B" strokeWidth="1.8" />
          <path d="M52 100L34 100M166 100L148 100M100 34L100 52M100 148L100 166" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
          <circle cx="64" cy="64" r="2.5" fill="#FDE047" />
          <circle cx="138" cy="62" r="2" fill="#FDE047" />
          <circle cx="136" cy="138" r="2.5" fill="#FDE047" />
        </svg>
      );

    case 'sakura_constellation':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <path d="M40 156C72 132 112 88 158 46" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          <path d="M92 108C104 94 128 96 142 88" stroke="#78350F" strokeWidth="2.6" strokeLinecap="round" />
          {[
            { cx: 78, cy: 118, r: 14 },
            { cx: 116, cy: 78, r: 16 },
            { cx: 146, cy: 58, r: 12 },
            { cx: 138, cy: 92, r: 11 },
          ].map((b, i) => (
            <g key={i}>
              <circle cx={b.cx} cy={b.cy} r={b.r} fill="#F9A8D4" stroke="#BE185D" strokeWidth="1.6" />
              <circle cx={b.cx} cy={b.cy} r={b.r * 0.35} fill="#FDE047" />
            </g>
          ))}
          <circle cx="62" cy="84" r="3" fill="#EC4899" />
          <circle cx="96" cy="54" r="2.5" fill="#EC4899" />
        </svg>
      );

    case 'wildflower_bouquet':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <path d="M100 168C98 134 90 100 72 68" stroke="#15803D" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M100 168C100 130 100 94 100 52" stroke="#166534" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M100 168C104 134 114 104 132 74" stroke="#15803D" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="72" cy="64" r="14" fill="#A855F7" stroke="#18181B" strokeWidth="1.8" />
          <circle cx="72" cy="64" r="5" fill="#FDE047" />
          <circle cx="100" cy="48" r="16" fill="#F59E0B" stroke="#18181B" strokeWidth="1.8" />
          <circle cx="100" cy="48" r="6" fill="#78350F" />
          <circle cx="132" cy="70" r="14" fill="#3B82F6" stroke="#18181B" strokeWidth="1.8" />
          <circle cx="132" cy="70" r="5" fill="#FEF08A" />
          <path d="M84 142H116" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'hummingbird_hibiscus':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <circle cx="132" cy="122" r="28" fill="#FB7185" stroke="#18181B" strokeWidth="2" />
          <circle cx="132" cy="122" r="10" fill="#FACC15" stroke="#18181B" strokeWidth="1.5" />
          <path d="M52 86C74 72 94 74 106 88C96 106 78 122 58 134C64 114 62 98 52 86Z" fill="#10B981" stroke="#18181B" strokeWidth="2" />
          <path d="M74 78C60 48 84 36 96 66Z" fill="#06B6D4" stroke="#18181B" strokeWidth="2" />
          <path d="M104 84L132 104" stroke="#18181B" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="96" cy="80" r="2.2" fill="#FFFFFF" />
        </svg>
      );

    case 'geometric_phoenix':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <polygon points="100,32 118,74 100,98 82,74" fill="#F59E0B" stroke="#18181B" strokeWidth="2" />
          <polygon points="34,64 82,74 74,116 42,96" fill="#EA580C" stroke="#18181B" strokeWidth="2" />
          <polygon points="166,64 118,74 126,116 158,96" fill="#DC2626" stroke="#18181B" strokeWidth="2" />
          <polygon points="100,98 124,140 100,172 76,140" fill="#F97316" stroke="#18181B" strokeWidth="2" />
          <polygon points="100,116 112,142 100,162 88,142" fill="#FDE047" stroke="#18181B" strokeWidth="1.6" />
        </svg>
      );

    case 'traditional_tiger':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <circle cx="100" cy="102" r="52" fill="#F97316" stroke="#18181B" strokeWidth="2.5" />
          <circle cx="60" cy="60" r="14" fill="#EA580C" stroke="#18181B" strokeWidth="2" />
          <circle cx="140" cy="60" r="14" fill="#EA580C" stroke="#18181B" strokeWidth="2" />
          <path d="M84 124C84 112 116 112 116 124C116 138 84 138 84 124Z" fill="#FEF3C7" stroke="#18181B" strokeWidth="2" />
          <polygon points="92,118 108,118 100,128" fill="#DC2626" stroke="#18181B" strokeWidth="1.5" />
          <circle cx="82" cy="92" r="6" fill="#FDE047" stroke="#18181B" strokeWidth="1.8" />
          <circle cx="118" cy="92" r="6" fill="#FDE047" stroke="#18181B" strokeWidth="1.8" />
          <path d="M100 54V74M70 72L82 80M130 72L118 80M58 104H74M142 104H126" stroke="#18181B" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    case 'watercolor_butterfly':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={g1} x1="36" y1="48" x2="164" y2="150" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#EC4899" />
              <stop offset="50%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
          </defs>
          <path d="M100 92C80 48 36 46 42 86C46 110 74 114 96 106Z" fill={`url(#${g1})`} stroke="#18181B" strokeWidth="2" />
          <path d="M100 92C120 48 164 46 158 86C154 110 126 114 104 106Z" fill={`url(#${g1})`} stroke="#18181B" strokeWidth="2" />
          <path d="M96 108C74 116 58 144 76 154C92 162 98 134 100 116Z" fill="#F59E0B" stroke="#18181B" strokeWidth="2" />
          <path d="M104 108C126 116 142 144 124 154C108 162 102 134 100 116Z" fill="#F59E0B" stroke="#18181B" strokeWidth="2" />
          <rect x="97" y="76" width="6" height="58" rx="3" fill="#18181B" />
          <path d="M98 76C92 60 84 56 80 58M102 76C108 60 116 56 120 58" stroke="#18181B" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'dragon_scroll':
    default:
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <path
            d="M54 148C42 118 68 92 100 92C132 92 146 68 124 48C104 32 76 48 82 70C86 86 116 96 126 122C134 144 114 166 86 158"
            stroke="#059669"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M54 148C42 118 68 92 100 92C132 92 146 68 124 48C104 32 76 48 82 70C86 86 116 96 126 122C134 144 114 166 86 158"
            stroke="#18181B"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="122" cy="48" r="12" fill="#DC2626" stroke="#18181B" strokeWidth="2" />
          <circle cx="126" cy="46" r="3" fill="#FDE047" />
          <circle cx="72" cy="140" r="9" fill="#F59E0B" stroke="#18181B" strokeWidth="1.8" />
        </svg>
      );

    case 'prism_whale':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={g1} x1="35" y1="60" x2="165" y2="145" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0EA5E9" />
              <stop offset="55%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#4F46E5" />
            </linearGradient>
          </defs>
          <path d="M38 118C52 84 96 66 138 78C152 82 162 96 164 108C144 122 108 134 72 130L46 146L52 126Z" fill={`url(#${g1})`} stroke="#18181B" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="74,90 106,80 124,104 82,114" fill="#38BDF8" fillOpacity="0.45" stroke="#1E3A8A" strokeWidth="1.2" />
          <path d="M150 96C164 82 178 82 182 94C172 98 164 102 158 106Z" fill="#06B6D4" stroke="#18181B" strokeWidth="1.8" />
          <path d="M40 152C70 144 122 146 162 138" stroke="#0284C7" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="6 4" />
          <circle cx="124" cy="96" r="3" fill="#FEF08A" />
        </svg>
      );

    case 'phoenix_feather':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={g1} x1="45" y1="155" x2="155" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#991B1B" />
              <stop offset="50%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#FBBF24" />
            </linearGradient>
          </defs>
          <path d="M48 158C68 122 104 82 154 44" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M154 44C144 76 122 108 92 130C78 140 62 146 48 158C56 130 74 96 106 70C122 56 138 48 154 44Z" fill={`url(#${g1})`} stroke="#18181B" strokeWidth="2" strokeLinejoin="round" />
          <path d="M92 94L70 84M112 78L94 64M126 98L142 94M104 118L124 116" stroke="#FEF08A" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="148" cy="54" r="4" fill="#FDE047" />
        </svg>
      );

    case 'emerald_fern':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={g1} x1="40" y1="40" x2="160" y2="160" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="55%" stopColor="#059669" />
              <stop offset="100%" stopColor="#064E3B" />
            </linearGradient>
          </defs>
          <path d="M62 152C44 120 48 76 76 52C104 28 148 40 156 76" stroke="#065F46" strokeWidth="2.5" strokeLinecap="round" />
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse
              key={i}
              cx={62 + i * 20}
              cy={132 - i * 20}
              rx="14"
              ry="7"
              transform={`rotate(${-35 + i * 12} ${62 + i * 20} ${132 - i * 20})`}
              fill={`url(#${g1})`}
              stroke="#18181B"
              strokeWidth="1.5"
            />
          ))}
          <circle cx="104" cy="108" r="14" fill="#FB7185" stroke="#18181B" strokeWidth="1.8" />
          <circle cx="104" cy="108" r="5" fill="#FDE047" />
        </svg>
      );

    case 'celestial_saturn':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={g1} x1="65" y1="65" x2="135" y2="135" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F472B6" />
              <stop offset="55%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#312E81" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="34" fill={`url(#${g1})`} stroke="#18181B" strokeWidth="2.2" />
          <ellipse cx="100" cy="100" rx="68" ry="18" transform="rotate(-22 100 100)" stroke="#F59E0B" strokeWidth="4" />
          <ellipse cx="100" cy="100" rx="56" ry="13" transform="rotate(-22 100 100)" stroke="#38BDF8" strokeWidth="1.6" />
          <circle cx="48" cy="64" r="4" fill="#FBBF24" stroke="#18181B" strokeWidth="1" />
          <circle cx="152" cy="134" r="3.5" fill="#38BDF8" stroke="#18181B" strokeWidth="1" />
        </svg>
      );

    case 'golden_lion_crest':
      return (
        <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
          <defs>
            <radialGradient id={g1} cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="65%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#78350F" />
            </radialGradient>
          </defs>
          <polygon points="100,28 144,54 158,104 134,154 100,172 66,154 42,104 56,54" fill={`url(#${g1})`} stroke="#18181B" strokeWidth="2.2" />
          <polygon points="100,52 128,74 122,126 100,144 78,126 72,74" fill="#FEF3C7" stroke="#18181B" strokeWidth="2" />
          <circle cx="88" cy="92" r="4.5" fill="#18181B" />
          <circle cx="112" cy="92" r="4.5" fill="#18181B" />
          <polygon points="94,108 106,108 100,118" fill="#991B1B" />
          <path d="M100 18L108 32H92Z" fill="#DC2626" stroke="#18181B" strokeWidth="1.4" />
        </svg>
      );

      case 'indigo_crane':
        return (
          <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
            <defs>
              <linearGradient id={g1} x1="40" y1="45" x2="155" y2="145" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="55%" stopColor="#1D4ED8" />
                <stop offset="100%" stopColor="#1E1B4B" />
              </linearGradient>
            </defs>
            <circle cx="116" cy="74" r="32" fill="#EF4444" fillOpacity="0.85" />
            <path d="M38 118C62 94 86 96 106 104C122 80 144 58 164 48C144 82 128 106 108 122C94 138 78 148 58 154L74 128Z" fill={`url(#${g1})`} stroke="#18181B" strokeWidth="2" strokeLinejoin="round" />
            <path d="M108 122L152 132L122 108" fill="#E0F2FE" stroke="#18181B" strokeWidth="1.8" />
            <circle cx="140" cy="64" r="3" fill="#FEF08A" />
          </svg>
        );
    }
  };

  if (!bwClass) {
    return renderSvg();
  }

  return (
    <div className={`${className} ${bwClass} flex items-center justify-center`}>
      {renderSvg()}
    </div>
  );
};

interface CombinedTattooCanvasProps {
  artworkKeys?: ArtworkKey[];
  items?: TattooArtworkItem[];
  inkMode?: InkMode;
  comboLayout?: ComboLayout;
  className?: string;
}

export const CombinedTattooCanvas: React.FC<CombinedTattooCanvasProps> = ({
  artworkKeys,
  items,
  inkMode = 'color',
  comboLayout = 'layered',
  className = 'w-full h-full',
}) => {
  const resolvedItems: TattooArtworkItem[] = (
    items && items.length > 0
      ? items
      : (artworkKeys ?? []).map((k) => ({ artworkKey: k }))
  ).slice(0, 3);
  const filterClass = inkMode === 'bw' ? 'grayscale contrast-125' : '';

  if (resolvedItems.length <= 1) {
    const first = resolvedItems[0] ?? { artworkKey: 'crescent_wave' as ArtworkKey };
    return (
      <div className={`${className} ${filterClass} flex items-center justify-center`}>
        <TattooIllustration
          artworkKey={first.artworkKey}
          customImageUrl={first.customImageUrl}
          inkPalette={first.inkPalette}
        />
      </div>
    );
  }

  if (comboLayout === 'vertical') {
    return (
      <div
        className={`${className} ${filterClass} flex flex-col items-center justify-center`}
      >
        {resolvedItems.map((item, idx) => (
          <div
            key={`${item.artworkKey}-${idx}`}
            className="flex items-center justify-center"
            style={{
              width: idx === 0 ? '62%' : '48%',
              height: `${Math.round(100 / resolvedItems.length)}%`,
              marginTop: idx === 0 ? 0 : '-6%',
            }}
          >
            <TattooIllustration
              artworkKey={item.artworkKey}
              customImageUrl={item.customImageUrl}
              inkPalette={item.inkPalette}
            />
          </div>
        ))}
      </div>
    );
  }

  if (comboLayout === 'horizontal') {
    return (
      <div
        className={`${className} ${filterClass} flex items-center justify-center`}
      >
        {resolvedItems.map((item, idx) => (
          <div
            key={`${item.artworkKey}-${idx}`}
            className="flex items-center justify-center"
            style={{
              width: `${Math.round(100 / resolvedItems.length)}%`,
              height: idx === 0 ? '70%' : '56%',
              marginLeft: idx === 0 ? 0 : '-6%',
            }}
          >
            <TattooIllustration
              artworkKey={item.artworkKey}
              customImageUrl={item.customImageUrl}
              inkPalette={item.inkPalette}
            />
          </div>
        ))}
      </div>
    );
  }

  // Default: 'layered' bespoke composition
  return (
    <div className={`${className} ${filterClass} relative flex items-center justify-center`}>
      {resolvedItems[1] && (
        <div className="absolute -top-2 -right-2 w-[56%] h-[56%] opacity-90 rotate-6">
          <TattooIllustration
            artworkKey={resolvedItems[1].artworkKey}
            customImageUrl={resolvedItems[1].customImageUrl}
            inkPalette={resolvedItems[1].inkPalette}
          />
        </div>
      )}
      {resolvedItems[2] && (
        <div className="absolute -bottom-2 -left-2 w-[50%] h-[50%] opacity-90 -rotate-6">
          <TattooIllustration
            artworkKey={resolvedItems[2].artworkKey}
            customImageUrl={resolvedItems[2].customImageUrl}
            inkPalette={resolvedItems[2].inkPalette}
          />
        </div>
      )}
      <div className="relative z-10 w-[72%] h-[72%]">
        <TattooIllustration
          artworkKey={resolvedItems[0].artworkKey}
          customImageUrl={resolvedItems[0].customImageUrl}
          inkPalette={resolvedItems[0].inkPalette}
        />
      </div>
    </div>
  );
};

interface BodyPlacementPreviewProps {
  placement: BodyPlacement;
  size: TattooSize;
  artworkKey: ArtworkKey;
  customImageUrl?: string;
  inkPalette?: TattooDesign['inkPalette'];
  combinedArtworkKeys?: ArtworkKey[];
  combinedItems?: TattooArtworkItem[];
  inkMode?: InkMode;
  onChangeInkMode?: (mode: InkMode) => void;
  comboLayout?: ComboLayout;
  designTitle?: string;
  onSelectPlacement: (placement: BodyPlacement) => void;
  uploadedPhotoUrl?: string | null;
}

const MODEL_PHOTOS: Record<ModelGender, { front: string; back: string; leg: string }> = {
  men: {
    front: menFrontImg,
    back: menBackImg,
    leg: menLegImg,
  },
  women: {
    front: womenFrontImg,
    back: womenBackImg,
    leg: womenLegImg,
  },
};

const MODEL_PHOTO_FILENAMES: Record<ModelGender, { front: string; back: string; leg: string }> = {
  men: {
    front: 'model_men_front_torso_1796708687882.jpg',
    back: 'model_men_back_view_1796708687553.jpg',
    leg: 'model_men_leg_ankle_1796708687942.jpg',
  },
  women: {
    front: 'model_women_front_modest_1796709574315.jpg',
    back: 'model_women_back_modest_1796709575461.jpg',
    leg: 'model_women_leg_modest_1796709574261.jpg',
  },
};

const loadedImageCache = new Set<string>();
let preloadStarted = false;

function getModelCandidates(
  gender: ModelGender,
  angle: PhotoAngle,
  uploadedPhotoUrl?: string | null
): string[] {
  if (uploadedPhotoUrl) return [uploadedPhotoUrl];
  const primary = MODEL_PHOTOS[gender][angle];
  const filename = MODEL_PHOTO_FILENAMES[gender][angle];
  const baseUrl = import.meta.env.BASE_URL || './';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const candidates = [
    primary,
    `${normalizedBase}src/assets/images/${filename}`,
    `./src/assets/images/${filename}`,
  ];
  return Array.from(new Set(candidates.filter(Boolean)));
}

export function preloadAllModelPhotos(): void {
  if (typeof window === 'undefined' || preloadStarted) return;
  preloadStarted = true;
  const urls = [
    menFrontImg,
    menBackImg,
    menLegImg,
    womenFrontImg,
    womenBackImg,
    womenLegImg,
  ];
  urls.forEach((url) => {
    if (loadedImageCache.has(url)) return;
    const img = new window.Image();
    img.decoding = 'async';
    img.onload = () => {
      if (img.naturalWidth > 0) {
        loadedImageCache.add(url);
      }
    };
    img.src = url;
  });
}

type PhotoAngle = 'front' | 'back' | 'leg';

const PLACEMENT_COORDS_BY_GENDER: Record<
  ModelGender,
  Record<
    BodyPlacement,
    { angle: PhotoAngle; x: number; y: number; defaultZoom: number; basePx: number }
  >
> = {
  men: {
    'Behind Ear': { angle: 'front', x: 40.5, y: 18.5, defaultZoom: 2.3, basePx: 26 },
    Neck: { angle: 'front', x: 50, y: 28.5, defaultZoom: 2.0, basePx: 36 },
    'Nape (Back Neck)': { angle: 'back', x: 50, y: 24.5, defaultZoom: 2.1, basePx: 36 },
    Collarbone: { angle: 'front', x: 61, y: 33.5, defaultZoom: 1.75, basePx: 44 },
    Chest: { angle: 'front', x: 40, y: 40, defaultZoom: 1.5, basePx: 64 },
    Sternum: { angle: 'front', x: 50, y: 43.5, defaultZoom: 1.65, basePx: 50 },
    'Ribs / Side': { angle: 'front', x: 64.5, y: 53, defaultZoom: 1.7, basePx: 50 },
    'Stomach / Abdomen': { angle: 'front', x: 50, y: 58.5, defaultZoom: 1.55, basePx: 60 },
    Shoulder: { angle: 'front', x: 26.5, y: 36, defaultZoom: 1.7, basePx: 50 },
    'Upper Arm': { angle: 'front', x: 23.5, y: 46.5, defaultZoom: 1.8, basePx: 48 },
    'Inner Bicep': { angle: 'front', x: 68.5, y: 48.5, defaultZoom: 1.85, basePx: 42 },
    Elbow: { angle: 'front', x: 77.5, y: 55.5, defaultZoom: 2.0, basePx: 36 },
    Forearm: { angle: 'front', x: 22.5, y: 61.5, defaultZoom: 1.9, basePx: 44 },
    Wrist: { angle: 'front', x: 22, y: 72.5, defaultZoom: 2.15, basePx: 32 },
    'Hand / Fingers': { angle: 'front', x: 23.5, y: 84, defaultZoom: 2.3, basePx: 28 },
    'Upper Back': { angle: 'back', x: 50, y: 32, defaultZoom: 1.55, basePx: 68 },
    'Shoulder Blade': { angle: 'back', x: 37, y: 37.5, defaultZoom: 1.65, basePx: 52 },
    Back: { angle: 'back', x: 62, y: 40, defaultZoom: 1.45, basePx: 74 },
    Spine: { angle: 'back', x: 50, y: 47, defaultZoom: 1.6, basePx: 58 },
    'Lower Back': { angle: 'back', x: 50, y: 59, defaultZoom: 1.65, basePx: 62 },
    'Hip / Waist': { angle: 'leg', x: 32, y: 14, defaultZoom: 1.75, basePx: 48 },
    Thigh: { angle: 'leg', x: 38, y: 41, defaultZoom: 1.65, basePx: 58 },
    Knee: { angle: 'leg', x: 36.5, y: 53, defaultZoom: 1.85, basePx: 44 },
    Leg: { angle: 'leg', x: 36, y: 65, defaultZoom: 1.65, basePx: 56 },
    'Calf / Shin': { angle: 'leg', x: 64, y: 67, defaultZoom: 1.75, basePx: 52 },
    Ankle: { angle: 'leg', x: 37, y: 86, defaultZoom: 2.05, basePx: 38 },
    'Foot / Toe': { angle: 'leg', x: 34.5, y: 94, defaultZoom: 2.25, basePx: 32 },
  },
  women: {
    'Behind Ear': { angle: 'front', x: 40, y: 22.5, defaultZoom: 2.3, basePx: 24 },
    Neck: { angle: 'front', x: 50, y: 33.5, defaultZoom: 2.0, basePx: 34 },
    'Nape (Back Neck)': { angle: 'back', x: 50, y: 36, defaultZoom: 2.1, basePx: 34 },
    Collarbone: { angle: 'front', x: 61, y: 38, defaultZoom: 1.8, basePx: 40 },
    Chest: { angle: 'front', x: 50, y: 44, defaultZoom: 1.65, basePx: 46 },
    Sternum: { angle: 'front', x: 50, y: 52, defaultZoom: 1.7, basePx: 44 },
    'Ribs / Side': { angle: 'front', x: 66, y: 58, defaultZoom: 1.75, basePx: 44 },
    'Stomach / Abdomen': { angle: 'front', x: 50, y: 68, defaultZoom: 1.65, basePx: 50 },
    Shoulder: { angle: 'front', x: 25.5, y: 43, defaultZoom: 1.75, basePx: 44 },
    'Upper Arm': { angle: 'front', x: 22.5, y: 53, defaultZoom: 1.85, basePx: 42 },
    'Inner Bicep': { angle: 'front', x: 73, y: 54, defaultZoom: 1.9, basePx: 38 },
    Elbow: { angle: 'front', x: 79.5, y: 62, defaultZoom: 2.05, basePx: 34 },
    Forearm: { angle: 'front', x: 20.5, y: 68.5, defaultZoom: 2.0, basePx: 38 },
    Wrist: { angle: 'front', x: 22, y: 77, defaultZoom: 2.25, basePx: 30 },
    'Hand / Fingers': { angle: 'front', x: 24, y: 83, defaultZoom: 2.35, basePx: 26 },
    'Upper Back': { angle: 'back', x: 50, y: 43, defaultZoom: 1.6, basePx: 54 },
    'Shoulder Blade': { angle: 'back', x: 36.5, y: 48, defaultZoom: 1.7, basePx: 46 },
    Back: { angle: 'back', x: 63, y: 48, defaultZoom: 1.6, basePx: 50 },
    Spine: { angle: 'back', x: 50, y: 56, defaultZoom: 1.65, basePx: 50 },
    'Lower Back': { angle: 'back', x: 50, y: 74, defaultZoom: 1.7, basePx: 54 },
    'Hip / Waist': { angle: 'leg', x: 33, y: 14, defaultZoom: 1.8, basePx: 44 },
    Thigh: { angle: 'leg', x: 39, y: 34, defaultZoom: 1.7, basePx: 52 },
    Knee: { angle: 'leg', x: 39, y: 56, defaultZoom: 1.9, basePx: 40 },
    Leg: { angle: 'leg', x: 40, y: 72, defaultZoom: 1.85, basePx: 44 },
    'Calf / Shin': { angle: 'leg', x: 58, y: 72, defaultZoom: 1.85, basePx: 44 },
    Ankle: { angle: 'leg', x: 42, y: 84, defaultZoom: 2.15, basePx: 34 },
    'Foot / Toe': { angle: 'leg', x: 41, y: 91, defaultZoom: 2.3, basePx: 30 },
  },
};

const SIZE_MULTIPLIER: Record<TattooSize, { mult: number; inches: string }> = {
  Small: { mult: 0.78, inches: '2.5" × 2.5"' },
  Medium: { mult: 1.0, inches: '4.5" × 4.5"' },
  Large: { mult: 1.28, inches: '7.5" × 7.5"' },
};

export const BodyPlacementPreview: React.FC<BodyPlacementPreviewProps> = ({
  placement,
  size,
  artworkKey,
  customImageUrl,
  inkPalette,
  combinedArtworkKeys,
  combinedItems,
  inkMode = 'color',
  onChangeInkMode,
  comboLayout = 'layered',
  designTitle,
  onSelectPlacement,
  uploadedPhotoUrl,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [gender, setGender] = useState<ModelGender>('men');
  const [localInkMode, setLocalInkMode] = useState<InkMode>(inkMode);
  const effectiveInkMode = onChangeInkMode ? inkMode : localInkMode;

  const coord = PLACEMENT_COORDS_BY_GENDER[gender][placement];
  const [zoom, setZoom] = useState<number>(coord.defaultZoom);
  const [fineScale, setFineScale] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);
  const [offset, setOffset] = useState<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const [dragging, setDragging] = useState(false);

  const photoCandidates = getModelCandidates(gender, coord.angle, uploadedPhotoUrl);
  const candidatesKey = photoCandidates.join('|');
  const [candidateIndex, setCandidateIndex] = useState(0);
  const activeSrc = photoCandidates[candidateIndex] ?? '';
  const activeSrcRef = useRef(activeSrc);
  activeSrcRef.current = activeSrc;
  const [imgLoaded, setImgLoaded] = useState<boolean>(() =>
    activeSrc ? loadedImageCache.has(activeSrc) : false
  );
  const [imgError, setImgError] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; dx: number; dy: number } | null>(null);

  useEffect(() => {
    preloadAllModelPhotos();
  }, []);

  useEffect(() => {
    setZoom(coord.defaultZoom);
    setOffset({ dx: 0, dy: 0 });
  }, [placement, gender, coord.defaultZoom]);

  useEffect(() => {
    setCandidateIndex(0);
    setImgError(false);
    const firstSrc = photoCandidates[0] ?? '';
    setImgLoaded(Boolean(firstSrc && loadedImageCache.has(firstSrc)));
  }, [candidatesKey]);

  useEffect(() => {
    if (!activeSrc) return;
    if (loadedImageCache.has(activeSrc)) {
      setImgLoaded(true);
      return;
    }
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      loadedImageCache.add(activeSrc);
      setImgLoaded(true);
    } else {
      setImgLoaded(false);
    }
  }, [activeSrc]);

  const activeItems: TattooArtworkItem[] =
    combinedItems && combinedItems.length > 0
      ? combinedItems
      : combinedArtworkKeys && combinedArtworkKeys.length > 0
        ? combinedArtworkKeys.map((k, idx) =>
            idx === 0 ? { artworkKey: k, customImageUrl, inkPalette } : { artworkKey: k }
          )
        : [{ artworkKey, customImageUrl, inkPalette }];

  const sizeSpec = SIZE_MULTIPLIER[size];
  const tattooPx = Math.round(coord.basePx * sizeSpec.mult * (fineScale / 100));

  const handleSetInk = (mode: InkMode) => {
    if (onChangeInkMode) {
      onChangeInkMode(mode);
    } else {
      setLocalInkMode(mode);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      dx: offset.dx,
      dy: offset.dy,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const deltaXPercent = ((e.clientX - dragStartRef.current.x) / (rect.width * zoom)) * 100;
    const deltaYPercent = ((e.clientY - dragStartRef.current.y) / (rect.height * zoom)) * 100;
    setOffset({
      dx: Math.max(-22, Math.min(22, dragStartRef.current.dx + deltaXPercent)),
      dy: Math.max(-22, Math.min(22, dragStartRef.current.dy + deltaYPercent)),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const anchorX = uploadedPhotoUrl ? 50 + offset.dx : coord.x + offset.dx;
  const anchorY = uploadedPhotoUrl ? 50 + offset.dy : coord.y + offset.dy;

  const sameAngleZones = (
    Object.keys(PLACEMENT_COORDS_BY_GENDER[gender]) as BodyPlacement[]
  ).filter((z) => PLACEMENT_COORDS_BY_GENDER[gender][z].angle === coord.angle);

  return (
    <div className="bg-white border border-[#E5E2DC] rounded-xl overflow-hidden">
      {/* Top Preview Toolbar: Men/Women Model + Color/B&W Ink Toggle */}
      <div className="px-4 py-3 border-b border-[#ECE9E2] bg-[#FAF9F7] flex flex-wrap items-center justify-between gap-3">
        {/* Men / Women Selector */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-[#6E6A63]">Model:</span>
          <div className="flex items-center bg-[#ECE9E2] p-0.5 rounded-lg">
            <button
              type="button"
              onClick={() => setGender('men')}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                gender === 'men'
                  ? 'bg-[#111111] text-white'
                  : 'text-[#57534E] hover:text-[#111111]'
              }`}
            >
              Men
            </button>
            <button
              type="button"
              onClick={() => setGender('women')}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                gender === 'women'
                  ? 'bg-[#111111] text-white'
                  : 'text-[#57534E] hover:text-[#111111]'
              }`}
            >
              Women
            </button>
          </div>
        </div>

        {/* Color Tattoo vs Black & Grey Toggle */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-[#6E6A63]">Ink:</span>
          <div className="flex items-center bg-[#ECE9E2] p-0.5 rounded-lg">
            <button
              type="button"
              onClick={() => handleSetInk('color')}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                effectiveInkMode === 'color'
                  ? 'bg-[#991B1B] text-white'
                  : 'text-[#57534E] hover:text-[#111111]'
              }`}
            >
              Color Tattoo
            </button>
            <button
              type="button"
              onClick={() => handleSetInk('bw')}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                effectiveInkMode === 'bw'
                  ? 'bg-[#111111] text-white'
                  : 'text-[#57534E] hover:text-[#111111]'
              }`}
            >
              Black &amp; Grey
            </button>
          </div>
        </div>
      </div>

      {/* Realistic Zoomable Model Photo Viewport */}
      <div
        ref={stageRef}
        className="relative w-full h-[380px] sm:h-[480px] bg-[#C5C0B7] overflow-hidden select-none flex items-center justify-center"
      >
        {/* Subtle studio shimmer backdrop while image is loading (image stays hidden until ready) */}
        {!imgLoaded && !imgError && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#D6D1C8] via-[#E3DFD7] to-[#C6C1B8] animate-pulse"
          />
        )}

        {/* Zoomed Container centered on the selected placement inside exact 3:4 model frame */}
        <div
          className={`${uploadedPhotoUrl ? 'w-full h-full' : 'aspect-[3/4] h-full'} relative transition-transform duration-200 ease-out`}
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: uploadedPhotoUrl ? '50% 50%' : `${coord.x}% ${coord.y}%`,
          }}
        >
          {!imgError && activeSrc ? (
            <img
              key={activeSrc}
              ref={imgRef}
              src={activeSrc}
              alt={`${gender === 'men' ? 'Men' : 'Women'} model ${placement} tattoo placement preview`}
              decoding="async"
              onLoad={(e) => {
                const el = e.currentTarget;
                const loadedUrl = activeSrc;
                if (el.naturalWidth > 0) {
                  const reveal = () => {
                    loadedImageCache.add(loadedUrl);
                    if (activeSrcRef.current === loadedUrl) {
                      setImgLoaded(true);
                    }
                  };
                  if (typeof el.decode === 'function') {
                    el.decode().then(reveal).catch(reveal);
                  } else {
                    reveal();
                  }
                }
              }}
              onError={() => {
                if (candidateIndex + 1 < photoCandidates.length) {
                  setCandidateIndex((prev) => prev + 1);
                  setImgLoaded(false);
                } else {
                  setImgError(true);
                  setImgLoaded(false);
                }
              }}
              className={`w-full h-full ${uploadedPhotoUrl ? 'object-contain' : 'object-cover object-center'} transition-opacity duration-200 ${
                imgLoaded ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
              }`}
              draggable={false}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#EDE9E1] via-[#DFDBD2] to-[#CFCAC0] flex flex-col items-center justify-center relative">
              <svg
                viewBox="0 0 220 320"
                className="w-48 h-72 opacity-30"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="110" cy="46" r="24" fill="#A8A29E" />
                <path
                  d="M68 86C68 78 78 72 110 72C142 72 152 78 152 86L168 176L146 180L138 124L134 294H114L110 202L106 294H86L82 124L74 180L52 176L68 86Z"
                  fill="#A8A29E"
                />
              </svg>
              <span className="text-[11px] font-medium text-[#57534E] mt-2">
                {gender === 'men' ? 'Men' : 'Women'} · {placement} Studio Guide
              </span>
            </div>
          )}

          {/* Interactive Clickable Zone Pins when zoomed out and image is ready */}
          {(imgLoaded || imgError) &&
            !uploadedPhotoUrl &&
            zoom <= 1.25 &&
            sameAngleZones.map((zoneKey) => {
              const zCoord = PLACEMENT_COORDS_BY_GENDER[gender][zoneKey];
              if (zoneKey === placement) return null;
              return (
                <button
                  key={zoneKey}
                  type="button"
                  onClick={() => onSelectPlacement(zoneKey)}
                  style={{ left: `${zCoord.x}%`, top: `${zCoord.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-full bg-white/90 text-[#111111] border border-[#111111]/40 text-[9px] font-semibold shadow-sm hover:bg-[#111111] hover:text-white cursor-pointer whitespace-nowrap"
                >
                  {zoneKey}
                </button>
              );
            })}

          {/* Realistic Tattoo Stencil Overlay on Skin (hidden until model surface is ready) */}
          {(imgLoaded || imgError) && (
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              title="Drag to fine-tune tattoo position on skin"
              style={{
                left: `${anchorX}%`,
                top: `${anchorY}%`,
                width: `${tattooPx}px`,
                height: `${tattooPx}px`,
                transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
                mixBlendMode: 'multiply',
                opacity: 0.9,
              }}
              className={`absolute cursor-grab active:cursor-grabbing touch-none ${
                dragging ? 'ring-1 ring-dashed ring-[var(--ink-accent)] rounded-md' : ''
              }`}
            >
              <CombinedTattooCanvas
                items={activeItems}
                inkMode={effectiveInkMode}
                comboLayout={comboLayout}
              />
            </div>
          )}
        </div>

        {/* Floating Top Info HUD */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          <div className="bg-[#111111]/85 backdrop-blur-xs text-white px-3 py-1.5 rounded-md text-xs flex items-center gap-2 max-w-[75%]">
            <span className="font-semibold truncate">
              {designTitle || 'Custom Tattoo'}
            </span>
            <span className="text-white/50">·</span>
            <span className="whitespace-nowrap">
              {placement} ({sizeSpec.inches})
            </span>
          </div>

          <div className="bg-[#111111]/85 backdrop-blur-xs text-white px-2.5 py-1.5 rounded-md font-mono text-[11px] tabular-nums">
            {zoom.toFixed(1)}x
          </div>
        </div>

        {/* Floating Zoom In / Zoom Out / Reset Controls */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-[#111111]/88 backdrop-blur-xs text-white p-1 rounded-lg shadow-md">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1.0, Number((z - 0.25).toFixed(2))))}
            aria-label="Zoom out model preview"
            className="w-8 h-8 flex items-center justify-center rounded hover:bg-white/15 cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <input
            type="range"
            min={1.0}
            max={2.6}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            aria-label="Preview zoom level"
            className="w-20 accent-[#DC2626] cursor-pointer"
          />
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.6, Number((z + 0.25).toFixed(2))))}
            aria-label="Zoom in model preview"
            className="w-8 h-8 flex items-center justify-center rounded hover:bg-white/15 cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1.0);
              setOffset({ dx: 0, dy: 0 });
            }}
            title="Show full model view (1.0x)"
            aria-label="Reset to full model view"
            className="px-2 h-8 text-[11px] font-medium rounded hover:bg-white/15 flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Full</span>
          </button>
        </div>

        {/* Drag Hint Bottom Left */}
        <div className="absolute bottom-3 left-3 bg-[#111111]/80 text-[#FAF9F7] px-2.5 py-1.5 rounded-md text-[11px] flex items-center gap-1.5 pointer-events-none">
          <Move className="w-3.5 h-3.5" />
          <span>Drag tattoo on skin to adjust</span>
        </div>
      </div>

      {/* Bottom Fine-Tune Bar: Size Scale & Rotation */}
      <div className="px-4 py-3 bg-[#FAF9F7] border-t border-[#ECE9E2] flex flex-wrap items-center justify-between gap-4 text-xs text-[#44403C]">
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2">
            <Maximize2 className="w-3.5 h-3.5 text-[#6E6A63]" />
            <span>Size Tune</span>
            <input
              type="range"
              min={70}
              max={140}
              value={fineScale}
              onChange={(e) => setFineScale(Number(e.target.value))}
              className="w-20 accent-[#991B1B] cursor-pointer"
            />
          </label>

          <label className="flex items-center gap-2">
            <RotateCw className="w-3.5 h-3.5 text-[#6E6A63]" />
            <span>Angle</span>
            <input
              type="range"
              min={-45}
              max={45}
              value={rotation}
              onChange={(e) => setRotation(Number(e.target.value))}
              className="w-20 accent-[#991B1B] cursor-pointer"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={() => {
            setZoom(coord.defaultZoom);
            setFineScale(100);
            setRotation(0);
            setOffset({ dx: 0, dy: 0 });
          }}
          className="text-[11px] font-semibold text-[#991B1B] hover:underline cursor-pointer whitespace-nowrap"
        >
          Re-center on {placement}
        </button>
      </div>
    </div>
  );
};

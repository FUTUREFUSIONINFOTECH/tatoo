import { AppThemeId } from '../types/inkstudio';

export interface AppThemeConfig {
  id: AppThemeId;
  name: string;
  tagline: string;
  swatches: [string, string, string];
  primary: string;
  accent: string;
  secondary: string;
  canvas: string;
  surfaceMuted: string;
  border: string;
  desk: string;
  heroGradient: string;
  sidebarGradient: string;
  ctaGradient: string;
  highlightOnDark: string;
}

export const APP_THEMES: AppThemeConfig[] = [
  {
    id: 'aurora',
    name: 'Aurora Multi',
    tagline: 'Indigo · Magenta · Teal',
    swatches: ['#4F46E5', '#DB2777', '#0D9488'],
    primary: '#312E81',
    accent: '#DB2777',
    secondary: '#0D9488',
    canvas: '#F8F7FD',
    surfaceMuted: '#EFEBF9',
    border: '#E2DCF2',
    desk: '#E4E0F2',
    heroGradient: 'linear-gradient(135deg, #1E1B4B 0%, #5B21B6 52%, #BE185D 100%)',
    sidebarGradient: 'linear-gradient(180deg, #1E1B4B 0%, #3730A3 60%, #701A75 100%)',
    ctaGradient: 'linear-gradient(135deg, #4F46E5 0%, #DB2777 100%)',
    highlightOnDark: '#F9A8D4',
  },
  {
    id: 'sunset',
    name: 'Sunset Coral',
    tagline: 'Coral · Saffron · Berry',
    swatches: ['#EA580C', '#D97706', '#BE123C'],
    primary: '#9A3412',
    accent: '#E11D48',
    secondary: '#D97706',
    canvas: '#FFFBF5',
    surfaceMuted: '#FEF0E1',
    border: '#F1DCC3',
    desk: '#EFE2D2',
    heroGradient: 'linear-gradient(135deg, #431407 0%, #C2410C 55%, #BE123C 100%)',
    sidebarGradient: 'linear-gradient(180deg, #2D0F07 0%, #7C2D12 60%, #9F1239 100%)',
    ctaGradient: 'linear-gradient(135deg, #EA580C 0%, #BE123C 100%)',
    highlightOnDark: '#FDBA74',
  },
  {
    id: 'peacock',
    name: 'Emerald Peacock',
    tagline: 'Emerald · Cyan · Royal',
    swatches: ['#059669', '#0891B2', '#2563EB'],
    primary: '#065F46',
    accent: '#0891B2',
    secondary: '#059669',
    canvas: '#F3FBF9',
    surfaceMuted: '#E2F5F1',
    border: '#CCE8E1',
    desk: '#DBEBE7',
    heroGradient: 'linear-gradient(135deg, #022C22 0%, #0F766E 55%, #1D4ED8 100%)',
    sidebarGradient: 'linear-gradient(180deg, #022C22 0%, #065F46 60%, #155E75 100%)',
    ctaGradient: 'linear-gradient(135deg, #059669 0%, #0284C7 100%)',
    highlightOnDark: '#5EEAD4',
  },
  {
    id: 'ocean',
    name: 'Cobalt Prism',
    tagline: 'Cobalt · Cyan · Violet',
    swatches: ['#2563EB', '#06B6D4', '#7C3AED'],
    primary: '#1E3A8A',
    accent: '#0284C7',
    secondary: '#7C3AED',
    canvas: '#F4F8FF',
    surfaceMuted: '#E6EEFF',
    border: '#D5E2FA',
    desk: '#DFE7F5',
    heroGradient: 'linear-gradient(135deg, #0F172A 0%, #1D4ED8 55%, #0E7490 100%)',
    sidebarGradient: 'linear-gradient(180deg, #0F172A 0%, #1E3A8A 60%, #4338CA 100%)',
    ctaGradient: 'linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)',
    highlightOnDark: '#7DD3FC',
  },
  {
    id: 'carnival',
    name: 'Neon Orchid',
    tagline: 'Orchid · Pink · Gold',
    swatches: ['#9333EA', '#EC4899', '#F59E0B'],
    primary: '#701A75',
    accent: '#DB2777',
    secondary: '#D97706',
    canvas: '#FDF7FF',
    surfaceMuted: '#F7E9FB',
    border: '#EAD4F3',
    desk: '#EDE1F3',
    heroGradient: 'linear-gradient(135deg, #3B0764 0%, #A21CAF 52%, #E11D48 100%)',
    sidebarGradient: 'linear-gradient(180deg, #2E1065 0%, #701A75 60%, #9D174D 100%)',
    ctaGradient: 'linear-gradient(135deg, #9333EA 0%, #EC4899 100%)',
    highlightOnDark: '#FDE047',
  },
  {
    id: 'obsidian',
    name: 'Classic Crimson',
    tagline: 'Obsidian · Crimson · Ivory',
    swatches: ['#111111', '#991B1B', '#D6D3CD'],
    primary: '#111111',
    accent: '#991B1B',
    secondary: '#44403C',
    canvas: '#FAF9F7',
    surfaceMuted: '#F5F3EE',
    border: '#E5E2DC',
    desk: '#E6E3DD',
    heroGradient: 'linear-gradient(135deg, #111111 0%, #1F1F23 65%, #450A0A 100%)',
    sidebarGradient: 'linear-gradient(180deg, #111111 0%, #18181B 100%)',
    ctaGradient: 'linear-gradient(135deg, #111111 0%, #991B1B 100%)',
    highlightOnDark: '#FCA5A5',
  },
];

export function getAppTheme(themeId?: string): AppThemeConfig {
  return APP_THEMES.find((t) => t.id === themeId) ?? APP_THEMES[0];
}

import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Check,
  ChevronRight,
  CreditCard,
  Download,
  ExternalLink,
  Layers,
  LayoutDashboard,
  LogOut,
  Percent,
  Plus,
  Search,
  Settings,
  Shield,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useInkStudio } from '../context/InkStudioContext';
import { ALL_BODY_PLACEMENTS, BODY_PLACEMENT_GROUPS, BodyRegionGroup } from '../data/seedData';
import {
  Appointment,
  AppointmentStatus,
  Artist,
  ArtworkKey,
  BodyPlacement,
  CategoryName,
  DemoPlatform,
  Enquiry,
  EnquiryStatus,
  PaymentMethod,
  PaymentType,
  TattooDesign,
  TattooSize,
} from '../types/inkstudio';
import { readUploadedDesignImage } from '../utils/imageUpload';
import { PhoneAuthPanel } from './PhoneAuthPanel';
import { TattooIllustration } from './TattooArtwork';
import { ThemePicker } from './ThemePicker';

type AdminMobileTab = 'overview' | 'orders' | 'studio' | 'pricing' | 'finance';
type OrdersSubTab = 'appointments' | 'enquiries';
type StudioSubTab = 'catalogue' | 'artists';
type PricingSubTab = 'rates' | 'offers';
type FinanceSubTab = 'payments' | 'reports';

interface AdminMobileAppViewProps {
  onNavigatePlatform?: (platform: DemoPlatform) => void;
}

const ARTWORK_OPTIONS: { key: ArtworkKey; label: string }[] = [
  { key: 'crescent_wave', label: 'Crescent Tide' },
  { key: 'peony_botanical', label: 'Crimson Peony' },
  { key: 'sacred_mandala', label: 'Chakra Mandala' },
  { key: 'dagger_rose', label: 'Dagger & Rose' },
  { key: 'koi_ink', label: 'Watercolor Koi' },
  { key: 'geometric_wolf', label: 'Prism Wolf' },
  { key: 'fineline_lotus', label: 'Magenta Lotus' },
  { key: 'neotrad_swallow', label: 'Azure Swallow' },
  { key: 'minimal_compass', label: 'North Compass' },
  { key: 'realistic_owl', label: 'Nocturne Owl' },
  { key: 'sun_moon_celestial', label: 'Solstice Sun & Moon' },
  { key: 'sakura_constellation', label: 'Sakura Branch' },
  { key: 'wildflower_bouquet', label: 'Meadow Wildflowers' },
  { key: 'hummingbird_hibiscus', label: 'Emerald Hummingbird' },
  { key: 'geometric_phoenix', label: 'Solar Phoenix' },
  { key: 'traditional_tiger', label: 'Royal Bengal Tiger' },
  { key: 'watercolor_butterfly', label: 'Monarch Butterfly' },
  { key: 'dragon_scroll', label: 'Jade Dragon' },
  { key: 'prism_whale', label: 'Ocean Prism Whale' },
  { key: 'phoenix_feather', label: 'Phoenix Feather' },
  { key: 'emerald_fern', label: 'Emerald Fern' },
  { key: 'celestial_saturn', label: 'Cosmic Saturn' },
  { key: 'golden_lion_crest', label: 'Sovereign Lion' },
  { key: 'indigo_crane', label: 'Azure Crane' },
];

const APPOINTMENT_STATUSES: AppointmentStatus[] = [
  'Pending confirmation',
  'Confirmed',
  'Rescheduled',
  'Completed',
  'Cancelled',
];

const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New',
  'Contact Pending',
  'Contacted',
  'Discussion',
  'Interested',
  'Converted',
  'Closed / Not Interested',
];

export const AdminMobileAppView: React.FC<AdminMobileAppViewProps> = ({
  onNavigatePlatform,
}) => {
  const {
    state,
    currentAdmin,
    logoutAdmin,
    updateAppointmentStatus,
    updateEnquiry,
    convertEnquiryToAppointment,
    recordPayment,
    saveDesign,
    toggleDesignActive,
    updatePricing,
    addDiscount,
    toggleDiscountActive,
    saveArtist,
    toggleArtistActive,
    toggleArtistSlotBlock,
  } = useInkStudio();

  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const [tab, setTab] = useState<AdminMobileTab>('overview');
  const [ordersSubTab, setOrdersSubTab] = useState<OrdersSubTab>('appointments');
  const [studioSubTab, setStudioSubTab] = useState<StudioSubTab>('catalogue');
  const [pricingSubTab, setPricingSubTab] = useState<PricingSubTab>('rates');
  const [financeSubTab, setFinanceSubTab] = useState<FinanceSubTab>('payments');

  const switchTab = (next: AdminMobileTab) => {
    setTab(next);
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filters
  const [aptSearch, setAptSearch] = useState('');
  const [aptFilter, setAptFilter] = useState<'All' | AppointmentStatus>('All');
  const [enqSearch, setEnqSearch] = useState('');
  const [enqFilter, setEnqFilter] = useState<'All' | EnquiryStatus>('All');
  const [catFilter, setCatFilter] = useState<'All' | CategoryName>('All');
  const [inkFilter, setInkFilter] = useState<'All' | 'Color' | 'Black & White'>('All');
  const [pricingRegionFilter, setPricingRegionFilter] = useState<BodyRegionGroup>('Head & Neck');
  const [scheduleDate, setScheduleDate] = useState('2026-12-10');

  // Settings / Profile sheet
  const [settingsSheetOpen, setSettingsSheetOpen] = useState(false);

  // Reschedule sheet
  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleSlot, setRescheduleSlot] = useState('');

  // Convert enquiry sheet
  const [convertTarget, setConvertTarget] = useState<Enquiry | null>(null);
  const [convDesignId, setConvDesignId] = useState(state.designs[0]?.id ?? '');
  const [convArtistId, setConvArtistId] = useState(state.artists[0]?.id ?? '');
  const [convPlacement, setConvPlacement] = useState<BodyPlacement>('Forearm');
  const [convSize, setConvSize] = useState<TattooSize>('Medium');
  const [convDate, setConvDate] = useState('2026-12-15');
  const [convSlot, setConvSlot] = useState('03:30 PM');

  // Payment sheet
  const [paySheetOpen, setPaySheetOpen] = useState(false);
  const [payAptId, setPayAptId] = useState(state.appointments[0]?.id ?? '');
  const [payAmount, setPayAmount] = useState('500');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('UPI');
  const [payType, setPayType] = useState<PaymentType>('Balance');
  const [payRef, setPayRef] = useState('');

  // Add / Edit Design sheet
  const [designSheetOpen, setDesignSheetOpen] = useState(false);
  const [editingDesignId, setEditingDesignId] = useState<string | undefined>(undefined);
  const [dTitle, setDTitle] = useState('');
  const [dCategory, setDCategory] = useState<CategoryName>('Minimal');
  const [dStyleNote, setDStyleNote] = useState('Fine-Line Studio Flash');
  const [dInkPalette, setDInkPalette] = useState<NonNullable<TattooDesign['inkPalette']>>('Full Color');
  const [dArtistId, setDArtistId] = useState(state.artists[0]?.id ?? '');
  const [dPrice, setDPrice] = useState('2500');
  const [dMinutes, setDMinutes] = useState('75');
  const [dArtwork, setDArtwork] = useState<ArtworkKey>('crescent_wave');
  const [dCustomImageUrl, setDCustomImageUrl] = useState<string | undefined>(undefined);
  const [dImageFileName, setDImageFileName] = useState('');
  const [dRecommendedPlacements, setDRecommendedPlacements] = useState<BodyPlacement[]>([
    'Forearm',
    'Upper Arm',
  ]);
  const [dDesc, setDDesc] = useState('');

  // Add / Edit Artist sheet
  const [artistSheetOpen, setArtistSheetOpen] = useState(false);
  const [editingArtistId, setEditingArtistId] = useState<string | undefined>(undefined);
  const [aName, setAName] = useState('');
  const [aRoleTitle, setARoleTitle] = useState('Tattoo Specialist');
  const [aSpecialties, setASpecialties] = useState<CategoryName[]>(['Minimal']);
  const [aWorkingHours, setAWorkingHours] = useState('Tue–Sun · 11:00 AM – 8:00 PM');
  const [aExperience, setAExperience] = useState('4');
  const [aBio, setABio] = useState('');
  const [aDefaultSlots, setADefaultSlots] = useState<string[]>([
    '11:00 AM',
    '01:00 PM',
    '03:30 PM',
    '05:30 PM',
  ]);
  const [aActive, setAActive] = useState(true);
  const [aError, setAError] = useState('');

  // New Discount form
  const [newPromoCode, setNewPromoCode] = useState('');
  const [newPromoLabel, setNewPromoLabel] = useState('');
  const [newPromoType, setNewPromoType] = useState<'percent' | 'flat'>('percent');
  const [newPromoValue, setNewPromoValue] = useState('10');

  // KPIs
  const totalCollected = useMemo(
    () =>
      state.payments
        .filter((p) => p.status === 'Verified')
        .reduce((acc, p) => acc + p.amount, 0),
    [state.payments]
  );

  const totalOutstanding = useMemo(
    () =>
      state.appointments
        .filter((a) => a.status !== 'Cancelled')
        .reduce((acc, a) => acc + Math.max(0, a.quote.total - a.totalPaid), 0),
    [state.appointments]
  );

  const openEnquiriesCount = useMemo(
    () =>
      state.enquiries.filter(
        (e) => e.status !== 'Converted' && e.status !== 'Closed / Not Interested'
      ).length,
    [state.enquiries]
  );

  const pendingAptsCount = useMemo(
    () => state.appointments.filter((a) => a.status === 'Pending confirmation').length,
    [state.appointments]
  );

  const methodTotals = useMemo(() => {
    const map: Record<PaymentMethod, number> = {
      Razorpay: 0,
      UPI: 0,
      Cash: 0,
      'Card/POS': 0,
    };
    state.payments.forEach((p) => {
      if (p.status === 'Verified') {
        map[p.method] = (map[p.method] ?? 0) + p.amount;
      }
    });
    return map;
  }, [state.payments]);

  const filteredAppointments = useMemo(() => {
    const q = aptSearch.trim().toLowerCase();
    return state.appointments.filter((a) => {
      if (aptFilter !== 'All' && a.status !== aptFilter) return false;
      if (
        q &&
        !a.id.toLowerCase().includes(q) &&
        !a.customerName.toLowerCase().includes(q) &&
        !a.designTitle.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.appointments, aptSearch, aptFilter]);

  const filteredEnquiries = useMemo(() => {
    const q = enqSearch.trim().toLowerCase();
    return state.enquiries.filter((e) => {
      if (enqFilter !== 'All' && e.status !== enqFilter) return false;
      if (
        q &&
        !e.id.toLowerCase().includes(q) &&
        !e.name.toLowerCase().includes(q) &&
        !e.tattooIdea.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.enquiries, enqSearch, enqFilter]);

  const filteredDesigns = useMemo(
    () =>
      state.designs
        .filter((d) => catFilter === 'All' || d.category === catFilter)
        .filter((d) => {
          if (inkFilter === 'Black & White') return d.inkPalette === 'Black & Grey';
          if (inkFilter === 'Color') return d.inkPalette !== 'Black & Grey';
          return true;
        }),
    [state.designs, catFilter, inkFilter]
  );

  const pricingPlacements = useMemo(() => {
    if (pricingRegionFilter === 'All') return ALL_BODY_PLACEMENTS;
    return BODY_PLACEMENT_GROUPS.find((g) => g.region === pricingRegionFilter)?.placements ?? [];
  }, [pricingRegionFilter]);

  const openPaySheet = (apt?: Appointment) => {
    const target = apt ?? state.appointments[0];
    if (!target) return;
    const rem = Math.max(0, target.quote.total - target.totalPaid);
    setPayAptId(target.id);
    setPayAmount(String(rem > 0 ? rem : target.quote.recommendedAdvance));
    setPayType(target.totalPaid === 0 ? 'Advance' : 'Balance');
    setPayMethod('UPI');
    setPayRef('');
    setPaySheetOpen(true);
  };

  const openDesignSheet = (design?: TattooDesign) => {
    if (design) {
      setEditingDesignId(design.id);
      setDTitle(design.title);
      setDCategory(design.category);
      setDStyleNote(design.styleNote);
      setDInkPalette(design.inkPalette ?? 'Full Color');
      setDArtistId(design.artistId);
      setDPrice(String(design.basePrice));
      setDMinutes(String(design.estimatedMinutes));
      setDArtwork(design.artworkKey);
      setDCustomImageUrl(design.customImageUrl);
      setDImageFileName(design.customImageUrl ? 'Attached Design Image' : '');
      setDRecommendedPlacements(
        design.recommendedPlacements?.length ? design.recommendedPlacements : ['Forearm', 'Upper Arm']
      );
      setDDesc(design.description);
    } else {
      setEditingDesignId(undefined);
      setDTitle('');
      setDCategory('Minimal');
      setDStyleNote('Fine-Line Studio Flash');
      setDInkPalette('Full Color');
      setDArtistId(state.artists[0]?.id ?? '');
      setDPrice('2500');
      setDMinutes('75');
      setDArtwork('crescent_wave');
      setDCustomImageUrl(undefined);
      setDImageFileName('');
      setDRecommendedPlacements(['Forearm', 'Upper Arm']);
      setDDesc('');
    }
    setDesignSheetOpen(true);
  };

  const openArtistSheet = (artist?: Artist) => {
    setAError('');
    if (artist) {
      setEditingArtistId(artist.id);
      setAName(artist.name);
      setARoleTitle(artist.roleTitle);
      setASpecialties(artist.specialties.length ? artist.specialties : ['Minimal']);
      setAWorkingHours(artist.workingHours);
      setAExperience(String(artist.experienceYears));
      setABio(artist.bio);
      setADefaultSlots(
        artist.defaultSlots.length
          ? artist.defaultSlots
          : ['11:00 AM', '01:00 PM', '03:30 PM', '05:30 PM']
      );
      setAActive(artist.active);
    } else {
      setEditingArtistId(undefined);
      setAName('');
      setARoleTitle('Tattoo Specialist');
      setASpecialties(['Minimal']);
      setAWorkingHours('Tue–Sun · 11:00 AM – 8:00 PM');
      setAExperience('4');
      setABio('');
      setADefaultSlots(['11:00 AM', '01:00 PM', '03:30 PM', '05:30 PM']);
      setAActive(true);
    }
    setArtistSheetOpen(true);
  };

  const handleDesignImageAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const optimized = await readUploadedDesignImage(file);
      setDCustomImageUrl(optimized);
      setDImageFileName(file.name);
      if (!dTitle.trim()) {
        const clean = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        if (clean) setDTitle(clean);
      }
    } catch {
      // ignore unreadable image
    }
    e.target.value = '';
  };

  const handleSaveDesign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dTitle.trim()) return;
    saveDesign({
      id: editingDesignId,
      title: dTitle.trim(),
      category: dCategory,
      styleNote: dStyleNote.trim() || 'Studio Flash',
      inkPalette: dInkPalette,
      artistId: dArtistId,
      description: dDesc.trim() || 'Custom studio tattoo flash composition.',
      artworkKey: dArtwork,
      customImageUrl: dCustomImageUrl,
      basePrice: Number(dPrice) || 2000,
      estimatedMinutes: Number(dMinutes) || 60,
      active: true,
      recommendedPlacements:
        dRecommendedPlacements.length > 0 ? dRecommendedPlacements : ['Forearm', 'Upper Arm'],
    });
    setDesignSheetOpen(false);
  };

  const handleSaveArtist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aName.trim()) {
      setAError('Artist name is required.');
      return;
    }
    if (aSpecialties.length === 0) {
      setAError('Select at least one specialty.');
      return;
    }
    if (aDefaultSlots.length === 0) {
      setAError('Select at least one booking slot.');
      return;
    }
    saveArtist({
      id: editingArtistId,
      name: aName.trim(),
      roleTitle: aRoleTitle.trim() || 'Resident Tattoo Artist',
      specialties: aSpecialties,
      workingHours: aWorkingHours.trim() || 'Tue–Sun · 11:00 AM – 8:00 PM',
      experienceYears: Math.max(0, Number(aExperience) || 1),
      bio: aBio.trim() || 'Custom tattoo specialist at InkStudio.',
      active: aActive,
      defaultSlots: aDefaultSlots,
    });
    setArtistSheetOpen(false);
  };

  const handleExportCsv = () => {
    const headers = ['ID', 'Customer', 'Design', 'Method', 'Type', 'Amount', 'Reference', 'Date'];
    const rows = state.payments.map((p) => [
      p.id,
      `"${p.customerName}"`,
      `"${p.designTitle}"`,
      p.method,
      p.type,
      String(p.amount),
      p.gatewayRef,
      p.paidAt.slice(0, 10),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'inkstudio_collections_report.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!currentAdmin) {
    return (
      <div className="h-full flex flex-col bg-[#FAF9F7] text-[#111111]">
        <header className="h-[52px] shrink-0 bg-[#111111] text-white px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#FCA5A5]" />
            <span className="font-display text-lg font-semibold">InkStudio Admin</span>
          </div>
          {onNavigatePlatform && (
            <button
              type="button"
              onClick={() => onNavigatePlatform('admin')}
              className="text-[11px] font-medium text-white/80 hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <ExternalLink className="w-3 h-3" />
              <span>Admin Web</span>
            </button>
          )}
        </header>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <PhoneAuthPanel role="admin" compact />
          <div className="bg-white border border-[#E5E2DC] rounded-xl p-4">
            <ThemePicker variant="card" />
          </div>
        </div>
      </div>
    );
  }

  const headerSubtitle =
    tab === 'overview'
      ? 'Overview'
      : tab === 'orders'
        ? ordersSubTab === 'appointments'
          ? 'Appointments'
          : 'Enquiries'
        : tab === 'studio'
          ? studioSubTab === 'catalogue'
            ? 'Design Catalogue'
            : 'Artist Roster'
          : tab === 'pricing'
            ? pricingSubTab === 'rates'
              ? 'Rates & Tax'
              : 'Promo Offers'
            : financeSubTab === 'payments'
              ? 'Payments'
              : 'Reports';

  return (
    <div className="h-full flex flex-col bg-[#FAF9F7] text-[#111111] relative overflow-hidden">
      {/* Compact 52px Admin Mobile Header */}
      <header className="h-[52px] shrink-0 bg-[#111111] text-white px-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Shield className="w-4 h-4 text-[#FCA5A5] shrink-0" />
          <div className="min-w-0 flex items-baseline gap-1.5">
            <span className="font-display text-lg font-semibold leading-none">Admin</span>
            <span className="text-[10px] text-white/70 truncate">· {headerSubtitle}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => openPaySheet()}
            className="h-8 px-2.5 rounded-lg bg-[#991B1B] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>Collect</span>
          </button>
          <button
            type="button"
            onClick={() => setSettingsSheetOpen(true)}
            aria-label="Admin profile and settings"
            className="w-9 h-9 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Scrollable Body */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {/* ==================== TAB 1: OVERVIEW ==================== */}
        {tab === 'overview' && (
          <div className="p-4 space-y-4 pb-8">
            {/* 2x2 KPI Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setOrdersSubTab('appointments');
                  switchTab('orders');
                }}
                className="bg-white border border-[#E5E2DC] rounded-xl p-3.5 text-left space-y-1 cursor-pointer"
              >
                <p className="text-[10px] font-medium text-[#6E6A63]">Appointments</p>
                <p className="text-xl font-semibold font-mono tabular-nums">
                  {state.appointments.length}
                </p>
                <p className="text-[11px] font-medium text-[#991B1B] tabular-nums">
                  {pendingAptsCount} pending
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setOrdersSubTab('enquiries');
                  switchTab('orders');
                }}
                className="bg-white border border-[#E5E2DC] rounded-xl p-3.5 text-left space-y-1 cursor-pointer"
              >
                <p className="text-[10px] font-medium text-[#6E6A63]">Open Enquiries</p>
                <p className="text-xl font-semibold font-mono tabular-nums">
                  {openEnquiriesCount}
                </p>
                <p className="text-[11px] text-[#57534E] tabular-nums">
                  of {state.enquiries.length} total
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setFinanceSubTab('payments');
                  switchTab('finance');
                }}
                className="bg-white border border-[#E5E2DC] rounded-xl p-3.5 text-left space-y-1 cursor-pointer"
              >
                <p className="text-[10px] font-medium text-[#6E6A63]">Collected</p>
                <p className="text-xl font-semibold font-mono text-[#166534] tabular-nums">
                  ₹{totalCollected.toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-[#57534E] tabular-nums">
                  {state.payments.length} receipts
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setFinanceSubTab('reports');
                  switchTab('finance');
                }}
                className="bg-white border border-[#E5E2DC] rounded-xl p-3.5 text-left space-y-1 cursor-pointer"
              >
                <p className="text-[10px] font-medium text-[#6E6A63]">Pending Balance</p>
                <p className="text-xl font-semibold font-mono text-[#B45309] tabular-nums">
                  ₹{totalOutstanding.toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-[#57534E]">Tap to settle</p>
              </button>
            </div>

            {/* Payment Mode Breakdown */}
            <div className="bg-white border border-[#E5E2DC] rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-[#111111]">
                  Collections by Payment Mode
                </h2>
                <span className="text-[11px] font-mono text-[#6E6A63] tabular-nums">
                  ₹{totalCollected.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="space-y-2.5">
                {(['Razorpay', 'Cash', 'Card/POS', 'UPI'] as PaymentMethod[]).map((m) => {
                  const val = methodTotals[m] ?? 0;
                  const pct = totalCollected > 0 ? Math.round((val / totalCollected) * 100) : 0;
                  return (
                    <div key={m} className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-medium text-[#44403C]">{m}</span>
                        <span className="font-mono tabular-nums">
                          ₹{val.toLocaleString('en-IN')} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 bg-[#F0EDE6] rounded-full overflow-hidden">
                        <div
                          className="h-full ink-gradient-bar rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Appointments */}
            <div className="bg-white border border-[#E5E2DC] rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-[#111111]">Recent Bookings</h2>
                <button
                  type="button"
                  onClick={() => {
                    setOrdersSubTab('appointments');
                    switchTab('orders');
                  }}
                  className="text-[11px] font-semibold text-[#991B1B] cursor-pointer"
                >
                  View all →
                </button>
              </div>
              <div className="divide-y divide-[#F0EDE6]">
                {state.appointments.slice(0, 4).map((apt) => (
                  <div key={apt.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{apt.customerName}</p>
                      <p className="text-[11px] text-[#6E6A63] truncate">
                        {apt.designTitle} · {apt.date} {apt.slot}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[11px] font-semibold text-[#991B1B]">{apt.status}</p>
                      {apt.status === 'Pending confirmation' && (
                        <button
                          type="button"
                          onClick={() => updateAppointmentStatus(apt.id, 'Confirmed')}
                          className="text-[10px] font-semibold text-[#166534] underline cursor-pointer"
                        >
                          Quick Confirm
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Open Enquiries Preview */}
            <div className="bg-white border border-[#E5E2DC] rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-[#111111]">Open Enquiries</h2>
                <button
                  type="button"
                  onClick={() => {
                    setOrdersSubTab('enquiries');
                    switchTab('orders');
                  }}
                  className="text-[11px] font-semibold text-[#991B1B] cursor-pointer"
                >
                  Manage →
                </button>
              </div>
              <div className="divide-y divide-[#F0EDE6]">
                {state.enquiries.slice(0, 3).map((enq) => (
                  <div key={enq.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{enq.name}</p>
                      <p className="text-[11px] text-[#6E6A63] truncate">{enq.tattooIdea}</p>
                    </div>
                    <span className="text-[11px] font-semibold text-[#991B1B] shrink-0">
                      {enq.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: ORDERS (APPOINTMENTS & ENQUIRIES) ==================== */}
        {tab === 'orders' && (
          <div className="p-4 space-y-3.5 pb-8">
            <div className="grid grid-cols-2 bg-[#ECE9E2] p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setOrdersSubTab('appointments')}
                className={`min-h-[36px] text-xs font-semibold rounded-lg cursor-pointer ${
                  ordersSubTab === 'appointments'
                    ? 'bg-white text-[#111111] shadow-xs'
                    : 'text-[#57534E]'
                }`}
              >
                Bookings ({state.appointments.length})
              </button>
              <button
                type="button"
                onClick={() => setOrdersSubTab('enquiries')}
                className={`min-h-[36px] text-xs font-semibold rounded-lg cursor-pointer ${
                  ordersSubTab === 'enquiries'
                    ? 'bg-white text-[#111111] shadow-xs'
                    : 'text-[#57534E]'
                }`}
              >
                Enquiries ({state.enquiries.length})
              </button>
            </div>

            {ordersSubTab === 'appointments' && (
              <div className="space-y-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#6E6A63] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={aptSearch}
                    onChange={(e) => setAptSearch(e.target.value)}
                    placeholder="Search ID, customer, or design..."
                    className="w-full min-h-[40px] pl-9 pr-3 py-2 text-xs bg-white border border-[#E5E2DC] rounded-xl"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar -mx-4 px-4">
                  {(['All', ...APPOINTMENT_STATUSES] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setAptFilter(st)}
                      className={`min-h-[32px] px-3 text-[11px] font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                        aptFilter === st
                          ? 'bg-[#111111] text-white'
                          : 'bg-white border border-[#E5E2DC] text-[#57534E]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <div className="space-y-2.5">
                  {filteredAppointments.map((apt) => {
                    const artist = state.artists.find((a) => a.id === apt.artistId);
                    const bal = Math.max(0, apt.quote.total - apt.totalPaid);
                    return (
                      <div
                        key={apt.id}
                        className="bg-white border border-[#E5E2DC] rounded-xl p-3.5 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-mono font-semibold text-[#111111]">{apt.id}</span>
                          <span className="font-semibold text-[#991B1B]">{apt.status}</span>
                        </div>

                        <div>
                          <p className="text-xs font-semibold text-[#111111]">
                            {apt.customerName}{' '}
                            <span className="font-mono font-normal text-[#6E6A63]">
                              · {apt.customerPhone}
                            </span>
                          </p>
                          <p className="text-xs text-[#44403C] mt-0.5">{apt.designTitle}</p>
                          <p className="text-[11px] text-[#6E6A63]">
                            {apt.inkMode === 'bw' ? 'B&W' : 'Color'} · {apt.placement} · {apt.size} ·{' '}
                            {artist?.name ?? 'Artist'}
                          </p>
                          <p className="text-[11px] font-mono text-[#111111] mt-0.5">
                            {apt.date} · {apt.slot}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-[#F0EDE6] flex items-center justify-between text-[11px] font-mono tabular-nums">
                          <span>Quote ₹{apt.quote.total.toLocaleString('en-IN')}</span>
                          <span className="text-[#166534]">
                            Paid ₹{apt.totalPaid.toLocaleString('en-IN')}
                          </span>
                          <span className={bal > 0 ? 'text-[#B45309] font-semibold' : 'text-[#6E6A63]'}>
                            Bal ₹{bal.toLocaleString('en-IN')}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {apt.status !== 'Confirmed' && apt.status !== 'Completed' && (
                            <button
                              type="button"
                              onClick={() => updateAppointmentStatus(apt.id, 'Confirmed')}
                              className="min-h-[32px] px-2.5 text-[11px] font-semibold bg-[#166534] text-white rounded-lg cursor-pointer"
                            >
                              Confirm
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setRescheduleTarget(apt);
                              setRescheduleDate(apt.date);
                              setRescheduleSlot(apt.slot);
                            }}
                            className="min-h-[32px] px-2.5 text-[11px] font-medium border border-[#D6D3CD] rounded-lg cursor-pointer"
                          >
                            Reschedule
                          </button>
                          {apt.status !== 'Completed' && apt.status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => updateAppointmentStatus(apt.id, 'Completed')}
                              className="min-h-[32px] px-2.5 text-[11px] font-semibold bg-[#111111] text-white rounded-lg cursor-pointer"
                            >
                              Complete
                            </button>
                          )}
                          {apt.status !== 'Cancelled' && apt.status !== 'Completed' && (
                            <button
                              type="button"
                              onClick={() => updateAppointmentStatus(apt.id, 'Cancelled')}
                              className="min-h-[32px] px-2.5 text-[11px] font-medium text-[#991B1B] border border-[#FECACA] rounded-lg cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}
                          {bal > 0 && apt.status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => openPaySheet(apt)}
                              className="min-h-[32px] px-2.5 text-[11px] font-semibold bg-[#991B1B] text-white rounded-lg cursor-pointer"
                            >
                              + Collect
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {ordersSubTab === 'enquiries' && (
              <div className="space-y-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#6E6A63] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={enqSearch}
                    onChange={(e) => setEnqSearch(e.target.value)}
                    placeholder="Search enquiry ID, customer, or idea..."
                    className="w-full min-h-[40px] pl-9 pr-3 py-2 text-xs bg-white border border-[#E5E2DC] rounded-xl"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar -mx-4 px-4">
                  {(['All', ...ENQUIRY_STATUSES] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setEnqFilter(st)}
                      className={`min-h-[32px] px-3 text-[11px] font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                        enqFilter === st
                          ? 'bg-[#111111] text-white'
                          : 'bg-white border border-[#E5E2DC] text-[#57534E]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <div className="space-y-2.5">
                  {filteredEnquiries.map((enq) => (
                    <div
                      key={enq.id}
                      className="bg-white border border-[#E5E2DC] rounded-xl p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-mono font-semibold text-[#111111]">{enq.id}</span>
                        <span className="font-semibold text-[#991B1B]">{enq.status}</span>
                      </div>

                      <div>
                        <p className="text-xs font-semibold">
                          {enq.name}{' '}
                          <span className="font-mono font-normal text-[#6E6A63]">
                            · {enq.phone}
                          </span>
                        </p>
                        <p className="text-xs text-[#44403C] mt-0.5">{enq.tattooIdea}</p>
                        <p className="text-[11px] text-[#6E6A63]">
                          Budget: {enq.budgetRange}
                          {enq.preferredPlacement ? ` · ${enq.preferredPlacement}` : ''}
                        </p>
                      </div>

                      <input
                        type="text"
                        value={enq.followUpNote}
                        onChange={(e) => updateEnquiry(enq.id, { followUpNote: e.target.value })}
                        placeholder="Add studio follow-up note..."
                        className="w-full min-h-[36px] px-2.5 py-1.5 text-xs bg-[#FAF9F7] border border-[#D6D3CD] rounded-lg"
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={enq.assignedArtistId ?? ''}
                          onChange={(e) =>
                            updateEnquiry(enq.id, {
                              assignedArtistId: e.target.value || undefined,
                            })
                          }
                          aria-label="Assign artist"
                          className="min-h-[36px] px-2 text-[11px] bg-white border border-[#D6D3CD] rounded-lg"
                        >
                          <option value="">Assign Artist...</option>
                          {state.artists.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name}
                            </option>
                          ))}
                        </select>

                        <select
                          value={enq.status}
                          onChange={(e) =>
                            updateEnquiry(enq.id, { status: e.target.value as EnquiryStatus })
                          }
                          aria-label="Enquiry status"
                          className="min-h-[36px] px-2 text-[11px] bg-white border border-[#D6D3CD] rounded-lg"
                        >
                          {ENQUIRY_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>

                      {enq.status !== 'Converted' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setConvertTarget(enq);
                            setConvDesignId(state.designs[0]?.id ?? '');
                            setConvArtistId(enq.assignedArtistId ?? state.artists[0]?.id ?? '');
                            setConvPlacement(enq.preferredPlacement ?? 'Forearm');
                          }}
                          className="w-full min-h-[38px] text-xs font-semibold bg-[#111111] text-white rounded-lg cursor-pointer"
                        >
                          Convert to Appointment →
                        </button>
                      ) : (
                        enq.convertedAppointmentId && (
                          <p className="text-[11px] font-mono font-semibold text-[#166534]">
                            Linked Appointment: {enq.convertedAppointmentId}
                          </p>
                        )
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 3: STUDIO (DESIGN CATALOGUE & ARTISTS) ==================== */}
        {tab === 'studio' && (
          <div className="p-4 space-y-3.5 pb-8">
            <div className="grid grid-cols-2 bg-[#ECE9E2] p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setStudioSubTab('catalogue')}
                className={`min-h-[36px] text-xs font-semibold rounded-lg cursor-pointer ${
                  studioSubTab === 'catalogue'
                    ? 'bg-white text-[#111111] shadow-xs'
                    : 'text-[#57534E]'
                }`}
              >
                Catalogue ({state.designs.length})
              </button>
              <button
                type="button"
                onClick={() => setStudioSubTab('artists')}
                className={`min-h-[36px] text-xs font-semibold rounded-lg cursor-pointer ${
                  studioSubTab === 'artists'
                    ? 'bg-white text-[#111111] shadow-xs'
                    : 'text-[#57534E]'
                }`}
              >
                Artists ({state.artists.length})
              </button>
            </div>

            {studioSubTab === 'catalogue' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#44403C]">
                    {filteredDesigns.length} flash designs
                  </span>
                  <button
                    type="button"
                    onClick={() => openDesignSheet()}
                    className="min-h-[38px] px-3.5 text-xs font-semibold bg-[#111111] text-white rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Design
                  </button>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar -mx-4 px-4">
                  {(
                    ['All', 'Minimal', 'Floral', 'Geometric', 'Traditional', 'Realistic'] as const
                  ).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCatFilter(cat)}
                      className={`min-h-[32px] px-3 text-[11px] font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                        catFilter === cat
                          ? 'bg-[#111111] text-white'
                          : 'bg-white border border-[#E5E2DC] text-[#57534E]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 bg-[#ECE9E2] p-1 rounded-lg">
                  {(['All', 'Color', 'Black & White'] as const).map((ink) => (
                    <button
                      key={ink}
                      type="button"
                      onClick={() => setInkFilter(ink)}
                      className={`min-h-[30px] text-[11px] font-semibold rounded-md cursor-pointer ${
                        inkFilter === ink ? 'bg-white text-[#111111] shadow-xs' : 'text-[#57534E]'
                      }`}
                    >
                      {ink}
                    </button>
                  ))}
                </div>

                <div className="space-y-2.5">
                  {filteredDesigns.map((design) => {
                    const artist = state.artists.find((a) => a.id === design.artistId);
                    const isBw = design.inkPalette === 'Black & Grey';
                    return (
                      <div
                        key={design.id}
                        className={`bg-white border border-[#E5E2DC] rounded-xl p-3 flex gap-3 items-center ${
                          design.active ? '' : 'opacity-60'
                        }`}
                      >
                        <div className="w-16 h-16 bg-[#F5F3EE] rounded-lg flex items-center justify-center shrink-0 p-1.5">
                          <TattooIllustration
                            artworkKey={design.artworkKey}
                            customImageUrl={design.customImageUrl}
                            inkPalette={design.inkPalette}
                            className="w-12 h-12"
                          />
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] text-[#6E6A63] truncate">
                              {design.category} · {isBw ? 'B&W' : 'Color'} ·{' '}
                              {design.active ? 'Active' : 'Off'}
                            </span>
                            <span className="font-mono text-xs font-semibold tabular-nums shrink-0">
                              ₹{design.basePrice.toLocaleString('en-IN')}
                            </span>
                          </div>
                          <h3 className="text-xs font-semibold truncate">{design.title}</h3>
                          <p className="text-[11px] text-[#6E6A63] truncate">
                            {artist?.name ?? 'Studio Artist'} · {design.estimatedMinutes}m
                          </p>
                          <div className="flex items-center gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={() => openDesignSheet(design)}
                              className="px-2.5 py-1 text-[11px] font-medium border border-[#D6D3CD] rounded-md cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleDesignActive(design.id)}
                              className="px-2.5 py-1 text-[11px] font-medium border border-[#D6D3CD] rounded-md cursor-pointer"
                            >
                              {design.active ? 'Disable' : 'Enable'}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {studioSubTab === 'artists' && (
              <div className="space-y-3">
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[11px] text-[#6E6A63] shrink-0">Date:</span>
                    <input
                      type="date"
                      value={scheduleDate}
                      onChange={(e) => setScheduleDate(e.target.value)}
                      className="min-h-[34px] px-2 py-1 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => openArtistSheet()}
                    className="min-h-[36px] px-3 text-xs font-semibold ink-gradient-bar text-white rounded-lg inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Artist
                  </button>
                </div>

                <div className="space-y-3">
                  {state.artists.map((artist) => {
                    const blocked = artist.blockedSlotsByDate[scheduleDate] ?? [];
                    return (
                      <div
                        key={artist.id}
                        className="bg-white border border-[#E5E2DC] rounded-xl p-3.5 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="text-sm font-semibold truncate">{artist.name}</h3>
                            <p className="text-[11px] text-[#6E6A63] truncate">
                              {artist.roleTitle} · {artist.experienceYears} yrs
                            </p>
                            <p className="text-[11px] text-[#44403C] mt-0.5 truncate">
                              {artist.workingHours}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => openArtistSheet(artist)}
                              className="px-2.5 py-1 text-[11px] font-medium border border-[#D6D3CD] rounded-md cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleArtistActive(artist.id)}
                              className={`px-2.5 py-1 text-[11px] font-medium rounded-md border cursor-pointer ${
                                artist.active
                                  ? 'bg-[#111111] text-white border-[#111111]'
                                  : 'bg-white text-[#6E6A63] border-[#D6D3CD]'
                              }`}
                            >
                              {artist.active ? 'Active' : 'Inactive'}
                            </button>
                          </div>
                        </div>

                        <p className="text-[11px] text-[#57534E]">
                          Specialties: {artist.specialties.join(', ')}
                        </p>

                        <div className="pt-2.5 border-t border-[#F0EDE6] space-y-1.5">
                          <p className="text-[11px] font-semibold text-[#111111]">
                            Slots on {scheduleDate} (Tap to Block/Unblock)
                          </p>
                          <div className="grid grid-cols-3 gap-1.5">
                            {artist.defaultSlots.map((sl) => {
                              const isBlocked = blocked.includes(sl);
                              return (
                                <button
                                  key={sl}
                                  type="button"
                                  onClick={() =>
                                    toggleArtistSlotBlock(artist.id, scheduleDate, sl)
                                  }
                                  className={`min-h-[32px] py-1.5 text-[10px] font-mono rounded-lg border cursor-pointer ${
                                    isBlocked
                                      ? 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA] line-through'
                                      : 'bg-[#FAF9F7] text-[#111111] border-[#E5E2DC]'
                                  }`}
                                >
                                  {sl}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 4: PRICING & OFFERS ==================== */}
        {tab === 'pricing' && (
          <div className="p-4 space-y-3.5 pb-8">
            <div className="grid grid-cols-2 bg-[#ECE9E2] p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setPricingSubTab('rates')}
                className={`min-h-[36px] text-xs font-semibold rounded-lg cursor-pointer ${
                  pricingSubTab === 'rates'
                    ? 'bg-white text-[#111111] shadow-xs'
                    : 'text-[#57534E]'
                }`}
              >
                Rates &amp; Tax
              </button>
              <button
                type="button"
                onClick={() => setPricingSubTab('offers')}
                className={`min-h-[36px] text-xs font-semibold rounded-lg cursor-pointer ${
                  pricingSubTab === 'offers'
                    ? 'bg-white text-[#111111] shadow-xs'
                    : 'text-[#57534E]'
                }`}
              >
                Promo Offers ({state.discounts.length})
              </button>
            </div>

            {pricingSubTab === 'rates' && (
              <div className="space-y-3.5">
                {/* Size Charges */}
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-4 space-y-2.5">
                  <h2 className="text-xs font-semibold text-[#111111]">Size Charges (₹)</h2>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Small', 'Medium', 'Large'] as TattooSize[]).map((sz) => (
                      <div key={sz}>
                        <label className="block text-[11px] text-[#6E6A63] mb-1">{sz}</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={String(state.pricing.sizeCharges[sz])}
                          onChange={(e) => {
                            const cleaned = e.target.value.replace(/[^\d]/g, '');
                            updatePricing({
                              ...state.pricing,
                              sizeCharges: {
                                ...state.pricing.sizeCharges,
                                [sz]: Math.max(0, Number(cleaned) || 0),
                              },
                            });
                          }}
                          className="w-full min-h-[38px] px-2.5 py-1.5 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Placement Charges (All 27 grouped by region) */}
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-semibold text-[#111111]">
                      Placement Charges (₹ · 27 zones)
                    </h2>
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                    {(
                      ['Head & Neck', 'Torso', 'Arms & Hands', 'Back', 'Legs & Feet', 'All'] as BodyRegionGroup[]
                    ).map((reg) => (
                      <button
                        key={reg}
                        type="button"
                        onClick={() => setPricingRegionFilter(reg)}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border whitespace-nowrap shrink-0 cursor-pointer ${
                          pricingRegionFilter === reg
                            ? 'bg-[#111111] text-white border-[#111111]'
                            : 'bg-[#FAF9F7] text-[#57534E] border-[#E5E2DC]'
                        }`}
                      >
                        {reg}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {pricingPlacements.map((pl) => (
                      <div key={pl}>
                        <label className="block text-[11px] text-[#6E6A63] truncate mb-1">
                          {pl}
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={String(state.pricing.placementCharges[pl] ?? 0)}
                          onChange={(e) => {
                            const cleaned = e.target.value.replace(/[^\d]/g, '');
                            updatePricing({
                              ...state.pricing,
                              placementCharges: {
                                ...state.pricing.placementCharges,
                                [pl]: Math.max(0, Number(cleaned) || 0),
                              },
                            });
                          }}
                          className="w-full min-h-[36px] px-2.5 py-1 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tax & Advance Rules */}
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-4 space-y-3">
                  <h2 className="text-xs font-semibold text-[#111111]">Tax &amp; Advance Rules</h2>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] text-[#6E6A63] mb-1">Tax Name</label>
                      <input
                        type="text"
                        value={state.pricing.taxName}
                        onChange={(e) =>
                          updatePricing({ ...state.pricing, taxName: e.target.value })
                        }
                        className="w-full min-h-[38px] px-2.5 py-1.5 text-xs border border-[#D6D3CD] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#6E6A63] mb-1">Tax (%)</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={String(state.pricing.taxRatePercent)}
                        onChange={(e) => {
                          const cleaned = e.target.value.replace(/[^\d]/g, '');
                          updatePricing({
                            ...state.pricing,
                            taxRatePercent: Math.max(0, Number(cleaned) || 0),
                          });
                        }}
                        className="w-full min-h-[38px] px-2.5 py-1.5 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#6E6A63] mb-1">Advance (%)</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={String(state.pricing.advancePercent)}
                        onChange={(e) => {
                          const cleaned = e.target.value.replace(/[^\d]/g, '');
                          updatePricing({
                            ...state.pricing,
                            advancePercent: Math.min(100, Math.max(5, Number(cleaned) || 25)),
                          });
                        }}
                        className="w-full min-h-[38px] px-2.5 py-1.5 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                      />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={state.pricing.taxActive}
                      onChange={(e) =>
                        updatePricing({ ...state.pricing, taxActive: e.target.checked })
                      }
                      className="accent-[#991B1B]"
                    />
                    <span>Enable tax calculation on customer quotes</span>
                  </label>
                </div>
              </div>
            )}

            {pricingSubTab === 'offers' && (
              <div className="space-y-3.5">
                <div className="bg-white border border-[#E5E2DC] rounded-xl divide-y divide-[#F0EDE6]">
                  {state.discounts.map((disc) => (
                    <div
                      key={disc.id}
                      className="p-3.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold">{disc.code}</span>
                          <span className="text-[11px] text-[#6E6A63] font-mono">
                            {disc.type === 'percent' ? `${disc.value}%` : `₹${disc.value}`}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#57534E] truncate mt-0.5">{disc.label}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleDiscountActive(disc.id)}
                        className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg border shrink-0 cursor-pointer ${
                          disc.active
                            ? 'bg-[#111111] text-white border-[#111111]'
                            : 'bg-white text-[#6E6A63] border-[#D6D3CD]'
                        }`}
                      >
                        {disc.active ? 'Active' : 'Disabled'}
                      </button>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newPromoCode.trim()) return;
                    addDiscount({
                      code: newPromoCode,
                      label: newPromoLabel || 'Studio Offer',
                      type: newPromoType,
                      value: Number(newPromoValue) || 10,
                      active: true,
                      validUntil: '2026-12-31',
                    });
                    setNewPromoCode('');
                    setNewPromoLabel('');
                  }}
                  className="bg-white border border-[#E5E2DC] rounded-xl p-4 space-y-3"
                >
                  <h3 className="text-xs font-semibold text-[#111111]">Add New Promo Code</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={newPromoCode}
                      onChange={(e) => setNewPromoCode(e.target.value)}
                      placeholder="CODE (e.g. INK20)"
                      className="min-h-[38px] px-2.5 py-1.5 text-xs font-mono uppercase border border-[#D6D3CD] rounded-lg"
                    />
                    <input
                      type="text"
                      value={newPromoLabel}
                      onChange={(e) => setNewPromoLabel(e.target.value)}
                      placeholder="Offer label"
                      className="min-h-[38px] px-2.5 py-1.5 text-xs border border-[#D6D3CD] rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={newPromoType}
                      onChange={(e) => setNewPromoType(e.target.value as 'percent' | 'flat')}
                      className="min-h-[38px] px-2.5 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded-lg"
                    >
                      <option value="percent">Percentage (%)</option>
                      <option value="flat">Flat Amount (₹)</option>
                    </select>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={newPromoValue}
                      onChange={(e) => setNewPromoValue(e.target.value.replace(/[^\d]/g, ''))}
                      placeholder="Value"
                      className="min-h-[38px] px-2.5 py-1.5 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[42px] py-2 text-xs font-semibold bg-[#111111] text-white rounded-xl cursor-pointer"
                  >
                    Create Discount Rule
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 5: FINANCE (PAYMENTS & REPORTS) ==================== */}
        {tab === 'finance' && (
          <div className="p-4 space-y-3.5 pb-8">
            <div className="grid grid-cols-2 bg-[#ECE9E2] p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setFinanceSubTab('payments')}
                className={`min-h-[36px] text-xs font-semibold rounded-lg cursor-pointer ${
                  financeSubTab === 'payments'
                    ? 'bg-white text-[#111111] shadow-xs'
                    : 'text-[#57534E]'
                }`}
              >
                Payments ({state.payments.length})
              </button>
              <button
                type="button"
                onClick={() => setFinanceSubTab('reports')}
                className={`min-h-[36px] text-xs font-semibold rounded-lg cursor-pointer ${
                  financeSubTab === 'reports'
                    ? 'bg-white text-[#111111] shadow-xs'
                    : 'text-[#57534E]'
                }`}
              >
                Reports
              </button>
            </div>

            {financeSubTab === 'payments' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-white border border-[#E5E2DC] rounded-xl p-3">
                    <p className="text-[10px] text-[#6E6A63]">Collected</p>
                    <p className="text-base font-semibold font-mono text-[#166534] tabular-nums">
                      ₹{totalCollected.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="bg-white border border-[#E5E2DC] rounded-xl p-3">
                    <p className="text-[10px] text-[#6E6A63]">Outstanding</p>
                    <p className="text-base font-semibold font-mono text-[#B45309] tabular-nums">
                      ₹{totalOutstanding.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openPaySheet()}
                  className="w-full min-h-[42px] py-2.5 text-xs font-semibold bg-[#111111] text-white rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Record Studio Payment
                </button>

                <div className="bg-white border border-[#E5E2DC] rounded-xl divide-y divide-[#F0EDE6]">
                  {state.payments.map((pay) => (
                    <div key={pay.id} className="p-3.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">
                          {pay.customerName} · {pay.type}
                        </p>
                        <p className="text-[11px] text-[#6E6A63] truncate">{pay.designTitle}</p>
                        <p className="text-[10px] font-mono text-[#6E6A63] truncate">
                          {pay.id} · {pay.appointmentId} · {pay.method} · {pay.gatewayRef}
                        </p>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#166534] tabular-nums shrink-0">
                        ₹{pay.amount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {financeSubTab === 'reports' && (
              <div className="space-y-3.5">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="w-full min-h-[42px] py-2.5 text-xs font-semibold bg-[#111111] text-white rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Collections CSV</span>
                </button>

                {/* Artist Activity & Revenue */}
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-[#111111]">
                      Artist Activity &amp; Revenue
                    </h3>
                    <BarChart3 className="w-3.5 h-3.5 text-[#6E6A63]" />
                  </div>
                  <div className="divide-y divide-[#F0EDE6]">
                    {state.artists.map((artist) => {
                      const apts = state.appointments.filter(
                        (a) => a.artistId === artist.id && a.status !== 'Cancelled'
                      );
                      const billed = apts.reduce((s, a) => s + a.quote.total, 0);
                      return (
                        <div
                          key={artist.id}
                          className="py-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold truncate">{artist.name}</p>
                            <p className="text-[10px] text-[#6E6A63] truncate">
                              {artist.specialties.join(', ')}
                            </p>
                          </div>
                          <div className="text-right font-mono tabular-nums shrink-0">
                            <p className="text-xs font-semibold">{apts.length} bookings</p>
                            <p className="text-[10px] text-[#6E6A63]">
                              ₹{billed.toLocaleString('en-IN')}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Outstanding Customer Balances */}
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-4 space-y-2.5">
                  <h3 className="text-xs font-semibold text-[#111111]">
                    Outstanding Customer Balances
                  </h3>
                  <div className="divide-y divide-[#F0EDE6]">
                    {state.appointments.filter(
                      (a) => a.status !== 'Cancelled' && a.quote.total > a.totalPaid
                    ).length === 0 ? (
                      <p className="text-xs text-[#6E6A63] py-3">No outstanding balances.</p>
                    ) : (
                      state.appointments
                        .filter((a) => a.status !== 'Cancelled' && a.quote.total > a.totalPaid)
                        .map((apt) => {
                          const bal = apt.quote.total - apt.totalPaid;
                          return (
                            <div
                              key={apt.id}
                              className="py-2.5 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-semibold truncate">
                                  {apt.customerName} ·{' '}
                                  <span className="font-mono">{apt.id}</span>
                                </p>
                                <p className="text-[10px] text-[#6E6A63] truncate">
                                  {apt.designTitle} ({apt.status})
                                </p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="font-mono text-xs font-semibold text-[#B45309] tabular-nums">
                                  ₹{bal.toLocaleString('en-IN')}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => openPaySheet(apt)}
                                  className="px-2.5 py-1 text-[10px] font-semibold bg-[#111111] text-white rounded-md cursor-pointer"
                                >
                                  Settle
                                </button>
                              </div>
                            </div>
                          );
                        })
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Crisp 56px Bottom Tab Bar (5 Modules) */}
      <nav
        className="h-14 shrink-0 bg-white border-t border-[#ECE9E2] grid grid-cols-5 px-1"
        aria-label="Admin Mobile Navigation"
      >
        {(
          [
            ['overview', 'Overview', LayoutDashboard],
            ['orders', 'Orders', Calendar],
            ['studio', 'Studio', Layers],
            ['pricing', 'Pricing', Percent],
            ['finance', 'Finance', CreditCard],
          ] as [AdminMobileTab, string, React.ComponentType<{ className?: string }>][]
        ).map(([k, lbl, Icon]) => {
          const active = tab === k;
          return (
            <button
              key={k}
              type="button"
              onClick={() => switchTab(k)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold relative cursor-pointer ${
                active ? 'text-[#991B1B]' : 'text-[#78716C]'
              }`}
            >
              {active && (
                <span className="absolute top-0 left-3 right-3 h-0.5 bg-[#991B1B] rounded-full" />
              )}
              <Icon className="w-[18px] h-[18px]" />
              <span className="whitespace-nowrap">{lbl}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Sheet: Admin Settings, Theme & Account */}
      {settingsSheetOpen && (
        <div
          className="absolute inset-0 z-30 bg-black/45 flex items-end"
          onClick={() => setSettingsSheetOpen(false)}
        >
          <div
            className="bg-white w-full max-h-[85%] rounded-t-2xl p-4 space-y-4 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">Studio Console</h3>
              <button
                type="button"
                onClick={() => setSettingsSheetOpen(false)}
                className="p-1 text-[#6E6A63] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-[#FAF9F7] border border-[#E5E2DC] rounded-xl flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">{currentAdmin.name}</p>
                <p className="text-[11px] font-mono text-[#6E6A63] truncate">
                  {currentAdmin.phone} · {currentAdmin.city || 'Chennai Studio'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSettingsSheetOpen(false);
                  logoutAdmin();
                }}
                className="px-3 py-1.5 text-[11px] font-semibold text-[#991B1B] border border-[#991B1B]/30 rounded-lg inline-flex items-center gap-1 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>

            <ThemePicker variant="card" />

            {onNavigatePlatform && (
              <button
                type="button"
                onClick={() => {
                  setSettingsSheetOpen(false);
                  onNavigatePlatform('admin');
                }}
                className="w-full min-h-[42px] px-4 py-2.5 bg-[#FAF9F7] border border-[#E5E2DC] rounded-xl text-xs font-semibold text-[#111111] flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <ExternalLink className="w-3.5 h-3.5 text-[#6E6A63]" />
                  <span>Open Super Admin Website</span>
                </span>
                <ChevronRight className="w-4 h-4 text-[#6E6A63]" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Bottom Sheet: Reschedule Appointment */}
      {rescheduleTarget && (
        <div
          className="absolute inset-0 z-30 bg-black/45 flex items-end"
          onClick={() => setRescheduleTarget(null)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateAppointmentStatus(
                rescheduleTarget.id,
                'Rescheduled',
                rescheduleDate,
                rescheduleSlot
              );
              setRescheduleTarget(null);
            }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full rounded-t-2xl p-4 space-y-3"
          >
            <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Reschedule {rescheduleTarget.id}</h3>
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="p-1 text-[#6E6A63] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">New Date</label>
              <input
                type="date"
                required
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                className="w-full min-h-[38px] px-3 py-1.5 text-xs font-mono border border-[#D6D3CD] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">New Slot</label>
              <select
                value={rescheduleSlot}
                onChange={(e) => setRescheduleSlot(e.target.value)}
                className="w-full min-h-[38px] px-3 py-1.5 text-xs font-mono bg-white border border-[#D6D3CD] rounded-lg"
              >
                {(
                  state.artists.find((a) => a.id === rescheduleTarget.artistId)?.defaultSlots ?? [
                    '11:00 AM',
                    '01:00 PM',
                    '03:30 PM',
                    '05:30 PM',
                  ]
                ).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full min-h-[42px] py-2.5 text-xs font-semibold bg-[#111111] text-white rounded-xl cursor-pointer"
            >
              Confirm Reschedule &amp; Notify
            </button>
          </form>
        </div>
      )}

      {/* Bottom Sheet: Convert Enquiry to Appointment */}
      {convertTarget && (
        <div
          className="absolute inset-0 z-30 bg-black/45 flex items-end"
          onClick={() => setConvertTarget(null)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              convertEnquiryToAppointment(convertTarget.id, {
                designId: convDesignId,
                artistId: convArtistId,
                placement: convPlacement,
                size: convSize,
                date: convDate,
                slot: convSlot,
              });
              setConvertTarget(null);
            }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-h-[88%] rounded-t-2xl p-4 space-y-3 overflow-y-auto"
          >
            <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Convert {convertTarget.id}</h3>
              <button
                type="button"
                onClick={() => setConvertTarget(null)}
                className="p-1 text-[#6E6A63] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-[#57534E]">
              <span className="font-semibold text-[#111111]">{convertTarget.name}</span> —{' '}
              {convertTarget.tattooIdea}
            </p>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Matched Design</label>
              <select
                value={convDesignId}
                onChange={(e) => setConvDesignId(e.target.value)}
                className="w-full min-h-[38px] px-2.5 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded-lg"
              >
                {state.designs.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title} (₹{d.basePrice})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold mb-1">Placement</label>
                <select
                  value={convPlacement}
                  onChange={(e) => setConvPlacement(e.target.value as BodyPlacement)}
                  className="w-full min-h-[38px] px-2.5 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded-lg"
                >
                  {ALL_BODY_PLACEMENTS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Size</label>
                <select
                  value={convSize}
                  onChange={(e) => setConvSize(e.target.value as TattooSize)}
                  className="w-full min-h-[38px] px-2.5 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded-lg"
                >
                  <option value="Small">Small</option>
                  <option value="Medium">Medium</option>
                  <option value="Large">Large</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold mb-1">Artist</label>
                <select
                  value={convArtistId}
                  onChange={(e) => setConvArtistId(e.target.value)}
                  className="w-full min-h-[38px] px-2.5 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded-lg"
                >
                  {state.artists.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Date</label>
                <input
                  type="date"
                  value={convDate}
                  onChange={(e) => setConvDate(e.target.value)}
                  className="w-full min-h-[38px] px-2.5 py-1.5 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Time Slot</label>
              <input
                type="text"
                value={convSlot}
                onChange={(e) => setConvSlot(e.target.value)}
                className="w-full min-h-[38px] px-2.5 py-1.5 text-xs font-mono border border-[#D6D3CD] rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="w-full min-h-[42px] py-2.5 text-xs font-semibold bg-[#111111] text-white rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" /> Convert &amp; Confirm Appointment
            </button>
          </form>
        </div>
      )}

      {/* Bottom Sheet: Record Studio Payment */}
      {paySheetOpen && (
        <div
          className="absolute inset-0 z-30 bg-black/45 flex items-end"
          onClick={() => setPaySheetOpen(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              recordPayment({
                appointmentId: payAptId,
                amount: Number(payAmount) || 0,
                method: payMethod,
                type: payType,
                gatewayRef: payRef,
              });
              setPaySheetOpen(false);
            }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-h-[85%] rounded-t-2xl p-4 space-y-3 overflow-y-auto"
          >
            <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Record Payment Collection</h3>
              <button
                type="button"
                onClick={() => setPaySheetOpen(false)}
                className="p-1 text-[#6E6A63] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">Appointment</label>
              <select
                value={payAptId}
                onChange={(e) => {
                  const found = state.appointments.find((a) => a.id === e.target.value);
                  setPayAptId(e.target.value);
                  if (found) {
                    setPayAmount(String(Math.max(0, found.quote.total - found.totalPaid)));
                  }
                }}
                className="w-full min-h-[38px] px-2.5 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded-lg"
              >
                {state.appointments.map((a) => {
                  const bal = Math.max(0, a.quote.total - a.totalPaid);
                  return (
                    <option key={a.id} value={a.id}>
                      {a.id} · {a.customerName} (Bal ₹{bal})
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold mb-1">Amount (₹)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value.replace(/[^\d]/g, ''))}
                  className="w-full min-h-[38px] px-2.5 py-1.5 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Type</label>
                <select
                  value={payType}
                  onChange={(e) => setPayType(e.target.value as PaymentType)}
                  className="w-full min-h-[38px] px-2.5 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded-lg"
                >
                  <option value="Advance">Advance</option>
                  <option value="Balance">Balance</option>
                  <option value="Full">Full</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold mb-1">Method</label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                  className="w-full min-h-[38px] px-2.5 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded-lg"
                >
                  <option value="UPI">UPI</option>
                  <option value="Cash">Cash</option>
                  <option value="Card/POS">Card/POS</option>
                  <option value="Razorpay">Razorpay</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Transaction Ref</label>
                <input
                  type="text"
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  placeholder="Optional UTR / POS ref"
                  className="w-full min-h-[38px] px-2.5 py-1.5 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full min-h-[42px] py-2.5 text-xs font-semibold bg-[#111111] text-white rounded-xl cursor-pointer"
            >
              Record Payment &amp; Update Balance
            </button>
          </form>
        </div>
      )}

      {/* Bottom Sheet: Add / Edit Design */}
      {designSheetOpen && (
        <div
          className="absolute inset-0 z-30 bg-black/45 flex items-end"
          onClick={() => setDesignSheetOpen(false)}
        >
          <form
            onSubmit={handleSaveDesign}
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-h-[90%] rounded-t-2xl p-4 space-y-3 overflow-y-auto"
          >
            <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                {editingDesignId ? 'Edit Tattoo Design' : 'Add New Tattoo Design'}
              </h3>
              <button
                type="button"
                onClick={() => setDesignSheetOpen(false)}
                className="p-1 text-[#6E6A63] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Image Attachment */}
            <div className="bg-[#FAF9F7] border border-[#E5E2DC] rounded-xl p-3 flex items-center gap-3">
              <div className="w-16 h-16 bg-white border border-[#E5E2DC] rounded-lg p-1.5 shrink-0 flex items-center justify-center">
                <TattooIllustration
                  artworkKey={dArtwork}
                  customImageUrl={dCustomImageUrl}
                  inkPalette={dInkPalette}
                  className="w-full h-full"
                />
              </div>
              <div className="flex-1 min-w-0 space-y-1.5">
                <p className="text-[11px] font-semibold">Design Image Attachment</p>
                <div className="flex flex-wrap gap-1.5">
                  <label className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold bg-[#111111] text-white rounded-lg cursor-pointer">
                    <Upload className="w-3 h-3" />
                    <span>{dCustomImageUrl ? 'Replace' : 'Attach Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleDesignImageAttach}
                      className="hidden"
                    />
                  </label>
                  {dCustomImageUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setDCustomImageUrl(undefined);
                        setDImageFileName('');
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1.5 text-[11px] border border-[#D6D3CD] text-[#991B1B] rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
                {dImageFileName && (
                  <p className="text-[10px] font-mono text-[#166534] truncate">{dImageFileName}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={dTitle}
                onChange={(e) => setDTitle(e.target.value)}
                placeholder="Design title"
                className="min-h-[38px] px-2.5 py-1.5 text-xs border border-[#D6D3CD] rounded-lg"
              />
              <select
                value={dCategory}
                onChange={(e) => setDCategory(e.target.value as CategoryName)}
                className="min-h-[38px] px-2.5 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded-lg"
              >
                <option value="Minimal">Minimal</option>
                <option value="Floral">Floral</option>
                <option value="Geometric">Geometric</option>
                <option value="Traditional">Traditional</option>
                <option value="Realistic">Realistic</option>
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] text-[#6E6A63] mb-0.5">Base Price (₹)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={dPrice}
                  onChange={(e) => setDPrice(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="2500"
                  className="w-full min-h-[36px] px-2.5 py-1 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#6E6A63] mb-0.5">Minutes</label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={dMinutes}
                  onChange={(e) => setDMinutes(e.target.value.replace(/[^\d]/g, ''))}
                  className="w-full min-h-[36px] px-2.5 py-1 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#6E6A63] mb-0.5">Ink Style</label>
                <select
                  value={dInkPalette}
                  onChange={(e) =>
                    setDInkPalette(e.target.value as NonNullable<TattooDesign['inkPalette']>)
                  }
                  className="w-full min-h-[36px] px-2 py-1 text-[11px] bg-white border border-[#D6D3CD] rounded-lg"
                >
                  <option value="Full Color">Full Color</option>
                  <option value="Watercolor">Watercolor</option>
                  <option value="Black & Grey">B&amp;W (B&amp;G)</option>
                  <option value="Black & Gold">Black &amp; Gold</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <select
                value={dArtwork}
                onChange={(e) => setDArtwork(e.target.value as ArtworkKey)}
                className="min-h-[38px] px-2 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded-lg"
              >
                {ARTWORK_OPTIONS.map((o) => (
                  <option key={o.key} value={o.key}>
                    {o.label}
                  </option>
                ))}
              </select>
              <select
                value={dArtistId}
                onChange={(e) => setDArtistId(e.target.value)}
                className="min-h-[38px] px-2 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded-lg"
              >
                {state.artists.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            <input
              type="text"
              value={dStyleNote}
              onChange={(e) => setDStyleNote(e.target.value)}
              placeholder="Style note (e.g. Fine-Line Dotwork)"
              className="w-full min-h-[36px] px-2.5 py-1.5 text-xs border border-[#D6D3CD] rounded-lg"
            />

            <div>
              <p className="text-[11px] font-semibold mb-1">
                Recommended Placements ({dRecommendedPlacements.length})
              </p>
              <div className="max-h-24 overflow-y-auto border border-[#E5E2DC] rounded-lg p-1.5 flex flex-wrap gap-1 bg-[#FAF9F7]">
                {ALL_BODY_PLACEMENTS.map((pl) => {
                  const active = dRecommendedPlacements.includes(pl);
                  return (
                    <button
                      key={pl}
                      type="button"
                      onClick={() =>
                        setDRecommendedPlacements((prev) =>
                          prev.includes(pl) ? prev.filter((x) => x !== pl) : [...prev, pl]
                        )
                      }
                      className={`px-2 py-0.5 text-[10px] rounded border cursor-pointer ${
                        active
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-white text-[#57534E] border-[#D6D3CD]'
                      }`}
                    >
                      {pl}
                    </button>
                  );
                })}
              </div>
            </div>

            <textarea
              rows={2}
              value={dDesc}
              onChange={(e) => setDDesc(e.target.value)}
              placeholder="Description..."
              className="w-full px-2.5 py-1.5 text-xs border border-[#D6D3CD] rounded-lg"
            />

            <button
              type="submit"
              className="w-full min-h-[42px] py-2.5 text-xs font-semibold bg-[#111111] text-white rounded-xl cursor-pointer"
            >
              Save Catalogue Entry
            </button>
          </form>
        </div>
      )}

      {/* Bottom Sheet: Add / Edit Studio Artist */}
      {artistSheetOpen && (
        <div
          className="absolute inset-0 z-30 bg-black/45 flex items-end"
          onClick={() => setArtistSheetOpen(false)}
        >
          <form
            onSubmit={handleSaveArtist}
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-h-[90%] rounded-t-2xl p-4 space-y-3 overflow-y-auto"
          >
            <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                {editingArtistId ? 'Edit Studio Artist' : 'Add New Artist'}
              </h3>
              <button
                type="button"
                onClick={() => setArtistSheetOpen(false)}
                className="p-1 text-[#6E6A63] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {aError && (
              <div className="p-2 text-[11px] bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] rounded-lg">
                {aError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={aName}
                onChange={(e) => setAName(e.target.value)}
                placeholder="Artist name"
                className="min-h-[38px] px-2.5 py-1.5 text-xs border border-[#D6D3CD] rounded-lg"
              />
              <input
                type="text"
                required
                value={aRoleTitle}
                onChange={(e) => setARoleTitle(e.target.value)}
                placeholder="Role / Title"
                className="min-h-[38px] px-2.5 py-1.5 text-xs border border-[#D6D3CD] rounded-lg"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] text-[#6E6A63] mb-0.5">Exp (Yrs)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={aExperience}
                  onChange={(e) => setAExperience(e.target.value.replace(/[^\d]/g, ''))}
                  className="w-full min-h-[36px] px-2.5 py-1 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[10px] text-[#6E6A63] mb-0.5">Working Hours</label>
                <input
                  type="text"
                  required
                  value={aWorkingHours}
                  onChange={(e) => setAWorkingHours(e.target.value)}
                  className="w-full min-h-[36px] px-2.5 py-1 text-xs border border-[#D6D3CD] rounded-lg"
                />
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold mb-1">
                Specialties ({aSpecialties.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(['Minimal', 'Floral', 'Geometric', 'Traditional', 'Realistic'] as CategoryName[]).map(
                  (cat) => {
                    const active = aSpecialties.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() =>
                          setASpecialties((prev) =>
                            prev.includes(cat)
                              ? prev.length > 1
                                ? prev.filter((c) => c !== cat)
                                : prev
                              : [...prev, cat]
                          )
                        }
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border cursor-pointer ${
                          active
                            ? 'bg-[#111111] text-white border-[#111111]'
                            : 'bg-[#FAF9F7] text-[#57534E] border-[#D6D3CD]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold mb-1">
                Daily Booking Slots ({aDefaultSlots.length})
              </p>
              <div className="flex flex-wrap gap-1">
                {[
                  '10:30 AM',
                  '11:00 AM',
                  '12:00 PM',
                  '01:00 PM',
                  '02:30 PM',
                  '03:30 PM',
                  '05:00 PM',
                  '05:30 PM',
                  '07:00 PM',
                ].map((sl) => {
                  const active = aDefaultSlots.includes(sl);
                  return (
                    <button
                      key={sl}
                      type="button"
                      onClick={() =>
                        setADefaultSlots((prev) =>
                          prev.includes(sl)
                            ? prev.length > 1
                              ? prev.filter((s) => s !== sl)
                              : prev
                            : [...prev, sl]
                        )
                      }
                      className={`px-2 py-1 text-[10px] font-mono rounded-md border cursor-pointer ${
                        active
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-[#FAF9F7] text-[#57534E] border-[#D6D3CD]'
                      }`}
                    >
                      {sl}
                    </button>
                  );
                })}
              </div>
            </div>

            <textarea
              rows={2}
              value={aBio}
              onChange={(e) => setABio(e.target.value)}
              placeholder="Artist bio & signature style..."
              className="w-full px-2.5 py-1.5 text-xs border border-[#D6D3CD] rounded-lg"
            />

            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={aActive}
                onChange={(e) => setAActive(e.target.checked)}
                className="accent-[#991B1B]"
              />
              <span>Active for customer bookings</span>
            </label>

            <button
              type="submit"
              className="w-full min-h-[42px] py-2.5 text-xs font-semibold ink-gradient-bar text-white rounded-xl cursor-pointer"
            >
              {editingArtistId ? 'Update Artist' : 'Save New Artist'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

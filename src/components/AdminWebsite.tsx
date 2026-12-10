import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Check,
  CreditCard,
  Download,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Percent,
  Plus,
  Search,
  Shield,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useInkStudio } from '../context/InkStudioContext';
import { ALL_BODY_PLACEMENTS } from '../data/seedData';
import { readUploadedDesignImage } from '../utils/imageUpload';
import { PhoneAuthPanel } from './PhoneAuthPanel';
import { ThemePicker } from './ThemePicker';
import {
  Appointment,
  AppointmentStatus,
  Artist,
  ArtworkKey,
  BodyPlacement,
  CategoryName,
  Enquiry,
  EnquiryStatus,
  PaymentMethod,
  PaymentType,
  TattooDesign,
  TattooSize,
} from '../types/inkstudio';
import { TattooIllustration } from './TattooArtwork';

type AdminModule =
  | 'dashboard'
  | 'appointments'
  | 'enquiries'
  | 'catalogue'
  | 'pricing'
  | 'artists'
  | 'payments'
  | 'reports';

const NAV_ITEMS: { key: AdminModule; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'appointments', label: 'Appointments', icon: Calendar },
  { key: 'enquiries', label: 'Enquiries', icon: MessageSquare },
  { key: 'catalogue', label: 'Design Catalogue', icon: ImageIcon },
  { key: 'pricing', label: 'Pricing & Offers', icon: Percent },
  { key: 'artists', label: 'Artist Management', icon: Users },
  { key: 'payments', label: 'Payments', icon: CreditCard },
  { key: 'reports', label: 'Reports', icon: BarChart3 },
];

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

const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New',
  'Contact Pending',
  'Contacted',
  'Discussion',
  'Interested',
  'Converted',
  'Closed / Not Interested',
];

const APPOINTMENT_STATUSES: AppointmentStatus[] = [
  'Pending confirmation',
  'Confirmed',
  'Rescheduled',
  'Completed',
  'Cancelled',
];

const PLACEMENTS: BodyPlacement[] = ALL_BODY_PLACEMENTS;

export const AdminWebsite: React.FC = () => {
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

  const adminScrollRef = React.useRef<HTMLDivElement | null>(null);
  const [module, setModule] = useState<AdminModule>('dashboard');
  const [catFilter, setCatFilter] = useState<'All' | CategoryName>('All');
  const [inkFilter, setInkFilter] = useState<'All' | 'Color' | 'Black & White'>('All');

  const navigateModule = (next: AdminModule) => {
    setModule(next);
    adminScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Appointments filters & modals
  const [aptSearch, setAptSearch] = useState('');
  const [aptStatusFilter, setAptStatusFilter] = useState<'All' | AppointmentStatus>('All');
  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleSlot, setRescheduleSlot] = useState('');

  // Enquiries filters & modals
  const [enqSearch, setEnqSearch] = useState('');
  const [enqStatusFilter, setEnqStatusFilter] = useState<'All' | EnquiryStatus>('All');
  const [convertTarget, setConvertTarget] = useState<Enquiry | null>(null);
  const [convDesignId, setConvDesignId] = useState(state.designs[0]?.id ?? '');
  const [convArtistId, setConvArtistId] = useState(state.artists[0]?.id ?? '');
  const [convPlacement, setConvPlacement] = useState<BodyPlacement>('Forearm');
  const [convSize, setConvSize] = useState<TattooSize>('Medium');
  const [convDate, setConvDate] = useState('2026-12-15');
  const [convSlot, setConvSlot] = useState('03:30 PM');

  // Design Catalogue modal
  const [designModalOpen, setDesignModalOpen] = useState(false);
  const [editingDesignId, setEditingDesignId] = useState<string | undefined>(undefined);
  const [dTitle, setDTitle] = useState('');
  const [dCategory, setDCategory] = useState<CategoryName>('Minimal');
  const [dStyleNote, setDStyleNote] = useState('');
  const [dInkPalette, setDInkPalette] = useState<NonNullable<TattooDesign['inkPalette']>>('Full Color');
  const [dArtistId, setDArtistId] = useState(state.artists[0]?.id ?? '');
  const [dPrice, setDPrice] = useState('2000');
  const [dMinutes, setDMinutes] = useState(60);
  const [dArtwork, setDArtwork] = useState<ArtworkKey>('crescent_wave');
  const [dCustomImageUrl, setDCustomImageUrl] = useState<string | undefined>(undefined);
  const [dImageFileName, setDImageFileName] = useState<string>('');
  const [dRecommendedPlacements, setDRecommendedPlacements] = useState<BodyPlacement[]>(['Forearm', 'Upper Arm']);
  const [dDesc, setDDesc] = useState('');

  // Pricing & Discount form state
  const [newPromoCode, setNewPromoCode] = useState('');
  const [newPromoLabel, setNewPromoLabel] = useState('');
  const [newPromoType, setNewPromoType] = useState<'percent' | 'flat'>('percent');
  const [newPromoValue, setNewPromoValue] = useState(10);

  // Artist schedule & Add/Edit Artist modal
  const [scheduleDate, setScheduleDate] = useState('2026-12-10');
  const [artistModalOpen, setArtistModalOpen] = useState(false);
  const [editingArtistId, setEditingArtistId] = useState<string | undefined>(undefined);
  const [aName, setAName] = useState('');
  const [aRoleTitle, setARoleTitle] = useState('');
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

  // Record Payment modal
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [payAptId, setPayAptId] = useState(state.appointments[0]?.id ?? '');
  const [payAmount, setPayAmount] = useState(500);
  const [payMethod, setPayMethod] = useState<PaymentMethod>('UPI');
  const [payType, setPayType] = useState<PaymentType>('Balance');
  const [payRef, setPayRef] = useState('');

  // KPI calculations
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

  const filteredAppointments = useMemo(() => {
    const q = aptSearch.trim().toLowerCase();
    return state.appointments.filter((a) => {
      if (aptStatusFilter !== 'All' && a.status !== aptStatusFilter) return false;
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
  }, [state.appointments, aptSearch, aptStatusFilter]);

  const filteredEnquiries = useMemo(() => {
    const q = enqSearch.trim().toLowerCase();
    return state.enquiries.filter((e) => {
      if (enqStatusFilter !== 'All' && e.status !== enqStatusFilter) return false;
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
  }, [state.enquiries, enqSearch, enqStatusFilter]);

  const selectedDesignArtist = useMemo(
    () => state.artists.find((a) => a.id === dArtistId) ?? state.artists[0],
    [state.artists, dArtistId]
  );

  const openPaymentModalFor = (apt: Appointment) => {
    const remaining = Math.max(0, apt.quote.total - apt.totalPaid);
    setPayAptId(apt.id);
    setPayAmount(remaining > 0 ? remaining : apt.quote.recommendedAdvance);
    setPayType(apt.totalPaid === 0 ? 'Advance' : 'Balance');
    setPayMethod('UPI');
    setPayRef('');
    setPaymentModalOpen(true);
  };

  const openDesignModal = (design?: TattooDesign) => {
    if (design) {
      setEditingDesignId(design.id);
      setDTitle(design.title);
      setDCategory(design.category);
      setDStyleNote(design.styleNote);
      setDInkPalette(design.inkPalette ?? 'Full Color');
      setDArtistId(design.artistId);
      setDPrice(String(design.basePrice));
      setDMinutes(design.estimatedMinutes);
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
      setDMinutes(75);
      setDArtwork('crescent_wave');
      setDCustomImageUrl(undefined);
      setDImageFileName('');
      setDRecommendedPlacements(['Forearm', 'Upper Arm']);
      setDDesc('');
    }
    setDesignModalOpen(true);
  };

  const handleDesignImageAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const optimizedDataUrl = await readUploadedDesignImage(file);
      setDCustomImageUrl(optimizedDataUrl);
      setDImageFileName(file.name);
      if (!dTitle.trim()) {
        const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        if (cleanName) setDTitle(cleanName);
      }
    } catch {
      // Ignore unreadable file errors
    }
    e.target.value = '';
  };

  const toggleRecommendedPlacement = (pl: BodyPlacement) => {
    setDRecommendedPlacements((prev) =>
      prev.includes(pl) ? prev.filter((item) => item !== pl) : [...prev, pl]
    );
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
    setDesignModalOpen(false);
  };

  const openArtistModal = (artist?: Artist) => {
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
    setArtistModalOpen(true);
  };

  const toggleArtistSpecialty = (cat: CategoryName) => {
    setASpecialties((prev) =>
      prev.includes(cat) ? (prev.length > 1 ? prev.filter((c) => c !== cat) : prev) : [...prev, cat]
    );
  };

  const toggleArtistDefaultSlot = (slot: string) => {
    setADefaultSlots((prev) =>
      prev.includes(slot) ? (prev.length > 1 ? prev.filter((s) => s !== slot) : prev) : [...prev, slot]
    );
  };

  const handleSaveArtistForm = (e: React.FormEvent) => {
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
    setArtistModalOpen(false);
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

  if (!currentAdmin) {
    return (
      <div className="h-full bg-[var(--ink-canvas)] text-[#111111] flex flex-col overflow-hidden">
        <div className="h-9 shrink-0 bg-[var(--ink-surface-muted)] border-b border-[var(--ink-border)] px-4 flex items-center justify-between gap-4 select-none">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FB7185]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FBBF24]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#34D399]" />
          </div>
          <div className="flex-1 max-w-md mx-auto bg-white border border-[var(--ink-border)] rounded-md h-6 px-3 flex items-center justify-center gap-1.5 text-[11px] font-mono text-[#57534E]">
            <Shield className="w-3 h-3 text-[var(--ink-accent)]" />
            <span>https://admin.inkstudio.in/login</span>
          </div>
          <span className="text-[10px] font-medium text-[#6E6A63] hidden sm:inline">
            Admin Console
          </span>
        </div>

        <div className="flex-1 overflow-y-auto flex items-center justify-center p-6">
          <div className="w-full max-w-4xl bg-white border border-[var(--ink-border)] rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-sm">
            <div className="md:col-span-5 ink-sidebar-surface text-[#FAF9F7] p-7 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 text-xs text-[var(--ink-on-dark)] font-semibold uppercase tracking-wider">
                  <Shield className="w-4 h-4" />
                  <span>Shop Operations</span>
                </div>
                <h1 className="font-display text-3xl font-semibold mt-3">
                  InkStudio Super Admin
                </h1>
                <p className="text-xs text-white/85 mt-2 leading-relaxed">
                  Central studio portal for managing artist rosters, customer appointments, consultation leads, flash catalogue pricing, and Cash/UPI/Razorpay settlements.
                </p>
              </div>
              <div className="space-y-1.5 text-[11px] text-white/75 border-t border-white/15 pt-4">
                <p>• Phone-verified multi-admin login &amp; signup</p>
                <p>• OTP password recovery in one click</p>
                <p>• Live sync with Customer Website &amp; Mobile Apps</p>
              </div>
            </div>
            <div className="md:col-span-7 p-2">
              <PhoneAuthPanel role="admin" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-[var(--ink-canvas)] text-[#111111] flex flex-col overflow-hidden transition-colors duration-200">
      {/* Admin Browser URL Bar */}
      <div className="h-9 shrink-0 bg-[var(--ink-surface-muted)] border-b border-[var(--ink-border)] px-4 flex items-center justify-between gap-4 select-none">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FB7185]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#FBBF24]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#34D399]" />
        </div>
        <div className="flex-1 max-w-md mx-auto bg-white border border-[var(--ink-border)] rounded-md h-6 px-3 flex items-center justify-center gap-1.5 text-[11px] font-mono text-[#57534E]">
          <Globe className="w-3 h-3 text-[var(--ink-accent)]" />
          <span className="truncate">https://admin.inkstudio.in/{module}</span>
        </div>
        <span className="text-[10px] font-medium text-[#6E6A63] hidden sm:inline">
          Super Admin Portal
        </span>
      </div>

      {/* SaaS App Shell: Fixed Multi-Color Sidebar + Scrollable Workspace */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        {/* Sidebar Navigation (236px locked left) */}
        <aside className="w-full lg:w-[236px] shrink-0 ink-sidebar-surface text-[#FAF9F7] flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-black/15">
          <div>
            <div className="px-5 py-4 border-b border-white/15 flex items-center justify-between lg:block">
              <div>
                <p className="font-display text-xl font-semibold tracking-tight text-white">
                  InkStudio
                </p>
                <p className="text-[11px] text-[var(--ink-on-dark)] mt-0.5">
                  Super Admin Console
                </p>
              </div>
              <button
                type="button"
                onClick={logoutAdmin}
                className="lg:hidden px-2.5 py-1 text-xs font-semibold text-white border border-white/25 rounded flex items-center gap-1 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>

            <nav className="p-2.5 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible no-scrollbar">
              {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
                const active = module === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => navigateModule(key)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-[var(--ink-primary)] font-semibold shadow-xs'
                        : 'text-white/85 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{label}</span>
                    </span>
                    {key === 'appointments' && pendingAptsCount > 0 && (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          active ? 'text-[var(--ink-accent)]' : 'text-[var(--ink-on-dark)]'
                        }`}
                      >
                        {pendingAptsCount}
                      </span>
                    )}
                    {key === 'enquiries' && openEnquiriesCount > 0 && (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          active ? 'text-[var(--ink-accent)]' : 'text-[var(--ink-on-dark)]'
                        }`}
                      >
                        {openEnquiriesCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Signed-in Admin Profile pinned at Sidebar Bottom */}
          <div className="hidden lg:block p-3 border-t border-white/15">
            <div className="p-2.5 rounded-lg bg-white/10 border border-white/15 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {currentAdmin.name}
                </p>
                <p className="text-[10px] font-mono text-white/75 truncate">
                  {currentAdmin.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={logoutAdmin}
                title="Logout Super Admin"
                aria-label="Logout Super Admin"
                className="p-1.5 text-[var(--ink-on-dark)] hover:bg-white/20 hover:text-white rounded-md transition-colors shrink-0 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace Area */}
        <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
          {/* Clean Sticky Top Action Bar */}
          <header className="h-14 shrink-0 bg-white border-b border-[var(--ink-border)] px-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-[#6E6A63]">
              <span>Console</span>
              <span>/</span>
              <span className="font-semibold text-[var(--ink-primary)]">
                {NAV_ITEMS.find((n) => n.key === module)?.label}
              </span>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (state.appointments[0]) {
                    openPaymentModalFor(state.appointments[0]);
                  }
                }}
                className="px-3.5 py-1.5 text-xs font-semibold border border-[var(--ink-border)] bg-white text-[var(--ink-primary)] rounded-md hover:border-[var(--ink-primary)] whitespace-nowrap cursor-pointer"
              >
                Record Payment
              </button>
              <button
                type="button"
                onClick={() => openDesignModal()}
                className="px-3.5 py-1.5 text-xs font-semibold ink-gradient-bar text-white rounded-md hover:opacity-95 whitespace-nowrap cursor-pointer"
              >
                + Add Design
              </button>
            </div>
          </header>

          {/* Independently Scrollable Module Viewport */}
          <main ref={adminScrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* 1. DASHBOARD */}
          {module === 'dashboard' && (
            <div className="space-y-6">
              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-5">
                  <p className="text-xs text-[#6E6A63]">Total Appointments</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums">
                    {state.appointments.length}
                  </p>
                  <p className="mt-1 text-xs text-[#991B1B]">
                    {pendingAptsCount} awaiting confirmation
                  </p>
                </div>

                <div className="bg-white border border-[#E5E2DC] rounded-xl p-5">
                  <p className="text-xs text-[#6E6A63]">Open Enquiries</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums">
                    {openEnquiriesCount}
                  </p>
                  <p className="mt-1 text-xs text-[#6E6A63]">
                    {state.enquiries.filter((e) => e.status === 'Converted').length} converted to bookings
                  </p>
                </div>

                <div className="bg-white border border-[#E5E2DC] rounded-xl p-5">
                  <p className="text-xs text-[#6E6A63]">Recorded Collections</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#166534]">
                    ₹{totalCollected.toLocaleString('en-IN')}
                  </p>
                  <p className="mt-1 text-xs text-[#B45309] font-mono tabular-nums">
                    ₹{totalOutstanding.toLocaleString('en-IN')} outstanding balance
                  </p>
                </div>

                <div className="bg-white border border-[#E5E2DC] rounded-xl p-5">
                  <p className="text-xs text-[#6E6A63]">Design Catalogue</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums">
                    {state.designs.filter((d) => d.active).length} / {state.designs.length}
                  </p>
                  <p className="mt-1 text-xs text-[#6E6A63]">
                    {state.artists.filter((a) => a.active).length} active tattoo artists
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Recent Appointments Queue */}
                <div className="xl:col-span-7 bg-white border border-[#E5E2DC] rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#ECE9E2] flex items-center justify-between">
                    <h2 className="text-sm font-semibold">Appointment Queue</h2>
                    <button
                      type="button"
                      onClick={() => setModule('appointments')}
                      className="text-xs text-[#991B1B] font-medium hover:underline cursor-pointer"
                    >
                      View All
                    </button>
                  </div>
                  <div className="divide-y divide-[#F0EDE6]">
                    {state.appointments.slice(0, 5).map((apt) => {
                      const balance = Math.max(0, apt.quote.total - apt.totalPaid);
                      return (
                        <div
                          key={apt.id}
                          className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <div className="flex items-center gap-2 text-xs text-[#6E6A63]">
                              <span className="font-mono font-semibold text-[#111111]">
                                {apt.id}
                              </span>
                              <span>·</span>
                              <span>{apt.customerName}</span>
                              <span>·</span>
                              <span className="font-semibold text-[#991B1B]">{apt.status}</span>
                            </div>
                            <p className="text-sm font-medium mt-0.5">
                              {apt.designTitle} ({apt.inkMode === 'bw' ? 'Black & Grey' : 'Color Tattoo'} · {apt.placement} · {apt.size})
                            </p>
                            <p className="text-xs text-[#6E6A63] font-mono tabular-nums">
                              {apt.date} at {apt.slot} · Balance ₹{balance.toLocaleString('en-IN')}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {apt.status === 'Pending confirmation' && (
                              <button
                                type="button"
                                onClick={() => updateAppointmentStatus(apt.id, 'Confirmed')}
                                className="px-3 py-1.5 text-xs font-semibold bg-[#111111] text-white rounded-md hover:bg-[#166534] cursor-pointer"
                              >
                                Confirm
                              </button>
                            )}
                            {balance > 0 && apt.status !== 'Cancelled' && (
                              <button
                                type="button"
                                onClick={() => openPaymentModalFor(apt)}
                                className="px-3 py-1.5 text-xs font-medium border border-[#D6D3CD] rounded-md hover:border-[#111111] cursor-pointer"
                              >
                                Collect
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Enquiries & Payment Mix */}
                <div className="xl:col-span-5 space-y-6">
                  <div className="bg-white border border-[#E5E2DC] rounded-xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-sm font-semibold">Collections by Payment Mode</h2>
                      <button
                        type="button"
                        onClick={() => setModule('payments')}
                        className="text-xs text-[#991B1B] hover:underline cursor-pointer"
                      >
                        Ledger
                      </button>
                    </div>
                    <div className="space-y-2.5 text-xs">
                      {(Object.keys(methodTotals) as PaymentMethod[]).map((m) => {
                        const amount = methodTotals[m];
                        const pct = totalCollected > 0 ? Math.round((amount / totalCollected) * 100) : 0;
                        return (
                          <div key={m} className="space-y-1">
                            <div className="flex justify-between">
                              <span className="font-medium">{m}</span>
                              <span className="font-mono tabular-nums">
                                ₹{amount.toLocaleString('en-IN')} ({pct}%)
                              </span>
                            </div>
                            <div className="h-1.5 bg-[#F0EDE6] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#111111]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-white border border-[#E5E2DC] rounded-xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-sm font-semibold">Open Enquiries</h2>
                      <button
                        type="button"
                        onClick={() => setModule('enquiries')}
                        className="text-xs text-[#991B1B] hover:underline cursor-pointer"
                      >
                        Manage
                      </button>
                    </div>
                    <div className="space-y-3">
                      {state.enquiries.slice(0, 3).map((enq) => (
                        <div
                          key={enq.id}
                          className="pb-2.5 border-b border-[#F0EDE6] last:border-b-0 last:pb-0"
                        >
                          <div className="flex justify-between text-xs">
                            <span className="font-semibold">{enq.name}</span>
                            <span className="text-[var(--ink-accent)] font-medium">{enq.status}</span>
                          </div>
                          <p className="text-xs text-[#57534E] truncate mt-0.5">
                            {enq.tattooIdea}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white border border-[var(--ink-border)] rounded-xl p-5">
                    <ThemePicker variant="card" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. APPOINTMENTS */}
          {module === 'appointments' && (
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['All', ...APPOINTMENT_STATUSES] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setAptStatusFilter(st)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                        aptStatusFilter === st
                          ? 'bg-[#111111] text-white'
                          : 'bg-white border border-[#E5E2DC] text-[#57534E]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <Search className="w-4 h-4 text-[#6E6A63] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={aptSearch}
                    onChange={(e) => setAptSearch(e.target.value)}
                    placeholder="Search ID, customer, design..."
                    className="pl-9 pr-3 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded-md w-64"
                  />
                </div>
              </div>

              <div className="bg-white border border-[#E5E2DC] rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[860px]">
                  <thead>
                    <tr className="border-b border-[#ECE9E2] text-[11px] font-semibold text-[#6E6A63] uppercase">
                      <th className="py-3 px-4">Booking</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Design &amp; Zone</th>
                      <th className="py-3 px-4">Artist &amp; Slot</th>
                      <th className="py-3 px-4 text-right">Quote / Paid</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EDE6] text-xs">
                    {filteredAppointments.map((apt) => {
                      const artist = state.artists.find((a) => a.id === apt.artistId);
                      const balance = Math.max(0, apt.quote.total - apt.totalPaid);
                      return (
                        <tr key={apt.id} className="hover:bg-[#FAF9F7]">
                          <td className="py-3 px-4 font-mono font-semibold">{apt.id}</td>
                          <td className="py-3 px-4">
                            <div className="font-semibold">{apt.customerName}</div>
                            <div className="text-[#6E6A63] font-mono">{apt.customerPhone}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium">{apt.designTitle}</div>
                            <div className="text-[#6E6A63]">
                              {apt.inkMode === 'bw' ? 'Black & Grey' : 'Color Tattoo'} · {apt.placement} · {apt.size}
                              {apt.combinedDesignIds && apt.combinedDesignIds.length > 0
                                ? ` · ${1 + apt.combinedDesignIds.length}-motif blend`
                                : ''}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div>{artist?.name}</div>
                            <div className="font-mono text-[#6E6A63]">
                              {apt.date} · {apt.slot}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums">
                            <div className="font-semibold">
                              ₹{apt.quote.total.toLocaleString('en-IN')}
                            </div>
                            <div className="text-[#166534]">
                              Paid ₹{apt.totalPaid.toLocaleString('en-IN')}
                            </div>
                            {balance > 0 && (
                              <div className="text-[#B45309]">
                                Bal ₹{balance.toLocaleString('en-IN')}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 font-semibold text-[#991B1B]">
                            {apt.status}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {apt.status === 'Pending confirmation' && (
                                <button
                                  type="button"
                                  onClick={() => updateAppointmentStatus(apt.id, 'Confirmed')}
                                  className="px-2.5 py-1 bg-[#111111] text-white rounded cursor-pointer"
                                >
                                  Confirm
                                </button>
                              )}
                              {apt.status !== 'Completed' && apt.status !== 'Cancelled' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRescheduleTarget(apt);
                                      setRescheduleDate(apt.date);
                                      setRescheduleSlot(apt.slot);
                                    }}
                                    className="px-2.5 py-1 border border-[#D6D3CD] rounded hover:border-[#111111] cursor-pointer"
                                  >
                                    Reschedule
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => updateAppointmentStatus(apt.id, 'Completed')}
                                    className="px-2.5 py-1 border border-[#166534] text-[#166534] rounded hover:bg-[#166534] hover:text-white cursor-pointer"
                                  >
                                    Complete
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => updateAppointmentStatus(apt.id, 'Cancelled')}
                                    className="px-2.5 py-1 border border-[#991B1B]/40 text-[#991B1B] rounded cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </>
                              )}
                              {balance > 0 && apt.status !== 'Cancelled' && (
                                <button
                                  type="button"
                                  onClick={() => openPaymentModalFor(apt)}
                                  className="px-2.5 py-1 bg-[#991B1B] text-white rounded cursor-pointer"
                                >
                                  + Payment
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. ENQUIRIES */}
          {module === 'enquiries' && (
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {(['All', ...ENQUIRY_STATUSES] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setEnqStatusFilter(st)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                        enqStatusFilter === st
                          ? 'bg-[#111111] text-white'
                          : 'bg-white border border-[#E5E2DC] text-[#57534E]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <Search className="w-4 h-4 text-[#6E6A63] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={enqSearch}
                    onChange={(e) => setEnqSearch(e.target.value)}
                    placeholder="Search enquiries..."
                    className="pl-9 pr-3 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded-md w-60"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {filteredEnquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="bg-white border border-[#E5E2DC] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E6A63]">
                        <span className="font-mono font-semibold text-[#111111]">{enq.id}</span>
                        <span>·</span>
                        <span className="font-semibold text-[#111111]">{enq.name}</span>
                        <span>·</span>
                        <span className="font-mono">{enq.phone}</span>
                        <span>·</span>
                        <span>Budget: {enq.budgetRange}</span>
                      </div>
                      <p className="text-sm font-semibold text-[#111111]">{enq.tattooIdea}</p>
                      <p className="text-xs text-[#57534E]">{enq.message}</p>

                      <div className="pt-2 flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={enq.followUpNote}
                          onChange={(e) =>
                            updateEnquiry(enq.id, { followUpNote: e.target.value })
                          }
                          placeholder="Add staff follow-up outcome note..."
                          className="px-3 py-1.5 text-xs bg-[#FAF9F7] border border-[#D6D3CD] rounded-md w-full sm:w-80"
                        />
                        <select
                          value={enq.assignedArtistId ?? ''}
                          onChange={(e) =>
                            updateEnquiry(enq.id, { assignedArtistId: e.target.value })
                          }
                          className="px-2.5 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded-md"
                        >
                          <option value="">Assign Artist...</option>
                          {state.artists.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <select
                        value={enq.status}
                        onChange={(e) =>
                          updateEnquiry(enq.id, { status: e.target.value as EnquiryStatus })
                        }
                        className="px-3 py-2 text-xs font-semibold bg-white border border-[#D6D3CD] rounded-md"
                      >
                        {ENQUIRY_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      {enq.status !== 'Converted' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setConvertTarget(enq);
                            setConvArtistId(enq.assignedArtistId || state.artists[0].id);
                            setConvPlacement(enq.preferredPlacement || 'Forearm');
                          }}
                          className="px-3.5 py-2 text-xs font-semibold bg-[#111111] text-white rounded-md hover:bg-[#991B1B] cursor-pointer"
                        >
                          Convert to Appointment
                        </button>
                      ) : (
                        <span className="font-mono text-xs text-[#166534] font-semibold">
                          Linked {enq.convertedAppointmentId}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. DESIGN CATALOGUE */}
          {module === 'catalogue' && (
            <div className="space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {(
                      ['All', 'Minimal', 'Floral', 'Geometric', 'Traditional', 'Realistic'] as const
                    ).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCatFilter(cat)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                          catFilter === cat
                            ? 'bg-[#111111] text-white'
                            : 'bg-white border border-[#E5E2DC] text-[#57534E]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1 bg-[#ECE9E2] p-0.5 rounded-md">
                    {(['All', 'Color', 'Black & White'] as const).map((ink) => (
                      <button
                        key={ink}
                        type="button"
                        onClick={() => setInkFilter(ink)}
                        className={`px-2.5 py-1 text-xs font-medium rounded cursor-pointer ${
                          inkFilter === ink
                            ? 'bg-white text-[#111111] shadow-xs'
                            : 'text-[#57534E]'
                        }`}
                      >
                        {ink}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openDesignModal()}
                  className="px-3.5 py-2 text-xs font-semibold bg-[#111111] text-white rounded-md inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Design
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {state.designs
                  .filter((d) => catFilter === 'All' || d.category === catFilter)
                  .filter((d) => {
                    if (inkFilter === 'Black & White') return d.inkPalette === 'Black & Grey';
                    if (inkFilter === 'Color') return d.inkPalette !== 'Black & Grey';
                    return true;
                  })
                  .map((design) => {
                    const artist = state.artists.find((a) => a.id === design.artistId);
                    const isBw = design.inkPalette === 'Black & Grey';
                    return (
                      <div
                        key={design.id}
                        className={`bg-white border rounded-lg p-3 flex gap-3 items-center ${
                          design.active ? 'border-[#E5E2DC]' : 'border-[#E5E2DC] opacity-60'
                        }`}
                      >
                        <div className="w-14 h-14 bg-[#F5F3EE] rounded-md flex items-center justify-center shrink-0 overflow-hidden p-1">
                          <TattooIllustration
                            artworkKey={design.artworkKey}
                            customImageUrl={design.customImageUrl}
                            inkPalette={design.inkPalette}
                            className="w-11 h-11"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-[10px] text-[#6E6A63] truncate">
                              {design.category} · {isBw ? 'B&W' : 'Color'} · {design.active ? 'Active' : 'Off'}
                            </span>
                            <span className="font-mono text-xs font-semibold tabular-nums">
                              ₹{design.basePrice.toLocaleString('en-IN')}
                            </span>
                          </div>
                          <h3 className="text-xs font-semibold truncate mt-0.5">{design.title}</h3>
                          <p className="text-[11px] text-[#6E6A63] truncate">
                            {artist?.name ?? 'Studio Artist'} · {design.estimatedMinutes}m
                          </p>
                          <p className="text-[10px] text-[#6E6A63] truncate">
                            Specialties: {(artist?.specialties ?? [design.category]).join(', ')}
                          </p>
                          <div className="mt-2 flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openDesignModal(design)}
                              className="px-2 py-0.5 text-[11px] border border-[#D6D3CD] rounded hover:border-[#111111] cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleDesignActive(design.id)}
                              className="px-2 py-0.5 text-[11px] border border-[#D6D3CD] rounded hover:border-[#111111] cursor-pointer"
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

          {/* 5. PRICING & OFFERS */}
          {module === 'pricing' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              {/* Size, Placement & Tax Rules */}
              <div className="xl:col-span-7 bg-white border border-[#E5E2DC] rounded-xl p-6 space-y-6">
                <div>
                  <h2 className="text-base font-semibold">Size, Placement &amp; Tax Settings</h2>
                  <p className="text-xs text-[#6E6A63] mt-0.5">
                    Updates immediately recalculate live estimates on the Customer Website &amp; Mobile App.
                  </p>
                </div>

                {/* Size Charges */}
                <div>
                  <h3 className="text-xs font-semibold text-[#44403C] mb-2.5">Size Charges (₹)</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {(['Small', 'Medium', 'Large'] as TattooSize[]).map((sz) => (
                      <div key={sz}>
                        <label className="block text-xs text-[#6E6A63] mb-1">{sz}</label>
                        <input
                          type="number"
                          value={state.pricing.sizeCharges[sz]}
                          onChange={(e) =>
                            updatePricing({
                              ...state.pricing,
                              sizeCharges: {
                                ...state.pricing.sizeCharges,
                                [sz]: Math.max(0, Number(e.target.value) || 0),
                              },
                            })
                          }
                          className="w-full px-3 py-1.5 text-sm font-mono border border-[#D6D3CD] rounded-md"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Placement Charges */}
                <div>
                  <h3 className="text-xs font-semibold text-[#44403C] mb-2.5">
                    Placement Charges (₹)
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {PLACEMENTS.map((pl) => (
                      <div key={pl}>
                        <label className="block text-xs text-[#6E6A63] mb-1">{pl}</label>
                        <input
                          type="number"
                          value={state.pricing.placementCharges[pl]}
                          onChange={(e) =>
                            updatePricing({
                              ...state.pricing,
                              placementCharges: {
                                ...state.pricing.placementCharges,
                                [pl]: Math.max(0, Number(e.target.value) || 0),
                              },
                            })
                          }
                          className="w-full px-3 py-1.5 text-sm font-mono border border-[#D6D3CD] rounded-md"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tax & Advance */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[#F0EDE6]">
                  <div>
                    <label className="block text-xs text-[#6E6A63] mb-1">Tax Name</label>
                    <input
                      type="text"
                      value={state.pricing.taxName}
                      onChange={(e) =>
                        updatePricing({ ...state.pricing, taxName: e.target.value })
                      }
                      className="w-full px-3 py-1.5 text-sm border border-[#D6D3CD] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6E6A63] mb-1">Tax Rate (%)</label>
                    <input
                      type="number"
                      value={state.pricing.taxRatePercent}
                      onChange={(e) =>
                        updatePricing({
                          ...state.pricing,
                          taxRatePercent: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full px-3 py-1.5 text-sm font-mono border border-[#D6D3CD] rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6E6A63] mb-1">Advance (%)</label>
                    <input
                      type="number"
                      value={state.pricing.advancePercent}
                      onChange={(e) =>
                        updatePricing({
                          ...state.pricing,
                          advancePercent: Math.min(100, Math.max(5, Number(e.target.value) || 25)),
                        })
                      }
                      className="w-full px-3 py-1.5 text-sm font-mono border border-[#D6D3CD] rounded-md"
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

              {/* Discounts & Promo Codes */}
              <div className="xl:col-span-5 bg-white border border-[#E5E2DC] rounded-xl p-6 space-y-5">
                <h2 className="text-base font-semibold">Discounts &amp; Studio Offers</h2>

                <div className="space-y-2.5">
                  {state.discounts.map((disc) => (
                    <div
                      key={disc.id}
                      className="p-3.5 border border-[#E5E2DC] rounded-lg flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold">{disc.code}</span>
                          <span className="text-xs text-[#6E6A63]">
                            ({disc.type === 'percent' ? `${disc.value}%` : `₹${disc.value}`})
                          </span>
                        </div>
                        <p className="text-xs text-[#57534E] mt-0.5">{disc.label}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleDiscountActive(disc.id)}
                        className={`px-3 py-1 text-xs font-medium rounded border cursor-pointer ${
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
                  className="pt-4 border-t border-[#F0EDE6] space-y-3"
                >
                  <p className="text-xs font-semibold">Add New Promo Code</p>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={newPromoCode}
                      onChange={(e) => setNewPromoCode(e.target.value)}
                      placeholder="CODE (e.g. INK20)"
                      className="px-3 py-1.5 text-xs font-mono uppercase border border-[#D6D3CD] rounded-md"
                    />
                    <input
                      type="text"
                      value={newPromoLabel}
                      onChange={(e) => setNewPromoLabel(e.target.value)}
                      placeholder="Offer label"
                      className="px-3 py-1.5 text-xs border border-[#D6D3CD] rounded-md"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={newPromoType}
                      onChange={(e) => setNewPromoType(e.target.value as 'percent' | 'flat')}
                      className="px-3 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded-md"
                    >
                      <option value="percent">Percentage (%)</option>
                      <option value="flat">Flat Amount (₹)</option>
                    </select>
                    <input
                      type="number"
                      value={newPromoValue}
                      onChange={(e) => setNewPromoValue(Number(e.target.value))}
                      className="px-3 py-1.5 text-xs font-mono border border-[#D6D3CD] rounded-md"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 text-xs font-semibold bg-[#111111] text-white rounded-md cursor-pointer"
                  >
                    Create Discount Rule
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* 6. ARTIST MANAGEMENT */}
          {module === 'artists' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#E5E2DC] rounded-xl p-4">
                <div>
                  <h2 className="text-sm font-semibold">
                    Artist Roster &amp; Slot Availability ({state.artists.length})
                  </h2>
                  <p className="text-xs text-[#6E6A63]">
                    Add studio artists, edit specialties, or click any slot below to block/unblock availability.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs text-[#6E6A63]">Manage Date:</span>
                  <input
                    type="date"
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                    className="px-3 py-1.5 text-xs font-mono border border-[#D6D3CD] rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => openArtistModal()}
                    className="px-3.5 py-1.5 text-xs font-semibold ink-gradient-bar text-white rounded-md inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Artist
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {state.artists.map((artist) => {
                  const blocked = artist.blockedSlotsByDate[scheduleDate] ?? [];
                  return (
                    <div
                      key={artist.id}
                      className="bg-white border border-[#E5E2DC] rounded-xl p-5 space-y-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-base font-semibold">{artist.name}</h3>
                          <p className="text-xs text-[#6E6A63]">
                            {artist.roleTitle} · {artist.experienceYears} yrs
                          </p>
                          <p className="text-xs text-[#44403C] mt-1">{artist.workingHours}</p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => openArtistModal(artist)}
                            className="px-2.5 py-1 text-xs font-medium border border-[#D6D3CD] rounded hover:border-[#111111] cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleArtistActive(artist.id)}
                            className={`px-3 py-1 text-xs font-medium rounded border cursor-pointer ${
                              artist.active
                                ? 'bg-[#111111] text-white border-[#111111]'
                                : 'bg-white text-[#6E6A63] border-[#D6D3CD]'
                            }`}
                          >
                            {artist.active ? 'Active' : 'Inactive'}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="text-xs text-[#57534E]">
                          Specialties: {artist.specialties.join(', ')}
                        </div>
                        {artist.bio && (
                          <p className="text-[11px] text-[#6E6A63] line-clamp-2">{artist.bio}</p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-[#F0EDE6]">
                        <p className="text-xs font-semibold mb-2">
                          Slots on {scheduleDate} (Click to Block/Unblock)
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {artist.defaultSlots.map((sl) => {
                            const isBlocked = blocked.includes(sl);
                            return (
                              <button
                                key={sl}
                                type="button"
                                onClick={() => toggleArtistSlotBlock(artist.id, scheduleDate, sl)}
                                className={`px-3 py-1.5 text-xs font-mono rounded border cursor-pointer ${
                                  isBlocked
                                    ? 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA] line-through'
                                    : 'bg-[#FAF9F7] text-[#111111] border-[#E5E2DC] hover:border-[#111111]'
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

          {/* 7. PAYMENTS */}
          {module === 'payments' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold">Payment Records &amp; Shop Collections</h2>
                  <p className="text-xs text-[#6E6A63]">
                    Includes online Razorpay advances and studio Cash, Card/POS, and UPI collections.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (state.appointments[0]) openPaymentModalFor(state.appointments[0]);
                  }}
                  className="px-4 py-2 text-xs font-semibold bg-[#111111] text-white rounded-md cursor-pointer"
                >
                  + Record Studio Payment
                </button>
              </div>

              <div className="bg-white border border-[#E5E2DC] rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[780px]">
                  <thead>
                    <tr className="border-b border-[#ECE9E2] text-[11px] font-semibold text-[#6E6A63] uppercase">
                      <th className="py-3 px-4">Payment ID</th>
                      <th className="py-3 px-4">Booking</th>
                      <th className="py-3 px-4">Customer &amp; Design</th>
                      <th className="py-3 px-4">Method</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Reference</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EDE6] text-xs">
                    {state.payments.map((pay) => (
                      <tr key={pay.id} className="hover:bg-[#FAF9F7]">
                        <td className="py-3 px-4 font-mono font-semibold">{pay.id}</td>
                        <td className="py-3 px-4 font-mono">{pay.appointmentId}</td>
                        <td className="py-3 px-4">
                          <div className="font-semibold">{pay.customerName}</div>
                          <div className="text-[#6E6A63]">{pay.designTitle}</div>
                        </td>
                        <td className="py-3 px-4">{pay.method}</td>
                        <td className="py-3 px-4">{pay.type}</td>
                        <td className="py-3 px-4 font-mono text-[#6E6A63]">{pay.gatewayRef}</td>
                        <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums text-[#166534]">
                          ₹{pay.amount.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 8. REPORTS */}
          {module === 'reports' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold">Studio Reports &amp; Outstanding Balances</h2>
                  <p className="text-xs text-[#6E6A63]">
                    Daily/monthly booking overview, collections, balances, and artist session activity.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="px-4 py-2 text-xs font-semibold bg-[#111111] text-white rounded-md inline-flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export Collections CSV
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Artist Activity Breakdown */}
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-5 space-y-4">
                  <h3 className="text-sm font-semibold">Artist Activity &amp; Revenue</h3>
                  <div className="divide-y divide-[#F0EDE6] text-xs">
                    {state.artists.map((artist) => {
                      const apts = state.appointments.filter(
                        (a) => a.artistId === artist.id && a.status !== 'Cancelled'
                      );
                      const billed = apts.reduce((s, a) => s + a.quote.total, 0);
                      return (
                        <div key={artist.id} className="py-3 flex items-center justify-between">
                          <div>
                            <p className="font-semibold">{artist.name}</p>
                            <p className="text-[#6E6A63]">{artist.specialties.join(', ')}</p>
                          </div>
                          <div className="text-right font-mono tabular-nums">
                            <p className="font-semibold">{apts.length} bookings</p>
                            <p className="text-[#6E6A63]">
                              ₹{billed.toLocaleString('en-IN')} value
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Outstanding Balances Table */}
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-5 space-y-4">
                  <h3 className="text-sm font-semibold">Outstanding Customer Balances</h3>
                  <div className="divide-y divide-[#F0EDE6] text-xs">
                    {state.appointments
                      .filter((a) => a.status !== 'Cancelled' && a.quote.total > a.totalPaid)
                      .map((apt) => {
                        const bal = apt.quote.total - apt.totalPaid;
                        return (
                          <div key={apt.id} className="py-3 flex items-center justify-between gap-3">
                            <div>
                              <p className="font-semibold">
                                {apt.customerName} · <span className="font-mono">{apt.id}</span>
                              </p>
                              <p className="text-[#6E6A63]">
                                {apt.designTitle} ({apt.status})
                              </p>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="font-mono font-semibold text-[#B45309] tabular-nums">
                                ₹{bal.toLocaleString('en-IN')}
                              </span>
                              <button
                                type="button"
                                onClick={() => openPaymentModalFor(apt)}
                                className="px-2.5 py-1 text-[11px] font-semibold bg-[#111111] text-white rounded cursor-pointer"
                              >
                                Settle
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
        </div>
      </div>

      {/* Modal: Reschedule Appointment */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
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
            className="bg-white border border-[#E5E2DC] rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">
                Reschedule {rescheduleTarget.id}
              </h3>
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="p-1 text-[#6E6A63] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">New Date</label>
              <input
                type="date"
                required
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-[#D6D3CD] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">New Slot</label>
              <select
                value={rescheduleSlot}
                onChange={(e) => setRescheduleSlot(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#D6D3CD] rounded-md"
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
              className="w-full py-2.5 text-xs font-semibold bg-[#111111] text-white rounded-md cursor-pointer"
            >
              Confirm Reschedule &amp; Notify Customer
            </button>
          </form>
        </div>
      )}

      {/* Modal: Convert Enquiry to Appointment */}
      {convertTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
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
            className="bg-white border border-[#E5E2DC] rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">
                Convert {convertTarget.id} to Appointment
              </h3>
              <button
                type="button"
                onClick={() => setConvertTarget(null)}
                className="p-1 text-[#6E6A63] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#57534E]">
              Customer: <span className="font-semibold text-[#111111]">{convertTarget.name}</span> —{' '}
              {convertTarget.tattooIdea}
            </p>
            <div>
              <label className="block text-xs font-semibold mb-1">Matched Design</label>
              <select
                value={convDesignId}
                onChange={(e) => setConvDesignId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-md"
              >
                {state.designs.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title} (₹{d.basePrice})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Placement</label>
                <select
                  value={convPlacement}
                  onChange={(e) => setConvPlacement(e.target.value as BodyPlacement)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-md"
                >
                  {PLACEMENTS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Size</label>
                <select
                  value={convSize}
                  onChange={(e) => setConvSize(e.target.value as TattooSize)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-md"
                >
                  <option value="Small">Small</option>
                  <option value="Medium">Medium</option>
                  <option value="Large">Large</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Artist</label>
                <select
                  value={convArtistId}
                  onChange={(e) => setConvArtistId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-md"
                >
                  {state.artists.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Date</label>
                <input
                  type="date"
                  value={convDate}
                  onChange={(e) => setConvDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-[#D6D3CD] rounded-md"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Time Slot</label>
              <input
                type="text"
                value={convSlot}
                onChange={(e) => setConvSlot(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-[#D6D3CD] rounded-md"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 text-xs font-semibold bg-[#111111] text-white rounded-md inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Check className="w-4 h-4" /> Convert &amp; Confirm Appointment
            </button>
          </form>
        </div>
      )}

      {/* Modal: Add / Edit Design */}
      {designModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveDesign}
            className="bg-white border border-[#E5E2DC] rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">
                {editingDesignId ? 'Edit Tattoo Design' : 'Add New Tattoo Design'}
              </h3>
              <button
                type="button"
                onClick={() => setDesignModalOpen(false)}
                className="p-1 text-[#6E6A63] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Design Image Attachment Upload + Live Preview */}
            <div className="bg-[#FAF9F7] border border-[#E5E2DC] rounded-lg p-3.5 flex flex-col sm:flex-row items-center gap-4">
              <div className="w-24 h-24 bg-white border border-[#E5E2DC] rounded-lg flex items-center justify-center p-2 shrink-0 overflow-hidden">
                <TattooIllustration
                  artworkKey={dArtwork}
                  customImageUrl={dCustomImageUrl}
                  inkPalette={dInkPalette}
                  className="w-full h-full"
                />
              </div>
              <div className="flex-1 space-y-2 text-center sm:text-left">
                <div>
                  <p className="text-xs font-semibold text-[#111111]">
                    Design Image Attachment
                  </p>
                  <p className="text-[11px] text-[#6E6A63]">
                    Upload PNG, JPG, WebP, or SVG artwork for this design, or use a studio flash motif below.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#111111] text-white rounded-md hover:bg-[#991B1B] transition-colors cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{dCustomImageUrl ? 'Replace Image' : 'Attach Design Image'}</span>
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
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-[#D6D3CD] text-[#991B1B] rounded-md hover:border-[#991B1B] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
                {dImageFileName && (
                  <p className="text-[11px] font-mono text-[#166534] truncate">
                    Attached: {dImageFileName}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={dTitle}
                  onChange={(e) => setDTitle(e.target.value)}
                  placeholder="Design title"
                  className="w-full px-3 py-2 text-sm border border-[#D6D3CD] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Category</label>
                <select
                  value={dCategory}
                  onChange={(e) => setDCategory(e.target.value as CategoryName)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-md"
                >
                  <option value="Minimal">Minimal</option>
                  <option value="Floral">Floral</option>
                  <option value="Geometric">Geometric</option>
                  <option value="Traditional">Traditional</option>
                  <option value="Realistic">Realistic</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Base Price (₹)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={dPrice}
                  onChange={(e) => setDPrice(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="e.g. 2500"
                  className="w-full px-3 py-2 text-sm font-mono border border-[#D6D3CD] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Minutes</label>
                <input
                  type="number"
                  required
                  value={dMinutes}
                  onChange={(e) => setDMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono border border-[#D6D3CD] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Ink Style</label>
                <select
                  value={dInkPalette ?? 'Full Color'}
                  onChange={(e) =>
                    setDInkPalette(e.target.value as NonNullable<TattooDesign['inkPalette']>)
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-md"
                >
                  <option value="Full Color">Full Color</option>
                  <option value="Watercolor">Watercolor</option>
                  <option value="Black & Grey">Black &amp; White (B&amp;G)</option>
                  <option value="Black & Gold">Black &amp; Gold</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Fallback Flash Motif
                </label>
                <select
                  value={dArtwork}
                  onChange={(e) => setDArtwork(e.target.value as ArtworkKey)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-md"
                >
                  {ARTWORK_OPTIONS.map((o) => (
                    <option key={o.key} value={o.key}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Lead Artist</label>
                <select
                  value={dArtistId}
                  onChange={(e) => setDArtistId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-md"
                >
                  {state.artists.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.specialties.join(', ')})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Style Note</label>
                <input
                  type="text"
                  value={dStyleNote}
                  onChange={(e) => setDStyleNote(e.target.value)}
                  placeholder="e.g. Fine-Line Dotwork"
                  className="w-full px-3 py-2 text-sm border border-[#D6D3CD] rounded-md"
                />
              </div>
            </div>

            {selectedDesignArtist && (
              <div className="bg-[#FAF9F7] border border-[#E5E2DC] rounded-lg px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-semibold text-[#111111]">
                    {selectedDesignArtist.name}
                  </span>
                  <span className="text-[#6E6A63]"> · {selectedDesignArtist.roleTitle}</span>
                  <p className="text-[11px] text-[#44403C] mt-0.5">
                    Specialties:{' '}
                    <span className="font-medium text-[#991B1B]">
                      {selectedDesignArtist.specialties.join(' · ')}
                    </span>
                  </p>
                </div>
                <span className="text-[11px] font-mono text-[#6E6A63] shrink-0">
                  {selectedDesignArtist.experienceYears} yrs · {selectedDesignArtist.workingHours}
                </span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Recommended Body Placements ({dRecommendedPlacements.length} selected)
              </label>
              <div className="max-h-28 overflow-y-auto border border-[#E5E2DC] rounded-md p-2 flex flex-wrap gap-1.5 bg-[#FAF9F7]">
                {PLACEMENTS.map((pl) => {
                  const active = dRecommendedPlacements.includes(pl);
                  return (
                    <button
                      key={pl}
                      type="button"
                      onClick={() => toggleRecommendedPlacement(pl)}
                      className={`px-2 py-1 text-[11px] rounded border cursor-pointer ${
                        active
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-white text-[#57534E] border-[#D6D3CD] hover:border-[#111111]'
                      }`}
                    >
                      {pl}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Description</label>
              <textarea
                rows={2}
                value={dDesc}
                onChange={(e) => setDDesc(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D6D3CD] rounded-md"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 text-xs font-semibold bg-[#111111] text-white rounded-md cursor-pointer"
            >
              Save Catalogue Entry
            </button>
          </form>
        </div>
      )}

      {/* Modal: Record Studio Payment */}
      {paymentModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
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
              setPaymentModalOpen(false);
            }}
            className="bg-white border border-[#E5E2DC] rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">Record Payment Collection</h3>
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                className="p-1 text-[#6E6A63] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Appointment</label>
              <select
                value={payAptId}
                onChange={(e) => {
                  const found = state.appointments.find((a) => a.id === e.target.value);
                  setPayAptId(e.target.value);
                  if (found) {
                    setPayAmount(Math.max(0, found.quote.total - found.totalPaid));
                  }
                }}
                className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-md"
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
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Amount (₹)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={payAmount}
                  onChange={(e) => setPayAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono border border-[#D6D3CD] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Payment Type</label>
                <select
                  value={payType}
                  onChange={(e) => setPayType(e.target.value as PaymentType)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-md"
                >
                  <option value="Advance">Advance</option>
                  <option value="Balance">Balance</option>
                  <option value="Full">Full</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Method</label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-md"
                >
                  <option value="UPI">UPI</option>
                  <option value="Cash">Cash</option>
                  <option value="Card/POS">Card/POS</option>
                  <option value="Razorpay">Razorpay</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Transaction Ref</label>
                <input
                  type="text"
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  placeholder="Optional UTR / POS ref"
                  className="w-full px-3 py-2 text-sm font-mono border border-[#D6D3CD] rounded-md"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 text-xs font-semibold bg-[#111111] text-white rounded-md cursor-pointer"
            >
              Record Payment &amp; Update Balance
            </button>
          </form>
        </div>
      )}

      {/* Modal: Add / Edit Studio Artist */}
      {artistModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveArtistForm}
            className="bg-white border border-[#E5E2DC] rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold">
                  {editingArtistId ? 'Edit Studio Artist' : 'Add New Artist'}
                </h3>
                <p className="text-xs text-[#6E6A63]">
                  Added artists appear immediately in design assignment and customer booking slots.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setArtistModalOpen(false)}
                className="p-1 text-[#6E6A63] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {aError && (
              <div className="p-2.5 text-xs bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] rounded-md">
                {aError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Artist Name</label>
                <input
                  type="text"
                  required
                  value={aName}
                  onChange={(e) => setAName(e.target.value)}
                  placeholder="e.g. Karthik Sundar"
                  className="w-full px-3 py-2 text-sm border border-[#D6D3CD] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Role / Title</label>
                <input
                  type="text"
                  required
                  value={aRoleTitle}
                  onChange={(e) => setARoleTitle(e.target.value)}
                  placeholder="e.g. Fine-Line & Botanical Artist"
                  className="w-full px-3 py-2 text-sm border border-[#D6D3CD] rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Experience (Years)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={aExperience}
                  onChange={(e) => setAExperience(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="e.g. 5"
                  className="w-full px-3 py-2 text-sm font-mono border border-[#D6D3CD] rounded-md"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Working Hours</label>
                <input
                  type="text"
                  required
                  value={aWorkingHours}
                  onChange={(e) => setAWorkingHours(e.target.value)}
                  placeholder="Tue–Sun · 11:00 AM – 8:00 PM"
                  className="w-full px-3 py-2 text-sm border border-[#D6D3CD] rounded-md"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Specialties ({aSpecialties.length} selected)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(['Minimal', 'Floral', 'Geometric', 'Traditional', 'Realistic'] as CategoryName[]).map(
                  (cat) => {
                    const active = aSpecialties.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleArtistSpecialty(cat)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                          active
                            ? 'bg-[#111111] text-white border-[#111111]'
                            : 'bg-[#FAF9F7] text-[#57534E] border-[#D6D3CD] hover:border-[#111111]'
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
              <label className="block text-xs font-semibold mb-1.5">
                Daily Booking Slots ({aDefaultSlots.length} selected)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  '10:30 AM',
                  '11:00 AM',
                  '11:30 AM',
                  '12:00 PM',
                  '12:30 PM',
                  '01:00 PM',
                  '02:00 PM',
                  '02:30 PM',
                  '03:00 PM',
                  '03:30 PM',
                  '04:30 PM',
                  '05:00 PM',
                  '05:30 PM',
                  '06:30 PM',
                  '07:00 PM',
                  '07:30 PM',
                ].map((slot) => {
                  const active = aDefaultSlots.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => toggleArtistDefaultSlot(slot)}
                      className={`px-2.5 py-1 text-[11px] font-mono rounded border cursor-pointer ${
                        active
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-[#FAF9F7] text-[#57534E] border-[#D6D3CD] hover:border-[#111111]'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Artist Bio</label>
              <textarea
                rows={2}
                value={aBio}
                onChange={(e) => setABio(e.target.value)}
                placeholder="Describe signature tattoo style and studio background..."
                className="w-full px-3 py-2 text-sm border border-[#D6D3CD] rounded-md"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-[#111111] cursor-pointer">
              <input
                type="checkbox"
                checked={aActive}
                onChange={(e) => setAActive(e.target.checked)}
                className="rounded border-[#D6D3CD]"
              />
              <span>Active for customer bookings</span>
            </label>

            <button
              type="submit"
              className="w-full py-2.5 text-xs font-semibold ink-gradient-bar text-white rounded-md cursor-pointer"
            >
              {editingArtistId ? 'Update Artist' : 'Save New Artist'}
            </button>
          </form>
        </div>
      )}

    </div>
  );
};

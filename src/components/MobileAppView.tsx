import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Calendar,
  Check,
  ChevronRight,
  Compass,
  CreditCard,
  ExternalLink,
  Layers,
  LogOut,
  MapPin,
  MessageSquare,
  Search,
  Sparkles,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useInkStudio } from '../context/InkStudioContext';
import { BODY_PLACEMENT_GROUPS, BodyRegionGroup } from '../data/seedData';
import {
  BodyPlacement,
  CategoryName,
  ComboLayout,
  DemoPlatform,
  InkMode,
  TattooDesign,
  TattooSize,
} from '../types/inkstudio';
import { PhoneAuthPanel } from './PhoneAuthPanel';
import {
  BodyPlacementPreview,
  CombinedTattooCanvas,
  TattooIllustration,
} from './TattooArtwork';
import { ThemePicker } from './ThemePicker';

type MobileTab = 'explore' | 'studio' | 'sessions' | 'account';
type SessionsSubTab = 'bookings' | 'enquiries' | 'ask';
type SortOrder = 'popular' | 'price-asc' | 'price-desc';

interface MobileAppViewProps {
  onNavigatePlatform?: (platform: DemoPlatform) => void;
}

const CATEGORIES: ('All' | CategoryName)[] = [
  'All',
  'Minimal',
  'Floral',
  'Geometric',
  'Traditional',
  'Realistic',
];

const BUDGET_RANGES = [
  '₹1,500 – ₹3,000',
  '₹3,000 – ₹6,000',
  '₹6,000 – ₹12,000',
  '₹12,000+ (Custom Sleeve/Back)',
];

const SIZES: TattooSize[] = ['Small', 'Medium', 'Large'];

export const MobileAppView: React.FC<MobileAppViewProps> = ({ onNavigatePlatform }) => {
  const {
    state,
    currentUser,
    loginDemoUser,
    logoutCustomer,
    updateCurrentProfile,
    calculateQuote,
    createAppointment,
    createEnquiry,
    markNotificationRead,
    markAllNotificationsRead,
  } = useInkStudio();

  const customerAppointments = useMemo(
    () =>
      currentUser
        ? state.appointments.filter((a) => a.customerId === currentUser.id)
        : [],
    [state.appointments, currentUser]
  );

  const customerEnquiries = useMemo(
    () =>
      currentUser
        ? state.enquiries.filter((e) => e.customerId === currentUser.id)
        : [],
    [state.enquiries, currentUser]
  );

  const customerPayments = useMemo(
    () =>
      currentUser
        ? state.payments.filter((p) => p.customerId === currentUser.id)
        : [],
    [state.payments, currentUser]
  );

  const customerNotifications = useMemo(
    () =>
      currentUser
        ? state.notifications.filter((n) => n.userId === currentUser.id)
        : [],
    [state.notifications, currentUser]
  );

  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const [tab, setTab] = useState<MobileTab>('explore');
  const [sessionsSubTab, setSessionsSubTab] = useState<SessionsSubTab>('bookings');

  const switchTab = (next: MobileTab) => {
    setTab(next);
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Design discovery & filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | CategoryName>('All');
  const [inkFilter, setInkFilter] = useState<'All' | 'Color' | 'Black & White'>('All');
  const [artistFilter, setArtistFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOrder>('popular');

  // Selected design, mix & placement studio state
  const activeDesigns = useMemo(() => state.designs.filter((d) => d.active), [state.designs]);
  const [selectedDesignId, setSelectedDesignId] = useState<string>(
    activeDesigns[0]?.id ?? state.designs[0]?.id ?? ''
  );
  const [comboEnabled, setComboEnabled] = useState(false);
  const [companionIds, setCompanionIds] = useState<string[]>([]);
  const [comboLayout, setComboLayout] = useState<ComboLayout>('layered');
  const [inkMode, setInkMode] = useState<InkMode>('color');
  const [bodyRegionFilter, setBodyRegionFilter] = useState<BodyRegionGroup>('All');
  const [placement, setPlacement] = useState<BodyPlacement>('Forearm');
  const [size, setSize] = useState<TattooSize>('Medium');
  const [promoCode, setPromoCode] = useState('');

  // Own photo consent preview
  const [photoConsent, setPhotoConsent] = useState(false);
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(null);

  // Booking sheet state
  const [detailDesign, setDetailDesign] = useState<TattooDesign | null>(null);
  const [bookSheetOpen, setBookSheetOpen] = useState(false);
  const [notifSheetOpen, setNotifSheetOpen] = useState(false);

  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [artistId, setArtistId] = useState<string>(state.artists[0]?.id ?? 'art_aarav');
  const [date, setDate] = useState('2026-12-14');
  const [slot, setSlot] = useState('01:00 PM');
  const [notes, setNotes] = useState('');
  const [payAdvance, setPayAdvance] = useState(true);
  const [consentSigned, setConsentSigned] = useState(true);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  // Ask Studio / Consultation enquiry form
  const [enqName, setEnqName] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqIdea, setEnqIdea] = useState('');
  const [enqBudget, setEnqBudget] = useState(BUDGET_RANGES[1]);
  const [enqPlacement, setEnqPlacement] = useState<BodyPlacement>('Forearm');
  const [enqMessage, setEnqMessage] = useState('');
  const [enqConfirmId, setEnqConfirmId] = useState<string | null>(null);

  // Profile editing state
  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCity, setEditCity] = useState('');

  const selectedDesign = useMemo(
    () =>
      activeDesigns.find((d) => d.id === selectedDesignId) ??
      activeDesigns[0] ??
      state.designs[0],
    [activeDesigns, state.designs, selectedDesignId]
  );

  const companionDesigns = useMemo(
    () =>
      comboEnabled
        ? companionIds
            .map((id) => activeDesigns.find((d) => d.id === id))
            .filter((d): d is TattooDesign => Boolean(d && d.id !== selectedDesign?.id))
        : [],
    [comboEnabled, companionIds, activeDesigns, selectedDesign]
  );

  const combinedTitle = useMemo(() => {
    if (!selectedDesign) return '';
    if (companionDesigns.length === 0) return selectedDesign.title;
    return [selectedDesign.title, ...companionDesigns.map((d) => d.title)].join(' + ');
  }, [selectedDesign, companionDesigns]);

  const quote = useMemo(
    () =>
      calculateQuote(
        selectedDesign.basePrice,
        size,
        placement,
        promoCode,
        companionDesigns.map((d) => d.basePrice)
      ),
    [calculateQuote, selectedDesign.basePrice, size, placement, promoCode, companionDesigns]
  );

  const visiblePlacements = useMemo(() => {
    if (bodyRegionFilter === 'All') {
      return BODY_PLACEMENT_GROUPS.flatMap((g) => g.placements);
    }
    return BODY_PLACEMENT_GROUPS.find((g) => g.region === bodyRegionFilter)?.placements ?? [];
  }, [bodyRegionFilter]);

  const filteredDesigns = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = activeDesigns.filter((d) => {
      if (category !== 'All' && d.category !== category) return false;
      if (artistFilter !== 'All' && d.artistId !== artistFilter) return false;
      if (inkFilter === 'Black & White' && d.inkPalette !== 'Black & Grey') return false;
      if (inkFilter === 'Color' && d.inkPalette === 'Black & Grey') return false;
      if (q) {
        const artistName =
          state.artists.find((a) => a.id === d.artistId)?.name.toLowerCase() ?? '';
        return (
          d.title.toLowerCase().includes(q) ||
          d.styleNote.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q) ||
          artistName.includes(q)
        );
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.basePrice - b.basePrice;
      if (sortBy === 'price-desc') return b.basePrice - a.basePrice;
      return b.popularity - a.popularity;
    });
  }, [activeDesigns, category, artistFilter, inkFilter, search, sortBy, state.artists]);

  const bookingArtist = useMemo(
    () =>
      state.artists.find((a) => a.id === artistId && a.active) ??
      state.artists.find((a) => a.active) ??
      state.artists[0],
    [state.artists, artistId]
  );

  const blockedSlots = bookingArtist?.blockedSlotsByDate[date] ?? [];
  const unreadCount = customerNotifications.filter((n) => !n.read).length;

  const handleToggleMix = (design: TattooDesign) => {
    if (design.id === selectedDesign.id) return;
    setComboEnabled(true);
    setCompanionIds((prev) => {
      if (prev.includes(design.id)) {
        const next = prev.filter((id) => id !== design.id);
        if (next.length === 0) setComboEnabled(false);
        return next;
      }
      if (prev.length >= 2) return [prev[0], design.id];
      return [...prev, design.id];
    });
  };

  const handlePreviewDesign = (design: TattooDesign) => {
    setSelectedDesignId(design.id);
    setArtistId(design.artistId);
    const nextArtist = state.artists.find((a) => a.id === design.artistId);
    if (nextArtist && nextArtist.defaultSlots.length > 0) {
      setSlot(nextArtist.defaultSlots[0]);
    }
    setInkMode(design.inkPalette === 'Black & Grey' ? 'bw' : 'color');
    if (design.recommendedPlacements.length > 0) {
      setPlacement(design.recommendedPlacements[0]);
    }
    setDetailDesign(null);
    switchTab('studio');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const openBookWithArtist = (targetArtistId?: string) => {
    if (targetArtistId) {
      setArtistId(targetArtistId);
      const art = state.artists.find((a) => a.id === targetArtistId);
      if (art?.defaultSlots.length) setSlot(art.defaultSlots[0]);
    }
    setConfirmedId(null);
    setBookSheetOpen(true);
  };

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentSigned || !bookingArtist) return;
    const created = createAppointment({
      designId: selectedDesign.id,
      combinedDesignIds: companionDesigns.map((d) => d.id),
      inkMode,
      comboLayout,
      artistId: bookingArtist.id,
      placement,
      size,
      date,
      slot,
      referenceNotes: notes,
      discountCode: promoCode,
      payAdvanceOnline: payAdvance,
      consentSigned,
      customerOverride: currentUser
        ? undefined
        : {
            name: guestName.trim() || 'Walk-in Guest',
            phone: guestPhone.trim() || '+91 90000 00000',
          },
    });
    setConfirmedId(created.id);
    setNotes('');
  };

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedName = currentUser ? currentUser.name : enqName.trim();
    const resolvedPhone = currentUser ? currentUser.phone : enqPhone.trim();
    if (!resolvedName || !resolvedPhone || !enqIdea.trim()) return;
    const created = createEnquiry({
      name: resolvedName,
      phone: resolvedPhone,
      tattooIdea: enqIdea.trim(),
      budgetRange: enqBudget,
      message: enqMessage.trim(),
      preferredPlacement: enqPlacement,
    });
    setEnqConfirmId(created.id);
    setEnqIdea('');
    setEnqMessage('');
  };

  const headerSubtitle =
    tab === 'explore'
      ? 'Flash & Artists'
      : tab === 'studio'
        ? 'Placement Studio'
        : tab === 'sessions'
          ? 'Sessions & Enquiries'
          : 'Account & Receipts';

  return (
    <div className="h-full flex flex-col bg-[#FAF9F7] text-[#111111] relative overflow-hidden">
      {/* Compact 52px App Header (3 Clean Zones) */}
      <header className="h-[52px] shrink-0 bg-white border-b border-[#ECE9E2] px-4 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-lg font-semibold leading-none text-[#111111]">
              InkStudio
            </span>
            <span className="text-[10px] font-medium text-[#6E6A63] truncate">
              · {headerSubtitle}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setNotifSheetOpen(true)}
            aria-label="Notifications"
            className="w-10 h-10 rounded-full flex items-center justify-center relative text-[#111111] hover:bg-[#F5F3EE] cursor-pointer"
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[var(--ink-accent)] text-white text-[9px] font-mono font-bold flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => switchTab('account')}
            className="h-9 px-2.5 rounded-full bg-[#F5F3EE] text-[11px] font-semibold text-[#111111] flex items-center gap-1.5 cursor-pointer"
          >
            <span className="w-5 h-5 rounded-full bg-[#111111] text-white text-[10px] flex items-center justify-center font-display">
              {currentUser ? currentUser.name.charAt(0) : <User className="w-3 h-3" />}
            </span>
            <span className="whitespace-nowrap">
              {currentUser ? currentUser.name.split(' ')[0] : 'Sign In'}
            </span>
          </button>
        </div>
      </header>

      {/* Scrollable Main Content */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {/* ==================== TAB 1: DISCOVER ==================== */}
        {tab === 'explore' && (
          <div className="p-4 space-y-5 pb-8">
            {/* Editorial Studio Banner */}
            <section className="ink-hero-surface text-white rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.14em] text-white/80 font-semibold">
                <span>Chennai &amp; Bengaluru</span>
                <span className="font-mono tabular-nums">{activeDesigns.length} Flash</span>
              </div>
              <h1 className="font-display text-2xl font-semibold leading-tight">
                Preview custom ink on real body proportions.
              </h1>
              <div className="flex items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => switchTab('studio')}
                  className="flex-1 min-h-[40px] px-3 py-2 text-xs font-semibold bg-white text-[#111111] rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Try Body Preview</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSessionsSubTab('ask');
                    switchTab('sessions');
                  }}
                  className="min-h-[40px] px-3.5 py-2 text-xs font-medium border border-white/35 text-white rounded-lg cursor-pointer"
                >
                  Ask Studio
                </button>
              </div>
            </section>

            {/* Resident Artists Horizontal Carousel */}
            <section className="space-y-2.5">
              <div className="flex items-baseline justify-between">
                <h2 className="font-display text-lg font-semibold">Resident Artists</h2>
                <span className="text-[11px] text-[#6E6A63]">
                  {state.artists.filter((a) => a.active).length} active
                </span>
              </div>
              <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar -mx-4 px-4">
                {state.artists
                  .filter((a) => a.active)
                  .map((artist) => (
                    <div
                      key={artist.id}
                      className="w-[228px] shrink-0 bg-white border border-[#E5E2DC] rounded-xl p-3 flex flex-col justify-between gap-2.5"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold truncate">{artist.name}</p>
                          <span className="text-[10px] font-mono text-[#6E6A63] shrink-0 tabular-nums">
                            {artist.experienceYears}y exp
                          </span>
                        </div>
                        <p className="text-[11px] text-[#991B1B] font-medium truncate">
                          {artist.roleTitle}
                        </p>
                        <p className="text-[10px] text-[#6E6A63] truncate">
                          {artist.specialties.join(' · ')}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openBookWithArtist(artist.id)}
                        className="w-full min-h-[36px] text-[11px] font-semibold bg-[#FAF9F7] border border-[#D6D3CD] text-[#111111] rounded-lg hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                      >
                        Book {artist.name.split(' ')[0]}
                      </button>
                    </div>
                  ))}
              </div>
            </section>

            {/* Flash Catalogue Filters */}
            <section className="space-y-2.5">
              <div className="flex items-baseline justify-between">
                <h2 className="font-display text-lg font-semibold">Flash Catalogue</h2>
                <span className="text-[11px] font-mono text-[#6E6A63] tabular-nums">
                  {filteredDesigns.length} shown
                </span>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#6E6A63] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search motif, style, or artist..."
                  className="w-full min-h-[40px] pl-9 pr-3 py-2 text-xs bg-white border border-[#E5E2DC] rounded-xl focus:outline-none focus:border-[#111111]"
                />
              </div>

              {/* Artist + Sort Selectors */}
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={artistFilter}
                  onChange={(e) => setArtistFilter(e.target.value)}
                  aria-label="Filter by artist"
                  className="min-h-[38px] px-2.5 text-[11px] font-medium bg-white border border-[#E5E2DC] rounded-lg truncate"
                >
                  <option value="All">All Artists</option>
                  {state.artists
                    .filter((a) => a.active)
                    .map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                </select>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOrder)}
                  aria-label="Sort designs"
                  className="min-h-[38px] px-2.5 text-[11px] font-medium bg-white border border-[#E5E2DC] rounded-lg"
                >
                  <option value="popular">Sort: Popular</option>
                  <option value="price-asc">Price: Low–High</option>
                  <option value="price-desc">Price: High–Low</option>
                </select>
              </div>

              {/* Category Scroller */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar -mx-4 px-4">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[34px] px-3 text-[11px] font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      category === cat
                        ? 'bg-[#111111] text-white'
                        : 'bg-white border border-[#E5E2DC] text-[#57534E]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Ink Palette Segmented Switcher */}
              <div className="grid grid-cols-3 bg-[#ECE9E2] p-1 rounded-lg">
                {(['All', 'Color', 'Black & White'] as const).map((ink) => (
                  <button
                    key={ink}
                    type="button"
                    onClick={() => setInkFilter(ink)}
                    className={`min-h-[32px] text-[11px] font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                      inkFilter === ink ? 'bg-white text-[#111111] shadow-xs' : 'text-[#57534E]'
                    }`}
                  >
                    {ink === 'All' ? 'All Ink' : ink}
                  </button>
                ))}
              </div>

              {/* Active Mix Strip */}
              {comboEnabled && companionDesigns.length > 0 && (
                <div className="bg-white border border-[#991B1B]/40 rounded-xl p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#991B1B]">
                      Active Mix ({1 + companionDesigns.length} pieces)
                    </p>
                    <p className="text-xs font-medium truncate">{combinedTitle}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setComboEnabled(false);
                        setCompanionIds([]);
                      }}
                      className="px-2 py-1.5 text-[11px] text-[#6E6A63] cursor-pointer"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => switchTab('studio')}
                      className="px-2.5 py-1.5 text-[11px] font-semibold bg-[#991B1B] text-white rounded-lg cursor-pointer"
                    >
                      Preview Mix
                    </button>
                  </div>
                </div>
              )}

              {/* Spacious 2-Column Design Grid */}
              {filteredDesigns.length === 0 ? (
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-8 text-center text-xs text-[#6E6A63]">
                  No flash designs match those filters.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {filteredDesigns.map((design) => {
                    const artist = state.artists.find((a) => a.id === design.artistId);
                    const isSelected = design.id === selectedDesign.id;
                    const isMixed = companionDesigns.some((c) => c.id === design.id);
                    const isBw = design.inkPalette === 'Black & Grey';

                    return (
                      <article
                        key={design.id}
                        className={`bg-white border rounded-xl overflow-hidden flex flex-col ${
                          isSelected
                            ? 'border-[#111111] ring-1 ring-[#111111]'
                            : isMixed
                              ? 'border-[#991B1B] ring-1 ring-[#991B1B]'
                              : 'border-[#E5E2DC]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setDetailDesign(design)}
                          className="bg-[#F5F3EE] aspect-square p-4 flex items-center justify-center cursor-pointer"
                        >
                          <TattooIllustration
                            artworkKey={design.artworkKey}
                            customImageUrl={design.customImageUrl}
                            inkPalette={design.inkPalette}
                            className="w-24 h-24"
                          />
                        </button>

                        <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
                          <div>
                            <p className="text-[10px] text-[#6E6A63] truncate">
                              {design.category} · {isBw ? 'B&W' : 'Color'} · {design.estimatedMinutes}m
                            </p>
                            <h3 className="text-xs font-semibold text-[#111111] truncate mt-0.5">
                              {design.title}
                            </h3>
                            <p className="text-[10px] text-[#6E6A63] truncate">
                              by {artist?.name ?? 'Studio Artist'}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-[#F0EDE6] space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-xs font-semibold tabular-nums">
                                ₹{design.basePrice.toLocaleString('en-IN')}
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                disabled={isSelected}
                                onClick={() => handleToggleMix(design)}
                                className={`min-h-[32px] text-[10px] font-semibold rounded-md border cursor-pointer disabled:opacity-35 ${
                                  isMixed
                                    ? 'bg-[#991B1B] text-white border-[#991B1B]'
                                    : 'bg-white text-[#111111] border-[#D6D3CD]'
                                }`}
                              >
                                {isMixed ? 'Mixed' : '+ Mix'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handlePreviewDesign(design)}
                                className="min-h-[32px] text-[10px] font-semibold bg-[#111111] text-white rounded-md cursor-pointer"
                              >
                                Try
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ==================== TAB 2: PLACEMENT STUDIO ==================== */}
        {tab === 'studio' && (
          <div className="p-4 space-y-4 pb-8">
            {/* Selected Design & Single/Mix Switcher */}
            <div className="bg-white border border-[#E5E2DC] rounded-xl p-3 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#6E6A63]">
                    Primary Design
                  </label>
                  <select
                    value={selectedDesign.id}
                    onChange={(e) => {
                      const next = activeDesigns.find((d) => d.id === e.target.value);
                      if (next) {
                        setSelectedDesignId(next.id);
                        setArtistId(next.artistId);
                        setInkMode(next.inkPalette === 'Black & Grey' ? 'bw' : 'color');
                      }
                    }}
                    className="w-full mt-0.5 text-sm font-semibold bg-transparent border-b border-[#E5E2DC] py-1 focus:outline-none truncate"
                  >
                    {activeDesigns.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title} (₹{d.basePrice.toLocaleString('en-IN')})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex bg-[#ECE9E2] p-0.5 rounded-lg shrink-0">
                  <button
                    type="button"
                    onClick={() => setComboEnabled(false)}
                    className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-md cursor-pointer ${
                      !comboEnabled ? 'bg-white text-[#111111]' : 'text-[#57534E]'
                    }`}
                  >
                    Single
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setComboEnabled(true);
                      if (companionIds.length === 0) {
                        const second = activeDesigns.find((d) => d.id !== selectedDesign.id);
                        if (second) setCompanionIds([second.id]);
                      }
                    }}
                    className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-md cursor-pointer ${
                      comboEnabled ? 'bg-[#991B1B] text-white' : 'text-[#57534E]'
                    }`}
                  >
                    Mix 2–3
                  </button>
                </div>
              </div>

              {comboEnabled && (
                <div className="bg-[#FAF9F7] border border-[#E5E2DC] rounded-lg p-3 space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-12 h-12 bg-white border border-[#E5E2DC] rounded-lg p-1 shrink-0">
                      <CombinedTattooCanvas
                        artworkKeys={[
                          selectedDesign.artworkKey,
                          ...companionDesigns.map((d) => d.artworkKey),
                        ]}
                        items={[selectedDesign, ...companionDesigns].map((d) => ({
                          artworkKey: d.artworkKey,
                          customImageUrl: d.customImageUrl,
                          inkPalette: d.inkPalette,
                        }))}
                        inkMode={inkMode}
                        comboLayout={comboLayout}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#111111]">
                        Combined Stencil Preview
                      </p>
                      <p className="text-[11px] text-[#6E6A63] truncate">{combinedTitle}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={companionIds[0] ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCompanionIds((prev) =>
                          val ? [val, ...(prev[1] ? [prev[1]] : [])] : prev[1] ? [prev[1]] : []
                        );
                      }}
                      className="w-full px-2 py-1.5 text-[11px] bg-white border border-[#D6D3CD] rounded-lg"
                    >
                      <option value="">Design 2: None</option>
                      {activeDesigns
                        .filter((d) => d.id !== selectedDesign.id)
                        .map((d) => (
                          <option key={d.id} value={d.id}>
                            + {d.title} (+₹{Math.round(d.basePrice * 0.5)})
                          </option>
                        ))}
                    </select>
                    <select
                      value={companionIds[1] ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCompanionIds((prev) => {
                          const first = prev[0] ? [prev[0]] : [];
                          return val ? [...first, val] : first;
                        });
                      }}
                      className="w-full px-2 py-1.5 text-[11px] bg-white border border-[#D6D3CD] rounded-lg"
                    >
                      <option value="">Design 3: None</option>
                      {activeDesigns
                        .filter((d) => d.id !== selectedDesign.id && d.id !== companionIds[0])
                        .map((d) => (
                          <option key={d.id} value={d.id}>
                            + {d.title} (+₹{Math.round(d.basePrice * 0.5)})
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        ['layered', 'Layered'],
                        ['vertical', 'Vertical'],
                        ['horizontal', 'Side-by-Side'],
                      ] as [ComboLayout, string][]
                    ).map(([k, lbl]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setComboLayout(k)}
                        className={`py-1.5 text-[11px] font-medium rounded-md border cursor-pointer ${
                          comboLayout === k
                            ? 'bg-[#111111] text-white border-[#111111]'
                            : 'bg-white border-[#D6D3CD] text-[#57534E]'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Body Model Preview */}
            <BodyPlacementPreview
              placement={placement}
              size={size}
              artworkKey={selectedDesign.artworkKey}
              customImageUrl={selectedDesign.customImageUrl}
              inkPalette={selectedDesign.inkPalette}
              combinedArtworkKeys={[
                selectedDesign.artworkKey,
                ...companionDesigns.map((d) => d.artworkKey),
              ]}
              combinedItems={[selectedDesign, ...companionDesigns].map((d) => ({
                artworkKey: d.artworkKey,
                customImageUrl: d.customImageUrl,
                inkPalette: d.inkPalette,
              }))}
              inkMode={inkMode}
              onChangeInkMode={setInkMode}
              comboLayout={comboLayout}
              designTitle={combinedTitle}
              onSelectPlacement={setPlacement}
              uploadedPhotoUrl={photoConsent ? uploadedPhotoUrl : null}
            />

            {/* Consent-gated Own Body Photo Upload */}
            <div className="bg-white border border-[#E5E2DC] rounded-xl p-3 space-y-2.5">
              <label className="flex items-start gap-2 text-[11px] text-[#44403C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={photoConsent}
                  onChange={(e) => {
                    setPhotoConsent(e.target.checked);
                    if (!e.target.checked) setUploadedPhotoUrl(null);
                  }}
                  className="mt-0.5 accent-[#991B1B]"
                />
                <span>
                  I consent to temporarily previewing this design over my local photo in browser memory only.
                </span>
              </label>
              {photoConsent && (
                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-medium border border-[#D6D3CD] rounded-lg cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadedPhotoUrl ? 'Replace Photo' : 'Upload Body Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                  {uploadedPhotoUrl && (
                    <button
                      type="button"
                      onClick={() => setUploadedPhotoUrl(null)}
                      className="text-[11px] font-medium text-[#991B1B] cursor-pointer"
                    >
                      Reset Model
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Body Zone & Size Controls */}
            <div className="bg-white border border-[#E5E2DC] rounded-xl p-3.5 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#111111]">
                    Body Zone (27 locations)
                  </span>
                  <span className="text-[11px] font-semibold text-[#991B1B]">{placement}</span>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                  {(
                    ['All', 'Head & Neck', 'Torso', 'Arms & Hands', 'Back', 'Legs & Feet'] as BodyRegionGroup[]
                  ).map((region) => (
                    <button
                      key={region}
                      type="button"
                      onClick={() => setBodyRegionFilter(region)}
                      className={`px-2.5 py-1.5 text-[11px] font-medium rounded-lg border whitespace-nowrap shrink-0 cursor-pointer ${
                        bodyRegionFilter === region
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-[#FAF9F7] text-[#57534E] border-[#E5E2DC]'
                      }`}
                    >
                      {region}
                    </button>
                  ))}
                </div>

                <div className="max-h-44 overflow-y-auto grid grid-cols-2 gap-1.5 pr-0.5">
                  {visiblePlacements.map((p) => {
                    const extra = state.pricing.placementCharges[p] ?? 0;
                    const active = placement === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPlacement(p)}
                        className={`px-2.5 py-2 text-left rounded-lg border cursor-pointer ${
                          active
                            ? 'bg-[#111111] text-white border-[#111111]'
                            : 'bg-[#FAF9F7] border-[#E5E2DC] text-[#111111]'
                        }`}
                      >
                        <div className="text-[11px] font-semibold truncate">{p}</div>
                        <div
                          className={`text-[10px] font-mono tabular-nums ${
                            active ? 'text-white/75' : 'text-[#6E6A63]'
                          }`}
                        >
                          {extra === 0 ? 'Standard' : `+₹${extra}`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#111111]">
                  Scale &amp; Dimensions
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {SIZES.map((s) => {
                    const extra = state.pricing.sizeCharges[s] ?? 0;
                    const active = size === s;
                    const dim = s === 'Small' ? '2–3 in' : s === 'Medium' ? '4–6 in' : '7+ in';
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSize(s)}
                        className={`px-2.5 py-2 text-left rounded-lg border cursor-pointer ${
                          active
                            ? 'bg-[#111111] text-white border-[#111111]'
                            : 'bg-[#FAF9F7] border-[#E5E2DC]'
                        }`}
                      >
                        <div className="text-xs font-semibold">{s}</div>
                        <div
                          className={`text-[10px] font-mono tabular-nums ${
                            active ? 'text-white/75' : 'text-[#6E6A63]'
                          }`}
                        >
                          {dim} · {extra === 0 ? 'Incl.' : `+₹${extra}`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Promo Code + Itemized Quote */}
              <div className="space-y-2.5 pt-2 border-t border-[#F0EDE6]">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Promo code (e.g. FIRSTINK10)"
                    className="flex-1 min-h-[38px] px-3 py-1.5 text-xs font-mono uppercase bg-[#FAF9F7] border border-[#D6D3CD] rounded-lg"
                  />
                  {quote.discountAmount > 0 && (
                    <span className="text-[11px] font-semibold text-[#166534] shrink-0">
                      Applied
                    </span>
                  )}
                </div>

                <div className="bg-[#FAF9F7] border border-[#E5E2DC] rounded-lg p-3 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#57534E]">Base design</span>
                    <span className="font-mono tabular-nums">
                      ₹{quote.basePrice.toLocaleString('en-IN')}
                    </span>
                  </div>
                  {quote.comboCharge > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#57534E]">Combined motif blend</span>
                      <span className="font-mono tabular-nums">
                        ₹{quote.comboCharge.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#57534E]">
                      {size} + {placement}
                    </span>
                    <span className="font-mono tabular-nums">
                      ₹{(quote.sizeCharge + quote.placementCharge).toLocaleString('en-IN')}
                    </span>
                  </div>
                  {quote.discountAmount > 0 && (
                    <div className="flex justify-between text-[#166534]">
                      <span>Discount ({quote.discountCode})</span>
                      <span className="font-mono tabular-nums">
                        -₹{quote.discountAmount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                  {quote.taxRatePercent > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#57534E]">
                        {quote.taxName} ({quote.taxRatePercent}%)
                      </span>
                      <span className="font-mono tabular-nums">
                        ₹{quote.taxAmount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-[#E5E2DC] text-sm font-semibold">
                    <span>Estimated Total</span>
                    <span className="font-mono tabular-nums text-[#991B1B]">
                      ₹{quote.total.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openBookWithArtist(selectedDesign.artistId)}
                className="w-full min-h-[44px] py-3 text-xs font-semibold ink-gradient-bar text-white rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Proceed to Book Session</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: SESSIONS & ENQUIRIES ==================== */}
        {tab === 'sessions' && (
          <div className="p-4 space-y-4 pb-8">
            <div className="grid grid-cols-3 bg-[#ECE9E2] p-1 rounded-xl">
              {(
                [
                  ['bookings', `Bookings (${customerAppointments.length})`],
                  ['enquiries', `Enquiries (${customerEnquiries.length})`],
                  ['ask', 'Ask Studio'],
                ] as [SessionsSubTab, string][]
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSessionsSubTab(k)}
                  className={`min-h-[36px] text-[11px] font-semibold rounded-lg cursor-pointer whitespace-nowrap ${
                    sessionsSubTab === k ? 'bg-white text-[#111111] shadow-xs' : 'text-[#57534E]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            {sessionsSubTab === 'bookings' && (
              <div className="space-y-3">
                {!currentUser ? (
                  <div className="bg-white border border-[#E5E2DC] rounded-xl p-5 text-center space-y-3">
                    <p className="text-xs text-[#57534E]">
                      Sign in with your mobile phone to track live session confirmations and studio balances.
                    </p>
                    <button
                      type="button"
                      onClick={() => switchTab('account')}
                      className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-[#111111] text-white rounded-lg cursor-pointer"
                    >
                      Go to Sign In
                    </button>
                  </div>
                ) : customerAppointments.length === 0 ? (
                  <div className="bg-white border border-[#E5E2DC] rounded-xl p-6 text-center space-y-3">
                    <p className="text-xs text-[#6E6A63]">No tattoo sessions booked yet.</p>
                    <button
                      type="button"
                      onClick={() => switchTab('explore')}
                      className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-[#111111] text-white rounded-lg cursor-pointer"
                    >
                      Browse Flash Designs
                    </button>
                  </div>
                ) : (
                  <div className="bg-white border border-[#E5E2DC] rounded-xl divide-y divide-[#F0EDE6]">
                    {customerAppointments.map((apt) => {
                      const artist = state.artists.find((a) => a.id === apt.artistId);
                      const bal = Math.max(0, apt.quote.total - apt.totalPaid);
                      return (
                        <div key={apt.id} className="p-3.5 space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-mono font-semibold text-[#111111]">{apt.id}</span>
                            <span className="font-semibold text-[#991B1B]">{apt.status}</span>
                          </div>
                          <p className="text-xs font-semibold text-[#111111]">
                            {apt.designTitle}
                          </p>
                          <p className="text-[11px] text-[#6E6A63]">
                            {apt.inkMode === 'bw' ? 'Black & Grey' : 'Color'} · {apt.placement} ·{' '}
                            {apt.size}
                          </p>
                          <p className="text-[11px] text-[#6E6A63]">
                            {artist?.name ?? 'Studio Artist'} · {apt.date} at {apt.slot}
                          </p>
                          <div className="pt-2 border-t border-[#F7F5F0] flex items-center justify-between text-[11px] font-mono tabular-nums">
                            <span>Total ₹{apt.quote.total.toLocaleString('en-IN')}</span>
                            <span className="text-[#166534]">
                              Paid ₹{apt.totalPaid.toLocaleString('en-IN')}
                            </span>
                            <span className={bal > 0 ? 'text-[#B45309] font-semibold' : 'text-[#6E6A63]'}>
                              Bal ₹{bal.toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {sessionsSubTab === 'enquiries' && (
              <div className="space-y-3">
                {!currentUser ? (
                  <div className="bg-white border border-[#E5E2DC] rounded-xl p-5 text-center space-y-3">
                    <p className="text-xs text-[#57534E]">
                      Sign in to view your custom tattoo consultation enquiries and artist updates.
                    </p>
                    <button
                      type="button"
                      onClick={() => switchTab('account')}
                      className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-[#111111] text-white rounded-lg cursor-pointer"
                    >
                      Go to Sign In
                    </button>
                  </div>
                ) : customerEnquiries.length === 0 ? (
                  <div className="bg-white border border-[#E5E2DC] rounded-xl p-6 text-center space-y-3">
                    <p className="text-xs text-[#6E6A63]">No consultation enquiries yet.</p>
                    <button
                      type="button"
                      onClick={() => setSessionsSubTab('ask')}
                      className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-[#111111] text-white rounded-lg cursor-pointer"
                    >
                      Start a Custom Enquiry
                    </button>
                  </div>
                ) : (
                  <div className="bg-white border border-[#E5E2DC] rounded-xl divide-y divide-[#F0EDE6]">
                    {customerEnquiries.map((enq) => (
                      <div key={enq.id} className="p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-mono font-semibold">{enq.id}</span>
                          <span className="font-semibold text-[#991B1B]">{enq.status}</span>
                        </div>
                        <p className="text-xs font-semibold">{enq.tattooIdea}</p>
                        <p className="text-[11px] text-[#6E6A63]">
                          Budget: {enq.budgetRange}
                          {enq.preferredPlacement ? ` · ${enq.preferredPlacement}` : ''}
                        </p>
                        {enq.followUpNote && (
                          <p className="text-[11px] text-[#44403C] bg-[#FAF9F7] px-2.5 py-1.5 rounded-lg">
                            Studio note: {enq.followUpNote}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {sessionsSubTab === 'ask' && (
              <div className="space-y-3">
                {enqConfirmId && (
                  <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl flex items-start justify-between gap-2 text-xs text-[#166534]">
                    <div>
                      <p className="font-semibold">Enquiry {enqConfirmId} received</p>
                      <p className="text-[11px]">Our artist coordinator will reach out within 24h.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEnqConfirmId(null)}
                      className="p-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <form
                  onSubmit={handleEnquirySubmit}
                  className="bg-white border border-[#E5E2DC] rounded-xl p-4 space-y-3"
                >
                  <div>
                    <h2 className="font-display text-lg font-semibold">Custom Consultation</h2>
                    <p className="text-[11px] text-[#6E6A63]">
                      Share your concept, preferred placement, and budget.
                    </p>
                  </div>

                  {!currentUser && (
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={enqName}
                        onChange={(e) => setEnqName(e.target.value)}
                        placeholder="Your name"
                        className="w-full min-h-[38px] px-3 py-1.5 text-xs border border-[#D6D3CD] rounded-lg"
                      />
                      <input
                        type="tel"
                        required
                        value={enqPhone}
                        onChange={(e) => setEnqPhone(e.target.value)}
                        placeholder="+91 98400..."
                        className="w-full min-h-[38px] px-3 py-1.5 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                      Tattoo Concept / Idea
                    </label>
                    <input
                      type="text"
                      required
                      value={enqIdea}
                      onChange={(e) => setEnqIdea(e.target.value)}
                      placeholder="e.g. Custom botanical sleeve or cover-up"
                      className="w-full min-h-[40px] px-3 py-2 text-xs border border-[#D6D3CD] rounded-lg"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                        Budget Range
                      </label>
                      <select
                        value={enqBudget}
                        onChange={(e) => setEnqBudget(e.target.value)}
                        className="w-full min-h-[40px] px-2.5 py-2 text-xs bg-white border border-[#D6D3CD] rounded-lg"
                      >
                        {BUDGET_RANGES.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                        Placement Idea
                      </label>
                      <select
                        value={enqPlacement}
                        onChange={(e) => setEnqPlacement(e.target.value as BodyPlacement)}
                        className="w-full min-h-[40px] px-2.5 py-2 text-xs bg-white border border-[#D6D3CD] rounded-lg"
                      >
                        {BODY_PLACEMENT_GROUPS.map((grp) => (
                          <optgroup key={grp.region} label={grp.region}>
                            {grp.placements.map((p) => (
                              <option key={p} value={p}>
                                {p}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                      Notes &amp; Timing
                    </label>
                    <textarea
                      rows={3}
                      value={enqMessage}
                      onChange={(e) => setEnqMessage(e.target.value)}
                      placeholder="Color vs B&W preference, reference notes, or dates..."
                      className="w-full px-3 py-2 text-xs border border-[#D6D3CD] rounded-lg"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-[44px] py-2.5 text-xs font-semibold bg-[#111111] text-white rounded-xl cursor-pointer"
                  >
                    Send Consultation Enquiry
                  </button>
                </form>

                <div className="bg-[#111111] text-[#FAF9F7] rounded-xl p-4 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#FCA5A5]">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Studio Flagships</span>
                  </div>
                  <p className="text-xs font-semibold">Chennai (Alwarpet) · Bengaluru (Indiranagar)</p>
                  <p className="text-[11px] text-white/75">Tue–Sun · 10:30 AM – 08:30 PM</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 4: ACCOUNT ==================== */}
        {tab === 'account' && (
          <div className="p-4 space-y-4 pb-8">
            {!currentUser ? (
              <div className="space-y-4">
                <PhoneAuthPanel role="customer" compact />
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-4">
                  <ThemePicker variant="card" />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Profile Summary + Edit Profile */}
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-full bg-[#111111] text-white flex items-center justify-center font-display text-lg shrink-0">
                        {currentUser.name.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{currentUser.name}</p>
                        <p className="text-[11px] font-mono text-[#6E6A63] truncate">
                          {currentUser.phone} · {currentUser.city || 'Chennai'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditName(currentUser.name);
                          setEditPhone(currentUser.phone);
                          setEditCity(currentUser.city ?? '');
                          setEditingProfile((v) => !v);
                        }}
                        className="px-2.5 py-1.5 text-[11px] font-semibold text-[#991B1B] border border-[#E5E2DC] rounded-lg cursor-pointer"
                      >
                        {editingProfile ? 'Cancel' : 'Edit'}
                      </button>
                      <button
                        type="button"
                        onClick={logoutCustomer}
                        aria-label="Logout"
                        className="p-2 text-[#991B1B] border border-[#E5E2DC] rounded-lg cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {editingProfile && (
                    <div className="pt-3 border-t border-[#F0EDE6] space-y-2.5">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Full name"
                        className="w-full min-h-[38px] px-3 py-1.5 text-xs border border-[#D6D3CD] rounded-lg"
                      />
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        placeholder="Phone number"
                        className="w-full min-h-[38px] px-3 py-1.5 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                      />
                      <input
                        type="text"
                        value={editCity}
                        onChange={(e) => setEditCity(e.target.value)}
                        placeholder="City"
                        className="w-full min-h-[38px] px-3 py-1.5 text-xs border border-[#D6D3CD] rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          updateCurrentProfile({
                            name: editName,
                            phone: editPhone,
                            city: editCity,
                          });
                          setEditingProfile(false);
                        }}
                        className="w-full min-h-[40px] text-xs font-semibold bg-[#111111] text-white rounded-lg cursor-pointer"
                      >
                        Save Profile
                      </button>
                    </div>
                  )}

                  <div className="pt-2 border-t border-[#F0EDE6] flex items-center justify-between text-[11px] text-[#6E6A63]">
                    <span>Switch Demo Profile</span>
                    <div className="flex gap-1.5 flex-wrap justify-end">
                      {state.users.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => loginDemoUser(u.id)}
                          className={`px-2 py-1 text-[10px] font-medium rounded-md border cursor-pointer ${
                            currentUser.id === u.id
                              ? 'bg-[#111111] text-white border-[#111111]'
                              : 'bg-[#FAF9F7] text-[#57534E] border-[#E5E2DC]'
                          }`}
                        >
                          {u.name.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Payment Receipts */}
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-[#111111]">
                      Payment Receipts ({customerPayments.length})
                    </h3>
                    <CreditCard className="w-3.5 h-3.5 text-[#6E6A63]" />
                  </div>
                  {customerPayments.length === 0 ? (
                    <p className="text-[11px] text-[#6E6A63]">No payments recorded yet.</p>
                  ) : (
                    <div className="divide-y divide-[#F0EDE6]">
                      {customerPayments.map((pay) => (
                        <div key={pay.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold truncate">
                              {pay.designTitle} ({pay.type})
                            </p>
                            <p className="text-[10px] font-mono text-[#6E6A63] truncate">
                              {pay.method} · {pay.gatewayRef}
                            </p>
                          </div>
                          <span className="font-mono text-xs font-semibold text-[#166534] tabular-nums shrink-0">
                            ₹{pay.amount.toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Push Notifications */}
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-[#111111]">
                      Studio Updates ({customerNotifications.length})
                    </h3>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-medium text-[#991B1B] cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  {customerNotifications.length === 0 ? (
                    <p className="text-[11px] text-[#6E6A63]">All caught up.</p>
                  ) : (
                    <div className="divide-y divide-[#F0EDE6]">
                      {customerNotifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className={`w-full text-left py-2.5 space-y-0.5 cursor-pointer ${
                            n.read ? 'opacity-65' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#111111] truncate">
                              {n.title}
                            </span>
                            {!n.read && (
                              <span className="w-2 h-2 rounded-full bg-[#991B1B] shrink-0" />
                            )}
                          </div>
                          <p className="text-[11px] text-[#57534E] leading-snug">{n.body}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* App Theme */}
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-4">
                  <ThemePicker variant="card" />
                </div>
              </div>
            )}

            {onNavigatePlatform && (
              <button
                type="button"
                onClick={() => onNavigatePlatform('website')}
                className="w-full min-h-[42px] px-4 py-2.5 bg-white border border-[#E5E2DC] rounded-xl text-xs font-semibold text-[#111111] flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <ExternalLink className="w-3.5 h-3.5 text-[#6E6A63]" />
                  <span>Switch to Customer Website</span>
                </span>
                <ChevronRight className="w-4 h-4 text-[#6E6A63]" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Crisp 56px Bottom Tab Bar (4 Even Tabs, Capitalized Labels) */}
      <nav
        className="h-14 shrink-0 bg-white border-t border-[#ECE9E2] grid grid-cols-4 px-1"
        aria-label="Customer Mobile App Navigation"
      >
        {(
          [
            ['explore', 'Discover', Compass],
            ['studio', 'Studio', Sparkles],
            ['sessions', 'Sessions', Calendar],
            ['account', 'Account', User],
          ] as [MobileTab, string, React.ComponentType<{ className?: string }>][]
        ).map(([k, lbl, Icon]) => {
          const active = tab === k;
          return (
            <button
              key={k}
              type="button"
              onClick={() => switchTab(k)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold relative cursor-pointer ${
                active ? 'text-[var(--ink-primary)]' : 'text-[#78716C]'
              }`}
            >
              {active && (
                <span className="absolute top-0 left-4 right-4 h-0.5 bg-[var(--ink-accent)] rounded-full" />
              )}
              <Icon className="w-[18px] h-[18px]" />
              <span className="whitespace-nowrap">{lbl}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Sheet: Design Detail */}
      {detailDesign && (
        <div
          className="absolute inset-0 z-30 bg-black/45 flex items-end"
          onClick={() => setDetailDesign(null)}
        >
          <div
            className="bg-white w-full max-h-[88%] rounded-t-2xl p-4 space-y-4 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] text-[#6E6A63]">
                  {detailDesign.category} ·{' '}
                  {detailDesign.inkPalette === 'Black & Grey'
                    ? 'Black & White'
                    : (detailDesign.inkPalette ?? 'Color')}{' '}
                  · {detailDesign.styleNote}
                </p>
                <h3 className="font-display text-2xl font-semibold mt-0.5 truncate">
                  {detailDesign.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailDesign(null)}
                aria-label="Close detail"
                className="p-1.5 text-[#6E6A63] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#F5F3EE] rounded-xl h-44 flex items-center justify-center p-4">
              <TattooIllustration
                artworkKey={detailDesign.artworkKey}
                customImageUrl={detailDesign.customImageUrl}
                inkPalette={detailDesign.inkPalette}
                className="w-36 h-36"
              />
            </div>

            <p className="text-xs text-[#44403C] leading-relaxed">{detailDesign.description}</p>

            <div className="bg-[#FAF9F7] border border-[#E5E2DC] rounded-xl p-3 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#6E6A63]">Resident Artist</span>
                <span className="font-semibold">
                  {state.artists.find((a) => a.id === detailDesign.artistId)?.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E6A63]">Estimated Duration</span>
                <span className="font-mono tabular-nums">{detailDesign.estimatedMinutes} min</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E6A63]">Base Flash Price</span>
                <span className="font-mono font-semibold tabular-nums">
                  ₹{detailDesign.basePrice.toLocaleString('en-IN')}
                </span>
              </div>
              {detailDesign.recommendedPlacements.length > 0 && (
                <div className="flex justify-between gap-2">
                  <span className="text-[#6E6A63] shrink-0">Best Zones</span>
                  <span className="text-right text-[#111111]">
                    {detailDesign.recommendedPlacements.slice(0, 3).join(', ')}
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                disabled={detailDesign.id === selectedDesign.id}
                onClick={() => {
                  handleToggleMix(detailDesign);
                  setDetailDesign(null);
                  switchTab('studio');
                }}
                className="min-h-[44px] py-2.5 text-xs font-semibold border border-[#111111] text-[#111111] rounded-xl inline-flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Mix with Current</span>
              </button>
              <button
                type="button"
                onClick={() => handlePreviewDesign(detailDesign)}
                className="min-h-[44px] py-2.5 text-xs font-semibold bg-[#111111] text-white rounded-xl cursor-pointer"
              >
                Try on Body →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Sheet: Appointment Checkout */}
      {bookSheetOpen && (
        <div
          className="absolute inset-0 z-30 bg-black/45 flex items-end"
          onClick={() => setBookSheetOpen(false)}
        >
          <div
            className="bg-white w-full max-h-[90%] rounded-t-2xl p-4 space-y-3.5 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold">Reserve Tattoo Session</h3>
              <button
                type="button"
                onClick={() => setBookSheetOpen(false)}
                aria-label="Close booking"
                className="p-1.5 text-[#6E6A63] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {confirmedId ? (
              <div className="p-4 bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl space-y-2.5">
                <div className="flex items-center gap-2 text-[#166534] font-semibold text-sm">
                  <Check className="w-4 h-4" />
                  <span>Appointment {confirmedId} Submitted</span>
                </div>
                <p className="text-xs text-[#15803D]">
                  Pending studio confirmation. Live status &amp; receipts are synced with your account.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBookSheetOpen(false);
                    setSessionsSubTab('bookings');
                    switchTab('sessions');
                  }}
                  className="w-full min-h-[42px] py-2.5 text-xs font-semibold bg-[#111111] text-white rounded-xl cursor-pointer"
                >
                  Open My Bookings
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookSubmit} className="space-y-3">
                {/* Summary Chip */}
                <div className="p-2.5 bg-[#FAF9F7] border border-[#E5E2DC] rounded-xl flex items-center gap-3">
                  <div className="w-12 h-12 bg-white border border-[#E5E2DC] rounded-lg p-1 shrink-0">
                    <CombinedTattooCanvas
                      artworkKeys={[
                        selectedDesign.artworkKey,
                        ...companionDesigns.map((d) => d.artworkKey),
                      ]}
                      items={[selectedDesign, ...companionDesigns].map((d) => ({
                        artworkKey: d.artworkKey,
                        customImageUrl: d.customImageUrl,
                        inkPalette: d.inkPalette,
                      }))}
                      inkMode={inkMode}
                      comboLayout={comboLayout}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate">{combinedTitle}</p>
                    <p className="text-[11px] text-[#6E6A63] truncate">
                      {inkMode === 'bw' ? 'Black & Grey' : 'Color'} · {placement} · {size}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#991B1B] tabular-nums shrink-0">
                    ₹{quote.total.toLocaleString('en-IN')}
                  </span>
                </div>

                {!currentUser && (
                  <div className="p-3 bg-[#FAF9F7] border border-[#E5E2DC] rounded-xl space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#111111]">Guest Contact</span>
                      <button
                        type="button"
                        onClick={() => {
                          setBookSheetOpen(false);
                          switchTab('account');
                        }}
                        className="font-semibold text-[#991B1B] cursor-pointer"
                      >
                        Sign In Instead
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Full name"
                        className="w-full min-h-[38px] px-2.5 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded-lg"
                      />
                      <input
                        type="tel"
                        required
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        placeholder="+91 98400..."
                        className="w-full min-h-[38px] px-2.5 py-1.5 text-xs font-mono bg-white border border-[#D6D3CD] rounded-lg"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                      Resident Artist
                    </label>
                    <select
                      value={bookingArtist?.id ?? ''}
                      onChange={(e) => {
                        const next = state.artists.find((a) => a.id === e.target.value);
                        setArtistId(e.target.value);
                        if (next && next.defaultSlots.length > 0) {
                          setSlot(next.defaultSlots[0]);
                        }
                      }}
                      className="w-full min-h-[40px] px-2.5 py-2 text-xs bg-white border border-[#D6D3CD] rounded-lg"
                    >
                      {state.artists
                        .filter((a) => a.active)
                        .map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                      Preferred Date
                    </label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full min-h-[40px] px-2.5 py-2 text-xs font-mono bg-white border border-[#D6D3CD] rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#44403C] mb-1.5">
                    Available Slots
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(bookingArtist?.defaultSlots ?? []).map((s) => {
                      const blocked = blockedSlots.includes(s);
                      const active = slot === s && !blocked;
                      return (
                        <button
                          key={s}
                          type="button"
                          disabled={blocked}
                          onClick={() => setSlot(s)}
                          className={`min-h-[34px] py-1.5 text-[10px] font-mono rounded-lg border cursor-pointer ${
                            blocked
                              ? 'bg-[#F5F3EE] text-[#A8A29E] border-[#E5E2DC] line-through cursor-not-allowed'
                              : active
                                ? 'bg-[#111111] text-white border-[#111111]'
                                : 'bg-white border-[#D6D3CD]'
                          }`}
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Orientation, skin sensitivity, or lettering notes..."
                  className="w-full px-3 py-2 text-xs border border-[#D6D3CD] rounded-lg"
                />

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPayAdvance(true)}
                    className={`p-2.5 text-left rounded-xl border cursor-pointer ${
                      payAdvance ? 'border-[#111111] bg-[#FAF9F7] ring-1 ring-[#111111]' : 'border-[#E5E2DC]'
                    }`}
                  >
                    <div className="text-[11px] font-semibold">Razorpay Advance</div>
                    <div className="text-[10px] font-mono text-[#6E6A63] tabular-nums">
                      ₹{quote.recommendedAdvance.toLocaleString('en-IN')} now
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayAdvance(false)}
                    className={`p-2.5 text-left rounded-xl border cursor-pointer ${
                      !payAdvance ? 'border-[#111111] bg-[#FAF9F7] ring-1 ring-[#111111]' : 'border-[#E5E2DC]'
                    }`}
                  >
                    <div className="text-[11px] font-semibold">Pay Full at Studio</div>
                    <div className="text-[10px] text-[#6E6A63]">UPI / Card / Cash</div>
                  </button>
                </div>

                <label className="flex items-start gap-2 text-[11px] text-[#44403C] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentSigned}
                    onChange={(e) => setConsentSigned(e.target.checked)}
                    className="mt-0.5 accent-[#991B1B]"
                  />
                  <span>
                    I confirm I am 18+ years old and agree to InkStudio&apos;s hygiene &amp; consent policy.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={!consentSigned}
                  className="w-full min-h-[44px] py-3 text-xs font-semibold bg-[#111111] text-white rounded-xl disabled:opacity-40 cursor-pointer"
                >
                  {payAdvance
                    ? `Pay ₹${quote.recommendedAdvance.toLocaleString('en-IN')} & Confirm`
                    : 'Request Appointment'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Bottom Sheet: Notifications */}
      {notifSheetOpen && (
        <div
          className="absolute inset-0 z-30 bg-black/45 flex items-end"
          onClick={() => setNotifSheetOpen(false)}
        >
          <div
            className="bg-white w-full max-h-[75%] rounded-t-2xl p-4 space-y-3 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">Studio Notifications</h3>
              <div className="flex items-center gap-3">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-[11px] font-semibold text-[#991B1B] cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setNotifSheetOpen(false)}
                  aria-label="Close notifications"
                  className="p-1 text-[#6E6A63] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {customerNotifications.length === 0 ? (
              <p className="text-xs text-[#6E6A63] py-6 text-center">
                No notifications yet. Bookings and status updates appear here.
              </p>
            ) : (
              <div className="divide-y divide-[#F0EDE6]">
                {customerNotifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className={`w-full text-left py-3 space-y-1 cursor-pointer ${
                      n.read ? 'opacity-65' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#111111]">{n.title}</span>
                      {!n.read && <span className="w-2 h-2 rounded-full bg-[#991B1B] shrink-0" />}
                    </div>
                    <p className="text-[11px] text-[#57534E] leading-relaxed">{n.body}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

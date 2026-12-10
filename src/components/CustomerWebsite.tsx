import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  CreditCard,
  Globe,
  LogOut,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useInkStudio } from '../context/InkStudioContext';
import {
  BodyPlacement,
  CategoryName,
  ComboLayout,
  InkMode,
  TattooDesign,
  TattooSize,
} from '../types/inkstudio';
import {
  ALL_BODY_PLACEMENTS,
  BODY_PLACEMENT_GROUPS,
  BodyRegionGroup,
} from '../data/seedData';
import { PhoneAuthPanel } from './PhoneAuthPanel';
import { ThemePicker } from './ThemePicker';
import {
  BodyPlacementPreview,
  CombinedTattooCanvas,
  TattooIllustration,
} from './TattooArtwork';

type WebsitePage =
  | 'home'
  | 'designs'
  | 'placement'
  | 'book'
  | 'enquire'
  | 'account';

const ALL_SIZES: TattooSize[] = ['Small', 'Medium', 'Large'];

const BUDGET_RANGES = [
  '₹1,500 – ₹3,000',
  '₹3,000 – ₹6,000',
  '₹6,000 – ₹12,000',
  '₹12,000+',
];

export const CustomerWebsite: React.FC = () => {
  const {
    state,
    currentUser,
    calculateQuote,
    loginDemoUser,
    updateCurrentProfile,
    logoutCustomer,
    createAppointment,
    createEnquiry,
  } = useInkStudio();

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [activePage, setActivePage] = useState<WebsitePage>('home');
  const [accountTab, setAccountTab] = useState<'bookings' | 'enquiries' | 'payments'>('bookings');

  // Catalogue Filters
  const [selectedCategory, setSelectedCategory] = useState<'All' | CategoryName>('All');
  const [inkFilter, setInkFilter] = useState<'All' | 'Color' | 'Black & White'>('All');
  const [selectedArtistFilter, setSelectedArtistFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc'>('popular');
  const [searchQuery, setSearchQuery] = useState('');
  const [bodyRegionFilter, setBodyRegionFilter] = useState<BodyRegionGroup>('All');

  // Active Design & Placement Studio state
  const activeDesigns = useMemo(
    () => state.designs.filter((d) => d.active),
    [state.designs]
  );
  const [selectedDesignId, setSelectedDesignId] = useState<string>(
    activeDesigns[0]?.id ?? state.designs[0].id
  );
  const selectedDesign: TattooDesign =
    state.designs.find((d) => d.id === selectedDesignId) ?? activeDesigns[0] ?? state.designs[0];

  const [detailModalDesign, setDetailModalDesign] = useState<TattooDesign | null>(null);

  const [placement, setPlacement] = useState<BodyPlacement>('Forearm');
  const [size, setSize] = useState<TattooSize>('Medium');
  const [inkMode, setInkMode] = useState<InkMode>('color');
  const [comboEnabled, setComboEnabled] = useState<boolean>(false);
  const [companionIds, setCompanionIds] = useState<string[]>([]);
  const [comboLayout, setComboLayout] = useState<ComboLayout>('layered');
  const [promoCode, setPromoCode] = useState('');
  const [photoConsent, setPhotoConsent] = useState(false);
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(null);

  // Booking state
  const [bookingArtistId, setBookingArtistId] = useState<string>(
    selectedDesign.artistId || state.artists[0].id
  );
  const [bookingDate, setBookingDate] = useState<string>('2026-12-12');
  const [bookingSlot, setBookingSlot] = useState<string>('03:30 PM');
  const [referenceNotes, setReferenceNotes] = useState<string>('');
  const [consentSigned, setConsentSigned] = useState<boolean>(true);
  const [payAdvanceOnline, setPayAdvanceOnline] = useState<boolean>(true);
  const [guestName, setGuestName] = useState<string>('');
  const [guestPhone, setGuestPhone] = useState<string>('');
  const [bookingConfirmedId, setBookingConfirmedId] = useState<string | null>(null);

  // Enquiry state
  const [enqName, setEnqName] = useState(currentUser?.name ?? '');
  const [enqPhone, setEnqPhone] = useState(currentUser?.phone ?? '');
  const [enqIdea, setEnqIdea] = useState('');
  const [enqBudget, setEnqBudget] = useState(BUDGET_RANGES[1]);
  const [enqPlacement, setEnqPlacement] = useState<BodyPlacement>('Forearm');
  const [enqMessage, setEnqMessage] = useState('');
  const [enquirySubmittedId, setEnquirySubmittedId] = useState<string | null>(null);

  // Account state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState(currentUser?.name ?? '');
  const [editPhone, setEditPhone] = useState(currentUser?.phone ?? '');
  const [editCity, setEditCity] = useState(currentUser?.city ?? '');

  const navigateTo = (page: WebsitePage) => {
    setActivePage(page);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const filteredDesigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeDesigns
      .filter((d) => {
        if (selectedCategory !== 'All' && d.category !== selectedCategory) return false;
        if (inkFilter === 'Black & White' && d.inkPalette !== 'Black & Grey') return false;
        if (inkFilter === 'Color' && d.inkPalette === 'Black & Grey') return false;
        if (selectedArtistFilter !== 'all' && d.artistId !== selectedArtistFilter) return false;
        if (
          q &&
          !d.title.toLowerCase().includes(q) &&
          !d.styleNote.toLowerCase().includes(q) &&
          !d.category.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.basePrice - b.basePrice;
        if (sortBy === 'price-desc') return b.basePrice - a.basePrice;
        return b.popularity - a.popularity;
      });
  }, [activeDesigns, selectedCategory, inkFilter, selectedArtistFilter, searchQuery, sortBy]);

  const visiblePlacements = useMemo(
    () =>
      bodyRegionFilter === 'All'
        ? ALL_BODY_PLACEMENTS
        : (BODY_PLACEMENT_GROUPS.find((g) => g.region === bodyRegionFilter)?.placements ??
            ALL_BODY_PLACEMENTS),
    [bodyRegionFilter]
  );

  const companionDesigns = useMemo(
    () =>
      comboEnabled
        ? companionIds
            .map((id) => state.designs.find((d) => d.id === id))
            .filter((d): d is TattooDesign => Boolean(d))
            .filter((d) => d.id !== selectedDesign.id)
        : [],
    [comboEnabled, companionIds, state.designs, selectedDesign.id]
  );

  const combinedTitle =
    companionDesigns.length > 0
      ? `${selectedDesign.title} + ${companionDesigns.map((d) => d.title).join(' + ')}`
      : selectedDesign.title;

  const quote = calculateQuote(
    selectedDesign.basePrice,
    size,
    placement,
    promoCode,
    companionDesigns.map((d) => d.basePrice)
  );

  const bookingArtist =
    state.artists.find((a) => a.id === bookingArtistId) ?? state.artists[0];
  const blockedSlots = bookingArtist.blockedSlotsByDate[bookingDate] ?? [];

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

  const handleSelectDesignForPlacement = (design: TattooDesign) => {
    setSelectedDesignId(design.id);
    setBookingArtistId(design.artistId);
    setInkMode(design.inkPalette === 'Black & Grey' ? 'bw' : 'color');
    if (design.recommendedPlacements.length > 0) {
      setPlacement(design.recommendedPlacements[0]);
    }
    setDetailModalDesign(null);
    navigateTo('placement');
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
  };

  const handleToggleCompanion = (design: TattooDesign) => {
    if (design.id === selectedDesign.id) return;
    setComboEnabled(true);
    setCompanionIds((prev) => {
      if (prev.includes(design.id)) {
        const next = prev.filter((id) => id !== design.id);
        if (next.length === 0) setComboEnabled(false);
        return next;
      }
      if (prev.length >= 2) {
        return [prev[0], design.id];
      }
      return [...prev, design.id];
    });
  };

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentSigned) return;
    const created = createAppointment({
      designId: selectedDesign.id,
      combinedDesignIds: companionDesigns.map((d) => d.id),
      inkMode,
      comboLayout,
      artistId: bookingArtist.id,
      placement,
      size,
      date: bookingDate,
      slot: bookingSlot,
      referenceNotes,
      discountCode: promoCode,
      payAdvanceOnline,
      consentSigned,
      customerOverride: currentUser
        ? undefined
        : {
            name: guestName || 'Walk-in Guest',
            phone: guestPhone || '+91 90000 00000',
          },
    });
    setBookingConfirmedId(created.id);
    setReferenceNotes('');
  };

  const handleSubmitEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enqName.trim() || !enqPhone.trim() || !enqIdea.trim()) return;
    const created = createEnquiry({
      name: enqName,
      phone: enqPhone,
      tattooIdea: enqIdea,
      budgetRange: enqBudget,
      message: enqMessage,
      preferredPlacement: enqPlacement,
    });
    setEnquirySubmittedId(created.id);
    setEnqIdea('');
    setEnqMessage('');
  };

  const urlSlug =
    activePage === 'home'
      ? ''
      : activePage === 'designs'
        ? '/designs'
        : activePage === 'placement'
          ? '/placement-studio'
          : activePage === 'book'
            ? '/book-session'
            : activePage === 'enquire'
              ? '/consultation'
              : '/account';

  return (
    <div className="h-full flex flex-col bg-[var(--ink-canvas)] text-[#111111] overflow-hidden transition-colors duration-200">
      {/* Desktop Browser Chrome Strip */}
      <div className="h-9 shrink-0 bg-[var(--ink-surface-muted)] border-b border-[var(--ink-border)] px-4 flex items-center justify-between gap-4 select-none">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FB7185]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#FBBF24]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#34D399]" />
        </div>
        <div className="flex-1 max-w-md mx-auto bg-white border border-[var(--ink-border)] rounded-md h-6 px-3 flex items-center justify-center gap-1.5 text-[11px] font-mono text-[#57534E]">
          <Globe className="w-3 h-3 text-[var(--ink-accent)]" />
          <span className="truncate">https://inkstudio.in{urlSlug}</span>
        </div>
        <span className="text-[10px] font-medium text-[#6E6A63] hidden sm:inline">
          Customer Portal
        </span>
      </div>

      {/* Main Website Top Navigation Bar (3 Clean Zones) */}
      <header className="h-16 shrink-0 bg-white border-b border-[var(--ink-border)] px-6 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => navigateTo('home')}
          className="flex items-baseline gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="font-display text-2xl font-semibold tracking-tight text-[var(--ink-primary)]">
            InkStudio
          </span>
          <span className="text-[11px] uppercase tracking-[0.14em] text-[var(--ink-accent)] font-semibold hidden sm:inline">
            Atelier
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#57534E]">
          {(
            [
              ['home', 'Home'],
              ['designs', 'Designs'],
              ['placement', 'Placement Preview'],
              ['book', 'Book Session'],
              ['enquire', 'Consultation'],
              ['account', 'My Account'],
            ] as [WebsitePage, string][]
          ).map(([page, label]) => {
            const active = activePage === page;
            return (
              <button
                key={page}
                type="button"
                onClick={() => navigateTo(page)}
                className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-[var(--ink-primary)] border-[var(--ink-accent)] font-semibold'
                    : 'border-transparent hover:text-[var(--ink-primary)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {!currentUser ? (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-3.5 py-2 text-xs font-semibold border border-[var(--ink-border)] bg-white text-[var(--ink-primary)] rounded-md hover:border-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigateTo('account')}
              className="px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] border border-[var(--ink-border)] bg-[var(--ink-surface-muted)] rounded-md hover:border-[var(--ink-primary)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {currentUser.name.split(' ')[0]}
            </button>
          )}
          <button
            type="button"
            onClick={() => navigateTo('book')}
            className="px-4 py-2 text-xs font-semibold ink-gradient-bar text-white rounded-md hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book Session
          </button>
        </div>
      </header>

      {/* Mobile Nav Strip inside Desktop Preview on small screens */}
      <div className="md:hidden shrink-0 bg-white border-b border-[#E5E2DC] px-4 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
        {(
          [
            ['home', 'Home'],
            ['designs', 'Designs'],
            ['placement', 'Preview'],
            ['book', 'Book'],
            ['enquire', 'Enquire'],
            ['account', 'Account'],
          ] as [WebsitePage, string][]
        ).map(([page, label]) => (
          <button
            key={page}
            type="button"
            onClick={() => navigateTo(page)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
              activePage === page
                ? 'bg-[#111111] text-white'
                : 'bg-[#FAF9F7] text-[#57534E]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Scrollable Page Viewport (Only ONE Active Page Shown At A Time) */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto">
        {/* ================= PAGE 1: HOME ================= */}
        {activePage === 'home' && (
          <div className="space-y-12 pb-12">
            {/* Editorial Split Hero */}
            <section className="ink-hero-surface text-[#FAF9F7]">
              <div className="max-w-[1240px] mx-auto px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-5">
                  <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[var(--ink-on-dark)]">
                    Chennai &amp; Bengaluru · Custom Flash &amp; Fine-Line Studio
                  </p>
                  <h1 className="font-display text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.06] font-semibold [text-wrap:balance]">
                    Bespoke tattoo art, previewed on real body proportions before you ink.
                  </h1>
                  <p className="text-sm text-white/85 max-w-xl leading-relaxed">
                    Browse {activeDesigns.length} curated color and black-and-grey motifs, blend up to 3 designs together, inspect exact placement on Men and Women models with live zoom, and book your resident artist online.
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => navigateTo('designs')}
                      className="px-5 py-3 text-xs font-semibold ink-gradient-bar text-white rounded-md hover:opacity-95 transition-opacity inline-flex items-center gap-2 shadow-md cursor-pointer"
                    >
                      Explore {activeDesigns.length} Flash Designs
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('placement')}
                      className="px-5 py-3 text-xs font-semibold border border-white/35 text-white rounded-md hover:bg-white hover:text-[#111111] transition-colors cursor-pointer"
                    >
                      Try Live Body Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('enquire')}
                      className="px-4 py-3 text-xs font-medium text-white/80 hover:text-white underline-offset-4 hover:underline cursor-pointer"
                    >
                      Need a custom design?
                    </button>
                  </div>
                </div>

                {/* Right Featured Motif Card */}
                <div className="lg:col-span-5">
                  <div className="bg-white text-[#111111] rounded-xl p-5 border border-white/20 shadow-xl">
                    <div className="flex items-center justify-between text-xs text-[#6E6A63] mb-3">
                      <span className="font-medium">Featured Studio Flash</span>
                      <span className="font-mono font-semibold text-[var(--ink-primary)] tabular-nums">
                        ₹{selectedDesign.basePrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="h-52 bg-[var(--ink-surface-muted)] rounded-lg flex items-center justify-center p-6">
                      <TattooIllustration
                        artworkKey={selectedDesign.artworkKey}
                        customImageUrl={selectedDesign.customImageUrl}
                        inkPalette={selectedDesign.inkPalette}
                        className="w-40 h-40"
                      />
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <div>
                        <h2 className="font-display text-xl font-semibold">
                          {selectedDesign.title}
                        </h2>
                        <p className="text-xs text-[#6E6A63]">
                          {selectedDesign.category} · {selectedDesign.inkPalette === 'Black & Grey' ? 'B&W' : 'Color'} · {selectedDesign.estimatedMinutes} min session
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigateTo('placement')}
                        className="px-3.5 py-2 text-xs font-semibold ink-gradient-bar text-white rounded-md hover:opacity-95 transition-opacity shrink-0 cursor-pointer"
                      >
                        Try on Model
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Quick Capabilities Strip */}
            <section className="max-w-[1240px] mx-auto px-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-6 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#991B1B]">
                    01 · Multi-Style Flash
                  </p>
                  <h3 className="font-display text-xl font-semibold">
                    {activeDesigns.length} Curated Designs
                  </h3>
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    Filter across Minimal, Floral, Geometric, Traditional, and Realistic styles in Color or Black &amp; Grey ink.
                  </p>
                </div>
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-6 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#991B1B]">
                    02 · Realistic Studio Models
                  </p>
                  <h3 className="font-display text-xl font-semibold">
                    Men &amp; Women Preview
                  </h3>
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    Switch model silhouette, zoom up to 2.6×, drag motif position, or combine 2–3 pieces in one custom layout.
                  </p>
                </div>
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-6 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#991B1B]">
                    03 · Instant GST Quotes
                  </p>
                  <h3 className="font-display text-xl font-semibold">
                    Transparent Booking
                  </h3>
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    Lock artist slots online with optional Razorpay advance or settle at the studio via UPI, Cash, or Card.
                  </p>
                </div>
              </div>
            </section>

            {/* Explore by Style */}
            <section className="max-w-[1240px] mx-auto px-6 space-y-5">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-[#6E6A63]">
                    Curated Collections
                  </p>
                  <h2 className="font-display text-3xl font-semibold mt-0.5">
                    Popular Studio Designs
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('designs')}
                  className="text-xs font-semibold text-[#991B1B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  View All {activeDesigns.length} Designs <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {activeDesigns.slice(0, 4).map((design) => (
                  <div
                    key={design.id}
                    className="bg-white border border-[#E5E2DC] rounded-xl overflow-hidden hover:border-[#111111] transition-colors flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => setDetailModalDesign(design)}
                      className="p-5 bg-[#F5F3EE] aspect-square flex items-center justify-center cursor-pointer group"
                    >
                      <TattooIllustration
                        artworkKey={design.artworkKey}
                        customImageUrl={design.customImageUrl}
                        inkPalette={design.inkPalette}
                        className="w-28 h-28 group-hover:scale-105 transition-transform"
                      />
                    </button>
                    <div className="p-4 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#6E6A63]">
                          {design.category} · {design.inkPalette === 'Black & Grey' ? 'B&W' : 'Color'}
                        </p>
                        <h3 className="text-sm font-semibold truncate">{design.title}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSelectDesignForPlacement(design)}
                        className="px-3 py-1.5 text-xs font-semibold bg-[#111111] text-white rounded-md hover:bg-[#991B1B] shrink-0 cursor-pointer"
                      >
                        Try
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Resident Artists Showcase */}
            <section className="max-w-[1240px] mx-auto px-6 space-y-5">
              <div>
                <p className="text-xs uppercase tracking-[0.12em] text-[#6E6A63]">
                  Resident Specialists
                </p>
                <h2 className="font-display text-3xl font-semibold mt-0.5">
                  Book Directly with Our Artists
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {state.artists.filter((a) => a.active).map((artist) => (
                  <div
                    key={artist.id}
                    className="bg-white border border-[#E5E2DC] rounded-xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-[#6E6A63]">
                        <span>{artist.experienceYears} yrs exp</span>
                        <span className="font-mono">{artist.defaultSlots.length} daily slots</span>
                      </div>
                      <h3 className="font-display text-xl font-semibold mt-2">
                        {artist.name}
                      </h3>
                      <p className="text-xs font-medium text-[#991B1B] mt-0.5">
                        {artist.roleTitle}
                      </p>
                      <p className="text-xs text-[#57534E] mt-2 leading-relaxed">
                        {artist.specialties.join(' · ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setBookingArtistId(artist.id);
                        navigateTo('book');
                      }}
                      className="w-full py-2 text-xs font-semibold border border-[#111111] rounded-md hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                    >
                      Book with {artist.name.split(' ')[0]}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ================= PAGE 2: DESIGNS CATALOGUE ================= */}
        {activePage === 'designs' && (
          <div className="max-w-[1240px] mx-auto px-6 py-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E5E2DC]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#991B1B]">
                  Flash &amp; Signature Catalogue
                </p>
                <h1 className="font-display text-3xl md:text-4xl font-semibold mt-1">
                  Tattoo Design Gallery ({filteredDesigns.length})
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#6E6A63] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search title or style..."
                    className="pl-8 pr-3 py-2 text-xs bg-white border border-[#D6D3CD] rounded-md focus:outline-none focus:border-[#111111] w-48"
                  />
                </div>

                <select
                  value={selectedArtistFilter}
                  onChange={(e) => setSelectedArtistFilter(e.target.value)}
                  aria-label="Filter by artist"
                  className="px-3 py-2 text-xs bg-white border border-[#D6D3CD] rounded-md focus:outline-none focus:border-[#111111]"
                >
                  <option value="all">All Artists</option>
                  {state.artists.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>

                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as 'popular' | 'price-asc' | 'price-desc')
                  }
                  aria-label="Sort designs"
                  className="px-3 py-2 text-xs bg-white border border-[#D6D3CD] rounded-md focus:outline-none focus:border-[#111111]"
                >
                  <option value="popular">Sort: Popular</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Category & Ink Style Bar + Active Combo Banner */}
            <div className="space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {(
                    ['All', 'Minimal', 'Floral', 'Geometric', 'Traditional', 'Realistic'] as const
                  ).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-[#111111] text-white'
                          : 'bg-white text-[#57534E] border border-[#E5E2DC] hover:border-[#111111]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 bg-[#ECE9E2] p-0.5 rounded-lg self-start sm:self-auto shrink-0">
                  {(['All', 'Color', 'Black & White'] as const).map((ink) => (
                    <button
                      key={ink}
                      type="button"
                      onClick={() => setInkFilter(ink)}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        inkFilter === ink
                          ? 'bg-white text-[#111111] shadow-xs'
                          : 'text-[#57534E] hover:text-[#111111]'
                      }`}
                    >
                      {ink === 'All' ? 'All Ink' : ink}
                    </button>
                  ))}
                </div>
              </div>

              {comboEnabled && companionDesigns.length > 0 && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => navigateTo('placement')}
                    className="px-3.5 py-1.5 text-xs font-semibold bg-[#991B1B] text-white rounded-md inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      Preview {1 + companionDesigns.length}-Design Mix on Body →
                    </span>
                  </button>
                </div>
              )}
            </div>

            {filteredDesigns.length === 0 ? (
              <div className="bg-white border border-[#E5E2DC] rounded-xl p-10 text-center">
                <p className="text-sm font-semibold">No designs match your current filter.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setInkFilter('All');
                    setSelectedArtistFilter('all');
                    setSearchQuery('');
                  }}
                  className="mt-3 px-4 py-2 text-xs font-semibold bg-[#111111] text-white rounded-md cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredDesigns.map((design) => {
                  const artist = state.artists.find((a) => a.id === design.artistId);
                  const isSelected = design.id === selectedDesign.id;
                  const isCombined = companionIds.includes(design.id) && comboEnabled;
                  const isBWDesign = design.inkPalette === 'Black & Grey';
                  return (
                    <article
                      key={design.id}
                      className={`bg-white rounded-xl border transition-all flex flex-col ${
                        isSelected
                          ? 'border-[#111111] ring-1 ring-[#111111]'
                          : isCombined
                            ? 'border-[#991B1B] ring-1 ring-[#991B1B]'
                            : 'border-[#E5E2DC] hover:border-[#A8A29E]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setDetailModalDesign(design)}
                        className="p-4 bg-[#F5F3EE] rounded-t-xl flex items-center justify-center aspect-square cursor-pointer group"
                      >
                        <TattooIllustration
                          artworkKey={design.artworkKey}
                          customImageUrl={design.customImageUrl}
                          inkPalette={design.inkPalette}
                          className="w-28 h-28 transition-transform duration-200 group-hover:scale-105"
                        />
                      </button>

                      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                        <div>
                          <div className="flex items-center justify-between text-[11px] text-[#6E6A63]">
                            <span>
                              {design.category} · {isBWDesign ? 'B&W' : 'Color'}
                            </span>
                            <span className="font-mono">{design.estimatedMinutes}m</span>
                          </div>
                          <h3 className="text-sm font-semibold text-[#111111] truncate mt-0.5">
                            {design.title}
                          </h3>
                          <p className="text-[11px] text-[#6E6A63] truncate">
                            by {artist?.name ?? 'Studio Artist'}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-1.5 pt-2.5 border-t border-[#F0EDE6]">
                          <span className="font-mono text-sm font-semibold tabular-nums">
                            ₹{design.basePrice.toLocaleString('en-IN')}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleCompanion(design)}
                              disabled={design.id === selectedDesign.id}
                              className={`px-2 py-1 text-[11px] font-semibold rounded border transition-colors cursor-pointer disabled:opacity-35 ${
                                isCombined
                                  ? 'bg-[#991B1B] text-white border-[#991B1B]'
                                  : 'text-[#111111] border-[#D6D3CD] hover:border-[#111111]'
                              }`}
                            >
                              {isCombined ? 'Mixed' : '+ Mix'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSelectDesignForPlacement(design)}
                              className="px-2.5 py-1 text-[11px] font-semibold bg-[#111111] text-white rounded hover:bg-[#991B1B] transition-colors cursor-pointer"
                            >
                              Preview
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= PAGE 3: BODY PLACEMENT STUDIO ================= */}
        {activePage === 'placement' && (
          <div className="max-w-[1240px] mx-auto px-6 py-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#E5E2DC]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#991B1B]">
                  Interactive Stencil Visualizer
                </p>
                <h1 className="font-display text-3xl font-semibold mt-0.5">
                  Body Placement Preview &amp; Quote Calculator
                </h1>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('designs')}
                className="text-xs font-semibold text-[#111111] hover:text-[#991B1B] underline underline-offset-4 cursor-pointer"
              >
                ← Change Primary Design
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
              {/* Left: Men / Women Realistic Model Preview */}
              <div className="lg:col-span-6 space-y-4">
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

                <div className="bg-white border border-[#E5E2DC] rounded-xl p-4 space-y-3">
                  <label className="flex items-start gap-2.5 text-xs text-[#44403C] cursor-pointer">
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
                    <div className="flex items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium border border-[#D6D3CD] rounded-md hover:border-[#111111] cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadedPhotoUrl ? 'Replace Photo' : 'Upload Own Body Photo'}</span>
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
                          className="text-xs text-[#991B1B] hover:underline cursor-pointer"
                        >
                          Reset to Studio Model
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Customizer & Quote */}
              <div className="lg:col-span-6 bg-white border border-[#E5E2DC] rounded-xl p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#ECE9E2]">
                  <div>
                    <span className="text-xs text-[#6E6A63]">Selected Design</span>
                    <select
                      value={selectedDesign.id}
                      onChange={(e) => {
                        const next = state.designs.find((d) => d.id === e.target.value);
                        if (next) {
                          setSelectedDesignId(next.id);
                          setBookingArtistId(next.artistId);
                          setInkMode(next.inkPalette === 'Black & Grey' ? 'bw' : 'color');
                        }
                      }}
                      aria-label="Select tattoo design"
                      className="block mt-1 font-display text-xl font-semibold bg-transparent border-b border-[#D6D3CD] focus:outline-none focus:border-[#111111] pr-4 py-0.5"
                    >
                      {activeDesigns.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.title} (₹{d.basePrice.toLocaleString('en-IN')})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center bg-[#ECE9E2] p-0.5 rounded-lg shrink-0">
                    <button
                      type="button"
                      onClick={() => setComboEnabled(false)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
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
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                        comboEnabled ? 'bg-[#991B1B] text-white' : 'text-[#57534E]'
                      }`}
                    >
                      Combine 2–3
                    </button>
                  </div>
                </div>

                {comboEnabled && (
                  <div className="bg-[#FAF9F7] border border-[#E5E2DC] rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 bg-white border border-[#E5E2DC] rounded-lg p-1.5 shrink-0">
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
                        <p className="text-xs font-semibold">Custom Combined Stencil</p>
                        <p className="text-xs text-[#6E6A63] truncate">{combinedTitle}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <select
                        value={companionIds[0] ?? ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCompanionIds((prev) =>
                            val ? [val, ...(prev[1] ? [prev[1]] : [])] : prev[1] ? [prev[1]] : []
                          );
                        }}
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded-md"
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
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded-md"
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
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          ['layered', 'Layered'],
                          ['vertical', 'Vertical Flow'],
                          ['horizontal', 'Side-by-Side'],
                        ] as [ComboLayout, string][]
                      ).map(([k, lbl]) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setComboLayout(k)}
                          className={`py-1.5 text-xs font-medium rounded border cursor-pointer ${
                            comboLayout === k
                              ? 'bg-[#111111] text-white border-[#111111]'
                              : 'bg-white border-[#D6D3CD]'
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-semibold text-[#44403C]">
                      1. Body Zone ({ALL_BODY_PLACEMENTS.length} locations)
                    </label>
                    <span className="text-[11px] font-medium text-[#991B1B]">
                      Active: {placement}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {(
                      ['All', 'Head & Neck', 'Torso', 'Arms & Hands', 'Back', 'Legs & Feet'] as BodyRegionGroup[]
                    ).map((region) => (
                      <button
                        key={region}
                        type="button"
                        onClick={() => setBodyRegionFilter(region)}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded border whitespace-nowrap shrink-0 cursor-pointer ${
                          bodyRegionFilter === region
                            ? 'bg-[#111111] text-white border-[#111111]'
                            : 'bg-white text-[#57534E] border-[#E5E2DC] hover:border-[#111111]'
                        }`}
                      >
                        {region}
                      </button>
                    ))}
                  </div>

                  <div className="max-h-52 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {visiblePlacements.map((p) => {
                      const extra = state.pricing.placementCharges[p] ?? 0;
                      const active = placement === p;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPlacement(p)}
                          className={`px-2.5 py-2 text-left rounded-md border text-xs cursor-pointer ${
                            active
                              ? 'bg-[#111111] text-white border-[#111111]'
                              : 'bg-[#FAF9F7] border-[#E5E2DC] hover:border-[#111111]'
                          }`}
                        >
                          <div className="font-semibold truncate">{p}</div>
                          <div
                            className={`font-mono text-[10px] ${
                              active ? 'text-[#D6D3CD]' : 'text-[#6E6A63]'
                            }`}
                          >
                            {extra === 0 ? 'Standard' : `+₹${extra}`}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#44403C] mb-2">
                    2. Scale &amp; Dimensions
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {ALL_SIZES.map((s) => {
                      const extra = state.pricing.sizeCharges[s] ?? 0;
                      const active = size === s;
                      const dim = s === 'Small' ? '2–3 in' : s === 'Medium' ? '4–6 in' : '7+ in';
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSize(s)}
                          className={`px-3 py-2.5 text-left rounded-md border cursor-pointer ${
                            active
                              ? 'bg-[#111111] text-white border-[#111111]'
                              : 'bg-[#FAF9F7] border-[#E5E2DC] hover:border-[#111111]'
                          }`}
                        >
                          <div className="text-xs font-semibold">{s}</div>
                          <div
                            className={`text-[11px] font-mono ${
                              active ? 'text-[#D6D3CD]' : 'text-[#6E6A63]'
                            }`}
                          >
                            {dim} · {extra === 0 ? 'Incl.' : `+₹${extra}`}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Promo code (e.g. FIRSTINK10)"
                    className="px-3 py-2 text-xs font-mono uppercase bg-[#FAF9F7] border border-[#D6D3CD] rounded-md w-56"
                  />
                  <span className="text-[11px] text-[#6E6A63]">
                    Try <span className="font-mono text-[#111111]">FIRSTINK10</span>
                  </span>
                </div>

                <div className="bg-[#FAF9F7] border border-[#E5E2DC] rounded-lg p-4 space-y-1.5 text-xs">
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
                    <span className="text-[#57534E]">{size} + {placement} adjustment</span>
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

                <button
                  type="button"
                  onClick={() => navigateTo('book')}
                  className="w-full py-3 text-xs font-semibold bg-[#111111] text-white rounded-md hover:bg-[#991B1B] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Proceed to Book This Session</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= PAGE 4: BOOK SESSION ================= */}
        {activePage === 'book' && (
          <div className="max-w-[1240px] mx-auto px-6 py-8 space-y-6">
            <div className="pb-4 border-b border-[#E5E2DC] flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#991B1B]">
                  Appointment Checkout
                </p>
                <h1 className="font-display text-3xl font-semibold mt-0.5">
                  Reserve Your Tattoo Session
                </h1>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('placement')}
                className="text-xs font-semibold text-[#111111] hover:text-[#991B1B] underline underline-offset-4 cursor-pointer"
              >
                ← Adjust Placement &amp; Size
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
              <div className="lg:col-span-7 bg-white border border-[#E5E2DC] rounded-xl p-6 space-y-5">
                {bookingConfirmedId && (
                  <div className="p-4 bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-[#166534] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-[#166534]">
                          Appointment {bookingConfirmedId} Submitted
                        </p>
                        <p className="text-xs text-[#15803D] mt-0.5">
                          Pending studio confirmation. Check live status updates inside My Account.
                        </p>
                        <button
                          type="button"
                          onClick={() => navigateTo('account')}
                          className="mt-2 text-xs font-semibold text-[#166534] underline cursor-pointer"
                        >
                          Open My Appointments →
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBookingConfirmedId(null)}
                      className="text-xs text-[#166534] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <form onSubmit={handleSubmitBooking} className="space-y-5">
                  {!currentUser && (
                    <div className="p-3.5 bg-[#FAF9F7] border border-[#E5E2DC] rounded-lg space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#111111]">
                          Guest Details (or Sign In with Phone)
                        </span>
                        <button
                          type="button"
                          onClick={() => setAuthModalOpen(true)}
                          className="font-semibold text-[#991B1B] hover:underline cursor-pointer"
                        >
                          Sign In / Register
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          placeholder="Full name"
                          className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-md"
                        />
                        <input
                          type="tel"
                          required
                          value={guestPhone}
                          onChange={(e) => setGuestPhone(e.target.value)}
                          placeholder="+91 98400 00000"
                          className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-md"
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#44403C] mb-1.5">
                        Resident Artist
                      </label>
                      <select
                        value={bookingArtist.id}
                        onChange={(e) => {
                          const nextArtist = state.artists.find((a) => a.id === e.target.value);
                          setBookingArtistId(e.target.value);
                          if (nextArtist && nextArtist.defaultSlots.length > 0) {
                            setBookingSlot(nextArtist.defaultSlots[0]);
                          }
                        }}
                        className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-md"
                      >
                        {state.artists
                          .filter((a) => a.active)
                          .map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name} ({a.specialties[0]})
                            </option>
                          ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#44403C] mb-1.5">
                        Preferred Date
                      </label>
                      <input
                        type="date"
                        required
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#D6D3CD] rounded-md"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#44403C] mb-2">
                      Available Studio Slots
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {bookingArtist.defaultSlots.map((slot) => {
                        const isBlocked = blockedSlots.includes(slot);
                        const isSelected = bookingSlot === slot && !isBlocked;
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={isBlocked}
                            onClick={() => setBookingSlot(slot)}
                            className={`px-3.5 py-2 text-xs font-mono rounded-md border ${
                              isBlocked
                                ? 'bg-[#F5F3EE] text-[#A8A29E] border-[#E5E2DC] line-through cursor-not-allowed'
                                : isSelected
                                  ? 'bg-[#111111] text-white border-[#111111] cursor-pointer'
                                  : 'bg-white border-[#D6D3CD] hover:border-[#111111] cursor-pointer'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#44403C] mb-1.5">
                      Custom Notes for Artist
                    </label>
                    <textarea
                      rows={2}
                      value={referenceNotes}
                      onChange={(e) => setReferenceNotes(e.target.value)}
                      placeholder="Orientation, skin sensitivity, or custom lettering details..."
                      className="w-full px-3 py-2 text-sm border border-[#D6D3CD] rounded-md"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPayAdvanceOnline(true)}
                      className={`p-3.5 rounded-lg border text-left cursor-pointer ${
                        payAdvanceOnline
                          ? 'bg-white border-[#111111] ring-1 ring-[#111111]'
                          : 'bg-[#FAF9F7] border-[#E5E2DC]'
                      }`}
                    >
                      <div className="text-xs font-semibold flex items-center justify-between">
                        <span>Advance via Razorpay</span>
                        <CreditCard className="w-3.5 h-3.5 text-[#991B1B]" />
                      </div>
                      <p className="text-[11px] font-mono text-[#6E6A63] mt-1">
                        ₹{quote.recommendedAdvance.toLocaleString('en-IN')} now · Rest at studio
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayAdvanceOnline(false)}
                      className={`p-3.5 rounded-lg border text-left cursor-pointer ${
                        !payAdvanceOnline
                          ? 'bg-white border-[#111111] ring-1 ring-[#111111]'
                          : 'bg-[#FAF9F7] border-[#E5E2DC]'
                      }`}
                    >
                      <div className="text-xs font-semibold">Pay Full at Studio</div>
                      <p className="text-[11px] text-[#6E6A63] mt-1">
                        Cash, Card/POS, or UPI after stencil check
                      </p>
                    </button>
                  </div>

                  <label className="flex items-start gap-2 text-xs text-[#44403C] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentSigned}
                      onChange={(e) => setConsentSigned(e.target.checked)}
                      className="mt-0.5 accent-[#991B1B]"
                    />
                    <span>
                      I confirm I am 18+ years old and agree to InkStudio&apos;s hygiene and consent policy.
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={!consentSigned}
                    className="w-full py-3 text-sm font-semibold bg-[#111111] text-white rounded-md hover:bg-[#991B1B] disabled:opacity-40 cursor-pointer"
                  >
                    {payAdvanceOnline
                      ? `Pay ₹${quote.recommendedAdvance.toLocaleString('en-IN')} Advance & Request Booking`
                      : 'Confirm Appointment Request'}
                  </button>
                </form>
              </div>

              {/* Sticky Summary Sidebar */}
              <div className="lg:col-span-5 bg-white border border-[#E5E2DC] rounded-xl p-6 space-y-4">
                <h2 className="font-display text-xl font-semibold">Session Summary</h2>
                <div className="p-3 bg-[#F5F3EE] rounded-lg flex items-center gap-3.5">
                  <div className="w-16 h-16 bg-white rounded-md p-1.5 shrink-0 flex items-center justify-center">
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
                    <p className="text-sm font-semibold truncate">{combinedTitle}</p>
                    <p className="text-xs text-[#6E6A63]">
                      {inkMode === 'color' ? 'Color Tattoo' : 'Black & Grey'} · {placement} · {size}
                    </p>
                    <p className="text-xs font-mono text-[#111111] mt-0.5">
                      {bookingDate} · {bookingSlot}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 text-xs border-t border-[#ECE9E2] pt-3">
                  <div className="flex justify-between">
                    <span className="text-[#6E6A63]">Artist</span>
                    <span className="font-semibold">{bookingArtist.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6E6A63]">Subtotal</span>
                    <span className="font-mono">₹{quote.subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  {quote.taxRatePercent > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#6E6A63]">
                        {quote.taxName} ({quote.taxRatePercent}%)
                      </span>
                      <span className="font-mono">₹{quote.taxAmount.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-[#E5E2DC] text-sm font-semibold">
                    <span>Estimated Total</span>
                    <span className="font-mono text-[#991B1B]">
                      ₹{quote.total.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= PAGE 5: CONSULTATION ENQUIRY ================= */}
        {activePage === 'enquire' && (
          <div className="max-w-[1240px] mx-auto px-6 py-8 space-y-6">
            <div className="pb-4 border-b border-[#E5E2DC]">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#991B1B]">
                Custom Idea &amp; Cover-Up Desk
              </p>
              <h1 className="font-display text-3xl font-semibold mt-0.5">
                Request a Studio Consultation
              </h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
              <div className="lg:col-span-7 bg-white border border-[#E5E2DC] rounded-xl p-6 space-y-4">
                {enquirySubmittedId && (
                  <div className="p-3.5 bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg text-xs text-[#166534]">
                    Enquiry <span className="font-mono font-semibold">{enquirySubmittedId}</span> received. Our studio coordinator will reach out shortly.
                  </div>
                )}

                <form onSubmit={handleSubmitEnquiry} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#44403C] mb-1">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        value={enqName}
                        onChange={(e) => setEnqName(e.target.value)}
                        placeholder="Full name"
                        className="w-full px-3 py-2 text-sm border border-[#D6D3CD] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#44403C] mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={enqPhone}
                        onChange={(e) => setEnqPhone(e.target.value)}
                        placeholder="+91 98400 00000"
                        className="w-full px-3 py-2 text-sm font-mono border border-[#D6D3CD] rounded-md"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#44403C] mb-1">
                      Tattoo Concept / Idea
                    </label>
                    <input
                      type="text"
                      required
                      value={enqIdea}
                      onChange={(e) => setEnqIdea(e.target.value)}
                      placeholder="e.g. Custom botanical sleeve or cover-up piece"
                      className="w-full px-3 py-2 text-sm border border-[#D6D3CD] rounded-md"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#44403C] mb-1">
                        Budget Range
                      </label>
                      <select
                        value={enqBudget}
                        onChange={(e) => setEnqBudget(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-md"
                      >
                        {BUDGET_RANGES.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#44403C] mb-1">
                        Placement Idea
                      </label>
                      <select
                        value={enqPlacement}
                        onChange={(e) => setEnqPlacement(e.target.value as BodyPlacement)}
                        className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-md"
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
                    <label className="block text-xs font-semibold text-[#44403C] mb-1">
                      Notes &amp; Timing
                    </label>
                    <textarea
                      rows={3}
                      value={enqMessage}
                      onChange={(e) => setEnqMessage(e.target.value)}
                      placeholder="Describe style preferences, color vs B&W, or preferred dates..."
                      className="w-full px-3 py-2 text-sm border border-[#D6D3CD] rounded-md"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 text-sm font-semibold bg-[#111111] text-white rounded-md hover:bg-[#991B1B] cursor-pointer"
                  >
                    Send Consultation Enquiry
                  </button>
                </form>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white border border-[#E5E2DC] rounded-xl p-6 space-y-3">
                  <h3 className="font-display text-xl font-semibold">What Happens Next</h3>
                  <ul className="space-y-2.5 text-xs text-[#57534E]">
                    <li>1. Our studio coordinator calls or WhatsApps within 24 hours.</li>
                    <li>2. Your assigned artist sketches a custom placement concept.</li>
                    <li>3. Once approved, we convert your enquiry directly into a confirmed appointment.</li>
                  </ul>
                </div>
                <div className="bg-[#111111] text-[#FAF9F7] rounded-xl p-6 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-[#FCA5A5]">
                    <MapPin className="w-4 h-4" />
                    <span>Studio Flagships</span>
                  </div>
                  <p className="text-sm font-semibold">Chennai (Alwarpet) · Bengaluru (Indiranagar)</p>
                  <p className="text-xs text-[#D6D3CD]">Open Tue–Sun · 10:30 AM – 08:30 PM</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= PAGE 6: CUSTOMER ACCOUNT PORTAL ================= */}
        {activePage === 'account' && (
          <div className="max-w-[1240px] mx-auto px-6 py-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E5E2DC]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#991B1B]">
                  Customer Account Portal
                </p>
                <h1 className="font-display text-3xl font-semibold mt-0.5">
                  Profile, Sessions &amp; Payment Receipts
                </h1>
              </div>

              {currentUser && (
                <div className="flex flex-wrap items-center gap-2">
                  {state.users.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => loginDemoUser(u.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                        currentUser.id === u.id
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-white text-[#57534E] border-[#D6D3CD]'
                      }`}
                    >
                      {u.name}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={logoutCustomer}
                    className="px-3 py-1.5 text-xs font-semibold text-[#991B1B] border border-[#991B1B]/30 rounded-md hover:bg-[#991B1B] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>

            {!currentUser ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                <div className="lg:col-span-6">
                  <PhoneAuthPanel role="customer" />
                </div>
                <div className="lg:col-span-6 bg-white border border-[#E5E2DC] rounded-xl p-6 space-y-4">
                  <h2 className="font-display text-2xl font-semibold">
                    Phone-Verified Studio Portal
                  </h2>
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    Sign in with your mobile phone number, create a new profile, or reset your password instantly using a 6-digit SMS OTP verification code.
                  </p>
                  <div className="space-y-2 text-xs text-[#44403C] pt-2 border-t border-[#F0EDE6]">
                    <p>• Track appointment confirmations and studio reschedules</p>
                    <p>• Follow consultation enquiries &amp; artist notes</p>
                    <p>• View Razorpay advances and studio UPI / Cash receipts</p>
                  </div>
                  <div className="pt-3 border-t border-[#F0EDE6]">
                    <ThemePicker variant="card" />
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Profile Sidebar Card */}
                <div className="lg:col-span-4 bg-white border border-[#E5E2DC] rounded-xl p-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-[#111111] text-white flex items-center justify-center font-display text-lg">
                        {currentUser.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-base font-semibold">{currentUser.name}</h3>
                        <p className="text-xs text-[#6E6A63]">{currentUser.email}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditName(currentUser.name);
                        setEditPhone(currentUser.phone);
                        setEditCity(currentUser.city ?? '');
                        setEditingProfile(!editingProfile);
                      }}
                      className="text-xs font-medium text-[#991B1B] hover:underline cursor-pointer"
                    >
                      {editingProfile ? 'Cancel' : 'Edit'}
                    </button>
                  </div>

                  {editingProfile ? (
                    <div className="space-y-3 pt-2 border-t border-[#F0EDE6]">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-3 py-1.5 text-sm border border-[#D6D3CD] rounded-md"
                      />
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full px-3 py-1.5 text-sm border border-[#D6D3CD] rounded-md"
                      />
                      <input
                        type="text"
                        value={editCity}
                        onChange={(e) => setEditCity(e.target.value)}
                        className="w-full px-3 py-1.5 text-sm border border-[#D6D3CD] rounded-md"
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
                        className="w-full py-2 text-xs font-semibold bg-[#111111] text-white rounded-md cursor-pointer"
                      >
                        Save Profile
                      </button>
                    </div>
                  ) : (
                    <div className="pt-3 border-t border-[#F0EDE6] space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#6E6A63]">Mobile</span>
                        <span className="font-mono">{currentUser.phone}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6E6A63]">City</span>
                        <span>{currentUser.city || 'Chennai'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6E6A63]">Appointments</span>
                        <span className="font-mono">{customerAppointments.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6E6A63]">Enquiries</span>
                        <span className="font-mono">{customerEnquiries.length}</span>
                      </div>
                    </div>
                  )}

                  <div className="pt-3 border-t border-[#F0EDE6]">
                    <ThemePicker variant="card" />
                  </div>

                  <div className="pt-3 border-t border-[#F0EDE6] flex items-center gap-2 text-[11px] text-[#6E6A63]">
                    <ShieldCheck className="w-4 h-4 text-[var(--ink-primary)] shrink-0" />
                    <span>Isolated records for {currentUser.name}</span>
                  </div>
                </div>

                {/* Right Tabbed Records Area */}
                <div className="lg:col-span-8 bg-white border border-[#E5E2DC] rounded-xl overflow-hidden">
                  <div className="px-5 pt-4 border-b border-[#ECE9E2] flex items-center gap-6">
                    {(
                      [
                        ['bookings', `Appointments (${customerAppointments.length})`, Calendar],
                        ['enquiries', `Enquiries (${customerEnquiries.length})`, Clock],
                        ['payments', `Payments (${customerPayments.length})`, User],
                      ] as const
                    ).map(([k, lbl, Icon]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setAccountTab(k)}
                        className={`pb-3 text-xs font-semibold border-b-2 flex items-center gap-1.5 cursor-pointer ${
                          accountTab === k
                            ? 'text-[#111111] border-[#991B1B]'
                            : 'text-[#6E6A63] border-transparent hover:text-[#111111]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{lbl}</span>
                      </button>
                    ))}
                  </div>

                  <div className="p-5">
                    {accountTab === 'bookings' && (
                      <div className="divide-y divide-[#F0EDE6]">
                        {customerAppointments.length === 0 ? (
                          <p className="text-xs text-[#6E6A63] py-4">No appointments booked yet.</p>
                        ) : (
                          customerAppointments.map((apt) => {
                            const artist = state.artists.find((a) => a.id === apt.artistId);
                            const bal = Math.max(0, apt.quote.total - apt.totalPaid);
                            return (
                              <div
                                key={apt.id}
                                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                              >
                                <div>
                                  <div className="flex items-center gap-2 text-xs text-[#6E6A63]">
                                    <span className="font-mono font-semibold text-[#111111]">
                                      {apt.id}
                                    </span>
                                    <span>·</span>
                                    <span>
                                      {apt.date} at {apt.slot}
                                    </span>
                                    <span>·</span>
                                    <span className="font-semibold text-[#991B1B]">{apt.status}</span>
                                  </div>
                                  <p className="text-sm font-semibold mt-0.5">
                                    {apt.designTitle} — {apt.placement} ({apt.size})
                                  </p>
                                  <p className="text-xs text-[#6E6A63]">
                                    {apt.inkMode === 'bw' ? 'Black & Grey' : 'Color Tattoo'} · Artist: {artist?.name}
                                  </p>
                                </div>
                                <div className="text-left sm:text-right font-mono tabular-nums text-xs">
                                  <p className="font-semibold">
                                    Total ₹{apt.quote.total.toLocaleString('en-IN')}
                                  </p>
                                  <p className="text-[#166534]">
                                    Paid ₹{apt.totalPaid.toLocaleString('en-IN')}
                                  </p>
                                  <p className={bal > 0 ? 'text-[#B45309]' : 'text-[#6E6A63]'}>
                                    Balance ₹{bal.toLocaleString('en-IN')}
                                  </p>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}

                    {accountTab === 'enquiries' && (
                      <div className="divide-y divide-[#F0EDE6]">
                        {customerEnquiries.length === 0 ? (
                          <p className="text-xs text-[#6E6A63] py-4">No consultation enquiries yet.</p>
                        ) : (
                          customerEnquiries.map((enq) => (
                            <div key={enq.id} className="py-3.5">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-mono font-semibold">{enq.id}</span>
                                <span className="font-semibold text-[#991B1B]">{enq.status}</span>
                              </div>
                              <p className="text-sm font-semibold mt-1">{enq.tattooIdea}</p>
                              <p className="text-xs text-[#6E6A63] mt-0.5">
                                Budget: {enq.budgetRange}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {accountTab === 'payments' && (
                      <div className="divide-y divide-[#F0EDE6]">
                        {customerPayments.length === 0 ? (
                          <p className="text-xs text-[#6E6A63] py-4">No payments recorded yet.</p>
                        ) : (
                          customerPayments.map((pay) => (
                            <div
                              key={pay.id}
                              className="py-3.5 flex items-center justify-between gap-3"
                            >
                              <div>
                                <p className="text-sm font-semibold">
                                  {pay.designTitle} ({pay.type})
                                </p>
                                <p className="text-xs font-mono text-[#6E6A63]">
                                  {pay.method} · {pay.gatewayRef}
                                </p>
                              </div>
                              <span className="font-mono text-sm font-semibold text-[#166534]">
                                ₹{pay.amount.toLocaleString('en-IN')}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Proper Multi-Page Website Footer */}
        <footer className="mt-8 border-t border-[#E5E2DC] bg-white py-6 px-6 text-xs text-[#6E6A63]">
          <div className="max-w-[1240px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="font-medium text-[#111111]">
              InkStudio Atelier · Chennai &amp; Bengaluru
            </span>
            <div className="flex items-center gap-5">
              {(
                [
                  ['home', 'Home'],
                  ['designs', 'Designs'],
                  ['placement', 'Preview'],
                  ['book', 'Book'],
                  ['enquire', 'Consult'],
                ] as [WebsitePage, string][]
              ).map(([p, l]) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => navigateTo(p)}
                  className="hover:text-[#111111] cursor-pointer"
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </footer>
      </div>

      {/* Design Detail Modal */}
      {detailModalDesign && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDetailModalDesign(null)}
        >
          <div
            className="bg-white border border-[#E5E2DC] rounded-xl max-w-2xl w-full overflow-hidden grid grid-cols-1 md:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#F5F3EE] p-8 flex items-center justify-center">
              <TattooIllustration
                artworkKey={detailModalDesign.artworkKey}
                customImageUrl={detailModalDesign.customImageUrl}
                inkPalette={detailModalDesign.inkPalette}
                className="w-52 h-52"
              />
            </div>
            <div className="p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#6E6A63]">
                      {detailModalDesign.category} · {detailModalDesign.inkPalette === 'Black & Grey' ? 'Black & White' : (detailModalDesign.inkPalette ?? 'Color')} · {detailModalDesign.styleNote}
                    </p>
                    <h3 className="font-display text-2xl font-semibold mt-1">
                      {detailModalDesign.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDetailModalDesign(null)}
                    aria-label="Close design detail"
                    className="p-1 text-[#6E6A63] hover:text-[#111111] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="mt-3 text-sm text-[#44403C] leading-relaxed">
                  {detailModalDesign.description}
                </p>
                <div className="mt-4 pt-4 border-t border-[#F0EDE6] space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#6E6A63]">Resident Artist</span>
                    <span className="font-medium">
                      {state.artists.find((a) => a.id === detailModalDesign.artistId)?.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6E6A63]">Duration</span>
                    <span className="font-mono tabular-nums">
                      {detailModalDesign.estimatedMinutes} min
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6E6A63]">Base Price</span>
                    <span className="font-mono font-semibold tabular-nums">
                      ₹{detailModalDesign.basePrice.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSelectDesignForPlacement(detailModalDesign)}
                className="mt-6 w-full py-2.5 px-4 text-xs font-semibold bg-[#111111] text-white rounded-md hover:bg-[#991B1B] transition-colors cursor-pointer"
              >
                Open in Placement Preview →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Customer Phone Auth Modal */}
      {authModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setAuthModalOpen(false)}
        >
          <div
            className="w-full max-w-md relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setAuthModalOpen(false)}
              aria-label="Close sign in dialog"
              className="absolute right-4 top-4 z-10 p-1.5 text-[#6E6A63] hover:text-[#111111] bg-white rounded-md cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <PhoneAuthPanel
              role="customer"
              onSuccess={() => setAuthModalOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

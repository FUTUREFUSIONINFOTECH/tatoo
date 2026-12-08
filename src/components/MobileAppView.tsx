import React, { useMemo, useState } from 'react';
import {
  Bell,
  Calendar,
  Compass,
  Layers,
  LogOut,
  Search,
  User,
  X,
} from 'lucide-react';
import { useInkStudio } from '../context/InkStudioContext';
import {
  BodyPlacement,
  CategoryName,
  ComboLayout,
  DemoPlatform,
  InkMode,
  TattooDesign,
  TattooSize,
} from '../types/inkstudio';
import { BodyPlacementPreview, TattooIllustration } from './TattooArtwork';
import { PhoneAuthPanel } from './PhoneAuthPanel';
import { ThemePicker } from './ThemePicker';

type MobileTab = 'explore' | 'preview' | 'bookings' | 'alerts';

const PLACEMENTS: BodyPlacement[] = [
  'Wrist',
  'Forearm',
  'Upper Arm',
  'Shoulder',
  'Back',
  'Chest',
  'Leg',
  'Ankle',
];

const SIZES: TattooSize[] = ['Small', 'Medium', 'Large'];

export const MobileAppView: React.FC<{ onNavigatePlatform?: (p: DemoPlatform) => void }> = ({
  onNavigatePlatform,
}) => {
  const {
    state,
    currentUser,
    calculateQuote,
    loginDemoUser,
    logoutCustomer,
    createAppointment,
    createEnquiry,
    markNotificationRead,
    markAllNotificationsRead,
  } = useInkStudio();

  const [activeTab, setActiveTab] = useState<MobileTab>('explore');
  const [category, setCategory] = useState<'All' | CategoryName>('All');
  const [search, setSearch] = useState('');

  const activeDesigns = useMemo(
    () => state.designs.filter((d) => d.active),
    [state.designs]
  );
  const [selectedDesignId, setSelectedDesignId] = useState(
    activeDesigns[0]?.id ?? state.designs[0].id
  );
  const selectedDesign =
    state.designs.find((d) => d.id === selectedDesignId) ?? activeDesigns[0] ?? state.designs[0];

  const [sheetDesign, setSheetDesign] = useState<TattooDesign | null>(null);
  const [placement, setPlacement] = useState<BodyPlacement>('Forearm');
  const [size, setSize] = useState<TattooSize>('Medium');
  const [inkMode, setInkMode] = useState<InkMode>('color');
  const [comboEnabled, setComboEnabled] = useState(false);
  const [companionIds, setCompanionIds] = useState<string[]>([]);
  const [comboLayout, setComboLayout] = useState<ComboLayout>('layered');
  const [bookingSheetOpen, setBookingSheetOpen] = useState(false);

  // Mobile booking sheet state
  const [artistId, setArtistId] = useState(selectedDesign.artistId || state.artists[0].id);
  const [date, setDate] = useState('2026-12-13');
  const [slot, setSlot] = useState('03:30 PM');
  // true = pay the recommended advance online; false = pay the full amount at the studio.
  const [payAdvance, setPayAdvance] = useState(true);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [notes, setNotes] = useState('');
  const [mobileBookedId, setMobileBookedId] = useState<string | null>(null);

  // Mobile bookings sub-tab
  const [bookingSubTab, setBookingSubTab] = useState<'appointments' | 'enquiries' | 'new-enquiry'>(
    'appointments'
  );
  const [enqIdea, setEnqIdea] = useState('');
  const [enqBudget, setEnqBudget] = useState('₹3,000 – ₹6,000');
  const [enqMessage, setEnqMessage] = useState('');
  const [enqSentId, setEnqSentId] = useState<string | null>(null);

  const filteredDesigns = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeDesigns.filter((d) => {
      if (category !== 'All' && d.category !== category) return false;
      if (q && !d.title.toLowerCase().includes(q) && !d.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [activeDesigns, category, search]);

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
    '',
    companionDesigns.map((d) => d.basePrice)
  );

  const userAppointments = useMemo(
    () =>
      currentUser
        ? state.appointments.filter((a) => a.customerId === currentUser.id)
        : [],
    [state.appointments, currentUser]
  );

  const userEnquiries = useMemo(
    () =>
      currentUser
        ? state.enquiries.filter((e) => e.customerId === currentUser.id)
        : [],
    [state.enquiries, currentUser]
  );

  const userNotifications = useMemo(
    () =>
      currentUser
        ? state.notifications.filter((n) => n.userId === currentUser.id)
        : [],
    [state.notifications, currentUser]
  );

  const unreadCount = userNotifications.filter((n) => !n.read).length;

  const selectedArtist =
    state.artists.find((a) => a.id === artistId) ?? state.artists[0];
  const blocked = selectedArtist.blockedSlotsByDate[date] ?? [];

  const handleMobileBook = (e: React.FormEvent) => {
    e.preventDefault();

    if (!consentAccepted) {
      window.alert('Please confirm that you are 18+ and accept the studio hygiene and consent policy.');
      return;
    }

    if (!date || !slot) {
      window.alert('Please select an appointment date and time slot.');
      return;
    }

    if (blocked.includes(slot)) {
      window.alert('This time slot is no longer available. Please choose another slot.');
      return;
    }

    const created = createAppointment({
      designId: selectedDesign.id,
      combinedDesignIds: companionDesigns.map((d) => d.id),
      inkMode,
      comboLayout,
      artistId: selectedArtist.id,
      placement,
      size,
      date,
      slot,
      referenceNotes: notes,
      payAdvanceOnline: payAdvance,
      consentSigned: true,
    });
    setBookingSheetOpen(false);
    setMobileBookedId(created.id);
    setNotes('');
    setConsentAccepted(false);
    setActiveTab('bookings');
    setBookingSubTab('appointments');
  };

  const handleMobileEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enqIdea.trim()) return;
    const created = createEnquiry({
      name: currentUser?.name ?? 'Mobile App Guest',
      phone: currentUser?.phone ?? '+91 98401 44210',
      tattooIdea: enqIdea,
      budgetRange: enqBudget,
      message: enqMessage,
      preferredPlacement: placement,
    });
    setEnqSentId(created.id);
    setEnqIdea('');
    setEnqMessage('');
    setBookingSubTab('enquiries');
  };

  return (
    <div className="h-full bg-[var(--ink-canvas)] flex flex-col relative overflow-hidden">
            {/* Mobile Top App Bar (50px Multi-Color Theme Gradient) */}
            <header className="h-[50px] shrink-0 ink-hero-surface text-white px-4 flex items-center justify-between">
              <span className="font-display text-lg font-semibold text-white">
                InkStudio
              </span>
              <span className="text-[11px] font-medium text-white/80 capitalize">
                {activeTab === 'explore'
                  ? 'Flash Gallery'
                  : activeTab === 'preview'
                    ? 'Placement'
                    : activeTab === 'bookings'
                      ? 'My Sessions'
                      : 'Account & Alerts'}
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('alerts')}
                aria-label="Open account and notifications"
                className="min-w-[40px] min-h-[40px] flex items-center justify-end text-white relative cursor-pointer"
              >
                {!currentUser ? (
                  <span className="text-[11px] font-semibold text-[var(--ink-on-dark)] whitespace-nowrap">
                    Sign In
                  </span>
                ) : (
                  <>
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span className="ml-1 font-mono text-[11px] font-semibold text-[var(--ink-on-dark)]">
                        {unreadCount}
                      </span>
                    )}
                  </>
                )}
              </button>
            </header>

            {/* Scrollable Mobile Body */}
            <main className="flex-1 overflow-y-auto no-scrollbar pb-4">
              {activeTab === 'explore' && (
                <div className="p-3 space-y-3">
                  {/* Search */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#6E6A63] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder={`Search ${activeDesigns.length} flash designs...`}
                      className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-[#E5E2DC] rounded-xl focus:outline-none focus:border-[#111111]"
                    />
                  </div>

                  {/* Category Horizontal Scroller */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    {(['All', 'Minimal', 'Floral', 'Geometric', 'Traditional', 'Realistic'] as const).map(
                      (cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategory(cat)}
                          className={`px-3 min-h-[34px] text-[11px] font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                            category === cat
                              ? 'ink-gradient-bar text-white'
                              : 'bg-white text-[#57534E] border border-[var(--ink-border)]'
                          }`}
                        >
                          {cat}
                        </button>
                      )
                    )}
                  </div>

                  {/* Sleek 3-Column Compact Mobile Grid */}
                  <div className="grid grid-cols-3 gap-2">
                    {filteredDesigns.map((design) => (
                      <button
                        key={design.id}
                        type="button"
                        onClick={() => setSheetDesign(design)}
                        className="bg-white border border-[var(--ink-border)] rounded-xl p-2 text-left flex flex-col justify-between active:scale-[0.97] transition-transform cursor-pointer"
                      >
                        <div className="aspect-square bg-[var(--ink-surface-muted)] rounded-lg flex items-center justify-center p-1.5 mb-1.5">
                          <TattooIllustration artworkKey={design.artworkKey} className="w-14 h-14" />
                        </div>
                        <div>
                          <p className="text-[11px] font-semibold text-[#111111] truncate">
                            {design.title}
                          </p>
                          <p className="font-mono text-[10px] font-semibold tabular-nums text-[var(--ink-accent)] mt-0.5">
                            ₹{design.basePrice.toLocaleString('en-IN')}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'preview' && (
                <div className="p-4 space-y-4">
                  <div className="bg-white border border-[#E5E2DC] rounded-2xl p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#6E6A63]">Primary Design</p>
                        <select
                          value={selectedDesign.id}
                          onChange={(e) => setSelectedDesignId(e.target.value)}
                          aria-label="Mobile select design"
                          className="text-sm font-semibold bg-transparent focus:outline-none truncate max-w-[210px]"
                        >
                          {activeDesigns.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.title}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const next = !comboEnabled;
                          setComboEnabled(next);
                          if (next && companionIds.length === 0) {
                            const second = activeDesigns.find((d) => d.id !== selectedDesign.id);
                            if (second) setCompanionIds([second.id]);
                          }
                        }}
                        className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                          comboEnabled
                            ? 'bg-[#991B1B] text-white'
                            : 'bg-[#FAF9F7] border border-[#D6D3CD] text-[#111111]'
                        }`}
                      >
                        {comboEnabled ? 'Combined (2–3)' : '+ Combine'}
                      </button>
                    </div>

                    {comboEnabled && (
                      <div className="pt-2 border-t border-[#F0EDE6] space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={companionIds[0] ?? ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCompanionIds((prev) =>
                                val
                                  ? [val, ...(prev[1] ? [prev[1]] : [])]
                                  : prev[1]
                                    ? [prev[1]]
                                    : []
                              );
                            }}
                            aria-label="Companion design 2"
                            className="px-2 py-1.5 text-[11px] bg-[#FAF9F7] border border-[#D6D3CD] rounded-lg"
                          >
                            <option value="">Design 2: None</option>
                            {activeDesigns
                              .filter((d) => d.id !== selectedDesign.id)
                              .map((d) => (
                                <option key={d.id} value={d.id}>
                                  {d.title}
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
                            aria-label="Companion design 3"
                            className="px-2 py-1.5 text-[11px] bg-[#FAF9F7] border border-[#D6D3CD] rounded-lg"
                          >
                            <option value="">Design 3: None</option>
                            {activeDesigns
                              .filter((d) => d.id !== selectedDesign.id && d.id !== companionIds[0])
                              .map((d) => (
                                <option key={d.id} value={d.id}>
                                  {d.title}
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
                              className={`py-1 text-[11px] font-medium rounded-md border cursor-pointer ${
                                comboLayout === k
                                  ? 'bg-[#111111] text-white border-[#111111]'
                                  : 'bg-white text-[#57534E] border-[#E5E2DC]'
                              }`}
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <BodyPlacementPreview
                    placement={placement}
                    size={size}
                    artworkKey={selectedDesign.artworkKey}
                    combinedArtworkKeys={[
                      selectedDesign.artworkKey,
                      ...companionDesigns.map((d) => d.artworkKey),
                    ]}
                    inkMode={inkMode}
                    onChangeInkMode={setInkMode}
                    comboLayout={comboLayout}
                    designTitle={combinedTitle}
                    onSelectPlacement={setPlacement}
                  />

                  {/* Horizontal Placement Chips */}
                  <div>
                    <p className="text-xs font-semibold text-[#44403C] mb-2">Body Zone</p>
                    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                      {PLACEMENTS.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPlacement(p)}
                          className={`px-3.5 min-h-[40px] text-xs font-medium rounded-xl whitespace-nowrap shrink-0 cursor-pointer ${
                            placement === p
                              ? 'bg-[#111111] text-white'
                              : 'bg-white border border-[#E5E2DC] text-[#111111]'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Size Toggle */}
                  <div>
                    <p className="text-xs font-semibold text-[#44403C] mb-2">Tattoo Size</p>
                    <div className="grid grid-cols-3 gap-2">
                      {SIZES.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSize(s)}
                          className={`min-h-[44px] text-xs font-semibold rounded-xl cursor-pointer ${
                            size === s
                              ? 'bg-[#111111] text-white'
                              : 'bg-white border border-[#E5E2DC] text-[#111111]'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Mobile Quote Summary */}
                  <div className="bg-white border border-[#E5E2DC] rounded-2xl p-4 space-y-1.5 text-xs">
                    {quote.comboCharge > 0 && (
                      <div className="flex justify-between">
                        <span className="text-[#6E6A63]">
                          Combined motif blend ({companionDesigns.length} added)
                        </span>
                        <span className="font-mono tabular-nums">
                          ₹{quote.comboCharge.toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-[#6E6A63]">Subtotal (Design + Size + Zone)</span>
                      <span className="font-mono tabular-nums">
                        ₹{quote.subtotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                    {quote.taxRatePercent > 0 && (
                      <div className="flex justify-between">
                        <span className="text-[#6E6A63]">
                          {quote.taxName} ({quote.taxRatePercent}%)
                        </span>
                        <span className="font-mono tabular-nums">
                          ₹{quote.taxAmount.toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between pt-2 border-t border-[#F0EDE6] text-sm font-semibold">
                      <span>Estimated Total</span>
                      <span className="font-mono tabular-nums text-[#991B1B]">
                        ₹{quote.total.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setArtistId(selectedDesign.artistId || state.artists[0].id);
                      setBookingSheetOpen(true);
                    }}
                    className="w-full h-12 bg-[#111111] text-white rounded-xl text-sm font-semibold active:scale-[0.98] transition-transform cursor-pointer"
                  >
                    Book This Design · ₹{quote.total.toLocaleString('en-IN')}
                  </button>
                </div>
              )}

              {activeTab === 'bookings' && (
                <div className="p-4 space-y-4">
                  {mobileBookedId && (
                    <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl text-xs text-[#166534] flex items-center justify-between">
                      <span>Booking {mobileBookedId} requested!</span>
                      <button
                        type="button"
                        onClick={() => setMobileBookedId(null)}
                        className="underline cursor-pointer"
                      >
                        OK
                      </button>
                    </div>
                  )}

                  {enqSentId && (
                    <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl text-xs text-[#166534] flex items-center justify-between">
                      <span>Enquiry {enqSentId} sent to studio!</span>
                      <button
                        type="button"
                        onClick={() => setEnqSentId(null)}
                        className="underline cursor-pointer"
                      >
                        OK
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-1 p-1 bg-[#ECE9E2] rounded-xl">
                    {(
                      [
                        ['appointments', 'Bookings'],
                        ['enquiries', 'Enquiries'],
                        ['new-enquiry', 'Ask Studio'],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setBookingSubTab(key)}
                        className={`min-h-[38px] text-xs font-semibold rounded-lg cursor-pointer ${
                          bookingSubTab === key
                            ? 'bg-white text-[#111111] shadow-xs'
                            : 'text-[#57534E]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {bookingSubTab === 'appointments' && (
                    <div className="space-y-3">
                      {userAppointments.length === 0 ? (
                        <div className="bg-white border border-[#E5E2DC] rounded-2xl p-6 text-center">
                          <p className="text-sm font-medium">No bookings yet</p>
                          <button
                            type="button"
                            onClick={() => setActiveTab('preview')}
                            className="mt-3 px-4 py-2 text-xs font-semibold bg-[#111111] text-white rounded-xl cursor-pointer"
                          >
                            Preview &amp; Book
                          </button>
                        </div>
                      ) : (
                        userAppointments.map((apt) => {
                          const balance = Math.max(0, apt.quote.total - apt.totalPaid);
                          return (
                            <div
                              key={apt.id}
                              className="bg-white border border-[#E5E2DC] rounded-2xl p-4 space-y-2"
                            >
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-mono font-semibold">{apt.id}</span>
                                <span className="font-semibold text-[#991B1B]">{apt.status}</span>
                              </div>
                              <p className="text-sm font-semibold">{apt.designTitle}</p>
                              <p className="text-xs text-[#6E6A63]">
                                {apt.inkMode === 'bw' ? 'Black & Grey' : 'Color Tattoo'} · {apt.placement} · {apt.size} · {apt.date} at {apt.slot}
                              </p>
                              <div className="pt-2 border-t border-[#F0EDE6] flex justify-between text-xs font-mono tabular-nums">
                                <span className="text-[#166534]">
                                  Paid ₹{apt.totalPaid.toLocaleString('en-IN')}
                                </span>
                                <span className={balance > 0 ? 'text-[#B45309]' : 'text-[#6E6A63]'}>
                                  Balance ₹{balance.toLocaleString('en-IN')}
                                </span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}

                  {bookingSubTab === 'enquiries' && (
                    <div className="space-y-3">
                      {userEnquiries.length === 0 ? (
                        <p className="text-xs text-[#6E6A63] text-center py-6">
                          No enquiries for this customer.
                        </p>
                      ) : (
                        userEnquiries.map((enq) => (
                          <div
                            key={enq.id}
                            className="bg-white border border-[#E5E2DC] rounded-2xl p-4 space-y-1.5"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-mono font-semibold">{enq.id}</span>
                              <span className="font-semibold text-[#991B1B]">{enq.status}</span>
                            </div>
                            <p className="text-sm font-medium">{enq.tattooIdea}</p>
                            <p className="text-xs text-[#6E6A63]">Budget: {enq.budgetRange}</p>
                            {enq.followUpNote && (
                              <p className="text-xs text-[#44403C] bg-[#FAF9F7] p-2 rounded-lg mt-1">
                                Studio note: {enq.followUpNote}
                              </p>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {bookingSubTab === 'new-enquiry' && (
                    <form
                      onSubmit={handleMobileEnquiry}
                      className="bg-white border border-[#E5E2DC] rounded-2xl p-4 space-y-3"
                    >
                      <p className="text-sm font-semibold">Quick Consultation Enquiry</p>
                      <input
                        type="text"
                        required
                        value={enqIdea}
                        onChange={(e) => setEnqIdea(e.target.value)}
                        placeholder="Describe your tattoo idea"
                        className="w-full px-3 py-2.5 text-sm border border-[#D6D3CD] rounded-xl"
                      />
                      <select
                        value={enqBudget}
                        onChange={(e) => setEnqBudget(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm bg-white border border-[#D6D3CD] rounded-xl"
                      >
                        <option>₹1,500 – ₹3,000</option>
                        <option>₹3,000 – ₹6,000</option>
                        <option>₹6,000 – ₹12,000</option>
                        <option>₹12,000+</option>
                      </select>
                      <textarea
                        rows={3}
                        value={enqMessage}
                        onChange={(e) => setEnqMessage(e.target.value)}
                        placeholder="Preferred timing, style or questions..."
                        className="w-full px-3 py-2.5 text-sm border border-[#D6D3CD] rounded-xl"
                      />
                      <button
                        type="submit"
                        className="w-full h-11 bg-[#111111] text-white rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        Send Enquiry
                      </button>
                    </form>
                  )}
                </div>
              )}

              {activeTab === 'alerts' && (
                <div className="p-4 space-y-4">
                  {/* Phone Auth or Signed-in Profile Card */}
                  {!currentUser ? (
                    <PhoneAuthPanel role="customer" compact />
                  ) : (
                    <div className="bg-white border border-[#E5E2DC] rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-full bg-[#111111] text-white flex items-center justify-center font-display text-lg shrink-0">
                            {currentUser.name.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold truncate">
                              {currentUser.name}
                            </p>
                            <p className="text-xs font-mono text-[#6E6A63] truncate">
                              {currentUser.phone}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={logoutCustomer}
                          className="px-2.5 py-1.5 text-[11px] font-semibold text-[#991B1B] border border-[#991B1B]/30 rounded-lg flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Logout</span>
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#F0EDE6]">
                        {state.users.map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => loginDemoUser(u.id)}
                            className={`px-2.5 py-1 text-[11px] rounded-lg border cursor-pointer ${
                              currentUser.id === u.id
                                ? 'bg-[var(--ink-primary)] text-white border-[var(--ink-primary)]'
                                : 'bg-[var(--ink-surface-muted)] text-[#111111] border-[var(--ink-border)]'
                            }`}
                          >
                            {u.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* App Color Theme Selector */}
                  <div className="bg-white border border-[var(--ink-border)] rounded-2xl p-3.5">
                    <ThemePicker variant="card" />
                  </div>

                  {/* Notifications Header */}
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-[#44403C]">
                      Push Notifications ({userNotifications.length})
                    </p>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs text-[#991B1B] font-medium cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    {userNotifications.length === 0 ? (
                      <p className="text-xs text-[#6E6A63] text-center py-6">
                        No alerts yet. Status updates from Shop Admin appear here automatically.
                      </p>
                    ) : (
                      userNotifications.map((notif) => (
                        <button
                          key={notif.id}
                          type="button"
                          onClick={() => markNotificationRead(notif.id)}
                          className={`w-full text-left p-3.5 rounded-2xl border transition-colors cursor-pointer ${
                            notif.read
                              ? 'bg-white border-[#E5E2DC]'
                              : 'bg-[#FEF2F2] border-[#FECACA]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#111111]">
                              {notif.title}
                            </span>
                            {!notif.read && (
                              <span className="text-[10px] font-semibold text-[#991B1B]">
                                Unread
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#57534E] mt-1 leading-relaxed">
                            {notif.body}
                          </p>
                        </button>
                      ))
                    )}
                  </div>

                  {onNavigatePlatform && (
                    <button
                      type="button"
                      onClick={() => onNavigatePlatform('website')}
                      className="w-full h-10 border border-[#111111] text-[#111111] rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Switch to Customer Website
                    </button>
                  )}
                </div>
              )}
            </main>

            {/* Fixed Bottom Tab Bar (Thumb Zone) */}
            <nav className="h-16 shrink-0 bg-white/95 backdrop-blur-md border-t border-[#E5E2DC] grid grid-cols-4 items-center px-1">
              {(
                [
                  ['explore', 'Explore', Compass],
                  ['preview', 'Preview', Layers],
                  ['bookings', 'Bookings', Calendar],
                  ['alerts', 'Alerts', User],
                ] as const
              ).map(([tabKey, label, Icon]) => {
                const active = activeTab === tabKey;
                return (
                  <button
                    key={tabKey}
                    type="button"
                    onClick={() => setActiveTab(tabKey)}
                    className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                      active ? 'text-[var(--ink-accent)] font-semibold' : 'text-[#6E6A63]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-[11px] font-medium whitespace-nowrap">
                      {label}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Mobile Bottom Sheet: Design Detail */}
            {sheetDesign && (
              <div className="absolute inset-0 z-40 bg-black/45 flex items-end">
                <div className="w-full bg-white rounded-t-3xl p-5 space-y-4 max-h-[85%] overflow-y-auto">
                  <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#6E6A63]">
                        {sheetDesign.category} · {sheetDesign.styleNote}
                      </p>
                      <h3 className="font-display text-2xl font-semibold">
                        {sheetDesign.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSheetDesign(null)}
                      aria-label="Close bottom sheet"
                      className="min-w-[40px] min-h-[40px] flex items-center justify-end text-[#6E6A63] cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="bg-[#F5F3EE] rounded-2xl p-5 flex items-center justify-center">
                    <TattooIllustration artworkKey={sheetDesign.artworkKey} className="w-36 h-36" />
                  </div>

                  <p className="text-xs text-[#44403C] leading-relaxed">
                    {sheetDesign.description}
                  </p>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-[#F0EDE6]">
                    <span className="text-[#6E6A63]">
                      Base Price · {sheetDesign.estimatedMinutes} min
                    </span>
                    <span className="font-mono text-base font-semibold tabular-nums">
                      ₹{sheetDesign.basePrice.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDesignId(sheetDesign.id);
                      if (sheetDesign.recommendedPlacements[0]) {
                        setPlacement(sheetDesign.recommendedPlacements[0]);
                      }
                      setSheetDesign(null);
                      setActiveTab('preview');
                    }}
                    className="w-full h-12 ink-gradient-bar text-white rounded-xl text-sm font-semibold cursor-pointer"
                  >
                    Preview on Body
                  </button>
                </div>
              </div>
            )}

            {/* Mobile Bottom Sheet: Quick Booking */}
            {bookingSheetOpen && (
              <div className="absolute inset-0 z-40 bg-black/45 flex items-end">
                <form
                  onSubmit={handleMobileBook}
                  className="w-full bg-white rounded-t-3xl p-5 space-y-3.5 max-h-[88%] overflow-y-auto"
                >
                  <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-semibold leading-snug">
                      Book {combinedTitle}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setBookingSheetOpen(false)}
                      className="p-1 text-[#6E6A63] shrink-0 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <p className="text-xs text-[#6E6A63]">
                    {inkMode === 'color' ? 'Color Tattoo' : 'Black & Grey'} · {placement} · {size} · Total{' '}
                    <span className="font-mono font-semibold text-[#111111]">
                      ₹{quote.total.toLocaleString('en-IN')}
                    </span>
                  </p>

                  <div>
                    <label className="block text-xs font-semibold mb-1">Artist</label>
                    <select
                      value={selectedArtist.id}
                      onChange={(e) => setArtistId(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-xl"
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
                    <label className="block text-xs font-semibold mb-1">Date</label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono border border-[#D6D3CD] rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">Time Slot</label>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedArtist.defaultSlots.map((s) => {
                        const isBlocked = blocked.includes(s);
                        return (
                          <button
                            key={s}
                            type="button"
                            disabled={isBlocked}
                            onClick={() => setSlot(s)}
                            className={`px-2.5 py-1.5 text-xs font-mono rounded-lg border ${
                              isBlocked
                                ? 'bg-[#F5F3EE] text-[#A8A29E] line-through'
                                : slot === s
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

                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Optional notes for artist..."
                    className="w-full px-3 py-2 text-sm border border-[#D6D3CD] rounded-xl"
                  />

                  {/* Payment method: online advance or full payment at the studio */}
                  <div className="pt-3 border-t border-[#E5E2DC] space-y-2.5">
                    <p className="text-xs font-semibold text-[#111111]">Choose Payment Option</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        aria-pressed={payAdvance}
                        onClick={() => setPayAdvance(true)}
                        className={`w-full min-h-[82px] rounded-xl border-2 p-3 text-left transition-colors cursor-pointer ${
                          payAdvance
                            ? 'border-[#111111] bg-white'
                            : 'border-[#E5E2DC] bg-[#FAF9F7]'
                        }`}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#111111]">Advance via Razorpay</span>
                          <span className="text-[#991B1B] text-sm" aria-hidden="true">▤</span>
                        </span>
                        <span className="block mt-1 text-xs text-[#6E6A63]">
                          ₹{quote.recommendedAdvance.toLocaleString('en-IN')} now · Rest at studio
                        </span>
                      </button>

                      <button
                        type="button"
                        aria-pressed={!payAdvance}
                        onClick={() => setPayAdvance(false)}
                        className={`w-full min-h-[82px] rounded-xl border-2 p-3 text-left transition-colors cursor-pointer ${
                          !payAdvance
                            ? 'border-[#111111] bg-white'
                            : 'border-[#E5E2DC] bg-[#FAF9F7]'
                        }`}
                      >
                        <span className="block text-sm font-semibold text-[#111111]">Pay Full at Studio</span>
                        <span className="block mt-1 text-xs text-[#6E6A63]">
                          Cash, Card/POS, or UPI after stencil check
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Mandatory age and consent confirmation */}
                  <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#57534E] cursor-pointer py-1">
                    <input
                      type="checkbox"
                      required
                      checked={consentAccepted}
                      onChange={(e) => setConsentAccepted(e.target.checked)}
                      className="mt-0.5 accent-[#991B1B] shrink-0"
                    />
                    <span>
                      I confirm I am 18+ years old and agree to InkStudio&apos;s hygiene and consent policy.
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={!consentAccepted}
                    className="w-full min-h-12 px-4 py-3 bg-[#111111] text-white rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {payAdvance
                      ? `Pay ₹${quote.recommendedAdvance.toLocaleString('en-IN')} Advance & Request Booking`
                      : 'Request Booking & Pay at Studio'}
                  </button>
                </form>
              </div>
            )}
    </div>
  );
};

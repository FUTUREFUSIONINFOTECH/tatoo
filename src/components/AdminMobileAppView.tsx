import React, { useMemo, useState } from 'react';
import {
  CalendarCheck,
  CreditCard,
  LogOut,
  MessageSquare,
  Plus,
  Shield,
  Sliders,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useInkStudio } from '../context/InkStudioContext';
import { ALL_BODY_PLACEMENTS } from '../data/seedData';
import { readUploadedDesignImage } from '../utils/imageUpload';
import { PhoneAuthPanel } from './PhoneAuthPanel';
import { ThemePicker } from './ThemePicker';
import { TattooIllustration } from './TattooArtwork';
import {
  Appointment,
  AppointmentStatus,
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

type AdminMobileTab = 'bookings' | 'enquiries' | 'payments' | 'studio';

const PLACEMENTS: BodyPlacement[] = ALL_BODY_PLACEMENTS;

const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New',
  'Contact Pending',
  'Contacted',
  'Discussion',
  'Interested',
  'Converted',
  'Closed / Not Interested',
];

export const AdminMobileAppView: React.FC<{
  onNavigatePlatform?: (p: DemoPlatform) => void;
}> = ({ onNavigatePlatform }) => {
  const {
    state,
    currentAdmin,
    logoutAdmin,
    updateAppointmentStatus,
    updateEnquiry,
    convertEnquiryToAppointment,
    recordPayment,
    saveDesign,
    saveArtist,
    toggleArtistSlotBlock,
  } = useInkStudio();

  const [activeTab, setActiveTab] = useState<AdminMobileTab>('bookings');
  const [aptFilter, setAptFilter] = useState<'All' | AppointmentStatus>('All');
  const [enqFilter, setEnqFilter] = useState<'All' | 'Open' | 'Converted'>('All');
  const [slotDate, setSlotDate] = useState('2026-12-12');
  const [selectedArtistId, setSelectedArtistId] = useState(state.artists[0]?.id ?? '');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Payment Bottom Sheet State
  const [payTarget, setPayTarget] = useState<Appointment | null>(null);
  const [payAmount, setPayAmount] = useState(0);
  const [payMethod, setPayMethod] = useState<PaymentMethod>('UPI');
  const [payType, setPayType] = useState<PaymentType>('Balance');
  const [payRef, setPayRef] = useState('');

  // Reschedule Bottom Sheet State
  const [reschedTarget, setReschedTarget] = useState<Appointment | null>(null);
  const [reschedDate, setReschedDate] = useState('');
  const [reschedSlot, setReschedSlot] = useState('');

  // Convert Enquiry Bottom Sheet State
  const [convertTarget, setConvertTarget] = useState<Enquiry | null>(null);
  const [convDesignId, setConvDesignId] = useState(state.designs[0]?.id ?? '');
  const [convArtistId, setConvArtistId] = useState(state.artists[0]?.id ?? '');
  const [convPlacement, setConvPlacement] = useState<BodyPlacement>('Forearm');
  const [convSize, setConvSize] = useState<TattooSize>('Medium');
  const [convDate, setConvDate] = useState('2026-12-15');
  const [convSlot, setConvSlot] = useState('12:30 PM');

  // Add Design Bottom Sheet State
  const [addDesignSheetOpen, setAddDesignSheetOpen] = useState(false);
  const [dTitle, setDTitle] = useState('');
  const [dCategory, setDCategory] = useState<CategoryName>('Minimal');
  const [dInkPalette, setDInkPalette] = useState<NonNullable<TattooDesign['inkPalette']>>('Full Color');
  const [dArtistId, setDArtistId] = useState(state.artists[0]?.id ?? '');
  const [dPrice, setDPrice] = useState('2500');
  const [dMinutes, setDMinutes] = useState(75);
  const [dArtwork] = useState<ArtworkKey>('crescent_wave');
  const [dCustomImageUrl, setDCustomImageUrl] = useState<string | undefined>(undefined);
  const [dImageFileName, setDImageFileName] = useState('');
  const [dDesc, setDDesc] = useState('');

  // Add Artist Bottom Sheet State
  const [addArtistSheetOpen, setAddArtistSheetOpen] = useState(false);
  const [aName, setAName] = useState('');
  const [aRoleTitle, setARoleTitle] = useState('Tattoo Specialist');
  const [aSpecialties, setASpecialties] = useState<CategoryName[]>(['Minimal']);
  const [aExperience, setAExperience] = useState('4');
  const [aWorkingHours, setAWorkingHours] = useState('Tue–Sun · 11:00 AM – 8:00 PM');
  const [aBio, setABio] = useState('');

  const pendingAptsCount = state.appointments.filter(
    (a) => a.status === 'Pending confirmation'
  ).length;
  const openEnqCount = state.enquiries.filter(
    (e) => e.status !== 'Converted' && e.status !== 'Closed / Not Interested'
  ).length;

  const totalCollected = state.payments
    .filter((p) => p.status === 'Verified')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalOutstanding = state.appointments
    .filter((a) => a.status !== 'Cancelled')
    .reduce((sum, a) => sum + Math.max(0, a.quote.total - a.totalPaid), 0);

  const filteredAppointments = useMemo(() => {
    return state.appointments.filter((a) =>
      aptFilter === 'All' ? true : a.status === aptFilter
    );
  }, [state.appointments, aptFilter]);

  const filteredEnquiries = useMemo(() => {
    return state.enquiries.filter((e) => {
      if (enqFilter === 'Converted') return e.status === 'Converted';
      if (enqFilter === 'Open') {
        return e.status !== 'Converted' && e.status !== 'Closed / Not Interested';
      }
      return true;
    });
  }, [state.enquiries, enqFilter]);

  const selectedArtist =
    state.artists.find((a) => a.id === selectedArtistId) ?? state.artists[0];

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2800);
  };

  const openPaySheet = (apt: Appointment) => {
    const balance = Math.max(0, apt.quote.total - apt.totalPaid);
    setPayTarget(apt);
    setPayAmount(balance || apt.quote.recommendedAdvance);
    setPayMethod('UPI');
    setPayType(balance > 0 ? 'Balance' : 'Advance');
    setPayRef(`UPI-${Math.floor(100000 + Math.random() * 899999)}`);
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTarget || payAmount <= 0) return;
    recordPayment({
      appointmentId: payTarget.id,
      amount: Number(payAmount),
      method: payMethod,
      type: payType,
      gatewayRef: payRef.trim() || `${payMethod.toUpperCase()}-${Date.now()}`,
    });
    showToast(`Recorded ₹${Number(payAmount).toLocaleString('en-IN')} (${payMethod})`);
    setPayTarget(null);
  };

  const handleRescheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reschedTarget || !reschedDate || !reschedSlot) return;
    updateAppointmentStatus(reschedTarget.id, 'Rescheduled', reschedDate, reschedSlot);
    showToast(`Rescheduled ${reschedTarget.id} to ${reschedDate}`);
    setReschedTarget(null);
  };

  const handleConvertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!convertTarget) return;
    const created = convertEnquiryToAppointment(convertTarget.id, {
      designId: convDesignId,
      artistId: convArtistId,
      placement: convPlacement,
      size: convSize,
      date: convDate,
      slot: convSlot,
    });
    if (created) {
      showToast(`Converted to booking ${created.id}`);
    }
    setConvertTarget(null);
    setActiveTab('bookings');
  };

  const handleMobileDesignAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readUploadedDesignImage(file);
      setDCustomImageUrl(dataUrl);
      setDImageFileName(file.name);
      if (!dTitle.trim()) {
        const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        if (cleanName) setDTitle(cleanName);
      }
    } catch {
      // Ignore file read errors
    }
    e.target.value = '';
  };

  const handleSaveMobileDesign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dTitle.trim()) return;
    saveDesign({
      title: dTitle.trim(),
      category: dCategory,
      styleNote: dInkPalette === 'Black & Grey' ? 'Black & White Studio Flash' : 'Studio Flash',
      inkPalette: dInkPalette,
      artistId: dArtistId || selectedArtist?.id || state.artists[0]?.id || 'art_aarav',
      description: dDesc.trim() || 'Custom studio tattoo flash uploaded from mobile admin.',
      artworkKey: dArtwork,
      customImageUrl: dCustomImageUrl,
      basePrice: Number(dPrice) || 2500,
      estimatedMinutes: Number(dMinutes) || 75,
      active: true,
      recommendedPlacements: ['Forearm', 'Upper Arm'],
    });
    showToast(`Added "${dTitle.trim()}" to Design Catalogue`);
    setDTitle('');
    setDDesc('');
    setDCustomImageUrl(undefined);
    setDImageFileName('');
    setAddDesignSheetOpen(false);
  };

  const handleSaveMobileArtist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aName.trim()) return;
    const created = saveArtist({
      name: aName.trim(),
      roleTitle: aRoleTitle.trim() || 'Resident Tattoo Artist',
      specialties: aSpecialties.length > 0 ? aSpecialties : ['Minimal'],
      workingHours: aWorkingHours.trim() || 'Tue–Sun · 11:00 AM – 8:00 PM',
      experienceYears: Math.max(0, Number(aExperience) || 1),
      bio: aBio.trim() || 'Custom tattoo specialist at InkStudio.',
      active: true,
      defaultSlots: ['11:00 AM', '01:00 PM', '03:30 PM', '05:30 PM'],
    });
    setSelectedArtistId(created.id);
    showToast(`Added artist "${created.name}"`);
    setAName('');
    setARoleTitle('Tattoo Specialist');
    setASpecialties(['Minimal']);
    setAExperience('4');
    setABio('');
    setAddArtistSheetOpen(false);
  };

  if (!currentAdmin) {
    return (
      <div className="h-full bg-[var(--ink-canvas)] flex flex-col relative overflow-hidden">
        <header className="h-[50px] shrink-0 ink-sidebar-surface text-white px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[var(--ink-on-dark)]" />
            <span className="font-display text-base font-semibold tracking-tight">
              InkStudio Admin
            </span>
          </div>
          <span className="text-[11px] text-[var(--ink-on-dark)] font-medium">Sign In Required</span>
        </header>
        <main className="flex-1 overflow-y-auto no-scrollbar p-3.5">
          <PhoneAuthPanel role="admin" compact />
        </main>
      </div>
    );
  }

  return (
    <div className="h-full bg-[var(--ink-canvas)] flex flex-col relative overflow-hidden">
            {/* Mobile Top App Bar (50px) */}
            <header className="h-[50px] shrink-0 ink-sidebar-surface text-white px-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[var(--ink-on-dark)]" />
                <span className="font-display text-base font-semibold tracking-tight">
                  InkStudio Admin
                </span>
              </div>
              <span className="text-[11px] text-white/80">
                {activeTab === 'bookings'
                  ? 'Bookings'
                  : activeTab === 'enquiries'
                    ? 'Enquiries'
                    : activeTab === 'payments'
                      ? 'Collections'
                      : 'Artists & Slots'}
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('bookings')}
                className="min-w-[40px] min-h-[40px] flex items-center justify-end text-xs font-mono text-[var(--ink-on-dark)] cursor-pointer"
                aria-label="Pending bookings count"
              >
                {pendingAptsCount > 0 ? `${pendingAptsCount} New` : 'Synced'}
              </button>
            </header>

            {toastMsg && (
              <div className="mx-3 mt-2 px-3 py-2 bg-[#166534] text-white text-xs rounded-xl flex items-center justify-between shadow-sm">
                <span>{toastMsg}</span>
                <button
                  type="button"
                  onClick={() => setToastMsg(null)}
                  className="text-white/80 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Scrollable Mobile Admin Content */}
            <main className="flex-1 overflow-y-auto no-scrollbar pb-4">
              {/* TAB 1: BOOKINGS */}
              {activeTab === 'bookings' && (
                <div className="p-4 space-y-3.5">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="bg-white border border-[#E5E2DC] rounded-2xl p-3">
                      <p className="text-[11px] text-[#6E6A63]">Pending Requests</p>
                      <p className="font-mono text-xl font-semibold tabular-nums text-[#991B1B] mt-0.5">
                        {pendingAptsCount}
                      </p>
                    </div>
                    <div className="bg-white border border-[#E5E2DC] rounded-2xl p-3">
                      <p className="text-[11px] text-[#6E6A63]">Total Sessions</p>
                      <p className="font-mono text-xl font-semibold tabular-nums text-[#111111] mt-0.5">
                        {state.appointments.length}
                      </p>
                    </div>
                  </div>

                  {/* Filter Chips */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                    {(
                      ['All', 'Pending confirmation', 'Confirmed', 'Rescheduled', 'Completed'] as const
                    ).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setAptFilter(st)}
                        className={`px-3 min-h-[36px] text-xs font-medium rounded-xl whitespace-nowrap shrink-0 cursor-pointer ${
                          aptFilter === st
                            ? 'bg-[#111111] text-white'
                            : 'bg-white border border-[#E5E2DC] text-[#57534E]'
                        }`}
                      >
                        {st === 'Pending confirmation' ? 'Pending' : st}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3">
                    {filteredAppointments.map((apt) => {
                      const artist = state.artists.find((a) => a.id === apt.artistId);
                      const balance = Math.max(0, apt.quote.total - apt.totalPaid);
                      return (
                        <div
                          key={apt.id}
                          className="bg-white border border-[#E5E2DC] rounded-2xl p-4 space-y-2.5"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono font-semibold text-[#111111]">
                              {apt.id} · {apt.customerName}
                            </span>
                            <span className="font-semibold text-[#991B1B]">{apt.status}</span>
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-[#111111] leading-snug">
                              {apt.designTitle}
                            </p>
                            <p className="text-xs text-[#6E6A63] mt-0.5">
                              {apt.inkMode === 'bw' ? 'Black & Grey' : 'Color Tattoo'} · {apt.placement} · {apt.size}
                            </p>
                            <p className="text-xs text-[#57534E] font-mono mt-0.5">
                              {artist?.name} · {apt.date} {apt.slot}
                            </p>
                          </div>

                          <div className="flex justify-between items-center pt-2 border-t border-[#F0EDE6] text-xs font-mono tabular-nums">
                            <span className="text-[#166534]">
                              Paid ₹{apt.totalPaid.toLocaleString('en-IN')}
                            </span>
                            <span className={balance > 0 ? 'text-[#B45309]' : 'text-[#6E6A63]'}>
                              Balance ₹{balance.toLocaleString('en-IN')}
                            </span>
                          </div>

                          {apt.status !== 'Cancelled' && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {apt.status === 'Pending confirmation' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    updateAppointmentStatus(apt.id, 'Confirmed');
                                    showToast(`Confirmed ${apt.id}`);
                                  }}
                                  className="px-3 min-h-[38px] text-xs font-semibold bg-[#111111] text-white rounded-xl cursor-pointer"
                                >
                                  Confirm
                                </button>
                              )}
                              {apt.status !== 'Completed' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setReschedTarget(apt);
                                      setReschedDate(apt.date);
                                      setReschedSlot(apt.slot);
                                    }}
                                    className="px-3 min-h-[38px] text-xs font-medium border border-[#D6D3CD] rounded-xl cursor-pointer"
                                  >
                                    Reschedule
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      updateAppointmentStatus(apt.id, 'Completed');
                                      showToast(`Marked ${apt.id} completed`);
                                    }}
                                    className="px-3 min-h-[38px] text-xs font-medium border border-[#166534] text-[#166534] rounded-xl cursor-pointer"
                                  >
                                    Complete
                                  </button>
                                </>
                              )}
                              {balance > 0 && (
                                <button
                                  type="button"
                                  onClick={() => openPaySheet(apt)}
                                  className="px-3 min-h-[38px] text-xs font-semibold bg-[#991B1B] text-white rounded-xl cursor-pointer"
                                >
                                  + Collect
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 2: ENQUIRIES */}
              {activeTab === 'enquiries' && (
                <div className="p-4 space-y-3.5">
                  <div className="flex items-center gap-1.5">
                    {(['All', 'Open', 'Converted'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setEnqFilter(f)}
                        className={`px-3.5 min-h-[36px] text-xs font-medium rounded-xl cursor-pointer ${
                          enqFilter === f
                            ? 'bg-[#111111] text-white'
                            : 'bg-white border border-[#E5E2DC] text-[#57534E]'
                        }`}
                      >
                        {f} ({f === 'Open' ? openEnqCount : f === 'All' ? state.enquiries.length : state.enquiries.filter((e) => e.status === 'Converted').length})
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3">
                    {filteredEnquiries.map((enq) => (
                      <div
                        key={enq.id}
                        className="bg-white border border-[#E5E2DC] rounded-2xl p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono font-semibold">
                            {enq.id} · {enq.name}
                          </span>
                          <span className="font-mono text-[#6E6A63]">{enq.phone}</span>
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-[#111111]">{enq.tattooIdea}</p>
                          <p className="text-xs text-[#57534E] mt-0.5">
                            Budget: {enq.budgetRange}
                          </p>
                          {enq.message && (
                            <p className="text-xs text-[#6E6A63] mt-1">{enq.message}</p>
                          )}
                        </div>

                        <input
                          type="text"
                          value={enq.followUpNote}
                          onChange={(e) =>
                            updateEnquiry(enq.id, { followUpNote: e.target.value })
                          }
                          placeholder="Add follow-up outcome note..."
                          className="w-full px-3 py-2 text-xs bg-[#FAF9F7] border border-[#D6D3CD] rounded-xl"
                        />

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <select
                            value={enq.status}
                            onChange={(e) =>
                              updateEnquiry(enq.id, {
                                status: e.target.value as EnquiryStatus,
                              })
                            }
                            aria-label={`Status for ${enq.id}`}
                            className="flex-1 px-2.5 min-h-[38px] text-xs font-medium bg-white border border-[#D6D3CD] rounded-xl"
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
                                setConvArtistId(enq.assignedArtistId || state.artists[0]?.id || '');
                                setConvPlacement(enq.preferredPlacement || 'Forearm');
                              }}
                              className="px-3 min-h-[38px] text-xs font-semibold bg-[#111111] text-white rounded-xl whitespace-nowrap cursor-pointer"
                            >
                              Convert
                            </button>
                          ) : (
                            <span className="font-mono text-[11px] font-semibold text-[#166534]">
                              {enq.convertedAppointmentId}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: PAYMENTS */}
              {activeTab === 'payments' && (
                <div className="p-4 space-y-4">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="bg-white border border-[#E5E2DC] rounded-2xl p-3.5">
                      <p className="text-[11px] text-[#6E6A63]">Collected</p>
                      <p className="font-mono text-lg font-semibold tabular-nums text-[#166534] mt-0.5">
                        ₹{totalCollected.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="bg-white border border-[#E5E2DC] rounded-2xl p-3.5">
                      <p className="text-[11px] text-[#6E6A63]">Outstanding</p>
                      <p className="font-mono text-lg font-semibold tabular-nums text-[#B45309] mt-0.5">
                        ₹{totalOutstanding.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>

                  {state.appointments[0] && (
                    <button
                      type="button"
                      onClick={() => openPaySheet(state.appointments[0])}
                      className="w-full h-11 bg-[#111111] text-white rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      + Record Cash / UPI / Card Payment
                    </button>
                  )}

                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold text-[#44403C]">
                      Recent Collections ({state.payments.length})
                    </p>
                    {state.payments.map((pay) => (
                      <div
                        key={pay.id}
                        className="bg-white border border-[#E5E2DC] rounded-2xl p-3.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">
                            {pay.customerName} · {pay.method}
                          </p>
                          <p className="text-[11px] text-[#6E6A63] truncate">
                            {pay.designTitle} ({pay.type})
                          </p>
                          <p className="font-mono text-[10px] text-[#6E6A63]">
                            {pay.gatewayRef}
                          </p>
                        </div>
                        <span className="font-mono text-sm font-semibold tabular-nums text-[#166534] shrink-0">
                          ₹{pay.amount.toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: STUDIO & ARTIST SLOTS */}
              {activeTab === 'studio' && selectedArtist && (
                <div className="p-4 space-y-4">
                  <div className="bg-white border border-[#E5E2DC] rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#111111]">
                        Quick Artist Slot Control ({state.artists.length})
                      </p>
                      <button
                        type="button"
                        onClick={() => setAddArtistSheetOpen(true)}
                        className="px-2.5 py-1.5 text-[11px] font-semibold ink-gradient-bar text-white rounded-lg inline-flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Artist</span>
                      </button>
                    </div>
                    <select
                      value={selectedArtist.id}
                      onChange={(e) => setSelectedArtistId(e.target.value)}
                      aria-label="Select artist"
                      className="w-full px-3 py-2 text-xs bg-[#FAF9F7] border border-[#D6D3CD] rounded-xl"
                    >
                      {state.artists.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} — {a.roleTitle}
                        </option>
                      ))}
                    </select>
                    <input
                      type="date"
                      value={slotDate}
                      onChange={(e) => setSlotDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono bg-[#FAF9F7] border border-[#D6D3CD] rounded-xl"
                    />
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      {selectedArtist.defaultSlots.map((sl) => {
                        const isBlocked = (
                          selectedArtist.blockedSlotsByDate[slotDate] ?? []
                        ).includes(sl);
                        return (
                          <button
                            key={sl}
                            type="button"
                            onClick={() => {
                              toggleArtistSlotBlock(selectedArtist.id, slotDate, sl);
                              showToast(
                                `${isBlocked ? 'Unblocked' : 'Blocked'} ${sl} for ${selectedArtist.name}`
                              );
                            }}
                            className={`min-h-[42px] text-xs font-mono rounded-xl border cursor-pointer ${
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

                  {/* Signed-in Super Admin Profile & Logout Card */}
                  <div className="bg-white border border-[#E5E2DC] rounded-2xl p-4 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#991B1B]">
                        Signed-In Super Admin
                      </p>
                      <p className="text-sm font-semibold text-[#111111] truncate mt-0.5">
                        {currentAdmin.name}
                      </p>
                      <p className="text-xs font-mono text-[#6E6A63] truncate">
                        {currentAdmin.phone}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={logoutAdmin}
                      className="px-3 py-2 text-xs font-semibold text-[#991B1B] border border-[#991B1B]/30 rounded-xl flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Logout</span>
                    </button>
                  </div>

                  {/* Quick Design Upload Card */}
                  <div className="bg-white border border-[#E5E2DC] rounded-2xl p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-[#111111]">
                          Design Catalogue ({state.designs.length})
                        </p>
                        <p className="text-[11px] text-[#6E6A63]">
                          Upload a new flash image directly to live customer catalogs.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAddDesignSheetOpen(true)}
                        className="px-3 py-2 text-xs font-semibold bg-[#111111] text-white rounded-xl inline-flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Design</span>
                      </button>
                    </div>
                  </div>

                  <div className="bg-white border border-[var(--ink-border)] rounded-2xl p-3.5">
                    <ThemePicker variant="card" />
                  </div>

                  {onNavigatePlatform && (
                    <button
                      type="button"
                      onClick={() => onNavigatePlatform('admin')}
                      className="w-full h-11 border border-[var(--ink-primary)] text-[var(--ink-primary)] rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Open Full Super Admin Website
                    </button>
                  )}
                </div>
              )}
            </main>

            {/* Fixed Bottom Thumb-Zone Tab Bar */}
            <nav className="h-16 shrink-0 bg-white/95 backdrop-blur-md border-t border-[#E5E2DC] grid grid-cols-4 items-center px-1">
              {(
                [
                  ['bookings', 'Bookings', CalendarCheck],
                  ['enquiries', 'Enquiries', MessageSquare],
                  ['payments', 'Payments', CreditCard],
                  ['studio', 'Studio', Sliders],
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

            {/* Bottom Sheet: Record Payment */}
            {payTarget && (
              <div className="absolute inset-0 z-40 bg-black/50 flex items-end">
                <form
                  onSubmit={handlePaySubmit}
                  className="w-full bg-white rounded-t-3xl p-5 space-y-3 max-h-[85%] overflow-y-auto"
                >
                  <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-semibold">
                      Collect Payment · {payTarget.id}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setPayTarget(null)}
                      className="p-1 text-[#6E6A63] cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <p className="text-xs text-[#6E6A63]">
                    {payTarget.customerName} · {payTarget.designTitle}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">Amount (₹)</label>
                      <input
                        type="number"
                        required
                        min={1}
                        value={payAmount}
                        onChange={(e) => setPayAmount(Number(e.target.value))}
                        className="w-full px-3 py-2 text-sm font-mono border border-[#D6D3CD] rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">Method</label>
                      <select
                        value={payMethod}
                        onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                        className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-xl"
                      >
                        <option value="UPI">UPI</option>
                        <option value="Cash">Cash</option>
                        <option value="Card/POS">Card/POS</option>
                        <option value="Razorpay">Razorpay</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">Type</label>
                      <select
                        value={payType}
                        onChange={(e) => setPayType(e.target.value as PaymentType)}
                        className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-xl"
                      >
                        <option value="Advance">Advance</option>
                        <option value="Balance">Balance</option>
                        <option value="Full">Full</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">Reference</label>
                      <input
                        type="text"
                        value={payRef}
                        onChange={(e) => setPayRef(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono border border-[#D6D3CD] rounded-xl"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full h-11 bg-[#111111] text-white rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Save Payment Record
                  </button>
                </form>
              </div>
            )}

            {/* Bottom Sheet: Reschedule */}
            {reschedTarget && (
              <div className="absolute inset-0 z-40 bg-black/50 flex items-end">
                <form
                  onSubmit={handleRescheduleSubmit}
                  className="w-full bg-white rounded-t-3xl p-5 space-y-3.5"
                >
                  <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-semibold">
                      Reschedule {reschedTarget.id}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setReschedTarget(null)}
                      className="p-1 text-[#6E6A63] cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <input
                    type="date"
                    required
                    value={reschedDate}
                    onChange={(e) => setReschedDate(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm font-mono border border-[#D6D3CD] rounded-xl"
                  />
                  <select
                    value={reschedSlot}
                    onChange={(e) => setReschedSlot(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm font-mono bg-white border border-[#D6D3CD] rounded-xl"
                  >
                    {['10:30 AM', '12:30 PM', '03:30 PM', '06:00 PM'].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="w-full h-11 bg-[#111111] text-white rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Update &amp; Notify Customer
                  </button>
                </form>
              </div>
            )}

            {/* Bottom Sheet: Convert Enquiry */}
            {convertTarget && (
              <div className="absolute inset-0 z-40 bg-black/50 flex items-end">
                <form
                  onSubmit={handleConvertSubmit}
                  className="w-full bg-white rounded-t-3xl p-5 space-y-3 max-h-[88%] overflow-y-auto"
                >
                  <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-semibold">
                      Convert {convertTarget.id}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setConvertTarget(null)}
                      className="p-1 text-[#6E6A63] cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <select
                    value={convDesignId}
                    onChange={(e) => setConvDesignId(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#D6D3CD] rounded-xl"
                  >
                    {state.designs.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title} (₹{d.basePrice})
                      </option>
                    ))}
                  </select>
                  <select
                    value={convArtistId}
                    onChange={(e) => setConvArtistId(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#D6D3CD] rounded-xl"
                  >
                    {state.artists.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={convPlacement}
                      onChange={(e) => setConvPlacement(e.target.value as BodyPlacement)}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#D6D3CD] rounded-xl"
                    >
                      {PLACEMENTS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                    <select
                      value={convSize}
                      onChange={(e) => setConvSize(e.target.value as TattooSize)}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#D6D3CD] rounded-xl"
                    >
                      {(['Small', 'Medium', 'Large'] as TattooSize[]).map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={convDate}
                      onChange={(e) => setConvDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono border border-[#D6D3CD] rounded-xl"
                    />
                    <select
                      value={convSlot}
                      onChange={(e) => setConvSlot(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#D6D3CD] rounded-xl"
                    >
                      {['10:30 AM', '12:30 PM', '03:30 PM', '06:00 PM'].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full h-11 bg-[#111111] text-white rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Create Confirmed Booking
                  </button>
                </form>
              </div>
            )}

            {/* Bottom Sheet: Add New Design with Image Attachment */}
            {addDesignSheetOpen && (
              <div className="absolute inset-0 z-40 bg-black/50 flex items-end">
                <form
                  onSubmit={handleSaveMobileDesign}
                  className="w-full bg-white rounded-t-3xl p-5 space-y-3 max-h-[88%] overflow-y-auto"
                >
                  <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-semibold">
                      Add New Design
                    </h3>
                    <button
                      type="button"
                      onClick={() => setAddDesignSheetOpen(false)}
                      className="p-1 text-[#6E6A63] cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="bg-[#FAF9F7] border border-[#E5E2DC] rounded-2xl p-3 flex items-center gap-3">
                    <div className="w-16 h-16 bg-white border border-[#E5E2DC] rounded-xl flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                      <TattooIllustration
                        artworkKey={dArtwork}
                        customImageUrl={dCustomImageUrl}
                        inkPalette={dInkPalette}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <label className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold bg-[#111111] text-white rounded-lg cursor-pointer">
                          <Upload className="w-3 h-3" />
                          <span>{dCustomImageUrl ? 'Replace' : 'Attach Image'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleMobileDesignAttach}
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
                            className="inline-flex items-center gap-1 px-2 py-1.5 text-[11px] text-[#991B1B] border border-[#D6D3CD] rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Clear</span>
                          </button>
                        )}
                      </div>
                      <p className="text-[10px] text-[#6E6A63] truncate">
                        {dImageFileName || 'Upload PNG, JPG, or SVG design'}
                      </p>
                    </div>
                  </div>

                  <input
                    type="text"
                    required
                    value={dTitle}
                    onChange={(e) => setDTitle(e.target.value)}
                    placeholder="Design title"
                    className="w-full px-3 py-2 text-xs border border-[#D6D3CD] rounded-xl"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={dCategory}
                      onChange={(e) => setDCategory(e.target.value as CategoryName)}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#D6D3CD] rounded-xl"
                    >
                      <option value="Minimal">Minimal</option>
                      <option value="Floral">Floral</option>
                      <option value="Geometric">Geometric</option>
                      <option value="Traditional">Traditional</option>
                      <option value="Realistic">Realistic</option>
                    </select>
                    <select
                      value={dInkPalette}
                      onChange={(e) =>
                        setDInkPalette(e.target.value as NonNullable<TattooDesign['inkPalette']>)
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-[#D6D3CD] rounded-xl"
                    >
                      <option value="Full Color">Full Color</option>
                      <option value="Watercolor">Watercolor</option>
                      <option value="Black & Grey">Black &amp; White</option>
                      <option value="Black & Gold">Black &amp; Gold</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">Base Price (₹)</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        required
                        value={dPrice}
                        onChange={(e) => setDPrice(e.target.value.replace(/[^\d]/g, ''))}
                        placeholder="e.g. 2500"
                        className="w-full px-3 py-2 text-xs font-mono border border-[#D6D3CD] rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">Minutes</label>
                      <input
                        type="number"
                        required
                        value={dMinutes}
                        onChange={(e) => setDMinutes(Number(e.target.value))}
                        placeholder="Minutes"
                        className="w-full px-3 py-2 text-xs font-mono border border-[#D6D3CD] rounded-xl"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold mb-1">
                      Lead Artist
                    </label>
                    <select
                      value={dArtistId}
                      onChange={(e) => setDArtistId(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#D6D3CD] rounded-xl"
                    >
                      {state.artists.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} ({a.specialties.join(', ')})
                        </option>
                      ))}
                    </select>
                  </div>

                  <textarea
                    rows={2}
                    value={dDesc}
                    onChange={(e) => setDDesc(e.target.value)}
                    placeholder="Short style description..."
                    className="w-full px-3 py-2 text-xs border border-[#D6D3CD] rounded-xl"
                  />

                  <button
                    type="submit"
                    className="w-full h-11 bg-[#111111] text-white rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Save to Design Catalogue
                  </button>
                </form>
              </div>
            )}

            {/* Bottom Sheet: Add New Artist */}
            {addArtistSheetOpen && (
              <div className="absolute inset-0 z-40 bg-black/50 flex items-end">
                <form
                  onSubmit={handleSaveMobileArtist}
                  className="w-full bg-white rounded-t-3xl p-5 space-y-3 max-h-[88%] overflow-y-auto"
                >
                  <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-semibold">Add New Artist</h3>
                    <button
                      type="button"
                      onClick={() => setAddArtistSheetOpen(false)}
                      className="p-1 text-[#6E6A63] cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <input
                    type="text"
                    required
                    value={aName}
                    onChange={(e) => setAName(e.target.value)}
                    placeholder="Artist Name"
                    className="w-full px-3 py-2 text-xs border border-[#D6D3CD] rounded-xl"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={aRoleTitle}
                      onChange={(e) => setARoleTitle(e.target.value)}
                      placeholder="Role / Title"
                      className="w-full px-3 py-2 text-xs border border-[#D6D3CD] rounded-xl"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      value={aExperience}
                      onChange={(e) => setAExperience(e.target.value.replace(/[^\d]/g, ''))}
                      placeholder="Experience (yrs)"
                      className="w-full px-3 py-2 text-xs font-mono border border-[#D6D3CD] rounded-xl"
                    />
                  </div>

                  <input
                    type="text"
                    value={aWorkingHours}
                    onChange={(e) => setAWorkingHours(e.target.value)}
                    placeholder="Working Hours"
                    className="w-full px-3 py-2 text-xs border border-[#D6D3CD] rounded-xl"
                  />

                  <div>
                    <p className="text-[11px] font-semibold text-[#44403C] mb-1.5">
                      Specialties
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        ['Minimal', 'Floral', 'Geometric', 'Traditional', 'Realistic'] as CategoryName[]
                      ).map((cat) => {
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
                      })}
                    </div>
                  </div>

                  <textarea
                    rows={2}
                    value={aBio}
                    onChange={(e) => setABio(e.target.value)}
                    placeholder="Short artist bio..."
                    className="w-full px-3 py-2 text-xs border border-[#D6D3CD] rounded-xl"
                  />

                  <button
                    type="submit"
                    className="w-full h-11 ink-gradient-bar text-white rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Save Artist
                  </button>
                </form>
              </div>
            )}

    </div>
  );
};

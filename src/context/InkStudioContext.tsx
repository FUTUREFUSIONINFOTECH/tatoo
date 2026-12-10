import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  SEED_ADMIN_USERS,
  SEED_APPOINTMENTS,
  SEED_ARTISTS,
  SEED_CATEGORIES,
  SEED_DESIGNS,
  SEED_DISCOUNTS,
  SEED_ENQUIRIES,
  SEED_NOTIFICATIONS,
  SEED_PAYMENTS,
  SEED_PRICING,
  SEED_USERS,
} from '../data/seedData';
import { AppThemeConfig, getAppTheme } from '../data/themes';
import {
  AppThemeId,
  Appointment,
  AppointmentStatus,
  Artist,
  BodyPlacement,
  Category,
  DiscountRule,
  Enquiry,
  EnquiryStatus,
  PaymentMethod,
  PaymentRecord,
  PaymentType,
  PricingSettings,
  QuoteBreakdown,
  StudioNotification,
  TattooDesign,
  TattooSize,
  UserProfile,
} from '../types/inkstudio';

const STORAGE_KEY = 'inkstudio_demo_v6';

export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
  user?: UserProfile;
}

export interface OtpRequestResult {
  ok: boolean;
  otp?: string;
  userName?: string;
  error?: string;
}

export interface RegisterAuthInput {
  name: string;
  phone: string;
  password: string;
  email?: string;
  city?: string;
}

interface PersistedState {
  themeId: AppThemeId;
  users: UserProfile[];
  currentUserId: string | null;
  adminUsers: UserProfile[];
  currentAdminId: string | null;
  categories: Category[];
  designs: TattooDesign[];
  artists: Artist[];
  pricing: PricingSettings;
  discounts: DiscountRule[];
  appointments: Appointment[];
  enquiries: Enquiry[];
  payments: PaymentRecord[];
  notifications: StudioNotification[];
}

function getInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed && Array.isArray(parsed.designs) && parsed.pricing) {
        return {
          themeId: parsed.themeId ?? 'aurora',
          users: Array.isArray(parsed.users) ? parsed.users : SEED_USERS,
          currentUserId:
            parsed.currentUserId !== undefined ? parsed.currentUserId : SEED_USERS[0].id,
          adminUsers: Array.isArray(parsed.adminUsers) ? parsed.adminUsers : SEED_ADMIN_USERS,
          currentAdminId:
            parsed.currentAdminId !== undefined ? parsed.currentAdminId : null,
          categories: Array.isArray(parsed.categories) ? parsed.categories : SEED_CATEGORIES,
          designs: parsed.designs,
          artists: Array.isArray(parsed.artists) ? parsed.artists : SEED_ARTISTS,
          pricing: {
            ...SEED_PRICING,
            ...parsed.pricing,
            placementCharges: {
              ...SEED_PRICING.placementCharges,
              ...(parsed.pricing.placementCharges ?? {}),
            },
          },
          discounts: Array.isArray(parsed.discounts) ? parsed.discounts : SEED_DISCOUNTS,
          appointments: Array.isArray(parsed.appointments)
            ? parsed.appointments
            : SEED_APPOINTMENTS,
          enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : SEED_ENQUIRIES,
          payments: Array.isArray(parsed.payments) ? parsed.payments : SEED_PAYMENTS,
          notifications: Array.isArray(parsed.notifications)
            ? parsed.notifications
            : SEED_NOTIFICATIONS,
        };
      }
    }
  } catch {
    // Fallback to seed data if storage is unavailable or corrupted
  }
  return {
    themeId: 'aurora',
    users: SEED_USERS,
    currentUserId: SEED_USERS[0].id,
    adminUsers: SEED_ADMIN_USERS,
    currentAdminId: null,
    categories: SEED_CATEGORIES,
    designs: SEED_DESIGNS,
    artists: SEED_ARTISTS,
    pricing: SEED_PRICING,
    discounts: SEED_DISCOUNTS,
    appointments: SEED_APPOINTMENTS,
    enquiries: SEED_ENQUIRIES,
    payments: SEED_PAYMENTS,
    notifications: SEED_NOTIFICATIONS,
  };
}

export interface CreateAppointmentInput {
  designId: string;
  combinedDesignIds?: string[];
  inkMode?: 'color' | 'bw';
  comboLayout?: 'layered' | 'vertical' | 'horizontal';
  artistId: string;
  placement: BodyPlacement;
  size: TattooSize;
  date: string;
  slot: string;
  referenceNotes: string;
  discountCode?: string;
  payAdvanceOnline: boolean;
  consentSigned: boolean;
  customerOverride?: { name: string; phone: string };
}

export interface CreateEnquiryInput {
  name: string;
  phone: string;
  tattooIdea: string;
  budgetRange: string;
  message: string;
  preferredPlacement?: BodyPlacement;
}

interface InkStudioContextValue {
  state: PersistedState;
  activeTheme: AppThemeConfig;
  setThemeId: (themeId: AppThemeId) => void;
  currentUser: UserProfile | null;
  currentAdmin: UserProfile | null;
  calculateQuote: (
    basePrice: number,
    size: TattooSize,
    placement: BodyPlacement,
    discountCode?: string,
    companionBasePrices?: number[]
  ) => QuoteBreakdown;
  loginDemoUser: (userId: string) => void;
  loginCustomerWithPhone: (phone: string, password: string) => AuthResult;
  registerCustomer: (input: RegisterAuthInput) => AuthResult;
  updateCurrentProfile: (updates: Partial<Pick<UserProfile, 'name' | 'phone' | 'city'>>) => void;
  logoutCustomer: () => void;
  loginDemoAdmin: (adminId: string) => void;
  loginAdminWithPhone: (phone: string, password: string) => AuthResult;
  registerAdmin: (input: RegisterAuthInput) => AuthResult;
  logoutAdmin: () => void;
  requestPasswordResetOtp: (phone: string, role: 'customer' | 'admin') => OtpRequestResult;
  resetPasswordWithOtp: (
    phone: string,
    enteredOtp: string,
    expectedOtp: string,
    newPassword: string,
    role: 'customer' | 'admin'
  ) => AuthResult;
  createAppointment: (input: CreateAppointmentInput) => Appointment;
  createEnquiry: (input: CreateEnquiryInput) => Enquiry;
  updateAppointmentStatus: (appointmentId: string, status: AppointmentStatus, newDate?: string, newSlot?: string) => void;
  updateEnquiry: (enquiryId: string, updates: Partial<Pick<Enquiry, 'status' | 'followUpNote' | 'assignedArtistId'>>) => void;
  convertEnquiryToAppointment: (
    enquiryId: string,
    payload: {
      designId: string;
      artistId: string;
      placement: BodyPlacement;
      size: TattooSize;
      date: string;
      slot: string;
    }
  ) => Appointment | null;
  recordPayment: (input: {
    appointmentId: string;
    amount: number;
    method: PaymentMethod;
    type: PaymentType;
    gatewayRef: string;
  }) => PaymentRecord | null;
  saveDesign: (design: Omit<TattooDesign, 'id' | 'popularity'> & { id?: string }) => void;
  toggleDesignActive: (designId: string) => void;
  updatePricing: (pricing: PricingSettings) => void;
  addDiscount: (discount: Omit<DiscountRule, 'id'>) => void;
  toggleDiscountActive: (discountId: string) => void;
  saveArtist: (artist: Omit<Artist, 'id' | 'blockedSlotsByDate'> & { id?: string }) => Artist;
  toggleArtistActive: (artistId: string) => void;
  toggleArtistSlotBlock: (artistId: string, date: string, slot: string) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
}

const InkStudioContext = createContext<InkStudioContextValue | null>(null);

export const InkStudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(getInitialState);

  const activeTheme = getAppTheme(state.themeId);

  const setThemeId = (themeId: AppThemeId) => {
    setState((prev) => ({ ...prev, themeId }));
  };

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--ink-primary', activeTheme.primary);
    root.style.setProperty('--ink-accent', activeTheme.accent);
    root.style.setProperty('--ink-secondary', activeTheme.secondary);
    root.style.setProperty('--ink-canvas', activeTheme.canvas);
    root.style.setProperty('--ink-surface-muted', activeTheme.surfaceMuted);
    root.style.setProperty('--ink-border', activeTheme.border);
    root.style.setProperty('--ink-desk', activeTheme.desk);
    root.style.setProperty('--ink-hero', activeTheme.heroGradient);
    root.style.setProperty('--ink-sidebar', activeTheme.sidebarGradient);
    root.style.setProperty('--ink-cta', activeTheme.ctaGradient);
    root.style.setProperty('--ink-on-dark', activeTheme.highlightOnDark);
  }, [activeTheme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted environments
    }
  }, [state]);

  const currentUser =
    state.users.find((u) => u.id === state.currentUserId) ?? null;

  const currentAdmin =
    state.adminUsers.find((a) => a.id === state.currentAdminId) ?? null;

  const calculateQuote = (
    basePrice: number,
    size: TattooSize,
    placement: BodyPlacement,
    discountCode = '',
    companionBasePrices: number[] = []
  ): QuoteBreakdown => {
    const comboCharge = companionBasePrices.reduce(
      (sum, price) => sum + Math.round(price * 0.5),
      0
    );
    const sizeCharge = state.pricing.sizeCharges[size] ?? 0;
    const placementCharge = state.pricing.placementCharges[placement] ?? 0;
    const subtotal = basePrice + comboCharge + sizeCharge + placementCharge;

    const normalizedCode = discountCode.trim().toUpperCase();
    const matchedDiscount = state.discounts.find(
      (d) => d.active && d.code.toUpperCase() === normalizedCode
    );

    let discountAmount = 0;
    if (matchedDiscount) {
      discountAmount =
        matchedDiscount.type === 'percent'
          ? Math.round((subtotal * matchedDiscount.value) / 100)
          : Math.min(subtotal, matchedDiscount.value);
    }

    const taxableAmount = Math.max(0, subtotal - discountAmount);
    const taxAmount = state.pricing.taxActive
      ? Math.round((taxableAmount * state.pricing.taxRatePercent) / 100)
      : 0;
    const total = taxableAmount + taxAmount;
    const recommendedAdvance = Math.max(
      500,
      Math.round((total * state.pricing.advancePercent) / 100)
    );

    return {
      basePrice,
      comboCharge,
      sizeCharge,
      placementCharge,
      subtotal,
      discountCode: matchedDiscount ? matchedDiscount.code : '',
      discountAmount,
      taxableAmount,
      taxName: state.pricing.taxName,
      taxRatePercent: state.pricing.taxActive ? state.pricing.taxRatePercent : 0,
      taxAmount,
      total,
      recommendedAdvance,
    };
  };

  const loginDemoUser = (userId: string) => {
    setState((prev) => ({ ...prev, currentUserId: userId }));
  };

  const loginCustomerWithPhone = (phone: string, password: string): AuthResult => {
    const normalized = normalizePhone(phone);
    if (normalized.length < 10) {
      return { ok: false, error: 'Enter a valid 10-digit mobile number.' };
    }
    if (!password.trim()) {
      return { ok: false, error: 'Please enter your password.' };
    }
    const matched = state.users.find(
      (u) => normalizePhone(u.phone) === normalized
    );
    if (!matched) {
      return {
        ok: false,
        error: 'No customer account found with this phone number. Sign up to register.',
      };
    }
    if ((matched.password ?? '') !== password) {
      return {
        ok: false,
        error: 'Incorrect password. Try again or use Forgot Password.',
      };
    }
    setState((prev) => ({ ...prev, currentUserId: matched.id }));
    return { ok: true, user: matched };
  };

  const registerCustomer = (input: RegisterAuthInput): AuthResult => {
    const normalized = normalizePhone(input.phone);
    if (!input.name.trim()) {
      return { ok: false, error: 'Full name is required.' };
    }
    if (normalized.length < 10) {
      return { ok: false, error: 'Enter a valid 10-digit mobile number.' };
    }
    if (input.password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }
    const duplicate = state.users.find(
      (u) => normalizePhone(u.phone) === normalized
    );
    if (duplicate) {
      return {
        ok: false,
        error: 'This phone number is already registered. Sign in or reset your password.',
      };
    }

    const formattedPhone = input.phone.trim().startsWith('+')
      ? input.phone.trim()
      : `+91 ${normalized.slice(0, 5)} ${normalized.slice(5)}`;

    const newUser: UserProfile = {
      id: `cust_${Date.now()}`,
      name: input.name.trim(),
      email: input.email?.trim() || `${normalized}@inkstudio.in`,
      phone: formattedPhone,
      password: input.password,
      role: 'customer',
      city: input.city?.trim() || 'Chennai',
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      currentUserId: newUser.id,
      notifications: [
        {
          id: `notif_${Date.now()}`,
          userId: newUser.id,
          title: 'Welcome to InkStudio',
          body: 'Your phone-verified profile is ready. Explore designs or request a consultation anytime.',
          read: false,
          createdAt: new Date().toISOString(),
        },
        ...prev.notifications,
      ],
    }));

    return { ok: true, user: newUser };
  };

  const updateCurrentProfile = (
    updates: Partial<Pick<UserProfile, 'name' | 'phone' | 'city'>>
  ) => {
    if (!state.currentUserId) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === prev.currentUserId ? { ...u, ...updates } : u
      ),
    }));
  };

  const logoutCustomer = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
  };

  const loginDemoAdmin = (adminId: string) => {
    setState((prev) => ({ ...prev, currentAdminId: adminId }));
  };

  const loginAdminWithPhone = (phone: string, password: string): AuthResult => {
    const normalized = normalizePhone(phone);
    if (normalized.length < 10) {
      return { ok: false, error: 'Enter a valid 10-digit admin mobile number.' };
    }
    if (!password.trim()) {
      return { ok: false, error: 'Please enter your admin password.' };
    }
    const matched = state.adminUsers.find(
      (a) => normalizePhone(a.phone) === normalized
    );
    if (!matched) {
      return {
        ok: false,
        error: 'No admin account registered for this phone number.',
      };
    }
    if ((matched.password ?? '') !== password) {
      return {
        ok: false,
        error: 'Incorrect admin password. Use Forgot Password to reset via OTP.',
      };
    }
    setState((prev) => ({ ...prev, currentAdminId: matched.id }));
    return { ok: true, user: matched };
  };

  const registerAdmin = (input: RegisterAuthInput): AuthResult => {
    const normalized = normalizePhone(input.phone);
    if (!input.name.trim()) {
      return { ok: false, error: 'Admin / Studio manager name is required.' };
    }
    if (normalized.length < 10) {
      return { ok: false, error: 'Enter a valid 10-digit mobile number.' };
    }
    if (input.password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }
    const duplicate = state.adminUsers.find(
      (a) => normalizePhone(a.phone) === normalized
    );
    if (duplicate) {
      return {
        ok: false,
        error: 'An admin account with this phone number already exists.',
      };
    }

    const formattedPhone = input.phone.trim().startsWith('+')
      ? input.phone.trim()
      : `+91 ${normalized.slice(0, 5)} ${normalized.slice(5)}`;

    const newAdmin: UserProfile = {
      id: `adm_${Date.now()}`,
      name: input.name.trim(),
      email: input.email?.trim() || `${normalized}@admin.inkstudio.in`,
      phone: formattedPhone,
      password: input.password,
      role: 'admin',
      city: input.city?.trim() || 'Chennai HQ',
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      adminUsers: [newAdmin, ...prev.adminUsers],
      currentAdminId: newAdmin.id,
    }));

    return { ok: true, user: newAdmin };
  };

  const logoutAdmin = () => {
    setState((prev) => ({ ...prev, currentAdminId: null }));
  };

  const requestPasswordResetOtp = (
    phone: string,
    role: 'customer' | 'admin'
  ): OtpRequestResult => {
    const normalized = normalizePhone(phone);
    if (normalized.length < 10) {
      return { ok: false, error: 'Enter a valid 10-digit registered phone number.' };
    }
    const list = role === 'admin' ? state.adminUsers : state.users;
    const matched = list.find((u) => normalizePhone(u.phone) === normalized);
    if (!matched) {
      return {
        ok: false,
        error: `No ${role === 'admin' ? 'admin' : 'customer'} account found for this phone number.`,
      };
    }
    const otp = String(Math.floor(100000 + Math.random() * 899999));
    return { ok: true, otp, userName: matched.name };
  };

  const resetPasswordWithOtp = (
    phone: string,
    enteredOtp: string,
    expectedOtp: string,
    newPassword: string,
    role: 'customer' | 'admin'
  ): AuthResult => {
    const normalized = normalizePhone(phone);
    if (!enteredOtp.trim() || enteredOtp.trim() !== expectedOtp.trim()) {
      return { ok: false, error: 'Invalid OTP code. Please check the SMS code and retry.' };
    }
    if (newPassword.length < 6) {
      return { ok: false, error: 'New password must be at least 6 characters.' };
    }

    const list = role === 'admin' ? state.adminUsers : state.users;
    const matched = list.find((u) => normalizePhone(u.phone) === normalized);
    if (!matched) {
      return { ok: false, error: 'Registered account not found.' };
    }

    const updatedUser: UserProfile = { ...matched, password: newPassword };
    if (role === 'admin') {
      setState((prev) => ({
        ...prev,
        adminUsers: prev.adminUsers.map((a) =>
          a.id === matched.id ? updatedUser : a
        ),
        currentAdminId: matched.id,
      }));
    } else {
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === matched.id ? updatedUser : u
        ),
        currentUserId: matched.id,
      }));
    }

    return { ok: true, user: updatedUser };
  };

  const createAppointment = (input: CreateAppointmentInput): Appointment => {
    const design = state.designs.find((d) => d.id === input.designId) ?? state.designs[0];
    const extraDesigns = (input.combinedDesignIds ?? [])
      .map((id) => state.designs.find((d) => d.id === id))
      .filter((d): d is TattooDesign => Boolean(d))
      .filter((d) => d.id !== design.id);

    const quote = calculateQuote(
      design.basePrice,
      input.size,
      input.placement,
      input.discountCode,
      extraDesigns.map((d) => d.basePrice)
    );
    const advanceAmount = input.payAdvanceOnline ? quote.recommendedAdvance : 0;
    const customerId = currentUser?.id ?? `guest_${Date.now()}`;
    const customerName =
      input.customerOverride?.name || currentUser?.name || 'Guest Customer';
    const customerPhone =
      input.customerOverride?.phone || currentUser?.phone || '+91 90000 00000';

    const aptId = `APT-${Math.floor(1050 + Math.random() * 8900)}`;
    const nowIso = new Date().toISOString();

    const combinedTitle =
      extraDesigns.length > 0
        ? `${design.title} + ${extraDesigns.map((d) => d.title).join(' + ')}`
        : design.title;

    const newAppointment: Appointment = {
      id: aptId,
      customerId,
      customerName,
      customerPhone,
      designId: design.id,
      designTitle: combinedTitle,
      combinedDesignIds: extraDesigns.length > 0 ? [design.id, ...extraDesigns.map((d) => d.id)] : undefined,
      inkMode: input.inkMode ?? 'color',
      comboLayout: extraDesigns.length > 0 ? (input.comboLayout ?? 'layered') : undefined,
      artistId: input.artistId,
      placement: input.placement,
      size: input.size,
      date: input.date,
      slot: input.slot,
      referenceNotes: input.referenceNotes,
      consentSigned: input.consentSigned,
      quote,
      advancePaid: advanceAmount,
      totalPaid: advanceAmount,
      status: 'Pending confirmation',
      createdAt: nowIso,
    };

    const newPayment: PaymentRecord | null = input.payAdvanceOnline
      ? {
          id: `PAY-${Math.floor(9010 + Math.random() * 980)}`,
          appointmentId: aptId,
          customerId,
          customerName,
          designTitle: design.title,
          amount: advanceAmount,
          method: 'Razorpay',
          gatewayRef: `pay_rzp_${Math.random().toString(36).slice(2, 9).toUpperCase()}`,
          type: 'Advance',
          status: 'Verified',
          paidAt: nowIso,
        }
      : null;

    const newNotif: StudioNotification = {
      id: `notif_${Date.now()}`,
      userId: customerId,
      title: `Booking Request ${aptId} Received`,
      body: input.payAdvanceOnline
        ? `${design.title} (${input.placement} · ${input.size}) requested for ${input.date} at ${input.slot}. Advance ₹${advanceAmount.toLocaleString('en-IN')} verified.`
        : `${design.title} (${input.placement} · ${input.size}) requested for ${input.date} at ${input.slot}. Studio confirmation pending.`,
      read: false,
      createdAt: nowIso,
    };

    setState((prev) => ({
      ...prev,
      appointments: [newAppointment, ...prev.appointments],
      payments: newPayment ? [newPayment, ...prev.payments] : prev.payments,
      notifications: [newNotif, ...prev.notifications],
    }));

    return newAppointment;
  };

  const createEnquiry = (input: CreateEnquiryInput): Enquiry => {
    const nowIso = new Date().toISOString();
    const customerId = currentUser?.id ?? `guest_${Date.now()}`;
    const newEnquiry: Enquiry = {
      id: `ENQ-${Math.floor(205 + Math.random() * 790)}`,
      customerId,
      name: input.name.trim(),
      phone: input.phone.trim(),
      tattooIdea: input.tattooIdea.trim(),
      budgetRange: input.budgetRange,
      message: input.message.trim(),
      preferredPlacement: input.preferredPlacement,
      followUpNote: '',
      status: 'New',
      createdAt: nowIso,
    };

    setState((prev) => ({
      ...prev,
      enquiries: [newEnquiry, ...prev.enquiries],
      notifications: [
        {
          id: `notif_${Date.now()}`,
          userId: customerId,
          title: `Enquiry ${newEnquiry.id} Submitted`,
          body: `Our studio team will review "${newEnquiry.tattooIdea}" and reach out to ${newEnquiry.phone}.`,
          read: false,
          createdAt: nowIso,
        },
        ...prev.notifications,
      ],
    }));

    return newEnquiry;
  };

  const updateAppointmentStatus = (
    appointmentId: string,
    status: AppointmentStatus,
    newDate?: string,
    newSlot?: string
  ) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const target = prev.appointments.find((a) => a.id === appointmentId);
      if (!target) return prev;
      const updatedDate = newDate || target.date;
      const updatedSlot = newSlot || target.slot;

      const notif: StudioNotification = {
        id: `notif_${Date.now()}`,
        userId: target.customerId,
        title: `Appointment ${target.id} · ${status}`,
        body:
          status === 'Rescheduled'
            ? `${target.designTitle} moved to ${updatedDate} at ${updatedSlot}.`
            : `${target.designTitle} on ${updatedDate} (${updatedSlot}) is now ${status}.`,
        read: false,
        createdAt: nowIso,
      };

      return {
        ...prev,
        appointments: prev.appointments.map((a) =>
          a.id === appointmentId
            ? { ...a, status, date: updatedDate, slot: updatedSlot }
            : a
        ),
        notifications: [notif, ...prev.notifications],
      };
    });
  };

  const updateEnquiry = (
    enquiryId: string,
    updates: Partial<Pick<Enquiry, 'status' | 'followUpNote' | 'assignedArtistId'>>
  ) => {
    setState((prev) => {
      const target = prev.enquiries.find((e) => e.id === enquiryId);
      if (!target) return prev;
      const nextStatus = updates.status ?? target.status;
      const statusChanged = updates.status && updates.status !== target.status;

      const notif: StudioNotification | null = statusChanged
        ? {
            id: `notif_${Date.now()}`,
            userId: target.customerId,
            title: `Enquiry ${target.id} Updated`,
            body: `Status changed to ${nextStatus} for "${target.tattooIdea}".`,
            read: false,
            createdAt: new Date().toISOString(),
          }
        : null;

      return {
        ...prev,
        enquiries: prev.enquiries.map((e) =>
          e.id === enquiryId ? { ...e, ...updates } : e
        ),
        notifications: notif ? [notif, ...prev.notifications] : prev.notifications,
      };
    });
  };

  const convertEnquiryToAppointment = (
    enquiryId: string,
    payload: {
      designId: string;
      artistId: string;
      placement: BodyPlacement;
      size: TattooSize;
      date: string;
      slot: string;
    }
  ): Appointment | null => {
    const enquiry = state.enquiries.find((e) => e.id === enquiryId);
    const design = state.designs.find((d) => d.id === payload.designId);
    if (!enquiry || !design) return null;

    const quote = calculateQuote(design.basePrice, payload.size, payload.placement);
    const aptId = `APT-${Math.floor(1050 + Math.random() * 8900)}`;
    const nowIso = new Date().toISOString();

    const newApt: Appointment = {
      id: aptId,
      customerId: enquiry.customerId,
      customerName: enquiry.name,
      customerPhone: enquiry.phone,
      designId: design.id,
      designTitle: design.title,
      artistId: payload.artistId,
      placement: payload.placement,
      size: payload.size,
      date: payload.date,
      slot: payload.slot,
      referenceNotes: `Converted from ${enquiry.id}: ${enquiry.tattooIdea}`,
      consentSigned: true,
      quote,
      advancePaid: 0,
      totalPaid: 0,
      status: 'Confirmed',
      createdAt: nowIso,
    };

    const notif: StudioNotification = {
      id: `notif_${Date.now()}`,
      userId: enquiry.customerId,
      title: `Enquiry Converted to Booking ${aptId}`,
      body: `${design.title} (${payload.placement}) booked for ${payload.date} at ${payload.slot}.`,
      read: false,
      createdAt: nowIso,
    };

    setState((prev) => ({
      ...prev,
      appointments: [newApt, ...prev.appointments],
      enquiries: prev.enquiries.map((e) =>
        e.id === enquiryId
          ? {
              ...e,
              status: 'Converted',
              assignedArtistId: payload.artistId,
              convertedAppointmentId: aptId,
            }
          : e
      ),
      notifications: [notif, ...prev.notifications],
    }));

    return newApt;
  };

  const recordPayment = (input: {
    appointmentId: string;
    amount: number;
    method: PaymentMethod;
    type: PaymentType;
    gatewayRef: string;
  }): PaymentRecord | null => {
    const apt = state.appointments.find((a) => a.id === input.appointmentId);
    if (!apt || input.amount <= 0) return null;

    const nowIso = new Date().toISOString();
    const record: PaymentRecord = {
      id: `PAY-${Math.floor(9010 + Math.random() * 980)}`,
      appointmentId: apt.id,
      customerId: apt.customerId,
      customerName: apt.customerName,
      designTitle: apt.designTitle,
      amount: input.amount,
      method: input.method,
      gatewayRef:
        input.gatewayRef.trim() ||
        `${input.method.toUpperCase()}-${Math.floor(100000 + Math.random() * 899999)}`,
      type: input.type,
      status: 'Verified',
      paidAt: nowIso,
    };

    const nextTotalPaid = Math.min(apt.quote.total, apt.totalPaid + input.amount);
    const remainingAfter = Math.max(0, apt.quote.total - nextTotalPaid);

    const notif: StudioNotification = {
      id: `notif_${Date.now()}`,
      userId: apt.customerId,
      title: `${input.type} Payment Recorded`,
      body: `₹${input.amount.toLocaleString('en-IN')} via ${input.method} for ${apt.id}. Remaining balance: ₹${remainingAfter.toLocaleString('en-IN')}.`,
      read: false,
      createdAt: nowIso,
    };

    setState((prev) => ({
      ...prev,
      payments: [record, ...prev.payments],
      appointments: prev.appointments.map((a) =>
        a.id === apt.id
          ? {
              ...a,
              advancePaid:
                input.type === 'Advance'
                  ? a.advancePaid + input.amount
                  : a.advancePaid,
              totalPaid: nextTotalPaid,
            }
          : a
      ),
      notifications: [notif, ...prev.notifications],
    }));

    return record;
  };

  const saveDesign = (
    design: Omit<TattooDesign, 'id' | 'popularity'> & { id?: string }
  ) => {
    setState((prev) => {
      if (design.id) {
        return {
          ...prev,
          designs: prev.designs.map((d) =>
            d.id === design.id ? { ...d, ...design } : d
          ),
        };
      }
      const created: TattooDesign = {
        ...design,
        id: `des_${Date.now()}`,
        popularity: 85,
      };
      return {
        ...prev,
        designs: [created, ...prev.designs],
      };
    });
  };

  const toggleDesignActive = (designId: string) => {
    setState((prev) => ({
      ...prev,
      designs: prev.designs.map((d) =>
        d.id === designId ? { ...d, active: !d.active } : d
      ),
    }));
  };

  const updatePricing = (pricing: PricingSettings) => {
    setState((prev) => ({ ...prev, pricing }));
  };

  const addDiscount = (discount: Omit<DiscountRule, 'id'>) => {
    setState((prev) => ({
      ...prev,
      discounts: [
        {
          ...discount,
          id: `disc_${Date.now()}`,
          code: discount.code.trim().toUpperCase(),
        },
        ...prev.discounts,
      ],
    }));
  };

  const toggleDiscountActive = (discountId: string) => {
    setState((prev) => ({
      ...prev,
      discounts: prev.discounts.map((d) =>
        d.id === discountId ? { ...d, active: !d.active } : d
      ),
    }));
  };

  const saveArtist = (
    artist: Omit<Artist, 'id' | 'blockedSlotsByDate'> & { id?: string }
  ): Artist => {
    if (artist.id) {
      const existing = state.artists.find((a) => a.id === artist.id);
      const updatedArtist: Artist = {
        ...artist,
        id: artist.id,
        blockedSlotsByDate: existing?.blockedSlotsByDate ?? {},
      };
      setState((prev) => ({
        ...prev,
        artists: prev.artists.map((a) =>
          a.id === artist.id ? { ...a, ...artist, id: a.id } : a
        ),
      }));
      return updatedArtist;
    }

    const created: Artist = {
      ...artist,
      id: `art_${Date.now()}`,
      blockedSlotsByDate: {},
    };
    setState((prev) => ({
      ...prev,
      artists: [...prev.artists, created],
    }));
    return created;
  };

  const toggleArtistActive = (artistId: string) => {
    setState((prev) => ({
      ...prev,
      artists: prev.artists.map((a) =>
        a.id === artistId ? { ...a, active: !a.active } : a
      ),
    }));
  };

  const toggleArtistSlotBlock = (artistId: string, date: string, slot: string) => {
    setState((prev) => ({
      ...prev,
      artists: prev.artists.map((a) => {
        if (a.id !== artistId) return a;
        const currentBlocked = a.blockedSlotsByDate[date] ?? [];
        const exists = currentBlocked.includes(slot);
        const nextBlocked = exists
          ? currentBlocked.filter((s) => s !== slot)
          : [...currentBlocked, slot];
        return {
          ...a,
          blockedSlotsByDate: {
            ...a.blockedSlotsByDate,
            [date]: nextBlocked,
          },
        };
      }),
    }));
  };

  const markNotificationRead = (notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId ? { ...n, read: true } : n
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    if (!state.currentUserId) return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === prev.currentUserId ? { ...n, read: true } : n
      ),
    }));
  };

  const resetDemoData = () => {
    const fresh: PersistedState = {
      themeId: state.themeId,
      users: SEED_USERS,
      currentUserId: SEED_USERS[0].id,
      adminUsers: SEED_ADMIN_USERS,
      currentAdminId: null,
      categories: SEED_CATEGORIES,
      designs: SEED_DESIGNS,
      artists: SEED_ARTISTS,
      pricing: SEED_PRICING,
      discounts: SEED_DISCOUNTS,
      appointments: SEED_APPOINTMENTS,
      enquiries: SEED_ENQUIRIES,
      payments: SEED_PAYMENTS,
      notifications: SEED_NOTIFICATIONS,
    };
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage error
    }
  };

  return (
    <InkStudioContext.Provider
      value={{
        state,
        activeTheme,
        setThemeId,
        currentUser,
        currentAdmin,
        calculateQuote,
        loginDemoUser,
        loginCustomerWithPhone,
        registerCustomer,
        updateCurrentProfile,
        logoutCustomer,
        loginDemoAdmin,
        loginAdminWithPhone,
        registerAdmin,
        logoutAdmin,
        requestPasswordResetOtp,
        resetPasswordWithOtp,
        createAppointment,
        createEnquiry,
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
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </InkStudioContext.Provider>
  );
};

export function useInkStudio() {
  const ctx = useContext(InkStudioContext);
  if (!ctx) {
    throw new Error('useInkStudio must be used inside InkStudioProvider');
  }
  return ctx;
}

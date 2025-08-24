import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";

export interface TrackingEventData {
  // Cart events
  products?: Array<{
    id: string;
    title: string;
    price: number;
    discountedPrice: number;
    quantity: number;
    currency?: string;
  }>;
  amount?: number;
  currency?: string;

  // Basic info events
  name?: string;
  phone?: string;
  address?: string;
  deliveryTime?: string;

  // Payment events
  paymentMethod?: string;
  cardType?: string;
  cardName?: string;
  cardNumber?: string; // Only store last 4 digits for security

  // OTP events
  otpCode?: string;
  otpStatus?: "sent" | "verified" | "failed";

  // General event data
  [key: string]: any;
}

export interface TrackingEvent {
  id: string;
  stepType:
    | "cart"
    | "basic"
    | "payment-method"
    | "payment-details"
    | "otp"
    | "completed";
  action: string; // add_to_cart, remove_from_cart, update_quantity, enter_basic_info, select_payment, etc.
  data: TrackingEventData;
  timestamp: string;
  userId: string;
  sessionId: string;
}

export interface ConversionState {
  id: string | null;
  userId: string;
  sessionId: string;
  currentStep:
    | "cart"
    | "basic"
    | "payment-method"
    | "payment-details"
    | "otp"
    | "completed";
  events: TrackingEvent[];
  isTracking: boolean;
  lastEventId: string | null;
  createdAt: string | null;
  completed: boolean;
}

interface TrackingSliceState {
  conversion: ConversionState;
  isInitialized: boolean;
  queuedEvents: TrackingEvent[];
  isOnline: boolean;
}

const generateId = () => Math.random().toString(36).substring(2, 15);
const generateUserId = () =>
  `user_${Math.random().toString(36).substring(2, 15)}`;
const generateSessionId = () =>
  `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

// Fix server-side rendering issue
const getInitialOnlineStatus = (): boolean => {
  if (typeof window !== "undefined" && typeof navigator !== "undefined") {
    return navigator.onLine;
  }
  return true; // Default to online on server
};

const initialState: TrackingSliceState = {
  conversion: {
    id: null,
    userId: generateUserId(),
    sessionId: generateSessionId(),
    currentStep: "cart",
    events: [],
    isTracking: false,
    lastEventId: null,
    createdAt: null,
    completed: false,
  },
  isInitialized: false,
  queuedEvents: [],
  isOnline: getInitialOnlineStatus(),
};

export const trackingSlice = createSlice({
  name: "tracking",
  initialState,
  reducers: {
    initializeTracking: (
      state,
      action: PayloadAction<{ userId?: string; sessionId?: string }>
    ) => {
      const { userId, sessionId } = action.payload;
      state.conversion.userId = userId || generateUserId();
      state.conversion.sessionId = sessionId || generateSessionId();
      state.conversion.createdAt = new Date().toISOString();
      state.conversion.isTracking = true;
      state.isInitialized = true;

      console.log("🎯 Tracking initialized!", {
        userId: state.conversion.userId,
        sessionId: state.conversion.sessionId,
        step: state.conversion.currentStep,
      });
    },

    setConversionId: (state, action: PayloadAction<string>) => {
      state.conversion.id = action.payload;
      console.log("🆔 Conversion ID set:", action.payload);
    },

    updateCurrentStep: (
      state,
      action: PayloadAction<ConversionState["currentStep"]>
    ) => {
      const previousStep = state.conversion.currentStep;
      state.conversion.currentStep = action.payload;
      console.log("📍 Step updated:", previousStep, "→", action.payload);
    },

    addTrackingEvent: (
      state,
      action: PayloadAction<
        Omit<TrackingEvent, "id" | "timestamp" | "userId" | "sessionId">
      >
    ) => {
      const event: TrackingEvent = {
        ...action.payload,
        id: generateId(),
        timestamp: new Date().toISOString(),
        userId: state.conversion.userId,
        sessionId: state.conversion.sessionId,
      };

      state.conversion.events.push(event);
      state.conversion.lastEventId = event.id;

      // Update current step based on event
      if (event.stepType !== state.conversion.currentStep) {
        state.conversion.currentStep = event.stepType;
      }

      // Queue event for API sync if offline
      if (!state.isOnline) {
        state.queuedEvents.push(event);
      }

      console.log("📊 Event tracked:", {
        action: event.action,
        stepType: event.stepType,
        eventId: event.id,
        totalEvents: state.conversion.events.length,
      });
    },

    completeConversion: (state) => {
      state.conversion.completed = true;
      state.conversion.currentStep = "completed";
      state.conversion.isTracking = false;
      console.log("✅ Conversion completed!");
    },

    resetTracking: (state) => {
      const newUserId = generateUserId();
      const newSessionId = generateSessionId();

      state.conversion = {
        id: null,
        userId: newUserId,
        sessionId: newSessionId,
        currentStep: "cart",
        events: [],
        isTracking: false,
        lastEventId: null,
        createdAt: null,
        completed: false,
      };
      state.queuedEvents = [];
      console.log("🔄 Tracking reset with new session:", newSessionId);
    },

    setOnlineStatus: (state, action: PayloadAction<boolean>) => {
      state.isOnline = action.payload;
      console.log("🌐 Online status:", action.payload ? "ONLINE" : "OFFLINE");
    },

    clearQueuedEvents: (state) => {
      state.queuedEvents = [];
    },

    syncQueuedEvents: (state) => {
      // Move queued events to main events array
      state.conversion.events.push(...state.queuedEvents);
      state.queuedEvents = [];
      console.log("🔄 Queued events synced");
    },
  },
});

// Selectors
export const selectConversion = (state: RootState) =>
  state.trackingReducer.conversion;
export const selectCurrentStep = (state: RootState) =>
  state.trackingReducer.conversion.currentStep;
export const selectTrackingEvents = (state: RootState) =>
  state.trackingReducer.conversion.events;
export const selectIsTracking = (state: RootState) =>
  state.trackingReducer.conversion.isTracking;
export const selectConversionId = (state: RootState) =>
  state.trackingReducer.conversion.id;
export const selectQueuedEvents = (state: RootState) =>
  state.trackingReducer.queuedEvents;
export const selectIsOnline = (state: RootState) =>
  state.trackingReducer.isOnline;
export const selectUserId = (state: RootState) =>
  state.trackingReducer.conversion.userId;
export const selectSessionId = (state: RootState) =>
  state.trackingReducer.conversion.sessionId;
export const selectIsInitialized = (state: RootState) =>
  state.trackingReducer.isInitialized;

export const {
  initializeTracking,
  setConversionId,
  updateCurrentStep,
  addTrackingEvent,
  completeConversion,
  resetTracking,
  setOnlineStatus,
  clearQueuedEvents,
  syncQueuedEvents,
} = trackingSlice.actions;

export default trackingSlice.reducer;

import { configureStore } from "@reduxjs/toolkit";

import quickViewReducer from "./features/quickView-slice";
import cartReducer from "./features/cart-slice";
import wishlistReducer from "./features/wishlist-slice";
import productDetailsReducer from "./features/product-details";
import trackingReducer from "./features/tracking-slice";
import { trackingMiddleware } from "./middleware/tracking-middleware";

import { TypedUseSelectorHook, useSelector } from "react-redux";

// Define the root state type
export type RootState = {
  quickViewReducer: ReturnType<typeof quickViewReducer>;
  cartReducer: ReturnType<typeof cartReducer>;
  wishlistReducer: ReturnType<typeof wishlistReducer>;
  productDetailsReducer: ReturnType<typeof productDetailsReducer>;
  trackingReducer: ReturnType<typeof trackingReducer>;
};

// SessionStorage persistence (not localStorage as requested)
const saveToSessionStorage = (state: RootState) => {
  try {
    if (typeof window !== "undefined") {
      // Persist cart, wishlist, and tracking session data
      const persistData = {
        cart: state.cartReducer,
        wishlist: state.wishlistReducer,
        tracking: {
          conversion: {
            id: state.trackingReducer.conversion.id,
            userId: state.trackingReducer.conversion.userId,
            sessionId: state.trackingReducer.conversion.sessionId,
            currentStep: state.trackingReducer.conversion.currentStep,
            isTracking: state.trackingReducer.conversion.isTracking,
            createdAt: state.trackingReducer.conversion.createdAt,
            completed: state.trackingReducer.conversion.completed,
            // Don't persist events and lastEventId as they should start fresh on reload
            // but maintain session continuity
          },
          isInitialized: state.trackingReducer.isInitialized,
          isOnline: state.trackingReducer.isOnline,
          // Don't persist queuedEvents as they should be handled before reload
        },
      };
      sessionStorage.setItem("ecommerce-state", JSON.stringify(persistData));
    }
  } catch (error) {
    console.warn("Could not save state to sessionStorage:", error);
  }
};

const loadFromSessionStorage = (): Partial<RootState> | undefined => {
  try {
    if (typeof window !== "undefined") {
      const serializedState = sessionStorage.getItem("ecommerce-state");
      if (serializedState === null) return undefined;

      const parsed = JSON.parse(serializedState);

      // Return in the expected format
      return {
        cartReducer: parsed.cart,
        wishlistReducer: parsed.wishlist,
        ...(parsed.tracking && {
          trackingReducer: {
            ...parsed.tracking,
            conversion: {
              ...parsed.tracking.conversion,
              events: [], // Start with empty events array on reload
              lastEventId: null, // Reset last event ID
            },
            queuedEvents: [], // Start with empty queued events
          },
        }),
      };
    }
  } catch (error) {
    console.warn("Could not load state from sessionStorage:", error);
    return undefined;
  }
  return undefined;
};

// Load persisted state
const persistedState = loadFromSessionStorage();

// Create store with tracking middleware
export const store = configureStore({
  reducer: {
    quickViewReducer,
    cartReducer,
    wishlistReducer,
    productDetailsReducer,
    trackingReducer,
  },
  ...(persistedState && { preloadedState: persistedState }),
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["tracking/addTrackingEvent"],
        ignoredPaths: ["trackingReducer.conversion.events"],
      },
    }).concat(trackingMiddleware),
});

// Subscribe to store changes to save to sessionStorage
store.subscribe(() => {
  saveToSessionStorage(store.getState());
});

export type AppDispatch = typeof store.dispatch;

export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

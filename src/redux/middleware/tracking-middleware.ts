import { Middleware, AnyAction } from "@reduxjs/toolkit";

// Type guards for action types
const isCartAction = (
  action: AnyAction
): action is AnyAction & {
  type: string;
  payload: any;
} => {
  return typeof action.type === "string" && action.type.startsWith("cart/");
};

const isWishlistAction = (
  action: AnyAction
): action is AnyAction & {
  type: string;
  payload: any;
} => {
  return typeof action.type === "string" && action.type.startsWith("wishlist/");
};

// Helper function to get currency context
const getCurrencyContext = async () => {
  try {
    // Get the currency context values from wherever they're stored
    // This is a fallback approach since we can't directly use React hooks in middleware
    const savedCurrency =
      typeof window !== "undefined"
        ? localStorage.getItem("selectedCurrency")
        : null;
    const currencyCode = savedCurrency || "kwd";

    // Try to get exchange rates from the API
    try {
      const response = await fetch(`/api/currency?base=${currencyCode}`);
      const data = await response.json();

      if (response.ok) {
        return {
          currencyCode: currencyCode.toUpperCase(),
          exchangeRates: data.rates,
          convertPrice: (amount: number) => {
            if (currencyCode === "kwd") return amount;
            return data.rates[currencyCode]
              ? amount * data.rates[currencyCode]
              : amount;
          },
        };
      }
    } catch (error) {
      console.warn("Failed to fetch exchange rates for tracking:", error);
    }

    // Fallback to default currency
    return {
      currencyCode: "KWD",
      exchangeRates: {},
      convertPrice: (amount: number) => amount,
    };
  } catch (error) {
    console.warn("Error getting currency context for tracking:", error);
    return {
      currencyCode: "KWD",
      exchangeRates: {},
      convertPrice: (amount: number) => amount,
    };
  }
};

// Helper function to create tracking events
const createCartEvent = (action: string, data: any) => ({
  stepType: "cart" as const,
  action,
  data,
});

// Debounce cart quantity updates
let quantityUpdateTimeout: NodeJS.Timeout | null = null;
const debouncedQuantityUpdates = new Map<string, any>();

export const trackingMiddleware: Middleware =
  (store) => (next) => (action: AnyAction) => {
    // Call next first to update the state
    const result = next(action);

    // Get updated state after action
    const state = store.getState() as any;
    const isTracking = state.trackingReducer?.conversion?.isTracking;

    // Only track if tracking is enabled
    if (!isTracking) {
      return result;
    }

    // Track cart actions
    if (isCartAction(action)) {
      const cartItems = state.cartReducer?.items || [];

      // Calculate total with proper currency conversion
      const processCartTracking = async () => {
        const currencyInfo = await getCurrencyContext();
        const convertedItems = cartItems.map((item: any) => ({
          ...item,
          convertedPrice: currencyInfo.convertPrice(item.price),
          convertedDiscountedPrice: currencyInfo.convertPrice(
            item.discountedPrice
          ),
        }));

        const totalAmount = convertedItems.reduce(
          (total: number, item: any) =>
            total + item.convertedDiscountedPrice * item.quantity,
          0
        );

        let trackingEventData;

        switch (action.type) {
          case "cart/addItemToCart":
            const addedItem = action.payload;
            trackingEventData = createCartEvent("add_to_cart", {
              products: [
                {
                  id: addedItem.id,
                  title: addedItem.title,
                  price: currencyInfo.convertPrice(addedItem.price),
                  discountedPrice: currencyInfo.convertPrice(
                    addedItem.discountedPrice
                  ),
                  quantity: addedItem.quantity,
                  currency: currencyInfo.currencyCode,
                },
              ],
              amount: totalAmount,
              currency: currencyInfo.currencyCode,
            });
            break;

          case "cart/removeItemFromCart":
            trackingEventData = createCartEvent("remove_from_cart", {
              products: convertedItems.map((item: any) => ({
                id: item.id,
                title: item.title,
                price: item.convertedPrice,
                discountedPrice: item.convertedDiscountedPrice,
                quantity: item.quantity,
                currency: currencyInfo.currencyCode,
              })),
              amount: totalAmount,
              currency: currencyInfo.currencyCode,
            });
            break;

          case "cart/updateCartItemQuantity":
            // Debounce quantity updates - only track when user stops clicking
            const itemId = action.payload.id;
            const newQuantity = action.payload.quantity;

            // Store the latest update
            debouncedQuantityUpdates.set(itemId, {
              id: itemId,
              quantity: newQuantity,
              cartItems: convertedItems,
              totalAmount: totalAmount,
              currencyInfo: currencyInfo,
            });

            // Clear existing timeout
            if (quantityUpdateTimeout) {
              clearTimeout(quantityUpdateTimeout);
            }

            // Set new timeout to track after user stops clicking (1.5 seconds)
            quantityUpdateTimeout = setTimeout(() => {
              // Track all pending quantity updates
              debouncedQuantityUpdates.forEach((updateData, id) => {
                const updatedItem = updateData.cartItems.find(
                  (item: any) => item.id === id
                );

                if (updatedItem) {
                  const quantityTrackingEvent = createCartEvent(
                    "update_quantity",
                    {
                      products: [
                        {
                          id: updatedItem.id,
                          title: updatedItem.title,
                          price: updatedItem.convertedPrice,
                          discountedPrice: updatedItem.convertedDiscountedPrice,
                          quantity: updateData.quantity,
                          currency: updateData.currencyInfo.currencyCode,
                        },
                      ],
                      amount: updateData.totalAmount,
                      currency: updateData.currencyInfo.currencyCode,
                    }
                  );

                  // Dispatch tracking event
                  store.dispatch({
                    type: "tracking/addTrackingEvent",
                    payload: quantityTrackingEvent,
                  });

                  // Sync to API
                  const syncQuantityUpdate = async () => {
                    try {
                      const { trackingService } = await import(
                        "@/lib/services/tracking"
                      );

                      const fullEvent = {
                        ...quantityTrackingEvent,
                        id: Math.random().toString(36).substring(2, 15),
                        timestamp: new Date().toISOString(),
                        userId: state.trackingReducer.conversion.userId,
                        sessionId: state.trackingReducer.conversion.sessionId,
                      };

                      await trackingService.trackEvent(fullEvent);
                    } catch (error) {
                      console.error("Failed to sync quantity update:", error);
                    }
                  };

                  syncQuantityUpdate();
                }
              });

              // Clear the map
              debouncedQuantityUpdates.clear();
            }, 1500);

            // Don't track immediately for quantity updates
            return result;

          case "cart/removeAllItemsFromCart":
            trackingEventData = createCartEvent("clear_cart", {
              products: [],
              amount: 0,
              currency: currencyInfo.currencyCode,
            });
            break;
        }

        if (trackingEventData) {
          store.dispatch({
            type: "tracking/addTrackingEvent",
            payload: trackingEventData,
          });

          // Async API call (don't await to avoid blocking)
          const syncToApi = async () => {
            try {
              const { trackingService } = await import(
                "@/lib/services/tracking"
              );

              const trackingEventWithIds = {
                ...trackingEventData,
                id: Math.random().toString(36).substring(2, 15),
                timestamp: new Date().toISOString(),
                userId: state.trackingReducer.conversion.userId,
                sessionId: state.trackingReducer.conversion.sessionId,
              };

              await trackingService.trackEvent(trackingEventWithIds);
            } catch (error) {
              console.error("Failed to sync tracking event to API:", error);
            }
          };

          syncToApi();
        }
      };

      // Execute async cart tracking
      processCartTracking();
    }

    // Track wishlist actions
    if (isWishlistAction(action)) {
      let trackingEventData;

      switch (action.type) {
        case "wishlist/addItemToWishlist":
          trackingEventData = createCartEvent("add_to_cart", {
            products: [
              {
                id: action.payload.id,
                title: action.payload.title,
                price: action.payload.price,
                discountedPrice: action.payload.discountedPrice,
                quantity: action.payload.quantity,
              },
            ],
          });
          break;

        case "wishlist/removeItemFromWishlist":
          trackingEventData = createCartEvent("remove_from_cart", {
            products: [],
          });
          break;
      }

      if (trackingEventData) {
        store.dispatch({
          type: "tracking/addTrackingEvent",
          payload: trackingEventData,
        });

        // Async API call
        const syncToApi = async () => {
          try {
            const { trackingService } = await import("@/lib/services/tracking");

            const trackingEventWithIds = {
              ...trackingEventData,
              id: Math.random().toString(36).substring(2, 15),
              timestamp: new Date().toISOString(),
              userId: state.trackingReducer.conversion.userId,
              sessionId: state.trackingReducer.conversion.sessionId,
            };

            await trackingService.trackEvent(trackingEventWithIds);
          } catch (error) {
            console.error("Failed to sync tracking event to API:", error);
          }
        };

        syncToApi();
      }
    }

    return result;
  };

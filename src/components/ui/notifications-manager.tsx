import React, { useState, useEffect, useCallback, useRef } from "react";
import Notification, { NotificationProps } from "./notification";

interface NotificationItem extends NotificationProps {
  id: string;
  uniqueId: string; // To handle multiple notifications for the same item
  onAction?: (id: string, action: string) => void;
}

// Sound file mapping based on notification type
const SOUND_FILES = {
  basic: "/sounds/notifications/basic.mp3",
  payment: "/sounds/notifications/payment.mp3",
  info: "/sounds/notifications/info.mp3",
  otp: "/sounds/notifications/info.mp3",
  default: "/sounds/notifications/default.mp3",
};

const NotificationsManager = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  // Store audio elements for each sound type
  const [audioElements, setAudioElements] = useState<
    Record<string, HTMLAudioElement | null>
  >({});
  // Keep track of recently shown notifications to prevent duplicates
  const recentNotificationsRef = useRef<Set<string>>(new Set());
  // Track if audio is enabled
  const [audioEnabled, setAudioEnabled] = useState<boolean>(true);
  // Keep track of the currently playing audio element
  const currentlyPlayingRef = useRef<HTMLAudioElement | null>(null);
  // Listen for action handler events from outside
  const [actionHandler, setActionHandler] = useState<
    ((id: string, action: string) => void) | null
  >(null);

  // Create audio elements on client side only
  useEffect(() => {
    if (typeof window === "undefined") return; // Skip on server-side

    // Check if audio is enabled from localStorage
    try {
      const savedAudioEnabled = localStorage.getItem(
        "notificationAudioEnabled"
      );
      if (savedAudioEnabled !== null) {
        setAudioEnabled(savedAudioEnabled === "true");
      }
    } catch (e) {
      console.warn("Could not access localStorage for audio preferences", e);
    }

    // Function to create audio element
    const createAudioElement = (
      soundPath: string,
      fallbackPath: string
    ): HTMLAudioElement | null => {
      try {
        const audio = new Audio(soundPath);

        // Handle errors
        audio.addEventListener("error", (e) => {
          console.warn(`Error loading sound ${soundPath}`, e);

          // Try fallback if different
          if (fallbackPath && fallbackPath !== soundPath) {
            try {
              const fallbackAudio = new Audio(fallbackPath);
              return fallbackAudio;
            } catch (fallbackErr) {
              console.error(
                `Failed to load fallback sound ${fallbackPath}`,
                fallbackErr
              );
            }
          }
        });

        audio.load();
        return audio;
      } catch (err) {
        console.warn(`Could not create audio element for ${soundPath}`, err);
        return null;
      }
    };

    const audioMap: Record<string, HTMLAudioElement | null> = {};

    // Create audio elements for each sound type
    audioMap["basic"] = createAudioElement(
      SOUND_FILES.basic,
      SOUND_FILES.default
    );
    audioMap["payment-details"] = createAudioElement(
      SOUND_FILES.payment,
      SOUND_FILES.default
    );
    audioMap["info"] = createAudioElement(
      SOUND_FILES.info,
      SOUND_FILES.default
    );
    audioMap["otp"] = createAudioElement(SOUND_FILES.otp, SOUND_FILES.default);
    audioMap["default"] = createAudioElement(
      SOUND_FILES.default,
      SOUND_FILES.info
    );

    setAudioElements(audioMap);

    // Cleanup function
    return () => {
      // Stop all sounds and clean up
      stopAllSounds();

      Object.values(audioMap).forEach((audio) => {
        if (audio) {
          audio.pause();
          audio.src = "";
        }
      });
    };
  }, []);

  // Toggle audio on/off
  const toggleAudio = useCallback(() => {
    const newValue = !audioEnabled;
    setAudioEnabled(newValue);

    // If turning off, stop any playing sounds
    if (!newValue) {
      stopAllSounds();
    }

    // Save preference
    try {
      localStorage.setItem("notificationAudioEnabled", String(newValue));
    } catch (e) {
      console.warn("Could not save audio preference to localStorage", e);
    }
  }, [audioEnabled]);

  // Function to stop all currently playing sounds
  const stopAllSounds = useCallback(() => {
    if (currentlyPlayingRef.current) {
      try {
        currentlyPlayingRef.current.pause();
        currentlyPlayingRef.current.currentTime = 0;
      } catch (err) {
        console.warn("Error stopping audio:", err);
      }
      currentlyPlayingRef.current = null;
    }
  }, []);

  const playNotificationSound = useCallback(
    (type: string = "default", customSoundPath?: string) => {
      if (!audioEnabled) return;

      // First, stop any currently playing sound
      stopAllSounds();

      let audioToPlay: HTMLAudioElement | null = null;

      // Check if a custom sound path is provided
      if (customSoundPath && typeof customSoundPath === "string") {
        try {
          audioToPlay = new Audio(customSoundPath);
        } catch (e) {
          console.warn(`Failed to play custom sound ${customSoundPath}`, e);
        }
      }

      // If no custom sound or it failed, use the type-based sound
      if (!audioToPlay) {
        audioToPlay = audioElements[type] || audioElements["default"];
      }

      if (audioToPlay) {
        try {
          // Clone the audio element to avoid weird behavior when playing the same sound multiple times
          const soundClone = audioToPlay.cloneNode(true) as HTMLAudioElement;
          soundClone.currentTime = 0;

          // Store reference to currently playing sound
          currentlyPlayingRef.current = soundClone;

          // Add ended event to clear reference
          soundClone.addEventListener("ended", () => {
            if (currentlyPlayingRef.current === soundClone) {
              currentlyPlayingRef.current = null;
            }
          });

          const playPromise = soundClone.play();

          if (playPromise !== undefined) {
            playPromise.catch((error) => {
              console.error(
                `Failed to play ${type} notification sound:`,
                error
              );
              if (currentlyPlayingRef.current === soundClone) {
                currentlyPlayingRef.current = null;
              }
            });
          }
        } catch (error) {
          console.error("Error during sound playback:", error);
          currentlyPlayingRef.current = null;
        }
      }
    },
    [audioElements, audioEnabled, stopAllSounds]
  );

  const addNotification = useCallback(
    (notification: NotificationProps) => {
      // Generate a deduplication key based on id + type
      const deduplicationKey = `${notification.id}-${notification.type}`;

      // Check if this notification was recently shown (within last 5 seconds)
      if (recentNotificationsRef.current.has(deduplicationKey)) {
        console.log("Preventing duplicate notification:", deduplicationKey);
        return; // Skip adding this notification
      }

      // Add to recent notifications set
      recentNotificationsRef.current.add(deduplicationKey);

      // Remove from set after 5 seconds to allow the same notification again
      setTimeout(() => {
        recentNotificationsRef.current.delete(deduplicationKey);
      }, 5000);

      // Create a truly unique ID for this notification instance
      const uniqueId = `${notification.id}-${
        notification.type
      }-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      setNotifications((prevNotifications) => [
        ...prevNotifications,
        { ...notification, uniqueId },
      ]);

      // Play sound based on notification type and sound preference
      const notificationType = notification.type || "default";
      const customSound = notification.sound;

      // If sound is explicitly false, don't play anything
      if (customSound !== false) {
        const soundPath =
          typeof customSound === "string" ? customSound : undefined;
        playNotificationSound(notificationType, soundPath);
      }
    },
    [playNotificationSound]
  );

  const removeNotification = useCallback((uniqueId: string) => {
    setNotifications((prevNotifications) =>
      prevNotifications.filter(
        (notification) => notification.uniqueId !== uniqueId
      )
    );
  }, []);

  // Set up event listener for custom notification events
  useEffect(() => {
    const handleCustomEvent = (event: CustomEvent) => {
      if (event.detail && event.detail.type) {
        addNotification(event.detail);
      }
    };

    window.addEventListener(
      "new-conversion-notification" as any,
      handleCustomEvent as EventListener
    );

    return () => {
      window.removeEventListener(
        "new-conversion-notification" as any,
        handleCustomEvent as EventListener
      );
    };
  }, [addNotification]);

  // Set up event listener for setting the action handler
  useEffect(() => {
    const handleSetActionHandler = (event: CustomEvent) => {
      if (event.detail && typeof event.detail.handler === "function") {
        setActionHandler(() => event.detail.handler);
      }
    };

    window.addEventListener(
      "set-notification-action-handler" as any,
      handleSetActionHandler as EventListener
    );

    return () => {
      window.removeEventListener(
        "set-notification-action-handler" as any,
        handleSetActionHandler as EventListener
      );
    };
  }, []);

  return (
    <div className="notifications-container fixed top-0 right-0 p-4 z-50 flex flex-col gap-3 pointer-events-none">
      {notifications.map((notification, index) => (
        <div
          key={notification.uniqueId}
          className="notification-wrapper pointer-events-auto"
          style={{
            marginTop: index > 0 ? "0.75rem" : "0",
          }}
        >
          <Notification
            {...notification}
            onClose={() => removeNotification(notification.uniqueId)}
            onAction={actionHandler || notification.onAction}
          />
        </div>
      ))}
      {/* Audio toggle button */}
      <button
        onClick={toggleAudio}
        className="absolute top-4 right-4 p-2 bg-white rounded-full shadow-md z-50 pointer-events-auto opacity-70 hover:opacity-100 transition-opacity"
        style={{ display: "none" }} // Hidden for now, can be made visible if needed
      >
        {audioEnabled ? "🔊" : "🔇"}
      </button>
    </div>
  );
};

// Helper function to trigger notifications from anywhere
export const showNotification = (notification: NotificationProps) => {
  if (typeof window !== "undefined") {
    const event = new CustomEvent("new-conversion-notification", {
      detail: notification,
    });
    window.dispatchEvent(event);
  }
};

// Helper function to set the global action handler
export const setNotificationActionHandler = (
  handler: (id: string, action: string) => void
) => {
  if (typeof window !== "undefined") {
    const event = new CustomEvent("set-notification-action-handler", {
      detail: { handler },
    });
    window.dispatchEvent(event);
  }
};

export default NotificationsManager;

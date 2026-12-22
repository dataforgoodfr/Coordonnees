/**
 * Copyright COORDONNÉES 2025, 2026
 * SPDX-License-Identifier: MPL-2.0
 */

import type { Popup } from "maplibre-gl";

import type { FeatureProperties, PopupContext, TrackedPopup } from "./types";

/**
 * Build the context of a popup and start tracking it when it has a key.
 * Everything is released on the popup `close` event.
 */
export function createPopupContext<T>({
  popup,
  sourceId,
  featureKey,
  properties,
  trackedPopups,
}: {
  popup: Popup;
  sourceId: string;
  featureKey: string[] | undefined;
  properties: FeatureProperties;
  trackedPopups: Map<string, Set<TrackedPopup>>;
}): PopupContext<T> {
  const closeListeners = new Set<() => void>();
  const tracked: TrackedPopup | undefined = featureKey
    ? {
        featureKey,
        keyValues: featureKey.map((property) => properties[property]),
        listeners: new Set(),
      }
    : undefined;

  if (tracked) {
    let popups = trackedPopups.get(sourceId);
    if (!popups) {
      popups = new Set();
      trackedPopups.set(sourceId, popups);
    }
    popups.add(tracked);
  }

  popup.once("close", () => {
    if (tracked) {
      trackedPopups.get(sourceId)?.delete(tracked);
      tracked.listeners.clear();
    }
    for (const listener of [...closeListeners]) {
      listener();
    }
    closeListeners.clear();
  });

  return {
    close: () => {
      popup.remove();
    },
    onClose: (listener) => {
      closeListeners.add(listener);
      return () => {
        closeListeners.delete(listener);
      };
    },
    onPropertiesChange: (listener) => {
      const untyped = listener as (
        properties: FeatureProperties | null,
      ) => void;
      tracked?.listeners.add(untyped);
      return () => {
        tracked?.listeners.delete(untyped);
      };
    },
  };
}

/**
 * Copyright COORDONNÉES 2025, 2026
 * SPDX-License-Identifier: MPL-2.0
 */

export type FeatureProperties = Record<string, unknown>;

/** An open popup that asked to follow the data of its feature. */
export type TrackedPopup = {
  featureKey: string[];
  keyValues: unknown[];
  listeners: Set<(properties: FeatureProperties | null) => void>;
};

export type TrackedPopups = Map<string, Set<TrackedPopup>>;

export type PopupRemovers = { [layerId: string]: () => void };

/**
 * Handle on an open popup, passed as the last argument of `renderCallback`.
 *
 * Lets the content follow the data of its feature, and clean up after itself
 * however the popup is closed (map click, close button, `close()`).
 */
export type PopupContext<T> = {
  /**
   * Called each time `setLayerFilters` replaces the data of the popup's source,
   * with the new properties of the feature the popup was opened on, or `null`
   * when no feature matches its `featureKey` anymore.
   *
   * Never called when `setLayerPopup` was given no `featureKey`.
   *
   * @returns A function removing the listener.
   */
  onPropertiesChange: (listener: (properties: T | null) => void) => () => void;
  /**
   * Called once when the popup closes, however it is closed: the place to
   * unmount the content (e.g. a React root).
   *
   * @returns A function removing the listener.
   */
  onClose: (listener: () => void) => () => void;
  /** Close the popup, e.g. from a custom close button. */
  close: () => void;
};

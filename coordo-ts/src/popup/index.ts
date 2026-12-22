/**
 * Copyright COORDONNÉES 2025, 2026
 * SPDX-License-Identifier: MPL-2.0
 */

import type { MapLibreMap } from "maplibre-gl";

import { makeNotifyDataReplaced } from "./notify-data-replaced";
import { makeSetLayerPopup } from "./set-layer-popup";
import type { PopupRemovers, TrackedPopup } from "./types";

export type { SetLayerPopupParams } from "./set-layer-popup";
export type { PopupContext } from "./types";

export const makeLayerPopupFns = ({ map }: { map: MapLibreMap }) => {
  /**
   * When setLayerPopup is called for a layer that has already
   * a click listener, we need to remove it before setting the new one
   */
  const popupRemovers: PopupRemovers = {};

  /** Open popups with a `featureKey`, by source id, until they are closed. */
  const trackedPopups = new Map<string, Set<TrackedPopup>>();

  return {
    notifyDataReplaced: makeNotifyDataReplaced({ trackedPopups }),
    setLayerPopup: makeSetLayerPopup({ map, popupRemovers, trackedPopups }),
  };
};

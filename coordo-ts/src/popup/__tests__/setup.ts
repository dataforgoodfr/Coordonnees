/**
 * Copyright COORDONNÉES 2025, 2026
 * SPDX-License-Identifier: MPL-2.0
 */

import type { Map as MapLibreMap } from "maplibre-gl";
import { vi } from "vitest";

import { makeLayerPopupFns } from "..";
import type { PopupContext } from "../types";
import {
  collection,
  feature,
  type Properties,
  VILLAGE_A,
  VILLAGE_B,
} from "./fixtures";

export function setup() {
  const handlers = new Map<string, (event: unknown) => Promise<void>>();

  const map = {
    getCanvas: () => ({ style: {} }),
    getLayer: (layerId: string) =>
      layerId === "enquete"
        ? { metadata: { popup: undefined }, source: "enquete-source" }
        : undefined,
    getSource: (sourceId: string) =>
      sourceId === "enquete-source"
        ? {
            getData: async () =>
              collection(feature(0, VILLAGE_A), feature(1, VILLAGE_B)),
          }
        : undefined,
    off: vi.fn(),
    on: (type: string, layerId: string, handler: () => Promise<void>) => {
      handlers.set(`${type}:${layerId}`, handler);
    },
  } as unknown as MapLibreMap;

  const { notifyDataReplaced, setLayerPopup } = makeLayerPopupFns({ map });

  let context: PopupContext<Properties> | undefined;
  const renderCallback = vi.fn(
    (
      _properties: Properties,
      _metadata: unknown,
      ctx: PopupContext<Properties>,
    ) => {
      context = ctx;
      return "<p>popup</p>";
    },
  );

  /** Open the popup on village A, the second feature of the source. */
  const openPopup = async (featureKey?: string[]) => {
    setLayerPopup<Properties>({
      featureKey,
      layerId: "enquete",
      renderCallback,
      trigger: "click",
    });
    await handlers.get("click:enquete")?.({
      features: [{ id: 0, properties: { ...VILLAGE_A } }],
      lngLat: { lat: 0, lng: 0 },
    });
    if (!context) {
      throw new Error("The popup was not rendered");
    }
    return context;
  };

  return { notifyDataReplaced, openPopup, renderCallback };
}

/**
 * Copyright COORDONNÉES 2025, 2026
 * SPDX-License-Identifier: MPL-2.0
 */

import type { FeatureProperties, TrackedPopups } from "./types";

/**
 * Push the new data of a source to its open popups. Called once the data
 * fetched by `setLayerFilters` is on the map.
 */
export type NotifyDataReplaced = (params: {
  sourceId: string;
  data: GeoJSON.GeoJSON;
}) => void;

const getFeatures = (data: GeoJSON.GeoJSON): GeoJSON.Feature[] => {
  if (data.type === "FeatureCollection") {
    return data.features;
  }
  return data.type === "Feature" ? [data] : [];
};

export const makeNotifyDataReplaced = ({
  trackedPopups,
}: {
  trackedPopups: TrackedPopups;
}): NotifyDataReplaced => {
  return ({ sourceId, data }) => {
    const popups = trackedPopups.get(sourceId);
    if (!popups || popups.size === 0) {
      return;
    }

    const features = getFeatures(data);
    for (const tracked of popups) {
      // Strict equality: both loads come from the same backend columns, so a
      // value keeps its type from one load to the next.
      const match = features.find((feature) =>
        tracked.featureKey.every(
          (property, index) =>
            feature.properties?.[property] === tracked.keyValues[index],
        ),
      );
      const properties = (match?.properties as FeatureProperties) ?? null;
      // Copied: a listener may unsubscribe while we iterate.
      for (const listener of [...tracked.listeners]) {
        listener(properties);
      }
    }
  };
};

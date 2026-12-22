/**
 * Copyright COORDONNÉES 2025, 2026
 * SPDX-License-Identifier: MPL-2.0
 */

export type Properties = {
  proj: string;
  loc2: number;
  household_nb: number;
};

export const feature = (id: number, properties: Properties) => ({
  geometry: { coordinates: [0, 0], type: "Point" },
  id,
  properties,
  type: "Feature",
});

export const collection = (...features: ReturnType<typeof feature>[]) =>
  ({ features, type: "FeatureCollection" }) as GeoJSON.FeatureCollection;

export const VILLAGE_A = { household_nb: 10, loc2: 1, proj: "A" };
export const VILLAGE_B = { household_nb: 4, loc2: 2, proj: "A" };

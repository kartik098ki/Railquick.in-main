/**
 * RailQuick Delivery Availability Configuration & Helper
 * Centralized logic to verify if RailQuick on-seat delivery is active.
 */

// Supported trains configuration (easy to expand)
export const SUPPORTED_DELIVERY_TRAINS = new Set<string>([
  // Trains halting at ANVT (Anand Vihar Terminal) & pilot routes
  "12505", "12506", "12581", "12582", "12487", "12488", "22436", "14662", "14661",
]);

// Supported stations configuration
export const SUPPORTED_DELIVERY_STATIONS = new Set<string>([
  "ANVT",
]);

/**
 * Checks if RailQuick on-seat delivery is available for a train and optional station.
 * Returns false unless explicitly configured in supported sets.
 */
export function isRailQuickAvailable(trainNumber?: string, stationCode?: string): boolean {
  if (!trainNumber) return false;
  const cleanTrain = trainNumber.trim().replace(/\D/g, "");

  if (SUPPORTED_DELIVERY_TRAINS.has(cleanTrain)) {
    return true;
  }

  if (stationCode && SUPPORTED_DELIVERY_STATIONS.has(stationCode.toUpperCase().trim())) {
    return true;
  }

  return false;
}

export function getSupportedTrains(): string[] {
  return Array.from(SUPPORTED_DELIVERY_TRAINS);
}

export function getSupportedStations(): string[] {
  return Array.from(SUPPORTED_DELIVERY_STATIONS);
}

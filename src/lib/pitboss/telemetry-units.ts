// Display units for the telemetry dashboard. All stored telemetry is metric
// (speeds in km/h, temperatures in °C); convert only when showing a value.

export type SpeedUnit = "kmh" | "mph";
export type TempUnit = "c" | "f";

export function speedUnitLabel(unit: SpeedUnit): string {
  return unit === "mph" ? "mph" : "km/h";
}

export function tempUnitLabel(unit: TempUnit): string {
  return unit === "f" ? "°F" : "°C";
}

export function convertSpeed(kph: number, unit: SpeedUnit): number {
  return unit === "mph" ? kph / 1.609344 : kph;
}

export function convertTemp(celsius: number, unit: TempUnit): number {
  return unit === "f" ? (celsius * 9) / 5 + 32 : celsius;
}

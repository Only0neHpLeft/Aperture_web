export interface LossDataPoint {
  readonly step: string;
  readonly loss: number;
}

export interface CostComparison {
  readonly name: string;
  readonly cost: number;
  readonly params: string;
}

export interface ScalingPoint {
  readonly model: string;
  readonly params: number;
  readonly valLoss: number;
  readonly hardware: string;
}

export const aperture1BLossCurve: readonly LossDataPoint[] = [
  { step: "2K", loss: 6.49 },
  { step: "10K", loss: 5.42 },
  { step: "20K", loss: 5.19 },
  { step: "42K", loss: 4.93 },
  { step: "58K", loss: 4.80 },
  { step: "112K", loss: 4.75 },
  { step: "128K", loss: 4.67 },
  { step: "138K", loss: 4.66 },
  { step: "150K", loss: 4.77 },
];

export const meridianLossCurve: readonly LossDataPoint[] = [
  { step: "Baseline", loss: 14.19 },
  { step: "ZO Best", loss: 13.54 },
  { step: "Method", loss: 9.60 },
  { step: "10K", loss: 5.56 },
  { step: "30K", loss: 4.12 },
];

export const costComparison: readonly CostComparison[] = [
  { name: "Aperture 1B", cost: 237, params: "1.15B" },
  { name: "Typical 1B", cost: 10000, params: "~1B" },
  { name: "Typical 7B", cost: 100000, params: "~7B" },
];

export const scalingData: readonly ScalingPoint[] = [
  { model: "Aperture 0.1a", params: 74, valLoss: 4.31, hardware: "Dev" },
  { model: "Meridian 0.1", params: 50, valLoss: 4.12, hardware: "M4 Pro" },
  { model: "Dantian 0.1", params: 80, valLoss: 0.52, hardware: "M4 Pro" },
  { model: "Aperture 0.1", params: 1150, valLoss: 4.66, hardware: "B300" },
];

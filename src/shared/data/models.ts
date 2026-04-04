import type { LucideIcon } from "lucide-react";
import { Aperture, Cpu, Eye, Mic } from "lucide-react";

export interface Milestone {
  readonly name: string;
  readonly version: string;
  readonly scale: string;
  readonly status: "Complete" | "Proven" | "Research" | "Planned";
  readonly purpose: string;
}

export interface ProvenResult {
  readonly title: string;
  readonly desc: string;
  readonly tags?: readonly string[];
}

export interface ModelIdentity {
  readonly name: string;
  readonly icon: LucideIcon;
  readonly scale: string;
  readonly status: "Complete" | "Proven" | "Research" | "Planned";
  readonly tagline: string;
}

export const milestones: readonly Milestone[] = [
  { name: "Aperture", version: "0.1a", scale: "74M", status: "Complete", purpose: "Proof of concept" },
  { name: "Meridian", version: "0.1", scale: "50M", status: "Proven", purpose: "Apple Silicon validated" },
  { name: "Aperture", version: "0.1", scale: "1B", status: "Complete", purpose: "3 phases, ~$250 total" },
  { name: "Dantian", version: "0.1", scale: "80M", status: "Research", purpose: "Vision generation" },
  { name: "Qi", version: "0.1", scale: "52M", status: "Research", purpose: "Voice — TTS + ASR" },
  { name: "Aperture", version: "0.2", scale: "1B+", status: "Planned", purpose: "Extended training" },
  { name: "Dantian", version: "0.2", scale: "1B+", status: "Planned", purpose: "Video + defense" },
  { name: "Aperture", version: "1.0", scale: "50B+", status: "Planned", purpose: "Frontier" },
];

export const provenResults: readonly ProvenResult[] = [
  {
    title: "Trains anywhere",
    desc: "Apple Silicon. H100 clusters. B300. Same architecture, same code, same results. We proved 50M on a MacBook, 1B on a datacenter GPU, and 80M vision — all without a single code change between platforms.",
    tags: ["M4 Pro", "H100", "B300", "MPS", "CUDA"],
  },
  {
    title: "Emergent skill composition",
    desc: "Trained tool-use and recursive reasoning as separate phases. The model combined them on its own — invoking tools inside reasoning chains it was never shown. No mixed training. No prompting.",
  },
  {
    title: "Text to vision, zero changes",
    desc: "Aperture processes language. Dantian generates faces. Same backbone. Swapped the tokenizer for patches. Every other component carried over untouched.",
  },
  {
    title: "21 experiments, not guesswork",
    desc: "Every claim has a controlled experiment. 21 autoresearch sweeps on local learning. Found the winner. Scaled it. Proved it at 50M. Proved it again at 1B.",
  },
];

export const modelIdentities: readonly ModelIdentity[] = [
  { name: "Aperture", icon: Aperture, scale: "1B+", status: "Complete", tagline: "Language model" },
  { name: "Meridian", icon: Cpu, scale: "50M", status: "Proven", tagline: "Apple Silicon validated" },
  { name: "Dantian", icon: Eye, scale: "80M", status: "Research", tagline: "Vision generation" },
  { name: "Qi", icon: Mic, scale: "52M", status: "Research", tagline: "Voice — TTS + ASR" },
];

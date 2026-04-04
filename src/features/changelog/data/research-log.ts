export interface ResearchEntry {
  readonly hash: string;
  readonly eval: string;
  readonly note: string;
  readonly highlight?: boolean;
}

export interface ModelTrack {
  readonly name: string;
  readonly version: string;
  readonly scale: string;
  readonly status: "Complete" | "Proven" | "Research" | "Planned";
  readonly purpose: string;
  readonly entries: readonly ResearchEntry[];
  readonly narrative?: string;
}

export const researchLog: readonly ModelTrack[] = [
  {
    name: "Aperture", version: "0.1a", scale: "74M", status: "Complete",
    purpose: "Proof of concept — validate architecture at small scale",
    narrative: "The first Aperture model existed to answer one question: does the architecture work at all? At 74M parameters, it was small enough to iterate fast and large enough to show real learning dynamics. Structure training hit val 4.31 at 100K steps. Tool-use fine-tuning dropped to 1.56 with tag crystallization emerging at step 3K — the model learned to produce well-formed tool calls without explicit formatting examples. The breakthrough came in recursive reasoning: the model spontaneously composed tool-use and reasoning across phases it was trained on separately. This cross-phase composition was the signal that the architecture could scale.",
    entries: [
      { hash: "a1c3f0", eval: "val 4.31", note: "Structure training complete. 100K steps." },
      { hash: "a1c3f0.tools", eval: "val 1.56", note: "Tool-use fine-tuning. Tag crystallization at step 3K." },
      { hash: "a1c3f0.recurse", eval: "val 1.25", note: "Recursive reasoning. Cross-phase composition emerged.", highlight: true },
    ],
  },
  {
    name: "Meridian", version: "0.1", scale: "50M", status: "Proven",
    purpose: "Consumer hardware validation — proving the architecture trains on Apple Silicon",
    narrative: "Meridian was the consumer hardware bet. Could the architecture train on a MacBook with no cloud dependency? We ran 21 controlled autoresearch experiments to find out. The zeroth-order baseline topped out at val 13.54 — a hard ceiling. Switching training methods broke through with a 29% improvement in a single change. Scaled to 50M parameters, it reached val 4.12 at 30K steps, beating zeroth-order by 70%. The curve was still descending when we stopped. One hyperparameter discovery — learning rate — delivered 28% gain on its own. The 20-experiment module integration sweep proved that adding 38% more parameters gave 0% gain, confirming the model was already efficient at this scale.",
    entries: [
      { hash: "m0e4d2", eval: "val 14.19", note: "First zeroth-order baseline. Forward passes only." },
      { hash: "m4a8b1", eval: "val 13.54", note: "Best zeroth-order after 21 experiments. Ceiling hit." },
      { hash: "s25f7c", eval: "val 9.60", note: "New training method. 29% improvement. Breakthrough.", highlight: true },
      { hash: "b10k93", eval: "val 5.56", note: "Scaled to 50M params. 10K steps. All features enabled." },
      { hash: "b30kd1", eval: "val 4.12", note: "30K steps. 70% over zeroth-order. Curve still descending.", highlight: true },
      { hash: "lr4e82", eval: "val 8.99", note: "Learning rate discovery. 28% gain from single hyperparameter." },
      { hash: "eng.00", eval: "val 12.45", note: "Module integration experiment. 20-experiment sweep." },
      { hash: "eng.18", eval: "val 9.19", note: "Best variant. +38% params for 0% gain. Shelved.", highlight: true },
    ],
  },
  {
    name: "Aperture", version: "0.1", scale: "1B", status: "Complete",
    purpose: "Full-scale language model — 3 sequential training phases",
    narrative: "The full-scale run. 1.15B unique parameters, 2.3B effective, trained on a single B300 for $237 total. Phase 1 was structure acquisition: val loss dropped from 6.49 to 4.66 over 150K steps in 10 hours 45 minutes. The steepest learning happened in the first 10K steps. At step 58K, the largest single-step plateau break occurred. By step 128K, meta-linguistic reasoning emerged — the model was reasoning about language itself. Phase 2 added tool-use: correct tag structure appeared from step 3K. Phase 3 added recursive reasoning, and the model spontaneously generated SQL queries and composed all three capabilities without ever seeing them together in training.",
    entries: [
      { hash: "p1.2k", eval: "val 6.49", note: "Initial structure acquisition." },
      { hash: "p1.10k", eval: "val 5.42", note: "Steepest learning phase. Distillation activated." },
      { hash: "p1.20k", eval: "val 5.19", note: "Plateau break. Complex nesting capabilities." },
      { hash: "p1.42k", eval: "val 4.93", note: "Broke below 5.0. Literary register emerging." },
      { hash: "p1.58k", eval: "val 4.80", note: "Plateau shattered. Largest single-step drop.", highlight: true },
      { hash: "p1.112k", eval: "val 4.75", note: "New all-time low. Best sample quality." },
      { hash: "p1.128k", eval: "val 4.67", note: "First sub-4.70. Meta-linguistic reasoning." },
      { hash: "p1.138k", eval: "val 4.66", note: "All-time low. Budget exhausted at $237.", highlight: true },
      { hash: "p1.150k", eval: "val 4.77", note: "Phase 1 complete. 10h 45m total." },
      { hash: "p2.tools", eval: "val 1.56", note: "Tool-use phase. Correct tag structure from step 3K." },
      { hash: "p3.recurse", eval: "val 1.25", note: "Recursive phase. Emergent SQL. 3-phase composition.", highlight: true },
    ],
  },
  {
    name: "Dantian", version: "0.1", scale: "80M", status: "Research",
    purpose: "Vision — image generation, face recognition. Future: video, trajectory prediction, defense",
    narrative: "Dantian proves the architecture transfers from language to vision. CIFAR-10 validated the vision backbone. Face synthesis at 256x256 trained overnight on a laptop — 30K steps. The 64x64 quick test confirmed resolution-independent convergence. Currently running 16 autoresearch experiments to find the optimal configuration. Memory usage is 5,000x lower than equivalent language training.",
    entries: [
      { hash: "c10.v1", eval: "val 0.52", note: "Vision backbone validated on CIFAR-10." },
      { hash: "f256.30k", eval: "val 1.02", note: "Face synthesis 256x256. 30K steps overnight." },
      { hash: "f64.5k", eval: "val 1.01", note: "64x64 quick test. Resolution-independent convergence." },
      { hash: "sweep.16", eval: "running", note: "16 autoresearch experiments. Finding optimal config." },
    ],
  },
  {
    name: "Qi", version: "0.1", scale: "~40M", status: "Research",
    purpose: "Text-to-speech — ultra-low parameter phoneme-to-mel synthesis",
    narrative: "Qi targets 4x fewer unique parameters than comparable TTS models like Kokoro (82M). Designed for phoneme-to-mel synthesis at 24kHz with real-time streaming on consumer hardware. Training on LJSpeech as baseline, extensible to multi-speaker datasets. Same training framework as Meridian and Aperture.",
    entries: [
      { hash: "q.cfg", eval: "—", note: "Architecture defined. ~20M unique, ~40M effective parameters." },
      { hash: "q.data", eval: "—", note: "LJSpeech dataset prepared. 24kHz, 80-bin mel spectrograms." },
    ],
  },
  {
    name: "Aperture", version: "0.2", scale: "1B+", status: "Planned",
    purpose: "Extended training — larger dataset, proper stopping criteria",
    entries: [
      { hash: "—", eval: "—", note: "Extended training with diverse data." },
    ],
  },
  {
    name: "Dantian", version: "0.2", scale: "1B+", status: "Planned",
    purpose: "Video generation, trajectory prediction, defense applications",
    entries: [
      { hash: "—", eval: "—", note: "Video generation. Trajectory prediction. Defense applications." },
    ],
  },
  {
    name: "Aperture", version: "1.0", scale: "50B+", status: "Planned",
    purpose: "Frontier capacity",
    entries: [
      { hash: "—", eval: "—", note: "Frontier scale." },
    ],
  },
];

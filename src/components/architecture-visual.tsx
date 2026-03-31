import { motion } from "motion/react";

export function ArchitectureVisual() {
  const layers = [
    { nodes: 4, label: "Input" },
    { nodes: 6, label: "" },
    { nodes: 8, label: "" },
    { nodes: 6, label: "" },
    { nodes: 4, label: "" },
    { nodes: 3, label: "Output" },
  ];

  const w = 320;
  const h = 280;
  const layerSpacing = w / (layers.length + 1);

  // Build node positions
  const nodePositions: { x: number; y: number; layer: number }[] = [];
  layers.forEach((layer, li) => {
    const x = layerSpacing * (li + 1);
    const spacing = h / (layer.nodes + 1);
    for (let ni = 0; ni < layer.nodes; ni++) {
      nodePositions.push({ x, y: spacing * (ni + 1), layer: li });
    }
  });

  // Build edges between adjacent layers
  const edges: { x1: number; y1: number; x2: number; y2: number }[] = [];
  for (let li = 0; li < layers.length - 1; li++) {
    const current = nodePositions.filter((n) => n.layer === li);
    const next = nodePositions.filter((n) => n.layer === li + 1);
    for (const from of current) {
      for (const to of next) {
        edges.push({ x1: from.x, y1: from.y, x2: to.x, y2: to.y });
      }
    }
  }

  return (
    <motion.div
      className="flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.4, duration: 1 }}
    >
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="h-full w-full max-w-[320px]"
        aria-hidden="true"
      >
        {/* Edges */}
        {edges.map((e, i) => (
          <motion.line
            key={`e-${i}`}
            x1={e.x1}
            y1={e.y1}
            x2={e.x2}
            y2={e.y2}
            stroke="rgba(255,255,255,0.25)"
            strokeWidth={0.5}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ delay: 0.5 + i * 0.002, duration: 0.8 }}
          />
        ))}

        {/* Signal pulses — a few animated circles traveling along edges */}
        {[0, 15, 40, 70, 100, 130].map((edgeIdx) => {
          const e = edges[edgeIdx % edges.length];
          return (
            <motion.circle
              key={`sig-${edgeIdx}`}
              r={2}
              fill="white"
              initial={{ cx: e.x1, cy: e.y1, opacity: 0 }}
              animate={{
                cx: [e.x1, e.x2],
                cy: [e.y1, e.y2],
                opacity: [0, 1, 0],
              }}
              transition={{
                delay: 1 + edgeIdx * 0.15,
                duration: 2.5,
                repeat: Infinity,
                repeatDelay: 3 + edgeIdx * 0.3,
                ease: "linear",
              }}
            />
          );
        })}

        {/* Nodes */}
        {nodePositions.map((n, i) => (
          <motion.circle
            key={`n-${i}`}
            cx={n.x}
            cy={n.y}
            r={3}
            fill="rgba(255,255,255,0.6)"
            stroke="rgba(255,255,255,0.4)"
            strokeWidth={0.8}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.6 + i * 0.02, duration: 0.4 }}
          />
        ))}

        {/* Node glow */}
        {nodePositions.map((n, i) => (
          <motion.circle
            key={`glow-${i}`}
            cx={n.x}
            cy={n.y}
            r={6}
            fill="rgba(255,255,255,0.15)"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.08, 0.25, 0.08] }}
            transition={{
              delay: 0.8 + i * 0.05,
              duration: 3 + (i % 3),
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}

        {/* Layer labels */}
        {layers.map((layer, li) => {
          if (!layer.label) return null;
          const x = layerSpacing * (li + 1);
          return (
            <motion.text
              key={`label-${li}`}
              x={x}
              y={h - 5}
              textAnchor="middle"
              fill="rgba(255,255,255,0.5)"
              fontSize={9}
              fontFamily="monospace"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2, duration: 0.5 }}
            >
              {layer.label}
            </motion.text>
          );
        })}
      </svg>
    </motion.div>
  );
}

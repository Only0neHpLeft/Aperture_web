import { useEffect, useRef } from "react";

interface Node {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  layer: number;
  radius: number;
  phase: number;
}

interface Signal {
  fromIdx: number;
  toIdx: number;
  progress: number;
  speed: number;
  opacity: number;
}

interface Edge {
  from: number;
  to: number;
  weight: number;
}

/**
 * Target ~30fps instead of 60fps for a background decoration.
 * Skip frames to cut GPU work in half.
 */
const FRAME_INTERVAL = 1000 / 30;

export function NeuralNetworkBg() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    function getCanvasColor(): string {
      const style = getComputedStyle(document.documentElement);
      const r = style.getPropertyValue("--canvas-r").trim() || "255";
      const g = style.getPropertyValue("--canvas-g").trim() || "255";
      const b = style.getPropertyValue("--canvas-b").trim() || "255";
      return `${r}, ${g}, ${b}`;
    }

    let c = getCanvasColor();

    const observer = new MutationObserver(() => { c = getCanvasColor(); });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    let animationId: number;
    let nodes: Node[] = [];
    let edges: Edge[] = [];
    let signals: Signal[] = [];
    let time = 0;
    let lastFrameTime = 0;
    let isVisible = true;

    // Pause when tab is hidden
    function handleVisibility() {
      isVisible = !document.hidden;
    }
    document.addEventListener("visibilitychange", handleVisibility);

    function resize() {
      canvas!.width = window.innerWidth;
      canvas!.height = window.innerHeight;
      initNetwork();
    }

    function initNetwork() {
      nodes = [];
      edges = [];
      signals = [];

      const w = canvas!.width;
      const h = canvas!.height;

      const layers = [5, 8, 12, 10, 8, 6, 4];
      const layerCount = layers.length;
      const layerSpacing = w / (layerCount + 1);

      for (let l = 0; l < layerCount; l++) {
        const nodeCount = layers[l];
        const x = layerSpacing * (l + 1);
        const nodeSpacing = h / (nodeCount + 1);

        for (let n = 0; n < nodeCount; n++) {
          const y = nodeSpacing * (n + 1);
          nodes.push({
            x,
            y,
            baseX: x,
            baseY: y,
            layer: l,
            radius: 2 + Math.random() * 1.5,
            phase: Math.random() * Math.PI * 2,
          });
        }
      }

      for (let l = 0; l < layerCount - 1; l++) {
        const currentLayer = nodes.filter((n) => n.layer === l);
        const nextLayer = nodes.filter((n) => n.layer === l + 1);

        for (let i = 0; i < currentLayer.length; i++) {
          for (let j = 0; j < nextLayer.length; j++) {
            if (Math.random() < 0.4) {
              const fromIdx = nodes.indexOf(currentLayer[i]);
              const toIdx = nodes.indexOf(nextLayer[j]);
              edges.push({
                from: fromIdx,
                to: toIdx,
                weight: Math.random() * 0.6 + 0.2,
              });
            }
          }
        }
      }
    }

    function spawnSignal() {
      if (edges.length === 0) return;
      const edgeIdx = Math.floor(Math.random() * edges.length);
      const edge = edges[edgeIdx];
      signals.push({
        fromIdx: edge.from,
        toIdx: edge.to,
        progress: 0,
        speed: 0.0015 + Math.random() * 0.003,
        opacity: 0.4 + Math.random() * 0.3,
      });
    }

    function animate(timestamp: number) {
      animationId = requestAnimationFrame(animate);

      if (!isVisible) return;

      // Throttle to ~30fps
      if (timestamp - lastFrameTime < FRAME_INTERVAL) return;
      lastFrameTime = timestamp;

      const w = canvas!.width;
      const h = canvas!.height;
      time += 0.003;

      ctx!.clearRect(0, 0, w, h);

      // Animate node positions
      for (const node of nodes) {
        node.x = node.baseX + Math.sin(time * 0.3 + node.phase) * 2;
        node.y = node.baseY + Math.cos(time * 0.4 + node.phase * 1.3) * 2;
      }

      // Draw edges — simple lines, no gradients
      ctx!.lineWidth = 0.5;
      for (const edge of edges) {
        const from = nodes[edge.from];
        const to = nodes[edge.to];
        ctx!.beginPath();
        ctx!.moveTo(from.x, from.y);
        ctx!.lineTo(to.x, to.y);
        ctx!.strokeStyle = `rgba(${c}, ${edge.weight * 0.04})`;
        ctx!.stroke();
      }

      // Spawn signals
      if (Math.random() < 0.04) {
        spawnSignal();
      }

      // Draw signals — simple dots, no radial gradients
      const activeSignals: Signal[] = [];
      for (const sig of signals) {
        sig.progress += sig.speed;
        if (sig.progress >= 1) continue;

        const from = nodes[sig.fromIdx];
        const to = nodes[sig.toIdx];
        const x = from.x + (to.x - from.x) * sig.progress;
        const y = from.y + (to.y - from.y) * sig.progress;

        const fadeFactor =
          sig.progress < 0.2
            ? sig.progress / 0.2
            : sig.progress > 0.8
              ? (1 - sig.progress) / 0.2
              : 1;

        const alpha = sig.opacity * fadeFactor;

        // Core dot only — no expensive radial gradient glow
        ctx!.beginPath();
        ctx!.arc(x, y, 2, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(${c}, ${alpha * 0.6})`;
        ctx!.fill();

        // Trail line
        const trailStart = Math.max(0, sig.progress - 0.15);
        const trailX = from.x + (to.x - from.x) * trailStart;
        const trailY = from.y + (to.y - from.y) * trailStart;
        ctx!.beginPath();
        ctx!.moveTo(trailX, trailY);
        ctx!.lineTo(x, y);
        ctx!.strokeStyle = `rgba(${c}, ${alpha * 0.2})`;
        ctx!.lineWidth = 1;
        ctx!.stroke();

        activeSignals.push(sig);
      }
      signals = activeSignals;

      // Draw nodes — simple filled circles, no radial gradient glow
      for (const node of nodes) {
        ctx!.beginPath();
        ctx!.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(${c}, ${0.12 + 0.06 * Math.sin(time * 0.6 + node.phase)})`;
        ctx!.fill();
      }
    }

    resize();
    animationId = requestAnimationFrame(animate);

    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationId);
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0"
      aria-hidden="true"
    />
  );
}

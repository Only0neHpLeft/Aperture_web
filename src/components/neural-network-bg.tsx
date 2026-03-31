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

      // Neural network layers — spread across the screen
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

      // Connect adjacent layers (sparse connections for visual clarity)
      for (let l = 0; l < layerCount - 1; l++) {
        const currentLayer = nodes.filter((n) => n.layer === l);
        const nextLayer = nodes.filter((n) => n.layer === l + 1);

        for (let i = 0; i < currentLayer.length; i++) {
          // Connect to ~40% of next layer nodes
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

    function animate() {
      const w = canvas!.width;
      const h = canvas!.height;
      time += 0.003;

      ctx!.clearRect(0, 0, w, h);

      // Subtle gradient overlay
      const grad = ctx!.createRadialGradient(
        w * 0.5,
        h * 0.4,
        0,
        w * 0.5,
        h * 0.4,
        w * 0.6,
      );
      grad.addColorStop(0, `rgba(${c}, 0.012)`);
      grad.addColorStop(1, "transparent");
      ctx!.fillStyle = grad;
      ctx!.fillRect(0, 0, w, h);

      // Animate node positions — slow, organic breathing
      for (const node of nodes) {
        node.x =
          node.baseX + Math.sin(time * 0.3 + node.phase) * 2;
        node.y =
          node.baseY + Math.cos(time * 0.4 + node.phase * 1.3) * 2;
      }

      // Draw edges
      for (const edge of edges) {
        const from = nodes[edge.from];
        const to = nodes[edge.to];
        ctx!.beginPath();
        ctx!.moveTo(from.x, from.y);
        ctx!.lineTo(to.x, to.y);
        ctx!.strokeStyle = `rgba(${c}, ${edge.weight * 0.04})`;
        ctx!.lineWidth = 0.5;
        ctx!.stroke();
      }

      // Spawn signals — slow, deliberate pulses
      if (Math.random() < 0.04) {
        spawnSignal();
      }

      // Draw and update signals
      const activeSignals: Signal[] = [];
      for (const sig of signals) {
        sig.progress += sig.speed;
        if (sig.progress >= 1) continue;

        const from = nodes[sig.fromIdx];
        const to = nodes[sig.toIdx];
        const x = from.x + (to.x - from.x) * sig.progress;
        const y = from.y + (to.y - from.y) * sig.progress;

        // Signal glow
        const fadeFactor =
          sig.progress < 0.2
            ? sig.progress / 0.2
            : sig.progress > 0.8
              ? (1 - sig.progress) / 0.2
              : 1;

        const alpha = sig.opacity * fadeFactor;

        // Outer glow
        const glow = ctx!.createRadialGradient(x, y, 0, x, y, 8);
        glow.addColorStop(0, `rgba(${c}, ${alpha * 0.3})`);
        glow.addColorStop(1, "transparent");
        ctx!.fillStyle = glow;
        ctx!.fillRect(x - 8, y - 8, 16, 16);

        // Core
        ctx!.beginPath();
        ctx!.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(${c}, ${alpha * 0.8})`;
        ctx!.fill();

        // Trail line from signal to origin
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

      // Draw nodes
      for (const node of nodes) {
        // Outer glow
        const glow = ctx!.createRadialGradient(
          node.x,
          node.y,
          0,
          node.x,
          node.y,
          node.radius * 4,
        );
        glow.addColorStop(
          0,
          `rgba(${c}, ${0.06 + 0.03 * Math.sin(time * 0.8 + node.phase)})`,
        );
        glow.addColorStop(1, "transparent");
        ctx!.fillStyle = glow;
        ctx!.fillRect(
          node.x - node.radius * 4,
          node.y - node.radius * 4,
          node.radius * 8,
          node.radius * 8,
        );

        // Core
        ctx!.beginPath();
        ctx!.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(${c}, ${0.12 + 0.06 * Math.sin(time * 0.6 + node.phase)})`;
        ctx!.fill();
      }

      animationId = requestAnimationFrame(animate);
    }

    resize();
    animate();

    const onResize = () => {
      resize();
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(animationId);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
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

import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";
import path from "path";

/** Injects <link rel="preload"> for Geist Latin woff2 so the browser fetches it early. */
function fontPreloadPlugin(): Plugin {
  return {
    name: "font-preload",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        // Only inject in build output (assets have content hashes)
        const bundle = ctx.bundle;
        if (!bundle) return html;
        const latinFont = Object.keys(bundle).find((k) =>
          k.includes("geist-latin-wght-normal") && k.endsWith(".woff2"),
        );
        if (!latinFont) return html;
        const preload = `<link rel="preload" href="/${latinFont}" as="font" type="font/woff2" crossorigin />`;
        return html.replace("</head>", `${preload}\n</head>`);
      },
    },
  };
}

export default defineConfig({
  plugins: [TanStackRouterVite(), react(), tailwindcss(), fontPreloadPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    target: "esnext",
    modulePreload: { polyfill: false },
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes("node_modules/react/") || id.includes("node_modules/react-dom/")) return "react-vendor";
          if (id.includes("node_modules/motion/") || id.includes("node_modules/framer-motion/")) return "motion";
          if (id.includes("node_modules/@tanstack/")) return "router";
        },
      },
    },
  },
});

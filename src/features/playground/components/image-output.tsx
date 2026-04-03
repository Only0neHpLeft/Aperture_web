import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Maximize2, Download, X } from "lucide-react";

interface ImageOutputProps {
  readonly urls: readonly string[];
}

function downloadImage(url: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = url.split("/").pop() ?? "image";
  a.click();
}

export function ImageOutput({ urls }: ImageOutputProps) {
  const [fullscreenUrl, setFullscreenUrl] = useState<string | null>(null);

  if (urls.length === 0) return null;

  return (
    <>
      <div className="my-2 flex flex-wrap gap-3">
        {urls.map((url) => (
          <div
            key={url}
            className="group relative overflow-hidden rounded-xl border border-foreground/[0.08] bg-foreground/[0.03]"
          >
            <img
              src={url}
              alt="Generated"
              className="h-64 w-64 object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 flex items-center justify-center gap-2 bg-background/50 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                type="button"
                onClick={() => setFullscreenUrl(url)}
                className="rounded-lg bg-foreground/10 p-2 backdrop-blur-sm transition-colors hover:bg-foreground/20"
                aria-label="Expand image"
              >
                <Maximize2 className="h-4 w-4 text-foreground/70" />
              </button>
              <button
                type="button"
                onClick={() => downloadImage(url)}
                className="rounded-lg bg-foreground/10 p-2 backdrop-blur-sm transition-colors hover:bg-foreground/20"
                aria-label="Download image"
              >
                <Download className="h-4 w-4 text-foreground/70" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {fullscreenUrl !== null && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
            onClick={() => setFullscreenUrl(null)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="relative max-h-[90vh] max-w-[90vw]"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={fullscreenUrl}
                alt=""
                className="max-h-[90vh] max-w-[90vw] rounded-lg object-contain"
              />
              <button
                type="button"
                onClick={() => setFullscreenUrl(null)}
                className="absolute top-2 right-2 rounded-full bg-black/60 p-1 text-white/80 hover:text-white"
                aria-label="Close fullscreen"
              >
                <X className="size-4" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

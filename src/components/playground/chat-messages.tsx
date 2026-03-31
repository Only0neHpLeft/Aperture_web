import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Aperture, Cpu, Eye } from "lucide-react";
import type { Message, ModelId } from "@/lib/playground-types";
import { ThinkingBlock } from "./thinking-block";
import { ToolCallBlock } from "./tool-call-block";
import { ImageOutput } from "./image-output";
import { DfmProgress } from "./dfm-progress";

interface ChatMessagesProps {
  readonly messages: readonly Message[];
  readonly generating: boolean;
  readonly generationStep: number;
  readonly generationTotal: number;
}

const MODEL_ICONS: Record<ModelId, React.ComponentType<{ className?: string }>> = {
  aperture: Aperture,
  meridian: Cpu,
  dantian: Eye,
};

interface ModelIndicatorProps {
  readonly model: ModelId;
}

function ModelIndicator({ model }: ModelIndicatorProps) {
  const Icon = MODEL_ICONS[model];
  return (
    <div className="mb-2 flex items-center gap-1.5">
      <Icon className="h-3.5 w-3.5 text-foreground/25" />
      <span className="text-xs font-medium capitalize text-foreground/30">
        {model}
      </span>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 py-24 text-center">
      <Aperture className="h-10 w-10 text-foreground/10" />
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground/20">
          Start a conversation
        </p>
        <p className="text-xs text-foreground/15">
          Choose a model and ask anything.
        </p>
      </div>
    </div>
  );
}

interface UserMessageProps {
  readonly message: Message;
}

function UserMessage({ message }: UserMessageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="flex justify-end"
    >
      <div className="max-w-[75%] rounded-2xl rounded-br-sm bg-foreground/[0.06] px-4 py-2.5">
        <p className="whitespace-pre-wrap text-sm text-foreground/80">
          {message.content}
        </p>
      </div>
    </motion.div>
  );
}

interface ModelMessageProps {
  readonly message: Message;
}

function ModelMessage({ message }: ModelMessageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="max-w-[85%]"
    >
      {message.model !== undefined && (
        <ModelIndicator model={message.model} />
      )}

      <div className="space-y-2">
        {message.thinking !== undefined && message.thinking.length > 0 && (
          <ThinkingBlock content={message.thinking} />
        )}

        {message.toolCalls !== undefined &&
          message.toolCalls.length > 0 &&
          message.toolCalls.map((toolCall) => (
            <ToolCallBlock key={toolCall.id} toolCall={toolCall} />
          ))}

        {message.images !== undefined && message.images.length > 0 && (
          <ImageOutput urls={message.images} />
        )}

        {message.content.length > 0 && (
          <p className="whitespace-pre-wrap text-sm text-foreground/70">
            {message.content}
          </p>
        )}
      </div>
    </motion.div>
  );
}

export function ChatMessages({
  messages,
  generating,
  generationStep,
  generationTotal,
}: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, generationStep]);

  if (messages.length === 0 && !generating) {
    return <EmptyState />;
  }

  return (
    <div className="flex flex-1 flex-col overflow-y-auto px-4 py-6">
      <div className="mx-auto w-full max-w-2xl space-y-6">
        {messages.map((message) =>
          message.role === "user" ? (
            <UserMessage key={message.id} message={message} />
          ) : (
            <ModelMessage key={message.id} message={message} />
          ),
        )}

        {generating && generationTotal > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <DfmProgress step={generationStep} total={generationTotal} />
          </motion.div>
        )}
      </div>
      <div ref={bottomRef} />
    </div>
  );
}

# Playground Chat Interface — Design Spec

## Overview

Full-page chat interface for interacting with Aperture project models. Replaces the site navbar with a dedicated sidebar. Auth-gated via Clerk.

## Models

All models are Diffusion Models (DFM), not LLMs:
- **Aperture** — Text DFM. Has tool calls (search, code, query, wiki) and recursive reasoning (recurse).
- **Meridian** — Text DFM. Apple Silicon optimized. No tool calls.
- **Dantian** — Image/video generation model.

## Layout

Full-page, no site navbar. Three zones:

```
+------------------+----------------------------------------+
| Sidebar (260px)  | Chat Area (flex)                       |
|                  |                                        |
| [Aperture logo]  | [Messages scroll area]                 |
| [New Chat +]     |                                        |
|                  | User bubble (right-aligned)            |
| Conversations:   | Model response (left-aligned)          |
|  - Chat 1 (sel)  |   [tool block: collapsed one-liner]    |
|  - Chat 2        |   [tool block: collapsed one-liner]    |
|  - Chat 3        |   Response text...                     |
|                  |                                        |
| [<- Back to site]| [Input area with toolbar]              |
| [User profile]   |                                        |
+------------------+----------------------------------------+
```

### Sidebar
- **Header**: "Aperture" wordmark + New Chat button
- **Conversations list**: Grouped by date (Today, Yesterday, etc.). Active conversation highlighted.
- **Footer**: "Back to Aperture" link (navigates to `/`), Clerk UserButton for profile/signout
- **Collapsible** on mobile (hamburger toggle)

### Chat Area
- **Messages**: Scrollable thread. User messages right-aligned in bubbles. Model responses left-aligned.
- **Tool call blocks**: Inline in model responses. Collapsed by default — one line showing icon + tool name + query/input + status. Click to expand full input/output.
- **DFM progress**: During generation, shows progress bar with step counter (e.g. "Step 32/50")
- **Image output**: Dantian responses render images inline. Click to fullscreen with download option.

### Input Area
Single container with text area and bottom toolbar:

```
+--------------------------------------------------+
| [Text input - multiline, auto-expand]            |
|                                                  |
| [Model] [Attach] [Reasoning] [Tools] [Steps] [>]|
+--------------------------------------------------+
```

**Controls (bottom toolbar, left to right):**
1. **Model selector** — Dropdown showing current model name + badge. Switching model adapts the toolbar.
2. **Attach** — Paperclip icon. File/image upload dialog.
3. **Reasoning depth** — Brain icon. Click opens a small popover with depth slider (1-10). Only visible for Aperture.
4. **Tools toggle** — Blocks icon. On/off toggle. Only visible for Aperture.
5. **Diffusion steps** — Activity icon. Click opens popover with step count (10-200). Visible for all models.
6. **Dantian image options** — Only visible when Dantian selected. Resolution picker, aspect ratio.
7. **Send button** — ArrowUp icon. Right-aligned.

**Model-dependent toolbar visibility:**

| Control | Aperture | Meridian | Dantian |
|---------|----------|----------|---------|
| Attach | Yes | Yes | Yes |
| Reasoning | Yes | No | No |
| Tools | Yes | No | No |
| Steps | Yes | Yes | Yes |
| Image options | No | No | Yes |

**Footer text**: Shows active model + current settings summary (e.g. "Aperture DFM - depth 3 - tools on - 50 steps")

## Tool Call Blocks

Collapsed state (one line):
```
[icon] [tool name] [query/input preview] ... [status: checkmark or spinner]
```

Icons per tool (Lucide):
- Search — `Search` icon
- Code — `Code` icon
- Query — `Database` icon
- Wiki — `BookOpen` icon
- Reasoning/Recurse — `Brain` icon

Expanded state (click to toggle):
```
[icon] [tool name] [query/input preview]        [status]
+-- Input -------------------------------------------+
| Full query or code block                           |
+----------------------------------------------------+
+-- Result ------------------------------------------+
| Full result text, truncated with "show more"       |
+----------------------------------------------------+
```

## Thinking Block

When model emits `<|think|>` content, render as a collapsible block above the response:
```
[Brain icon] Thinking ... [duration: 2.3s]     [chevron to expand]
```
Collapsed by default. Expand to see reasoning text.

## DFM Generation Progress

While model is generating:
```
[===-------] Step 32/50
```
Animated progress bar. Disappears when generation completes.

## Message Format (Internal)

```typescript
interface Message {
  id: string;
  role: "user" | "model";
  model?: "aperture" | "meridian" | "dantian";
  content: string;
  toolCalls?: ToolCall[];
  thinking?: string;
  images?: string[];  // URLs for Dantian outputs
  timestamp: number;
}

interface ToolCall {
  id: string;
  tool: "search" | "code" | "query" | "wiki" | "recurse";
  input: string;
  output?: string;
  status: "running" | "done" | "error";
  duration?: number;
}

interface Conversation {
  id: string;
  title: string;
  model: "aperture" | "meridian" | "dantian";
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}
```

## Mock Response System

For design validation before the inference backend exists:
- Simulated typing delay (progressive text reveal)
- Mock tool calls with realistic delays (search: 1-2s, code: 0.5-1s, recurse: 2-4s)
- Mock DFM progress (step counter animates from 0 to N)
- Predefined response templates based on query keywords
- Dantian returns placeholder images

## Auth Gating

- Playground requires Clerk sign-in
- Unauthenticated users see a sign-in prompt instead of the chat
- Clerk UserButton in sidebar footer for account management

## Routing

- `/playground` — the full chat interface
- Playground has its own layout (no site navbar, no NeuralNetworkBg)
- Sidebar handles all navigation within the playground

## Responsive

- **Desktop (md+)**: Sidebar visible, full layout
- **Mobile**: Sidebar collapsed, hamburger in top-left to open overlay sidebar. Chat takes full width.

## Theme

Inherits the site's dark/light mode via existing ThemeProvider. All colors use `foreground/background` tokens.

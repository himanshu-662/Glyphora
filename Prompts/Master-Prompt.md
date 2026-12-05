Below is a comprehensive, copy-paste-ready Master Prompt designed for an advanced AI coding agent such as Cursor, Claude Code, Antigravity, Windsurf, or a multi-agent engineering team.

The goal is not to build a simple ASCII image converter. It is to build a **premium, interactive, real-time creative platform** that transforms ordinary photographs, videos, and webcam feeds into animated, expressive, living ASCII portraits.

# **MASTER PROMPT — LIVING ASCII STUDIO**

[Guide de l'art ascii : de ses origines à son application | Adobe](https://images.openai.com/static-rsc-4/NfWxjYJySZFmkwYWtjufoZy9DNTXWnwIte2lBpJe88r2BXWl1hXsKx2TmyvVmRkIA9AWLVTrmigZVVCwsLUXAzUk7T7ybEhY8HmVVcv-98p1CThqw7DK_liHoZ8dGrkRh9Fx_nlveY9DXqLQx1ASh1DEjtgQJ6W_4hCLWfknk00?purpose=inline)

[ASCII Portraits - 2022 :: Behance](https://images.openai.com/static-rsc-4/J4BtOrbsIZwXOmLGzGcK18xnzVgAGLOo658Jq7wtZVhWI0xFBVbAIxLZhUlnZz4brURD_9i9x31mncZTeQkdMYrjnWXvjVU1x1kdGxUVYJ26A_Eke3vOfLGg5zg-wg4Ox_tQXgbzw2SR0OuuU2iqcCNByzMia3BIo3XwvHHqKgY?purpose=inline)

[Aikko выпустил альбом “Бэкрумс”](https://images.openai.com/static-rsc-4/_5C4htbSbiD5LOQtYIAxnsbXn5tcArNu6EPbykL_mIPY8YsFsGbtv-GpgbVtrcHgh1NXejWOWFhpSr_3cBDqnIC1ROcaeAkrb966fj4JqbyyZPboJ_dSR5D8EM3yESiRTFr0xig4mRzbCiPG3UDbwN1p2qzEtQ6-7fgQ7T1M-r8?purpose=inline)

16

# **LIVING ASCII STUDIO**

Interactive Animated ASCII Portraits · Creative Technology Platform

Privacy-first

60 FPS rendering

AI-powered calibration

Export ecosystem

**Product vision:** Turn static photographs into living digital art through real-time ASCII rendering, facial animation, interactive effects, cinematic transitions, and personalized experiences.

# **PART 1 — MASTER INSTRUCTION**

# MASTER ENGINEERING PROMPT

## PROJECT: LIVING ASCII STUDIO

### Category: Interactive Generative Art / Creative Technology / Browser-Based Graphics

Act as a Principal Product Architect, Staff Full-Stack Engineer, Senior Graphics Engineer, Creative Technologist, AI Engineer, UX Architect, Security Engineer, and Product Growth Strategist.

Your mission is to design, architect, implement, test, and deliver a complete production-ready web application called **Living ASCII Studio**.

This is not a basic ASCII converter, static image filter, or experimental frontend demo.

It must be a premium browser-based creative studio capable of transforming:

- Static photographs
- Uploaded videos
- Animated GIFs
- Live webcam streams

Into interactive, animated, expressive ASCII portraits.

The application must support real-time rendering, facial auto-rigging, intelligent character mapping, interactive animations, customizable themes, export pipelines, and shareable creative experiences.

## CORE PRODUCT PRINCIPLES

1. Privacy first: Media processing happens locally by default.
2. Performance first: Target 60 FPS on supported desktop hardware.
3. Zero-friction creation: Upload an image and immediately see an artistic result.
4. Automatic intelligence: Detect facial features and initialize animations without manual configuration.
5. Creative freedom: Every major visual parameter must be customizable.
6. Export anywhere: Download, share, embed, and record creations.
7. Progressive enhancement: WebGL2 first, WebGPU when supported, Canvas 2D fallback.
8. Production quality: Accessible UI, error handling, testing, observability, and maintainable architecture.
9. Graceful degradation: Every optional AI or advanced graphics capability must have a functional fallback.
10. Never sacrifice privacy or stability for visual complexity.

## EXECUTION DIRECTIVE

Do not stop after generating a UI mockup, design specification, architecture diagram, or starter project.

Build the actual working product.

Implement every phase incrementally, validate each phase, and maintain a working application throughout development.

Never use fake controls, placeholder interactions, simulated export success, or hardcoded demo results as substitutes for real functionality.

If an external API, GPU capability, browser feature, or model is unavailable, implement a documented fallback.

Produce clean, modular, strongly typed, testable code.

# **PART 2 — PRODUCT STRATEGY & EXPERIENCE**

## **2.1 Product positioning**

**Product category:** Generative visual art and interactive portrait experiences.

**Primary audiences:**

- Digital artists and creative developers.
- Couples creating personalized romantic gifts.
- Photographers and designers.
- Content creators and social media influencers.
- Developers building interactive websites.
- Portfolio creators and creative agencies.

**Core user journey:**

1. Open the website.
2. Enter an immersive ASCII stage.
3. Upload an image, video, or activate webcam.
4. Automatically render the source as ASCII.
5. Detect facial landmarks and initialize the portrait rig.
6. Select an animation and color theme.
7. Customize the visual experience.
8. Export, share, or embed the result.

## **2.2 Application navigation**

Implement the following information architecture:

| Area              | Purpose                            |
| ----------------- | ---------------------------------- |
| Live Stage        | Main immersive portrait experience |
| Studio HUD        | Editing and customization          |
| Media Library     | Current session assets and demos   |
| Animation Lab     | Reveal and motion presets          |
| Theme Studio      | Color and glyph customization      |
| Calibration Lab   | Facial rig and debug controls      |
| Export Center     | Image, video, SVG, HTML exports    |
| Gift Studio       | Personalized greeting experiences  |
| Community Gallery | Publicly shared creations          |
| My Projects       | Authenticated saved projects       |
| Account & Billing | Subscription and usage management  |

## **2.3 Visual design direction**

Create a distinctive premium visual identity.

Design language:

- Dark cinematic background.
- Deep charcoal and near-black surfaces.
- Glassmorphic control panels.
- Subtle borders and ambient lighting.
- Elegant typography.
- Minimal visual noise.
- Smooth transitions.
- Responsive layouts.
- High-contrast controls.

The ASCII artwork must remain the primary visual focus.

### **Main screen layout**

On initial load, show a full-screen immersive canvas.

Do not display a conventional dashboard as the default landing experience.

The canvas should occupy the entire available viewport.

The editing interface must be a collapsible floating HUD.

Keyboard shortcut:

- H: Toggle HUD.
- Space: Pause/resume animation.
- R: Reset animation.
- F: Toggle fullscreen.
- Escape: Exit modal/fullscreen where appropriate.

Provide an onboarding overlay only when the user has no active media or has not completed initial setup.

Include built-in demonstrations so users can explore the experience without uploading anything.

# **PART 3 — RECOMMENDED TECH STACK**

Use a modular architecture. Do not introduce unnecessary libraries or duplicate responsibilities.

| Layer              | Recommended technology                        |
| ------------------ | --------------------------------------------- |
| Frontend           | Next.js + React + TypeScript                  |
| Styling            | Tailwind CSS                                  |
| UI primitives      | Radix UI / shadcn/ui                          |
| Motion             | Framer Motion                                 |
| Rendering          | WebGL2 + GLSL                                 |
| Advanced rendering | WebGPU                                        |
| Fallback renderer  | Canvas 2D                                     |
| Image processing   | Web Workers + OffscreenCanvas                 |
| Video              | HTMLVideoElement + requestVideoFrameCallback  |
| Webcam             | MediaDevices API                              |
| Facial landmarks   | MediaPipe Tasks Vision                        |
| Segmentation       | MediaPipe Image Segmenter / ONNX Runtime Web  |
| Audio              | Web Audio API                                 |
| Export             | SVG, Blob, MediaRecorder, WebCodecs           |
| Client persistence | IndexedDB + sessionStorage                    |
| Server             | Next.js API / Node.js                         |
| Database           | PostgreSQL                                    |
| ORM                | Prisma or Drizzle                             |
| Authentication     | Auth.js                                       |
| Object storage     | S3-compatible storage                         |
| Payments           | Stripe or region-appropriate payment provider |
| Deployment         | Vercel                                        |
| Error monitoring   | Sentry                                        |
| Analytics          | Privacy-conscious event analytics             |
| Testing            | Vitest + Playwright                           |
| CI/CD              | GitHub Actions                                |

### **Engineering rule**

Do not force every technology into the initial implementation.

Build a functioning Canvas 2D or WebGL2 renderer first. Add WebGPU as a progressive enhancement with capability detection.

Use actual benchmark results to decide when to activate each rendering path.

# **PART 4 — CORE ASCII RENDERING ENGINE**

This is the heart of the application.

Build a reusable rendering subsystem independent of React component rendering.

## **4.1 Supported media**

Implement a unified media ingestion interface.

```
type MediaSource =
  | {
      type: "image";
      file: File;
    }
  | {
      type: "video";
      file: File;
    }
  | {
      type: "gif";
      file: File;
    }
  | {
      type: "webcam";
      stream: MediaStream;
    };
```

Requirements:

- JPG, JPEG, PNG, WebP.
- MP4 and WebM.
- Animated GIF.
- Live webcam.
- Drag-and-drop.
- File picker.
- Clipboard image paste where supported.
- URL import only through an explicit user action and safe URL validation.

All media must be processed locally by default.

Never automatically upload user media.

## **4.2 Rendering architecture**

Implement three renderers:

**Renderer A — Canvas 2D**

- Compatibility fallback.
- ASCII character placement.
- Basic color rendering.
- Export support.

**Renderer B — WebGL2**

- Primary accelerated renderer.
- Shader-based luminance calculations.
- GPU character atlas.
- Edge-aware character mapping.
- Palette application.
- Animation effects.

**Renderer C — WebGPU**

- Optional advanced renderer.
- Compute-based image processing.
- Parallel character mapping.
- GPU-accelerated post-processing.
- Advanced particle effects.

Define a common interface:

```
interface ASCIIRenderer {
  initialize(canvas: HTMLCanvasElement): Promise<void>;
  loadSource(source: MediaSource): Promise<void>;
  updateSettings(settings: RenderSettings): void;
  render(timestamp: number): void;
  pause(): void;
  resume(): void;
  captureFrame(): Promise<Blob>;
  destroy(): void;
}
```

Implement automatic renderer selection and fallback.

## **4.3 Character mapping algorithm**

For every image frame:

1. Normalize source dimensions.
2. Calculate output grid dimensions.
3. Sample source pixels.
4. Calculate luminance.
5. Apply gamma correction.
6. Adjust shadow and highlight levels.
7. Calculate Sobel edge intensity.
8. Combine luminance and edge information.
9. Map the final intensity to a character.
10. Apply foreground/background color.
11. Render glyphs through a character atlas or text renderer.

Use the luminance equation:

Y = 0.2126R + 0.7152G + 0.0722B

Normalize RGB channels to the expected color space before processing.

Implement Sobel edge detection using horizontal and vertical convolution kernels.

Combine edge strength with luminance through configurable weights:

```
interface MappingSettings {
  luminanceWeight: number;
  edgeWeight: number;
  gamma: number;
  shadowLift: number;
  contrast: number;
  sharpening: number;
}
```

Do not use a fixed global threshold for every image.

Implement adaptive mapping where possible.

## **4.4 Unsharp-mask sharpening**

Use a 4-neighbor sharpening kernel.

```
 0 -1  0
-1  5 -1
 0 -1  0
```

Provide an adjustable sharpening strength.

Ensure the operation does not introduce excessive noise.

## **4.5 Density and detail controls**

Support adjustable character cell dimensions:

- 4px: Ultra-dense.
- 6px: High detail.
- 8px: Balanced.
- 10px: Standard.
- 12px: Low density.
- 14px: Artistic.
- 16px: Abstract.
- 18px: Large glyph composition.

Allow custom values between 4px and 18px.

Maintain aspect-ratio correction based on font metrics.

## **4.6 Character libraries**

Implement the following presets:

ASCII:

```
@#%8&WM$*oahkbdpqwmZO0QLCJUYXzcvunxrjft/|()1{}[]?-_+~<>i!lI;:,"^`'.
```

Minimal:

```
@%#*+=-:.
```

Braille:

```
⠿⠷⠯⠟⠻⠽⠾⠶⠦⠤⠄
```

Block elements:

```
█▓▒░▀▄▌▐
```

Romantic:

```
♡ ♥ ✧ ✦ ✿ ❀ ❋ ⋆ ·
```

Unicode:

- Mathematical symbols.
- Geometric glyphs.
- Decorative symbols.
- Custom user-defined characters.

Character ramps must be configurable.

Sort or calibrate ramps according to actual glyph coverage, font metrics, and visual density rather than assuming Unicode character order corresponds to darkness.

Provide a live character-ramp editor.

## **4.7 Color processing**

Support:

- Original source color.
- Grayscale.
- Monochrome.
- Duotone.
- Custom foreground/background colors.
- Per-character color.
- Edge-only color.
- Background transparency.

Use a consistent color-management pipeline and test output consistency across renderers.

# **PART 5 — INTELLIGENT BACKGROUND REMOVAL**

Implement two background removal modes.

## **5.1 Instant flood-fill cutout**

For simple studio backgrounds:

- Sample corner and border colors.
- Estimate background similarity.
- Perform flood-fill segmentation.
- Apply configurable tolerance.
- Generate alpha transparency.
- Smooth boundaries.
- Remove isolated artifacts.

Controls:

- Background tolerance.
- Feathering.
- Edge smoothing.
- Invert mask.
- Restore brush.
- Erase brush.

The flood-fill operation must avoid incorrectly removing similarly colored foreground areas.

## **5.2 AI segmentation**

Integrate optional client-side ML segmentation.

Recommended:

- MediaPipe Image Segmenter.
- ONNX Runtime Web.
- Person segmentation models.
- Hair/portrait segmentation models where suitable.

Requirements:

- Model loading on demand.
- Local inference.
- WebGPU/WebGL/WASM fallback.
- Loading indicators.
- Model memory management.
- Adjustable segmentation threshold.
- Feathered mask.
- Hair-edge refinement where supported.

Never require an external inference API.

The application must continue working without ML models.

# **PART 6 — AI AUTO-RIGGING & FACIAL CALIBRATION**

Create an automatic portrait-rigging engine.

## **6.1 Landmark detection**

Use MediaPipe Face Landmarker or an equivalent client-side model.

Detect and normalize:

- Left eye.
- Right eye.
- Pupils/iris where supported.
- Upper and lower eyelids.
- Eyebrow regions.
- Face oval.
- Nose.
- Mouth.
- Chin.
- Hair region where supported by segmentation.
- Shoulder landmarks.
- Body pose.
- Hand landmarks and finger positions when visible.

Important distinction: Do not assume every feature is available from a single landmark model. Combine face landmarks, pose detection, hand landmarks, and segmentation models as separate optional capabilities.

## **6.2 Automatic rig initialization**

On media ingestion:

1. Detect face presence.
2. Run landmark inference.
3. Identify the dominant face.
4. Calculate eye centers.
5. Calculate face bounding region.
6. Estimate chin position.
7. Build normalized rig coordinates.
8. Initialize animation parameters.
9. Start living portrait mode.

Target a zero-manual-setup experience.

If no reliable face is detected, fall back to generic image-based animations.

## **6.3 Three-click manual calibration**

Provide fallback calibration:

1. Click left eye.
2. Click right eye.
3. Click chin.

Calculate:

- Eye distance.
- Face center.
- Face orientation estimate.
- Face scale.
- Vertical reference.
- Animation coordinate space.

Allow calibration reset.

## **6.4 Debug Adjust Mode**

Provide a visual editor with draggable handles.

Controls:

- Move.
- Width.
- Height.
- Scale.
- Rotation.
- Eye alignment.
- Chin alignment.
- Face center.
- Hair region.
- Shoulder region.

Provide:

- Drag handles.
- Precision sliders.
- Numeric input.
- Reset button.
- Undo/redo.
- Toggle landmark overlay.
- Toggle rig overlay.
- Toggle segmentation mask.
- Save calibration to the current project.

The rig must use normalized coordinates so it remains valid after resizing.

# **PART 7 — LIVING PORTRAIT ANIMATION ENGINE**

Implement a deterministic animation system driven by timestamps and configurable parameters.

Do not implement animations as unrelated hardcoded effects.

Use a shared animation state:

```
interface PortraitAnimationState {
  timestamp: number;
  blinkPhase: number;
  eyeTargetX: number;
  eyeTargetY: number;
  breathingPhase: number;
  hairWindStrength: number;
  cursorPosition: { x: number; y: number };
  spotlightStrength: number;
  shockwaves: Shockwave[];
}
```

## **7.1 Natural blinking**

Implement:

- Curved eyelid closure.
- Smooth easing.
- Independent eye timing where appropriate.
- Randomized natural intervals.
- Occasional double-blinks.
- Configurable blink frequency.
- Blink intensity.

Use landmark-aware geometry or a local deformation field to animate the eye region.

Avoid simply drawing a black line over the eyes.

## **7.2 Eye tracking**

Implement:

- Cursor tracking.
- Smooth interpolation.
- Configurable tracking strength.
- Movement limits.
- Natural return-to-center behavior.

Avoid excessive eye displacement.

## **7.3 Chest breathing**

Create subtle breathing motion.

Use pose landmarks or an approximate torso region.

Parameters:

- Breathing speed.
- Amplitude.
- Smoothness.
- Enable/disable.

Apply subtle local displacement instead of scaling the entire portrait.

## **7.4 Wind-blown hair**

Use segmentation and hair-region masks where available.

Implement:

- Directional wind.
- Procedural strands.
- Sinusoidal displacement.
- Multiple movement frequencies.
- Wind intensity slider.
- Direction selector.

When no hair segmentation is available, provide a restrained generic particle effect rather than distorting unrelated foreground content.

## **7.5 Interactive cursor spotlight**

Support:

- Cursor-following glow.
- Radial falloff.
- Adjustable radius.
- Adjustable intensity.
- Color selection.

## **7.6 Pointer repulsion**

Create an interaction field that gently displaces nearby ASCII particles or glyph positions away from the pointer.

Controls:

- Radius.
- Strength.
- Decay.
- Recovery speed.

## **7.7 Click shockwaves**

On click:

- Spawn expanding ripple.
- Animate the ripple over time.
- Apply subtle character displacement.
- Support multiple simultaneous ripples.
- Fade out naturally.

Implement an object pool to avoid unnecessary allocations.

# **PART 8 — CINEMATIC REVEAL & TRANSITION LIBRARY**

Implement at least 16 independently selectable animations.

Every animation must support:

- Duration.
- Easing.
- Intensity.
- Direction where applicable.
- Delay.
- Repeat.
- Pause.
- Restart.
- Reduced-motion alternative.
- Randomized seed where applicable.

### **Romantic animations**

1. Rose Bloom
   - ASCII characters appear through expanding rose-shaped masks.
   - Pink and rose-gold particles.
   - Organic radial reveal.
2. Heartbeat Starlight
   - Characters illuminate with heartbeat-inspired pulses.
   - Star particles appear around the portrait.
3. Falling Petals
   - Falling petal particles reveal the portrait.
   - Natural gravity and wind.
4. Romantic Embers
   - Glowing embers drift upward.
   - The portrait gradually emerges.

### **Cinematic animations**

5. Fade In.
6. Fade Out.
7. Fade In & Out Loop.
8. Aurora Curtain.
9. Golden Hour.
10. Vortex Spiral.
11. Pixelate Resolve.
12. Cinematic Decode.
13. Iris Pulse.
14. Laser Scan.
15. Matrix Cascade.
16. Starlight Assemble.

Implement the animation registry:

```
interface RevealAnimation {
  id: string;
  name: string;
  category: "romantic" | "cinematic" | "digital";
  defaultDuration: number;
  initialize(context: AnimationContext): void;
  update(time: number, context: AnimationContext): void;
  render(context: AnimationContext): void;
  reset(): void;
}
```

Use a shared rendering pipeline.

Do not duplicate the full renderer for every animation.

# **PART 9 — LIVE SHADER MODES**

Provide five primary modes.

## **9.1 Living Portrait**

Combines:

- Blinking.
- Eye tracking.
- Breathing.
- Hair motion.
- Cursor spotlight.
- Interactive ripples.

## **9.2 Matrix Rain**

- Falling glyphs.
- Vertical streams.
- Random character mutation.
- Green glow.
- Background trails.
- Portrait mask integration.

## **9.3 Cyber Glitch**

- Chromatic channel splitting.
- Scanline tearing.
- Horizontal displacement.
- Digital noise.
- Random glitch bursts.
- Adjustable intensity.

Provide an accessibility option to disable flashing.

## **9.4 Wave Pulse**

- Sinusoidal distortion.
- Radial wave propagation.
- Frequency control.
- Amplitude control.
- Phase control.

## **9.5 Audio-Reactive Mode**

Use the Web Audio API.

Sources:

- Uploaded audio file.
- Microphone input.

Implement:

- Frequency analysis.
- Bass response.
- Mid-frequency response.
- High-frequency response.
- Audio-driven glow.
- Audio-driven ripples.
- Audio-driven character brightness.
- Audio-driven particle motion.

Use AudioContext and AnalyserNode.

Microphone access must require explicit permission.

Never record or transmit microphone audio by default.

# **PART 10 — THEME STUDIO**

Provide six built-in themes.

1. Original Color.
2. Neon Cyan.
3. Matrix Green.
4. Amber CRT.
5. Paper Ink.
6. Rose Gold.

Each theme must define:

```
interface ASCIITheme {
  id: string;
  name: string;
  foreground: string;
  background: string;
  accent: string;
  glow: string;
  particleColor: string;
  shadowColor: string;
}
```

Implement a Custom Palette Builder.

Features:

- Color picker.
- HEX input.
- RGB input.
- Foreground/background controls.
- Accent color.
- Glow intensity.
- Gradient presets.
- Save custom theme.
- Duplicate theme.
- Delete custom theme.
- Import/export theme JSON.

# **PART 11 — STUDIO HUD & USER EXPERIENCE**

Create a collapsible floating glassmorphic control panel.

Suggested sections:

### **Media**

- Upload image.
- Upload video.
- Upload GIF.
- Webcam.
- Built-in demos.
- Replace source.
- Remove source.

### **Rendering**

- Density.
- Character ramp.
- Contrast.
- Brightness.
- Gamma.
- Edge strength.
- Sharpening.
- Color mode.

### **Animation**

- Living Portrait.
- Reveal selector.
- Animation duration.
- Playback.
- Loop.
- Reset.

### **Interaction**

- Eye tracking.
- Blinking.
- Breathing.
- Wind.
- Spotlight.
- Pointer repulsion.
- Shockwaves.

### **Effects**

- Matrix.
- Glitch.
- Wave.
- Audio-reactive.
- Particle intensity.

### **Appearance**

- Themes.
- Custom palette.
- Background.
- Transparency.
- Glow.

### **Export**

- Snapshot.
- SVG.
- Text.
- Video.
- HTML.
- Embed.
- Gift link.

Use responsive control groups, tooltips, clear active states, keyboard navigation, and sensible defaults.

On mobile, convert the HUD into a bottom sheet.

# **PART 12 — SESSION PERSISTENCE & LOCAL STORAGE**

Implement a temporary project persistence system.

Use:

- sessionStorage for lightweight session metadata.
- IndexedDB for larger binary assets and project state.

Persist:

- Uploaded media.
- Calibration landmarks.
- Custom character ramps.
- Selected theme.
- Rendering parameters.
- Animation selection.
- Animation settings.
- Custom palette.
- Playback state where appropriate.

Requirements:

- Reload restoration.
- Versioned persistence schema.
- Expiration and cleanup.
- Storage quota detection.
- Graceful failure.
- Clear session button.
- Explicit user control over deletion.

Never overwrite built-in demos with uploaded user content.

Use separate namespaces:

```
builtin:demos/*
session:current-project
session:assets/*
user:local-projects/*
user:preferences
```

Do not serialize large binary media into localStorage.

Do not assume browser storage is permanent or guaranteed to survive browser eviction.

# **PART 13 — EXPORT ECOSYSTEM**

All exports must represent the actual rendered experience, not a simplified substitute.

## **13.1 High-resolution PNG**

- Snapshot of current stage.
- 2x and 4x export scaling.
- Optional transparent background.
- Correct aspect ratio.
- Optional metadata.

## **13.2 SVG export**

Generate vector-based ASCII output.

Requirements:

- Individual text glyphs or optimized text groups.
- Embedded theme information.
- Preserved colors.
- Preserved positioning.
- Optional transparent background.
- Scalable output.

Escape all text content correctly.

## **13.3 Plain-text ASCII export**

Export:

- .txt.
- .asc.
- Copy-to-clipboard.
- Unicode preservation.
- Monospaced formatting.

## **13.4 Single-file HTML export**

Generate a self-contained HTML experience containing:

- ASCII portrait.
- Embedded image or rendered data.
- CSS.
- JavaScript.
- Theme.
- Animation settings.
- Optional audio asset.

The file must work offline when opened locally, subject to browser security limitations.

Sanitize all embedded content.

## **13.5 Video recording**

Support:

- MP4 where supported.
- WebM.
- GIF.

Implement recording using MediaRecorder and WebCodecs where available.

Requirements:

- 1080p.
- 1440p.
- 4K on supported hardware.
- 24, 30, and 60 FPS presets.
- Duration selector.
- Audio inclusion option.
- Progress indicator.
- Cancellation.
- Export failure recovery.

Use actual browser codec support detection.

Do not claim MP4 support when the selected browser does not provide a suitable encoder.

Use a compatible fallback or offer WebM.

For GIF, implement frame sampling, palette quantization, and dithering using a suitable encoder.

For 4K export, render at the target output resolution rather than enlarging a low-resolution screen capture.

## **13.6 Embed widget**

Generate:

- iframe embed.
- Script embed.

Provide configurable:

- Width.
- Height.
- Theme.
- Autoplay.
- Loop.
- Interaction.
- Controls visibility.

Implement sandboxing, origin validation, and strict message validation for cross-origin communication.

Notion does not guarantee arbitrary script execution. Provide an iframe URL that can be embedded where supported, alongside a fallback HTML link.

# **PART 14 — ROMANTIC GREETING & GIFT STUDIO**

Create a dedicated experience for personalized digital gifts.

Users can:

1. Upload a portrait.
2. Select a romantic animation.
3. Choose a color theme.
4. Add a dedication message.
5. Upload optional background music.
6. Preview the result.
7. Generate a shareable link.

Example dedication:

"Every little moment with you feels like a beautiful constellation. You make my world brighter."

Provide customizable:

- Recipient name.
- Sender name.
- Dedication.
- Reveal animation.
- Music.
- Background.
- Accent color.
- Opening experience.

## **Share-link architecture**

A shareable link should contain a unique project identifier.

For private gift links:

- Generate an unguessable token.
- Use expiring signed access where appropriate.
- Allow revocation.
- Support optional password protection.
- Provide deletion controls.

Do not place private media or large assets directly inside URL query parameters.

Store shared assets in cloud object storage only after explicit user consent.

The recipient must be able to open the experience without creating an account.

# **PART 15 — FULL-STACK PRODUCT ARCHITECTURE**

Use a modular monorepo where practical.

Suggested structure:

```
living-ascii-studio/
│
├── apps/
│   ├── web/
│   └── api/
│
├── packages/
│   ├── ascii-engine/
│   ├── graphics-core/
│   ├── facial-rig/
│   ├── animation-engine/
│   ├── audio-engine/
│   ├── export-engine/
│   ├── ui/
│   ├── shared-types/
│   └── storage/
│
├── public/
│   ├── demos/
│   ├── fonts/
│   ├── icons/
│   └── models/
│
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── visual/
│   └── e2e/
│
├── docs/
│   ├── architecture/
│   ├── api/
│   ├── rendering/
│   └── deployment/
│
└── README.md
```

Keep graphics and animation logic outside React components.

Use React for state orchestration and UI composition, not per-frame graphics calculations.

## **15.1 Frontend state architecture**

Use Zustand or an equivalent lightweight state manager.

Separate:

- Application state.
- Media state.
- Renderer state.
- Animation state.
- Calibration state.
- Theme state.
- Export state.
- Subscription state.

Do not place every video frame or animation update inside global React state.

Use direct renderer references, refs, and worker messaging for high-frequency operations.

## **15.2 Database schema**

Use PostgreSQL.

Create the following entities:

### **User**

- id
- email
- displayName
- avatarUrl
- subscriptionTier
- createdAt
- updatedAt

### **Project**

- id
- userId
- title
- description
- visibility
- configuration JSON
- thumbnailUrl
- createdAt
- updatedAt

### **ProjectAsset**

- id
- projectId
- storageKey
- assetType
- mimeType
- sizeBytes
- checksum
- createdAt

### **ProjectCalibration**

- id
- projectId
- landmarkData JSON
- manualAdjustments JSON
- version
- updatedAt

### **Theme**

- id
- userId
- name
- palette JSON
- isPublic
- createdAt

### **SharedExperience**

- id
- projectId
- shareTokenHash
- title
- dedication
- animationConfig JSON
- audioAssetId
- expiresAt
- passwordHash
- revokedAt
- createdAt

### **GalleryItem**

- id
- projectId
- userId
- title
- description
- thumbnailUrl
- category
- moderationStatus
- publishedAt

### **Subscription**

- id
- userId
- provider
- providerCustomerId
- providerSubscriptionId
- tier
- status
- currentPeriodEnd

### **UsageRecord**

- id
- userId
- action
- units
- metadata JSON
- createdAt

Enforce ownership checks and row-level authorization.

Never trust userId or project ownership supplied directly by the client.

## **15.3 Authentication**

Support:

- Email authentication.
- Google OAuth.
- Account recovery.
- Session management.
- Account deletion.
- Data export.

Guest users must be able to use the local studio without registering.

## **15.4 API architecture**

Suggested endpoints:

```
POST   /api/projects
GET    /api/projects
GET    /api/projects/:id
PATCH  /api/projects/:id
DELETE /api/projects/:id

POST   /api/assets
DELETE /api/assets/:id

POST   /api/shares
GET    /api/shares/:token
DELETE /api/shares/:id

POST   /api/gallery
GET    /api/gallery
DELETE /api/gallery/:id

GET    /api/account
GET    /api/subscription
POST   /api/billing/checkout
POST   /api/billing/webhook
```

Use signed upload URLs for explicitly consented cloud uploads.

Implement rate limiting, validation, authorization, CSRF protection where applicable, secure cookies, and webhook signature verification.

# **PART 16 — PRIVACY, SECURITY & TRUST**

Privacy is a core product differentiator.

Rules:

1. Uploaded media remains local unless the user explicitly saves or shares it.
2. Webcam access requires explicit browser permission.
3. Microphone access requires explicit browser permission.
4. No background recording.
5. No automatic media uploads.
6. No biometric identity recognition.
7. Facial landmarks are used only for visual animation and calibration.
8. Allow deletion of local assets.
9. Do not expose private media through public gallery endpoints.
10. Validate and sanitize every exported HTML document.
11. Use Content Security Policy.
12. Protect against XSS and malicious SVG payloads.
13. Restrict remote media imports and mitigate SSRF in server-side fetch workflows.
14. Do not allow arbitrary script execution through embed configurations.
15. Provide transparent privacy documentation.

Separate temporary client-side processing from authenticated cloud persistence.

# **PART 17 — PERFORMANCE ENGINEERING**

Target 60 FPS for supported desktop devices.

Define performance budgets:

| Metric                      | Target                                     |
| --------------------------- | ------------------------------------------ |
| Target rendering rate       | 60 FPS                                     |
| Frame budget                | 16.67 ms                                   |
| UI interaction latency      | Under 100 ms                               |
| Basic editor initialization | Under 2 seconds on representative hardware |
| HUD responsiveness          | Under 100 ms                               |
| Unnecessary React rerenders | Minimize                                   |
| Long main-thread tasks      | Avoid                                      |
| Memory leaks                | Zero                                       |
| Unbounded particle growth   | Zero                                       |

These are engineering targets, not universal guarantees.

Use:

- requestAnimationFrame.
- OffscreenCanvas.
- Web Workers.
- GPU texture reuse.
- Object pooling.
- Adaptive resolution.
- Frame skipping when overloaded.
- Efficient character atlases.
- Incremental processing.
- Lazy model loading.

For 4K export, use a separate export rendering pipeline.

Monitor:

- Average FPS.
- Frame-time percentiles.
- GPU failures.
- Memory usage where observable.
- Model inference latency.
- Export duration.

Implement quality adaptation:

If frame time exceeds the budget:

1. Reduce rendering resolution.
2. Reduce particle count.
3. Reduce expensive post-processing.
4. Reduce inference frequency.
5. Switch to a simpler renderer if necessary.

Never silently compromise the saved project settings.

# **PART 18 — ACCESSIBILITY & RESPONSIVE DESIGN**

Support:

- Keyboard navigation.
- Screen-reader labels.
- Visible focus states.
- Reduced motion.
- High-contrast controls.
- Colorblind-friendly control indicators.
- Touch interactions.
- Mobile HUD.
- Tablet layouts.

Do not rely exclusively on color to communicate selected states.

Animations involving rapid flashes must include controls to disable or reduce them.

# **PART 19 — MONETIZATION & SUBSCRIPTION STRATEGY**

Build a freemium business model.

### **Free — Local Studio**

- Unlimited local image conversions, subject to device capability.
- Standard ASCII renderer.
- Basic character ramps.
- Basic themes.
- Living Portrait with basic interactions.
- Standard animations.
- PNG export.
- Text export.
- Local session persistence.
- Built-in demos.

### **Pro — Creator Studio**

Indicative pricing:

- ₹299/month.
- ₹2,499/year.

Features:

- High-resolution exports.
- 4K video export on supported hardware.
- Advanced animation library.
- AI segmentation models.
- Advanced facial calibration.
- Custom themes.
- Custom character libraries.
- SVG export.
- MP4/WebM export where supported.
- Custom embeds.
- No watermark.
- Saved cloud projects.
- Private gift links.

### **Studio / Commercial**

Indicative pricing:

- ₹799/month.
- ₹6,999/year.

Features:

- Everything in Pro.
- Commercial usage rights subject to license.
- Advanced embed customization.
- Higher cloud storage limits.
- Public gallery customization.
- Team collaboration.
- Project sharing.
- Priority support.
- Extended export presets.

These are proposed pricing hypotheses, not validated market prices. Test willingness to pay before locking them.

### **Monetization constraints**

Do not lock basic local rendering behind a subscription.

Clearly distinguish local features from cloud-backed features.

Never upload media to enforce a subscription.

Use entitlement checks on both client and server for paid cloud functionality.

# **PART 20 — PUBLIC COMMUNITY GALLERY**

Create a discoverable gallery for user-generated artwork.

Features:

- Public profiles.
- Featured artworks.
- Latest creations.
- Trending creations.
- Search.
- Categories.
- Theme filters.
- Likes.
- Sharing.
- Report content.
- Moderation.

Only publish projects when the user explicitly chooses public visibility.

Implement:

- Content moderation.
- Abuse prevention.
- Upload validation.
- Rate limiting.
- Copyright reporting workflow.
- Privacy controls.
- Takedown functionality.

Do not expose original source photographs unless the creator explicitly permits it.

# **PART 21 — TESTING & QUALITY ASSURANCE**

Implement a proper testing strategy.

## **Unit tests**

Test:

- Luminance calculation.
- Gamma transformation.
- Sobel filters.
- Character mapping.
- Aspect ratio.
- Sharpening.
- Animation easing.
- Landmark normalization.
- Color conversion.
- Export serialization.

## **Integration tests**

Test:

- Image ingestion.
- Video ingestion.
- Webcam initialization.
- Renderer switching.
- Landmark initialization.
- Manual calibration.
- Theme switching.
- Animation playback.
- IndexedDB persistence.
- Export pipeline.

## **End-to-end tests**

Use Playwright.

Validate:

1. Open application.
2. Load built-in demo.
3. Upload image.
4. Change character ramp.
5. Change density.
6. Activate living portrait.
7. Toggle HUD.
8. Start reveal.
9. Capture PNG.
10. Export SVG.
11. Reload page.
12. Restore session.

## **Browser coverage**

Test current supported versions of:

- Chrome.
- Edge.
- Firefox.
- Safari.

Test mobile browsers separately.

Test WebGL2, WebGPU, WASM, MediaRecorder, and WebCodecs feature detection.

## **Visual regression**

Create reference screenshots for:

- Default stage.
- Each theme.
- Romantic animations.
- Matrix mode.
- Cyber Glitch.
- Mobile HUD.
- Export previews.

# **PART 22 — PHASED DEVELOPMENT ROADMAP**

Execute the project through the following phases.

## **Phase 0 — Architecture & Foundation**

Deliver:

- Product specification.
- Technical architecture.
- Repository structure.
- Type definitions.
- Design system.
- Development environment.
- CI setup.

Acceptance criteria:

- Project builds.
- TypeScript checks pass.
- Lint passes.
- Basic application loads.

## **Phase 1 — Core ASCII Studio**

Implement:

- Image upload.
- Canvas rendering.
- Character mapping.
- Character ramps.
- Density.
- Brightness.
- Contrast.
- Themes.
- Full-screen stage.
- Collapsible HUD.

Acceptance:

\- User can upload an image and interactively customize the ASCII output.

## **Phase 2 — GPU Rendering**

Implement:

- WebGL2 renderer.
- Character atlas.
- Sobel processing.
- Sharpening.
- GPU palette processing.
- Renderer fallback.
- Performance monitoring.

Acceptance:

\- Stable interactive rendering with benchmark evidence.

## **Phase 3 — Video & Webcam**

Implement:

- MP4/WebM.
- GIF.
- Webcam.
- Media lifecycle.
- Playback controls.
- Frame scheduling.
- Cleanup.

Acceptance:

\- All supported media types render correctly and stop cleanly.

## **Phase 4 — Background Intelligence**

Implement:

- Flood-fill removal.
- Alpha masking.
- Client-side AI segmentation.
- Edge smoothing.
- Fallback behavior.

Acceptance:

\- Simple backgrounds can be removed instantly, and optional ML segmentation improves complex portrait cutouts.

## **Phase 5 — Facial Auto-Rigging**

Implement:

- Facial landmarks.
- Automatic rig initialization.
- Three-click calibration.
- Debug Adjust Mode.
- Calibration persistence.

Acceptance:

\- A detected portrait can initialize its animation rig without manual calibration.

## **Phase 6 — Living Portrait**

Implement:

- Blinking.
- Eye tracking.
- Breathing.
- Hair wind.
- Spotlight.
- Pointer repulsion.
- Shockwaves.

Acceptance:

\- All effects can be independently controlled and work with supported rig data.

## **Phase 7 — Animation Library**

Implement all 16 reveal animations.

Acceptance:

\- Every animation can start, stop, pause, restart, and loop where applicable.

## **Phase 8 — Shader & Audio Lab**

Implement:

- Matrix Rain.
- Cyber Glitch.
- Wave Pulse.
- Audio analysis.
- Microphone support.

Acceptance:

\- Audio permissions and resource cleanup work correctly.

## **Phase 9 — Export Center**

Implement:

- PNG.
- SVG.
- Text.
- HTML.
- WebM/MP4 where supported.
- GIF.
- Embed generation.

Acceptance:

\- Every supported export can be downloaded and independently opened or played.

## **Phase 10 — Gift Studio**

Implement:

- Dedications.
- Romantic templates.
- Music.
- Share tokens.
- Expiry.
- Revocation.
- Recipient experience.

Acceptance:

\- A recipient can open a shared gift without registration.

## **Phase 11 — Accounts & Cloud Projects**

Implement:

- Authentication.
- PostgreSQL.
- Project management.
- Explicit asset uploads.
- Saved themes.
- Subscriptions.

Acceptance:

\- Ownership, privacy, and authorization tests pass.

## **Phase 12 — Gallery & Monetization**

Implement:

- Public gallery.
- Moderation.
- Billing.
- Entitlements.
- Usage records.
- Upgrade experience.

Acceptance:

\- Complete purchase, entitlement, cancellation, and access-control flows.

## **Phase 13 — Production Hardening**

Implement:

- Browser compatibility.
- Security audits.
- Performance profiling.
- Accessibility.
- Error monitoring.
- Documentation.
- Deployment.
- Backup and recovery.

Acceptance:

\- Production deployment passes release checklist.

# **PART 23 — DEFINITION OF DONE**

The product is not complete until:

1. All supported media types work.
2. ASCII rendering works without server uploads.
3. The renderer has tested fallback paths.
4. Character density and mapping are customizable.
5. Facial auto-rigging works when compatible models detect a face.
6. Manual calibration works.
7. Debug Adjust Mode works.
8. Living Portrait effects are functional.
9. All 16 reveal animations are implemented.
10. All five shader modes are functional.
11. Themes and custom palettes work.
12. Local persistence works.
13. PNG, SVG, text, HTML, and supported video exports work.
14. Gift links work with proper access controls.
15. Authentication and cloud projects work.
16. Billing and entitlements work.
17. Security tests pass.
18. Accessibility checks pass.
19. Performance has been measured on representative devices.
20. Production deployment and documentation are complete.

# **PART 24 — STRICT ENGINEERING RULES**

- Do not build the entire project in one giant component.
- Do not place graphics calculations in React render cycles.
- Do not use setInterval for frame rendering.
- Use requestAnimationFrame or appropriate media frame scheduling.
- Do not store large media files in localStorage.
- Do not automatically upload private user content.
- Do not assume WebGPU exists.
- Do not assume every video codec is supported.
- Do not hardcode model output or facial landmarks.
- Do not fake facial animation when no compatible rig exists.
- Do not expose API keys in frontend code.
- Do not trust client-side subscription checks.
- Do not implement nonfunctional UI controls.
- Do not claim export success without producing a valid file.
- Do not use unbounded animation loops or particle arrays.
- Clean up every event listener, worker, media stream, texture, buffer, and AudioContext.
- Use strict TypeScript.
- Use reusable modules.
- Write tests alongside features.
- Document architectural decisions.
- Keep the application runnable after every development phase.

# **FINAL DELIVERY REQUIREMENTS**

At completion, provide:

1. Complete source code.
2. Production-ready frontend.
3. Backend and database implementation.
4. Working graphics engine.
5. Animation library.
6. Facial calibration engine.
7. Export pipeline.
8. Authentication and billing.
9. Database migrations.
10. Automated test suite.
11. Deployment configuration.
12. Environment variable documentation.
13. Architecture documentation.
14. Performance benchmark report.
15. Security checklist.
16. Complete README.
17. Known limitations and future improvements.

Start with Phase 0, create the architecture, and then implement Phase 1.

Do not attempt to claim the entire product is complete after generating only the initial frontend.

Continue phase by phase until the Definition of Done is satisfied.

**The final outcome must be a real, usable, premium-quality Interactive Animated ASCII Portrait platform—not a static concept, not a prototype, and not a landing-page-only implementation.**

# **PART 3 — ADDITIONAL ARCHITECTURAL BLUEPRINT**

The master prompt above defines what to build. These are the most important architectural decisions I recommend enforcing while implementing it.

## **1. Rendering engine architecture**

## **Unified graphics pipeline**

**Media Input**

Image · Video · GIF · Webcam

**Media Processing Layer**

Decode · Resize · Normalize · Color conversion

**Intelligence Layer**

Face landmarks · Segmentation · Calibration · Audio analysis

**Canvas 2D**

Fallback

**WebGL2**

Primary

**WebGPU**

Advanced

**Composition & Animation Engine**

ASCII mapping · Rig deformation · Shaders · Particles · Transitions

**Output Layer**

Live stage · PNG · SVG · HTML · Video · GIF · Embed

**Important:** Keep the rendering engine framework-independent. React should orchestrate the studio, while the graphics engine owns the animation loop and frame processing.

## **2. Recommended project module boundaries**

| Package               | Responsibility                        |
| --------------------- | ------------------------------------- |
| `ascii-engine`        | Character mapping and glyph rendering |
| `graphics-core`       | WebGL2, WebGPU and Canvas             |
| `media-engine`        | Image, video, GIF, webcam             |
| `portrait-rig`        | Landmarks and facial animation        |
| `segmentation-engine` | Background removal                    |
| `animation-engine`    | Reveals, transitions and particles    |
| `audio-engine`        | Audio analysis and synchronization    |
| `export-engine`       | PNG, SVG, HTML and video              |
| `project-storage`     | IndexedDB and cloud projects          |
| `studio-ui`           | HUD, controls and application shell   |

This separation will make the product easier to test, scale, optimize and eventually license as an embeddable graphics SDK.

## **3. Visual direction and experience references**

[ASCII Portraits - 2022 :: Behance](https://images.openai.com/static-rsc-4/J4BtOrbsIZwXOmLGzGcK18xnzVgAGLOo658Jq7wtZVhWI0xFBVbAIxLZhUlnZz4brURD_9i9x31mncZTeQkdMYrjnWXvjVU1x1kdGxUVYJ26A_Eke3vOfLGg5zg-wg4Ox_tQXgbzw2SR0OuuU2iqcCNByzMia3BIo3XwvHHqKgY?purpose=inline)

**Paper Ink / Original**

Elegant typography, high contrast and portrait clarity.

[LUCY — Delysium AI. The First AI-Powered Web3 OS — Lucy | by Godiwni | Medium](https://images.openai.com/static-rsc-4/5rDCj0YB1GXkjiZfKrtnGpNhUcEpKbcd2NCoq35QuYbDqgmrk8lOS_WPMRJcIr0wCDkRMbWYbr9xoo95o_0eKFK9cEqLjOxMjcvsFmnZpQA0vfH2zIRlboxqubF8GMiRrdlvvqZ3VtnbuQw2wsMRb6ibkHLosTfUUyHnfm2Sx9E?purpose=inline)

**Neon Cyan**

Glowing glyphs and futuristic lighting.

[ASCII Portraits - 2022 :: Behance](https://images.openai.com/static-rsc-4/tkLOCdarCLbyIz9rUN1wxpIPL2OrAysT-PHXfEU8yTH2ImufaULSyQq_pTPMhcZ0ObvN36Ytk2oBwBDfhR6DLBTbcBNTK8F9jVNE1LG2GFugX5RizCADVAhQplFic4RAyzbDdgEVoZIi3MPFTarOG_feEWanhGknYzg0voHOx3s?purpose=inline)

**Rose Gold**

Romantic gifting and personalized experiences.

[Free AI ASCII Art Generator Online - AiDesign](https://images.openai.com/static-rsc-4/koXqYG4zh1x3HaJFMoz_qe83E-Z0TJGaMclUda9KLvEEgDVN2M55Zion0pjQ5ti1We3-p0BBkSxaKtwLGsiiXthoPvWH0-xTTAvkQMwAaCGH0BQ3WI9Xpf8PdBSBeZBLAnfdzAzgFHREkqXLyy8MUGdcuK31ogDPc4P4r-EtbgA?purpose=inline)

**Matrix Green**

Dynamic character streams and cyber aesthetics.

# **PART 4 — WHAT I WOULD PRIORITIZE**

Although the complete product has 13 development phases, I would not build all features simultaneously.

The following sequence gives the best balance between product differentiation, engineering risk, and time to a usable product.

## **Recommended release strategy**

1. **Release 1 — ASCII Studio**

   Highest priority

   Image upload, GPU renderer, density, glyphs, themes, full-screen HUD, PNG and SVG.
2. **Release 2 — Living Portrait**

   Automatic face landmarks, eye movement, blinking, breathing, hair motion, calibration.
3. **Release 3 — Animation Lab**

   Sixteen reveals, shader modes, particles, interactive effects and audio reactivity.
4. **Release 4 — Creator Studio**

   Video export, GIF, HTML, embed widgets, saved projects and custom themes.
5. **Release 5 — Gift & Community**

   Romantic greeting links, cloud storage, public gallery, accounts and monetization.

## **Five engineering challenges that deserve special attention**

1\. **True facial animation:** Landmark detection alone does not make a portrait blink. You need a deformation or compositing system that modifies the correct facial region while preserving the underlying portrait.

2\. **GPU text rendering:** Drawing thousands of individual text glyphs per frame can become expensive. Use glyph atlases, instanced rendering, and GPU-side composition where possible.

3\. **Video recording:** Recording a 4K animated canvas while maintaining an interactive 60 FPS preview is a separate workload. Build a dedicated export pipeline.

4\. **Hair animation:** Realistic hair movement requires a segmentation mask and a deformation field or strand representation. A simple wave shader across the entire portrait will look artificial.

5\. **Browser limitations:** WebGPU, WebCodecs, codecs, microphone permissions, and local file access vary across browsers. Feature detection and graceful fallback are mandatory.

# **PART 5 — FINAL IMPLEMENTATION INSTRUCTIONS**

When you give this prompt to an AI coding agent, use the following execution discipline:

- Start by analyzing the repository and available environment.
- Produce the technical architecture and implementation plan.
- Create the project structure.
- Implement Phase 0 and Phase 1 completely.
- Run the application and test it.
- Fix errors before progressing.
- Maintain an implementation checklist.
- Commit stable milestones.
- Do not skip acceptance criteria.
- Do not replace unfinished engineering with placeholder UI.

**My strongest recommendation:** Make the ASCII rendering engine and living portrait experience the core intellectual property of the product. Authentication, payments, galleries, and dashboards are comparatively straightforward. The real differentiation is the ability to turn a still human photograph into a convincing, responsive, animated ASCII portrait directly inside the browser.

That is what will make this product memorable rather than just another image-to-ASCII website.
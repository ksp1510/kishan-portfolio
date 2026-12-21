# 3D Animation Enhancement
## Product Requirements & Technical Design Specification

**Project:** Kishan Patel – Personal Portfolio  
**Domain:** patelkishan.me  
**Repository:** `ksp1510/kishan-portfolio`  
**Document Version:** 1.0  
**Status:** Proposed  
**Target Stack:** Next.js 16, React 19, Three.js, React Three Fiber, React Three Drei

---

# Part 1 – Product Requirements Document (PRD)

## 1. Overview

### 1.1 Objective

Enhance the existing 3D avatar and interactive portfolio experience to deliver a more immersive, polished and natural presentation.

The enhancement should retain the existing character model, portfolio identity, road-tour concept and established architecture while improving:

- Character realism and natural movement.
- Animation quality and transitions.
- Character interaction with visitors.
- Camera choreography.
- Environmental presentation.
- Rendering performance.
- Mobile and accessibility support.

The experience should feel like a professionally designed interactive digital environment rather than a conventional portfolio with an embedded 3D character.

### 1.2 Design Direction

**Hybrid interactive experience**

Combine an editorial, minimal portfolio interface with a polished 3D character experience.

Design principles:

1. Preserve the existing avatar's appearance, materials, textures and proportions.
2. Use natural and restrained animation.
3. Prioritize smoothness over animation complexity.
4. Make interactions context-aware.
5. Keep portfolio information accessible without requiring 3D interaction.
6. Avoid unnecessary visual effects and distracting animations.

## 2. Existing System

The current implementation includes:

| Component | Responsibility |
|---|---|
| `AvatarStage.tsx` | Avatar rendering, lighting, gestures and pointer tracking |
| `HeroGuide.tsx` | Hero-section avatar presentation |
| `GuideDock.tsx` | Floating avatar after leaving the hero |
| `GuideProvider.tsx` | Central guide state and interaction management |
| `GuideBubble.tsx` | Character dialogue interface |
| `RoadTour.tsx` | Interactive 3D walking tour |
| `Stage.tsx` | WebGL detection and error boundary |
| `script.ts` | Tour content and gesture definitions |
| `clips.ts` | Speech clip utilities |

Existing 3D assets:

- `public/models/model.glb`
- `public/models/gestures.glb`
- `public/models/walk.json`

Existing capabilities:

- Idle animation.
- Greeting, waving and looking gestures.
- Pointer-based head and upper-body tracking.
- Cross-fade transitions.
- 3D road tour with signboards.
- Walking animation.
- Responsive road environment.
- Reduced-motion handling.

These capabilities must be preserved unless an explicitly approved replacement is necessary.

## 3. Functional Requirements

### FR-01: Natural Character Behaviour

The avatar must appear alive even when the visitor is not interacting.

Required behaviours:

- Subtle breathing.
- Natural blinking.
- Eye movement.
- Slight posture adjustments.
- Occasional natural idle variations.
- Smooth return to the default pose.

Animation should not feel robotic or repetitive.

Breathing and posture changes must remain subtle enough that they do not distract from the portfolio content.

### FR-02: Eye and Head Tracking

Improve the existing pointer-tracking system.

Expected behaviour:

1. Track the visitor's pointer position.
2. Move the eyes toward the pointer first.
3. Allow the head to follow with a slight delay.
4. Introduce limited upper-body rotation.
5. Smoothly return to the neutral position when the pointer leaves.
6. Disable pointer tracking on touch-only devices.

Recommended initial limits:

| Body part | Maximum rotation |
|---|---:|
| Eyes | 10–15 degrees |
| Head yaw | 20 degrees |
| Head pitch | 10 degrees |
| Upper body yaw | 6 degrees |

Clamp all movements to avoid unnatural poses.

### FR-03: Character Entrance

Improve the initial avatar presentation.

Sequence:

1. Initialize the 3D scene.
2. Load and prepare the avatar.
3. Reveal the avatar with a subtle opacity transition.
4. Settle into the idle animation.
5. Trigger the greeting gesture.
6. Transition naturally into the idle state.

Target duration: approximately 1.5–2 seconds.

The entrance must play once per page visit rather than replaying whenever the component mounts during ordinary navigation or state updates.

### FR-04: Contextual Gestures

The avatar should react according to visitor actions.

| Interaction | Expected behaviour |
|---|---|
| First visit | Greeting |
| Pointer interaction | Eye and head tracking |
| Start tour | Greeting or welcoming gesture |
| Project section | Look toward relevant content |
| Experience section | Contextual look gesture |
| Contact section | Friendly wave |
| Tour completion | Return to idle |
| Tour termination | Return to neutral state |

Gestures must blend smoothly into and out of idle animation.

### FR-05: Animation Blending

Implement a consistent animation transition system.

Requirements:

- Maintain one base idle animation.
- Support contextual gesture overlays.
- Avoid abrupt animation changes.
- Prevent conflicting animations from controlling the same bones.
- Support repeated gestures.
- Handle interrupted animations.
- Reset gesture state correctly when a tour ends.

Initial transition targets:

| Transition | Duration |
|---|---:|
| Idle to gesture | 450 ms |
| Gesture to idle | 600 ms |
| Character entrance | 1.5–2 seconds |
| Pointer tracking settling | Approximately 400 ms |

### FR-06: Road Tour Enhancement

Retain the existing road-tour experience.

Improve:

- Environmental depth.
- Camera movement.
- Character movement.
- Scene transitions.
- Lighting consistency.
- Signboard presentation.

The character must walk to the appropriate signboard, stop naturally, turn toward the visitor, explain the section and resume walking when the visitor proceeds.

The walking animation must maintain natural foot placement and avoid visible sliding.

### FR-07: Camera Behaviour

Improve the road-tour camera system.

Requirements:

- Smooth movement between tour locations.
- Maintain the character and signboard within the camera composition.
- Avoid sudden camera jumps.
- Support landscape and portrait layouts.
- Avoid excessive camera rotation.
- Maintain readable signboard content.

Use interpolation with appropriate easing rather than directly setting camera positions without transition control.

### FR-08: Environmental Improvements

Enhance the existing 3D environment without introducing unnecessary complexity.

Potential improvements:

- Atmospheric depth and fog.
- Improved shadow quality.
- Subtle environmental movement.
- Better foreground and background separation.
- More consistent lighting.
- Improved ground and road presentation.

All environmental effects should support the existing warm, editorial portfolio identity.

### FR-09: Responsive Behaviour

Desktop:

- Full character presentation in the hero.
- Pointer tracking.
- Full road-tour environment.
- Smooth camera transitions.

Mobile:

- Reduced rendering resolution.
- Smaller environmental detail.
- Touch-friendly controls.
- No mouse-dependent interactions.
- Responsive camera framing.
- Avoid unnecessary background animation.

### FR-10: Accessibility

The system must respect `prefers-reduced-motion`.

When reduced motion is enabled:

- Disable unnecessary animation.
- Disable automatic cinematic entrance.
- Disable pointer tracking.
- Avoid animated camera transitions.
- Preserve access to all portfolio information.
- Provide a non-3D tour fallback.

## 4. Non-Functional Requirements

### Performance

- Avoid unnecessary React re-renders inside the animation loop.
- Use refs for mutable Three.js animation state.
- Avoid allocating objects every frame.
- Reuse geometries and materials where possible.
- Dispose of resources when scenes are removed.
- Lazy-load the road-tour scene.
- Avoid loading duplicate GLB assets.
- Use adaptive device pixel ratio.
- Avoid unnecessary post-processing.

### Compatibility

Support:

- Desktop Chrome.
- Desktop Firefox.
- Desktop Edge.
- Safari.
- Android browsers.
- iOS Safari.

WebGL failure must never prevent access to the portfolio.

## 5. Out of Scope

The following are not part of this enhancement:

- Replacing the existing character model.
- Redesigning the entire portfolio.
- Introducing a new animation framework.
- Adding an AI-powered conversational character.
- Introducing complex physics simulations.
- Rebuilding the road tour from scratch.
- Making 3D mandatory for portfolio navigation.

## 6. Acceptance Criteria

The enhancement is complete when:

1. The character has natural idle behaviour.
2. Eye and head tracking work smoothly.
3. Animation transitions do not produce visible snapping.
4. Gestures can be interrupted and replayed safely.
5. The entrance animation does not replay unnecessarily.
6. The road-tour camera transitions are smooth.
7. Walking animation does not visibly slide.
8. Desktop and mobile layouts remain functional.
9. Reduced-motion preferences are respected.
10. WebGL failure does not affect the core portfolio.
11. Existing navigation, dialogue and voice functionality remain operational.
12. Rendering performance is acceptable on representative mobile and desktop hardware.

---

# Part 2 – Technical Design Document (TDD)

## 7. Technical Architecture

### 7.1 Existing Architecture

Maintain the existing Next.js and React Three Fiber architecture.

The proposed architecture introduces an animation controller and separates animation responsibilities without replacing the existing rendering pipeline.

### 7.2 Proposed Component Structure

```text
src/
├── guide/
│   ├── AvatarStage.tsx
│   ├── Avatar/
│   │   ├── Avatar.tsx
│   │   ├── AvatarAnimationController.ts
│   │   ├── AvatarTracking.ts
│   │   ├── AvatarIdle.ts
│   │   └── AvatarGestures.ts
│   │
│   ├── RoadTour.tsx
│   ├── Road/
│   │   ├── RoadEnvironment.tsx
│   │   ├── RoadCamera.tsx
│   │   ├── RoadCharacter.tsx
│   │   └── RoadSignboard.tsx
│   │
│   ├── GuideProvider.tsx
│   ├── GuideBubble.tsx
│   ├── GuideDock.tsx
│   ├── HeroGuide.tsx
│   ├── Stage.tsx
│   ├── script.ts
│   └── voice.ts
```

These files are proposed organizational boundaries, not a requirement to split every existing component. Avoid unnecessary fragmentation.

## 8. Avatar Animation System

### 8.1 Animation Layers

Implement three logical animation layers.

**Layer 1 – Base animation**

Responsible for:

- Idle animation.
- Breathing.
- Posture.
- Default character position.

**Layer 2 – Contextual animation**

Responsible for:

- Greeting.
- Waving.
- Looking.
- Eye tracking.
- Head tracking.

**Layer 3 – Scene interaction**

Responsible for:

- Walking.
- Turning.
- Stopping.
- Facing the visitor.
- Road-tour transitions.

The layers must have clearly defined bone ownership and blending rules.

### 8.2 Animation Controller

Create a centralized controller responsible for:

- Managing active animation actions.
- Starting and stopping gestures.
- Cross-fading between actions.
- Tracking gesture completion.
- Returning to idle.
- Handling repeated gestures.
- Handling interrupted transitions.

Use Three.js `AnimationMixer` and `AnimationAction`.

Do not create a second animation mixer for the same model unnecessarily.

### 8.3 Bone Rotation Management

The current implementation modifies head and spine quaternions in `AvatarStage.tsx`.

Review this carefully.

Repeatedly multiplying bone quaternions every frame can accumulate offsets and cause incorrect rotations.

Implement additive tracking relative to the animation's current pose.

Recommended approach:

1. Allow the animation mixer to update the skeleton.
2. Read the animated base pose.
3. Calculate the desired tracking offset.
4. Apply the offset relative to the base pose.
5. Avoid accumulating the previous frame's tracking rotation.
6. Restore the neutral tracking offset smoothly.

Ensure that animation blending remains functional while the visitor moves the pointer.

## 9. Eye Tracking and Blinking

### 9.1 Eye Tracking

Inspect the GLB skeleton and determine whether the character has:

- Eye bones.
- Separate eyeball meshes.
- Facial morph targets.
- Facial animation clips.

Implement tracking using the available model structure.

Do not assume specific bone names before inspecting the asset.

Eye movement must be limited and should not distort the character's facial appearance.

### 9.2 Blinking

Preferred implementation order:

1. Use existing facial animation or morph targets if available.
2. Otherwise inspect whether the model supports eye-bone movement.
3. If neither exists, treat blinking as a separate asset requirement rather than introducing an inaccurate visual workaround.

Blinking should be irregular and natural, not a fixed repetitive loop.

## 10. Character Entrance

Implement entrance state management independently of the normal idle animation.

Suggested states:

```text
LOADING
   |
   v
READY
   |
   v
REVEAL
   |
   v
GREETING
   |
   v
IDLE
```

The animation should not restart because of:

- Parent component re-renders.
- Pointer movement.
- Gesture changes.
- Ordinary guide state updates.

Respect reduced-motion settings.

## 11. Road Tour Architecture

### 11.1 Environment

Retain the procedural road-generation implementation in `RoadTour.tsx`.

Improve visual depth through:

- Controlled fog.
- Background composition.
- Better shadow treatment.
- Consistent environmental lighting.
- Carefully limited environmental movement.

Keep the existing deterministic seeded placement of environmental objects.

### 11.2 Camera Controller

Introduce a dedicated camera controller.

Responsibilities:

- Calculate the target camera position.
- Calculate the target look-at position.
- Interpolate between camera states.
- Handle arrival and departure.
- Maintain portrait and landscape framing.
- Prevent camera clipping and sudden changes.

Use delta-time-based interpolation so movement is consistent across frame rates.

### 11.3 Character Walking

Retain the existing walking animation asset.

Review:

- Animation playback speed.
- Character travel speed.
- Foot placement.
- Turning behaviour.
- Acceleration and deceleration.
- Transition between walking and standing.

Movement speed should remain synchronized with the animation cycle.

Do not simply increase or decrease the walking animation playback speed without validating foot contact.

## 12. Rendering and Performance

### 12.1 Adaptive Rendering

Use adaptive device pixel ratio based on device capability.

Suggested initial rendering targets:

| Device | DPR target |
|---|---|
| Desktop | 1–1.5 |
| Mid-range mobile | 1 |
| Lower-end mobile | 0.75–1 |

Treat these as configurable targets and validate on actual devices.

### 12.2 GLB Optimization

Inspect the existing assets before modifying them.

Tasks:

- Analyze model triangle count.
- Inspect texture dimensions.
- Identify unused animations.
- Inspect skeleton complexity.
- Check duplicate materials.
- Identify unnecessary mesh nodes.

Preserve the source assets and test optimized copies before replacing production files.

### 12.3 Resource Management

Ensure:

- Animation mixers are stopped when no longer needed.
- Event listeners are removed.
- Geometries and materials are disposed appropriately.
- Road-tour resources are cleaned up on exit.
- No duplicate animation loops are created.
- Model loading is cached.

### 12.4 Rendering Quality

Use the existing lighting setup as the baseline.

Do not introduce heavy post-processing without measuring its impact.

Prioritize:

- Correct material appearance.
- Balanced key and fill lighting.
- Subtle rim lighting.
- Stable shadows.
- Consistent visual quality between hero and docked avatar.

## 13. State Management

Retain `GuideProvider.tsx` as the central source of guide state.

Extend its existing state model only when necessary.

Potential additions:

```ts
type AvatarState =
  | "loading"
  | "entering"
  | "idle"
  | "interacting"
  | "walking"
  | "speaking"
  | "exiting";
```

The animation controller should consume state and translate it into Three.js animation actions.

Avoid duplicating tour state between the provider and the avatar controller.

## 14. Testing Strategy

### 14.1 Functional Testing

Test:

- Initial avatar loading.
- Entrance animation.
- Idle animation.
- Pointer tracking.
- Gesture triggering.
- Gesture interruption.
- Repeated gestures.
- Tour start.
- Tour navigation.
- Tour completion.
- Tour cancellation.
- Avatar docking.
- Voice interaction.

### 14.2 Visual Testing

Inspect:

- Character clipping.
- Incorrect bone rotations.
- Animation snapping.
- Foot sliding.
- Facial distortion.
- Camera movement.
- Signboard readability.
- Lighting consistency.

### 14.3 Performance Testing

Measure:

- Initial page load.
- GLB loading time.
- WebGL initialization.
- Frame rate.
- GPU memory.
- CPU usage.
- Mobile performance.

Suggested targets:

- Aim for 60 FPS on capable desktop hardware.
- Aim for stable 30–60 FPS on supported mobile devices.
- Avoid long main-thread tasks during interaction.
- Keep the initial hero experience lightweight.

These are performance goals, not guarantees across all hardware.

### 14.4 Accessibility Testing

Verify:

- Reduced-motion behaviour.
- Keyboard navigation.
- Screen-reader accessibility.
- WebGL fallback.
- Tour access without 3D rendering.

## 15. Implementation Phases

### Phase 1 – Audit and Stabilization

- Inspect existing GLB assets.
- Inspect the avatar skeleton.
- Identify available facial controls.
- Review animation mixer lifecycle.
- Fix additive bone rotation handling.
- Establish baseline performance measurements.

### Phase 2 – Character Behaviour

- Implement improved idle behaviour.
- Add blinking if supported by the model.
- Implement eye tracking.
- Refine head tracking.
- Improve gesture transitions.

### Phase 3 – Entrance and Interaction

- Implement entrance sequence.
- Add contextual gestures.
- Improve gesture interruption handling.
- Integrate with existing guide state.

### Phase 4 – Road Tour

- Improve camera controller.
- Refine character movement.
- Improve environmental depth.
- Refine transitions between stops.
- Validate mobile framing.

### Phase 5 – Optimization and Validation

- Optimize rendering resolution.
- Inspect GLB assets.
- Improve resource cleanup.
- Run functional and visual tests.
- Validate reduced-motion and WebGL fallback.

## 16. Development Constraints

The implementation must follow these rules:

1. Do not replace Next.js, React Three Fiber or Three.js.
2. Do not replace the existing character model without approval.
3. Do not redesign the portfolio's established visual identity.
4. Do not introduce unnecessary dependencies.
5. Do not remove existing guide or voice functionality.
6. Do not break the existing road-tour workflow.
7. Do not introduce scroll-jacking.
8. Do not create animations that distract from portfolio content.
9. Do not sacrifice mobile performance for desktop visual effects.
10. Do not assume that facial animation controls exist in the current GLB model.

## 17. Definition of Done

The implementation is accepted when:

- All approved functional requirements are implemented.
- Existing functionality remains intact.
- Animation transitions are visually smooth.
- Character tracking is stable.
- The road tour works across supported layouts.
- No critical rendering errors occur.
- Reduced-motion and WebGL fallback work.
- Performance has been measured and documented.
- TypeScript and ESLint checks pass.
- Production build succeeds.

---

# Part 3 – Instructions for the Coding Agent

## 18. Implementation Instructions

Before modifying the repository:

1. Read `MASTER.md` completely.
2. Read the existing avatar and road-tour components.
3. Inspect all current GLB assets and their animation clips.
4. Understand the existing guide state management.
5. Identify dependencies between avatar gestures, voice, dialogue and tour navigation.
6. Record the current implementation behaviour.

Then implement the enhancements phase by phase.

### Critical Instructions

- Treat the existing implementation as the source of truth.
- Do not rewrite functioning components just to match the proposed folder structure.
- Do not invent skeleton bone names or facial morph targets.
- Verify animation behaviour against the actual GLB model.
- Preserve existing APIs and component contracts wherever possible.
- Keep changes isolated and reviewable.
- Run lint, type checks and production build after implementation.
- Report any requirement that cannot be implemented using the existing assets.
- Do not silently replace an unavailable animation with an unrelated animation.

### Expected Deliverables

1. Updated avatar animation implementation.
2. Improved character tracking and idle behaviour.
3. Improved entrance and contextual gestures.
4. Improved road-tour camera and environmental presentation.
5. Rendering performance improvements.
6. Updated technical documentation.
7. Functional and visual testing report.
8. List of any additional 3D assets required.

**Final objective:** Deliver a polished, interactive 3D portfolio experience that preserves Kishan's existing visual identity while significantly improving the realism, responsiveness and presentation quality of its 3D character and environment.

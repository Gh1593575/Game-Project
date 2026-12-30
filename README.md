# Code Analysis — The Game Project (gp3a)

An analysis of [`gp3a - Game Character Interacion/sketch.js`](gp3a%20-%20Game%20Character%20Interacion/sketch.js) (1,028 lines, 1024×576 canvas, ES5 p5.js).

> The original course assignment instructions remain untouched at [`gp3a - Game Character Interacion/README.md`](gp3a%20-%20Game%20Character%20Interacion/README.md).

---

## Programmer Level Assessment

**Estimated level:** **Strong upper-beginner to early-intermediate** (or a more experienced programmer intentionally staying inside an introductory ES5 p5.js curriculum).

### Strengths above a typical beginner
- **Normalized design spaces:** Assets are authored in large, clean coordinate systems (e.g., `687` wide bat emblem, `590` wide coin, `0.5` scaled skyline, `charScale`-sized hero) and mapped into world space via `translate()` and `scale()`.
- **Data-driven rendering:** City skyline layers (`backRects`, `backQuads`, `midRects`, `frontRects`, and `windows`) are stored as coordinate arrays and drawn via loops rather than repeated hardcoded calls.
- **Named tuning constants:** Gameplay parameters (`MOVE_SPEED`, `JUMP_SPEED`, `GRAVITY`, `FALL_SPEED`, `PICKUP_DIST`, `CHAR_MID_Y`) are centralized at the top of the sketch.
- **Higher-order helper callbacks:** `both(shape)` and `mirror(shape)` accept drawing functions as arguments to guarantee pixel-accurate left/right symmetry without duplicating geometry.
- **Two-pass silhouette outlining:** `drawTree()` calls its local `drawShape('#14162b', 8)` underneath `drawShape('#30384d', 0)` to produce a clean outer silhouette with zero internal overlap seams.
- **Reusable subtractive masking:** `drawBatEmblem(centerX, centerY, emblemWidth, bgColour)` accepts a background fill color so its ear notch and wing cutouts blend seamlessly onto both the gold coin (`#f8cc30`) and the character's chest (`GRAY`).
- **Proper jump physics:** Uses vertical velocity (`velocityY`) and constant gravity (`GRAVITY = 0.6`) instead of the assignment's naive `gameChar_y -= 100` step.
- **Procedural & deterministic visuals:** Combines `randomSeed(7)` with a power curve (`pow(random(), 1.6)`) for realistic star density, modulo timing for staggered flickering windows, and `sin()` phase offsets for coin bobbing.
- **Raw Canvas 2D interop:** Drops down to `drawingContext.createRadialGradient()` for the moon's smooth atmospheric glow.
- **Infinite background tiling & wrapping:** `drawCity()` renders only the two visible skyline slices around `cameraPosX`, and clouds wrap seamlessly across the camera edges.
- **Dynamic z-order swapping:** `drawFront()` swaps `torso()`/`shoulders()` draw order and `drawSide()` swaps `drawArm()`/head draw order depending on whether the character is jumping.

### Introductory / beginner-style traits
- Uses ES5 `var` declarations and loose equality (`==` / `!=`) throughout.
- Relies on flat global state with no encapsulation, modules, or state machine.
- Movement, gravity, and animation speeds are frame-rate dependent rather than scaled by `deltaTime`.
- Contains 3 `canyons[]`, with no score counter, HUD, win condition, or game-over/respawn flow.

---

## Function Count & Inventory

Total `function` definitions/expressions in `sketch.js`: **33** (refactored down from 41 total / 26 top-level functions).

| Category | Count | Details |
| --- | :---: | --- |
| Top-level named functions | **14** | One function per concept (listed below) |
| Local named closures | **11** | `drawRects` (`drawCity`); `drawShape` (`drawTree`); `mirror` (`drawBatEmblem`); `both`, `cape`, `rotated`, `torso`, `shoulders`, `cowl` (`drawFront`); `drawArm`, `cowl` (`drawSide`) |
| Anonymous inline callbacks | **8** | Passed to `mirror()` (3) and `both()` (5) |

### All 14 Top-Level Functions

| Group | Count | Functions |
| --- | :---: | --- |
| p5.js lifecycle & input | 4 | `setup`, `draw`, `keyPressed`, `keyReleased` |
| Sky & clouds | 2 | `drawSky`, `drawClouds` |
| City & canyon | 2 | `drawCity`, `drawCanyon` |
| Street lamp (tree) | 1 | `drawTree` |
| Collectable & emblem | 2 | `drawCollectable`, `drawBatEmblem` |
| Game character | 3 | `drawCharacter`, `drawFront`, `drawSide` |

---

## Constructors, Classes & Object Creation

- **Constructor functions:** **0** — There are no uses of `new`, `this`, prototypes, or ES6 `class`.
- **Factory functions:** **0** — Cloud objects are generated inline inside `setup()` as plain object literals (`{ x_pos, y_pos, size, speed, puffs }`).
- **Plain object literals:** Used directly in `setup()` for each entry in `canyons[]` (`{ x_pos, width }`), each entry in `clouds[]`, and each entry in `collectables[]` (`{ x_pos, y_pos, size, isFound }`).

This follows a **procedural functional style** typical of early p5.js projects before object-oriented refactoring is introduced.

---

## How Everything Is Drawn (Rendering Pipeline)

Every frame in `draw()` follows a strict back-to-front painter's algorithm:

### 1. Fixed Sky Layer (does not scroll)
1. `drawSky()` — Draws horizontal 1px gradient lines from deep navy (`#12122b`) down to horizon haze (`#e6e6ec`) using `lerpColor()` across 5 color stops, plots 320 seeded stars weighted toward the top of the sky (`randomSeed(7)`), and paints the moon with a `drawingContext.createRadialGradient()` halo.

### 2. Camera-Scrolled World (`translate(-cameraPosX, 0)`)
2. `drawClouds()` — Draws layered semi-transparent purple circles (`puff` objects) that drift right and wrap relative to `cameraPosX`.
3. `drawCity()` — Computes `first = floor(cameraPosX / width)` and draws two adjacent copies of the skyline at `scale(0.5)`:
   - **Far layer (`#4D527B`):** 6 `backRects` and 5 `backQuads`.
   - **Middle layer (`#31355C`):** 15 `midRects` and 2 dome `arc()`s.
   - **Front layer (`#1E213D`):** 14 `frontRects` plus 53 `windows` toggling on/off on staggered modulo timers.
4. **Ground & kerb** — Full-width rectangles in `GROUND` (`#16192B`) with a 5px top edge in `KERB` (`#525A78`).
5. `drawCanyon(canyon)` (×3) — Draws a dark vertical cutout (`#07071a`) flanked by two 5px vertical `KERB` walls connecting cleanly to the pavement edge.
6. `drawTree(lampX)` (×5) — Draws three nested semi-transparent yellow light-beam quads, a dark outer silhouette pass (`drawShape('#14162b', 8)`), the glowing yellow bulb strip, the slate-blue body pass (`drawShape('#30384d', 0)`), warm highlights, cool shadows, and a curved neck highlight.
7. `drawCollectable(item)` (×7, unfound only) — Computes a vertical sine bob (`frameCount` + `x_pos` phase), draws the gold coin rim, highlight/shadow crescents, inner recessed face, `drawBatEmblem(340, 264, 400, '#f8cc30')`, and 4 shaded rim studs.
8. `drawCharacter()` — Computes `moving`, `facing`, and `jumping` from `isLeft`, `isRight`, `isFalling`, and `isPlummeting`, applies the shared design-space transform (`translate`, `scale(charScale * facing, charScale)`, stroke defaults), and dispatches to:
   - `drawSide(jumping)` for left/right movement (walking or jumping).
   - `drawFront(jumping)` for idle, vertical jump, or plummeting (reusing `drawBatEmblem(370, 815, 210, GRAY)` on the chest).

---

## Techniques Used

| Technique | Where It Appears |
| --- | --- |
| Painter's algorithm (layered back-to-front draw) | `draw()`, `drawCity()`, `drawTree()` |
| Data-driven geometry arrays | `drawCity()` (`backRects`, `backQuads`, `midRects`, `frontRects`, `windows`) |
| Dynamic z-order swapping | `drawFront()` (`torso`/`shoulders`), `drawSide()` (`drawArm`/head) |
| Transform stack (`push`/`pop`, `translate`, `scale`, `rotate`) | `draw()`, `drawCity()`, `drawTree()`, `drawCollectable()`, `drawBatEmblem()`, `drawCharacter()` |
| Design-space normalization | Character (`charScale`), lamp (`treeScale * 0.68`), coin (`/ 590`), bat (`/ 687`), city (`0.5`) |
| Higher-order mirroring callbacks | `both(shape)` in `drawFront()` and `mirror(shape)` in `drawBatEmblem()` |
| Two-pass silhouette outlining | `drawTree()` calling local `drawShape()` twice |
| Subtractive/masking geometry | `drawBatEmblem(centerX, centerY, emblemWidth, bgColour)` |
| Deterministic procedural generation | `drawSky()` stars (`randomSeed(7)` + `pow()`), `drawCity()` windows (modulo timers) |
| 2D follow camera & 2-slice infinite tiling | `cameraPosX`, `drawCity()`, `drawClouds()` |
| Kinematic jump physics | `velocityY`, `JUMP_SPEED`, `GRAVITY` |
| Sine-wave oscillation | Cloud bulge profile in `setup()`, coin bobbing in `drawCollectable()` |
| Distance & AABB collision detection | `dist()` for coin pickup, range check for canyon fall |
| Raw Canvas 2D API interop | `drawingContext.createRadialGradient()` in `drawSky()` |

---

## Potential Improvements

- **Frame-rate independence:** Multiply movement, gravity, cloud drift, and animations by `deltaTime` so speed is consistent across monitors.
- **Data-driven level layout:** Support an array of canyons and configurable lamp/coin positions per level.
- **Game loop states:** Add a score HUD, fall recovery/respawn or game-over screen, and a win state when all coins are collected.
- **Encapsulation:** Refactor repeated entities (`Cloud`, `Coin`, `Lamp`, `Canyon`, `Player`) into ES6 classes or constructors if the project grows further.
- **Modern JS polish:** Replace `var` with `const`/`let` and loose equality (`==`/`!=`) with strict equality (`===`/`!==`).

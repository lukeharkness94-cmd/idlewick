# Combat motion

The owner, 28 Nov 2026: "Thought we'd updated the animations in combat - still just rocks back and forth and the
monsters don't look like they've got much life to them either. This could be done SO much better. I want combat to feel
immersive and like I'm watching a real fight between myself and these creatures. Consider numerous animations,
smoothing etc and how each monster might react differently, flinch, die, move etc etc". The same day, on size:
"presume the main character is around 6 ft tall, a lot of the bosses should be larger larger but some of the small
creatures should be barely up to his knee for example".

## Files

- `js/combat_motion_rules.js` (`DQ.COMBAT_MOTION`): pure. Archetypes (`archetypeOf`), the timings table in seconds
  (`T`), every pose (`creaturePose`, `heroPose`), the still moment of each state under calm (`stillAt`, `heroStill`),
  and the plan that turns an engine splat into who moves and when the blow lands (`plan`).
- `js/real_size.js` (`DQ.realSize(kind, id)`, `D.CREATURE_SIZE`, `DQ.stageScale`): real sizes in metres for the hero
  (1.83 m), every creature and companions, and the whole-number scale that shows a sprite at its real height beside the
  hero. The skills and the home room use it too (`DQ.realScale`, docs/real-scale.md). Bosses, mini-bosses and tower
  floors are painted at their exact height instead (13 Dec 2026): `stageScale({ exact })` and `CM.foeDetail` give a
  fractional detail, to a 32nd, at which their drawing is painted (`fineFoeUrl`), shown at the hero's art pixel; the
  canvas is then laid out in the fine drawing's own pixels (`--cm-pk`, `--cm-pl`, `--cm-pb`, `--cm-pcw`, `--cm-pch`),
  and the first painting of each is measured once and the detail trimmed for the one-fine-pixel outline (`TRIM`).
- `js/combat_motion.js` (`DQ.combatMotion`): the drawing and wiring. The hero rig (the work rig's kit, `Q.workRig.kit`),
  the creature puppet, the stage layout, projectiles and particles inside the stage, sounds, outro hold, hit-stop.
- `tests/combat-motion.cjs`.

## How it moves

- **The hero** stands side-on (`heroSide`, with `noArm` stride frames from `DQ.heroStrideUrl`). Arms and the weapon in
  hand are drawn each frame with the work rig's arm, tools and bow at the hero's pixel scale and composited behind and in
  front of the body (cached by pose). Slash (swords, cutlasses): the front foot steps in as the blade goes back over the
  shoulder, then it cuts high to low through the target with a pale smear, follows through and steps back. Stab
  (daggers): pull back, thrust, hold, recover. Crush (warhammers): overhead, a heavy drop into a crouch. Bow: raise,
  nock, draw to the cheek, loose (an arrow flies to the creature and lands at impact), follow through. Staff: raise,
  gather a glow at the head in the spell's colour, thrust and release a bolt. Also block (shield up, or the weapon),
  dodge (a step back), flinch (a red-flashed recoil), stagger (a big or special hit), eat (the free hand to the mouth,
  a bite, a sparkle of healing), track (a crouch while the creature is found), victory (the weapon lowered and a breath;
  a boss: raised first), defeat (reels, the knees go, falls flat on the back), retreat (backs away), approach (walks in).
- **A creature** is its own side drawing re-sampled every frame through a smooth warp at the drawing's own resolution:
  lean (a shear growing with height), squash and stretch about the feet, the head, the legs (a stride), the tail, the
  wings (tips up and down), the weapon arm (a rotation about the shoulder), kneel (the leg band folds and the body
  sinks), a rigid rotation about a foot (falls), a flip (on its back), dissolve (rising motes) and scatter (fragments).
  Nothing is resampled at a fractional scale: the warp picks whole source pixels, the canvas is shown at a whole-number
  scale, so pixels stay square and outlined.
- **Root movement** (steps, lunges, hops, flights, falls, the contact shadow) is a transform on the frame clock
  (`DQ.frame`), continuous and sub-pixel. Drawn frames change only when a pixel would; idle breathing is drawn at 12 fps.

## Archetypes

biped (humanoids), beast (quadrupeds and ground birds), flier, crawler (slitherers and crawlers), blob, plant (plants
and treants), spirit (ghosts), swarm (swarms and insects), giant. A tier (normal, mini-boss, boss) makes the same moves
bigger, slower and heavier, with a longer death and a telegraph before a special. `archetypeOf` reads, in order: the
list of creatures looked at one by one (`BY_ID`), a tower floor's base creature, the name, the data's `body`, then
biped (beast for a hunting animal).

| archetype | idle | attack | flinch | dodge or block | death |
|---|---|---|---|---|---|
| biped | breathes, sways the arm | weight back, arm up, a skipping step in, the blow, a step back | knocked back, leans away | steps back (knights and raiders block) | staggers, knees give, falls back |
| beast | breathes, tail flicks | crouch, spring, bite with the head thrust | rocked back | hops back | front legs go, back legs go, drops onto its side, head sinks |
| flier | hovers at chest height, wings beat | rises, dives at the chest, climbs away | knocked up and back | lifts away | wings stop, drops out of the air, bounces, crumples |
| crawler | slithers, head sways | coils (tall and thin), strikes long and low | recoils into a coil | recoils | flattens out |
| blob | bobs, squash and stretch | squashes, hops, lands flat | splats | squashes and hops aside | splats flat and spreads |
| plant | sways from the base | leans back, lashes forward | bends away | leans far back | shudders, topples like a tree |
| spirit | hovers, drifts, flickers | rises, swoops through | flickers out, drifts back | fades almost out and shifts | dissolves upwards into motes |
| swarm | scuttles | skitters in, nips | jolts back | skitters off | flips onto its back, twitches, breaks up |
| giant | slow heavy breath | rears, swings the arm right through | barely moves, head snaps | raises the arm and blocks | knees give, a long hold, falls back |

Casters (hexers, witches, cultists, elementals...) cast a bolt in their own colour; slingers throw a stone. Both stand
and the shot crosses the gap.

## Timings (seconds)

`DQ.COMBAT_MOTION.T`: the picture and the sounds both read it.

| archetype | breath | windup | strike | recover | flinch | dodge | approach | telegraph | death | land |
|---|---|---|---|---|---|---|---|---|---|---|
| biped | 3.0 | .34 | .14 | .42 | .34 | .38 | .80 | .90 | 1.15 | .78 |
| beast | 2.4 | .30 | .12 | .40 | .32 | .36 | .70 | .80 | 1.30 | .62 |
| flier | 1.4 | .30 | .14 | .46 | .30 | .34 | .90 | .70 | 1.10 | .70 |
| crawler | 2.8 | .38 | .12 | .44 | .30 | .34 | 1.0 | .90 | 1.20 | .50 |
| blob | 1.6 | .40 | .16 | .40 | .34 | .36 | .90 | .80 | .95 | .30 |
| plant | 3.6 | .44 | .16 | .48 | .36 | .40 | .90 | 1.0 | 1.40 | 1.0 |
| spirit | 2.2 | .38 | .14 | .46 | .32 | .34 | 1.0 | .80 | 1.30 | 0 |
| swarm | .90 | .26 | .10 | .36 | .26 | .30 | .60 | .70 | 1.00 | .30 |
| giant | 3.6 | .52 | .18 | .56 | .40 | .44 | 1.20 | 1.10 | 1.60 | 1.10 |

Mini-bosses: × 1.15 (death × 1.25); bosses: × 1.3 (death × 1.6). The creature's blow always lands at 1.11 s after the
engine's attack (its splat delay 0.9 s - 0.18 s + 0.39 s), so its windup starts at 1.11 - windup - strike.

The hero, from the engine's strike: slash windup 0-.22, strike .22-.39 (impact .39), follow .39-.52, recover .52-.84;
stab impact .39, recover to .80; crush windup 0-.30, impact .48, recover to .98; bow draw 0-.26, loose .32, the arrow
flies 260 hero px/s (impact at least .42); staff gather .20-.36, release .36, bolt 200 hero px/s (impact at least .46).
Flinch .34, stagger .66, dodge .52 (starts .18 before the blow), block .50 (starts .16 before), eat .80 (bite .34),
victory 1.0, defeat 1.5 (lands 1.05), retreat .62, approach .72.

## Sound

The engine's own combat sounds keep their gating (and their draw from Math.random) at the moment the engine plays them,
and are scheduled ahead on the audio clock (`DQ.sfxShift`) to land with the blow: the cut on impact, the bow's twang on
the loose, the spell on release, the hurt on the creature's impact, the bite as it is taken. The stage's own sounds (a
swing's whoosh on the strike, a body landing, a whiff on a dodge) go through `DQ.sfxPrivate`, which uses a private
generator, so the game's rolls are the same with or without the stage.

## Size

`DQ.realSize('creature', id).h` (metres, the top of the body standing), with size classes tiny (< .45 m), small
(< .75), low (< 1.1), medium (< 1.5), man (< 2.05), large (< 2.8), huge (< 4) and colossal. The scale is
`round(h × 31 × k / 1.83 / drawn height)`: the hero's 31 drawn rows at the stage scale k are 1.83 m. Never below
`round(0.4 k)` (2× beside a 5× hero: smaller and its pixels would be too fine beside the hero's). Capped at the stage
height (desktop 106%, phones 95%); a huge boss is cropped at its back by the stage edge rather than shrunk. Fliers hover
at about chest height (big ones lower), spirits a hand above the ground.

## Rules it keeps

- Reads the engine's events; nothing waits on it; never in simulations, forecasts or hidden windows.
- The hero's hit number and XP wait for the blow (`UI.impactUntil`); the creature's number keeps its time and the hero
  reacts on it.
- Same-page refreshes keep the arena and both fighters.
- A fight that ends with a death (a boss's first defeat, the hero's defeat, the engine's retreat) plays out before the
  Where to fight window takes the stage (`UI.stageOutroUntil`); a retreat the player asks for is immediate.
- Calm and reduced motion: each state is one clear still pose, no root movement, no projectiles or particles.
- No Math.random: its own generators only.

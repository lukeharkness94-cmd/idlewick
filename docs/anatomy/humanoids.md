# Humanoids: anatomy references (goblins, people, hags, undead, giants, small folk, spirits, odd monsters)

Research only. Today's drawings were rendered at 5× (front | side) to check the "Today's drawing" lines. Heights below are from `DQ.realSize('creature', id)` in the running preview (12 Dec 2026).

Rule of the house: these stay **big-head chibis**, but the body under the head gets real joints, shoulders, hips and
limb lengths. Everything in the chibi section is written so a drawing can keep a 2 to 3 head figure and still be
anatomically right below the chin.

---

## Part 1. The chibi body: shared anatomy for the whole group

### 1.1 Real landmarks (the numbers everything else is scaled from)

Biomechanics tables give each landmark as a fraction of standing height H (Drillis & Contini 1966, reproduced in
Winter's *Biomechanics and Motor Control of Human Movement*; the thigh's 0.245 H is confirmed in the PMC table below; the
other values are the widely reproduced figure and were not re-checked line by line in this pass):

| Landmark (height above the sole) | × H | Segment lengths | × H |
|---|---|---|---|
| crown | 1.000 | head, crown to chin | 0.130 |
| chin | 0.870 | upper arm (shoulder to elbow joint) | 0.186 |
| shoulder joint | 0.818 | forearm (elbow to wrist) | 0.146 |
| nipple line | ~0.72 | hand (wrist to fingertip) | 0.108 |
| elbow joint | 0.630 | thigh (hip joint to knee) | 0.245 |
| navel / waist | ~0.60 | shank (knee to ankle) | 0.246 |
| hip joint (greater trochanter) | 0.530 | foot length | 0.152 |
| wrist | 0.485 | shoulder breadth (bony) | 0.259 |
| crotch | ~0.47 | hip breadth | 0.191 |
| fingertips (arm hanging) | 0.377 | | |
| knee | 0.285 | | |
| ankle | 0.039 | | |

Figure-drawing canons say the same thing in heads: an average adult is 7 to 7.5 heads, the ideal 8; on an 8-head figure
the nipples sit at the bottom of head 2, the navel at head 3, the crotch at head 4 (exactly halfway), the knees about
head 6. The ribcage is about one head tall from the collarbones and egg-shaped, wider at the bottom; the pelvis is about
half a head tall; the greater trochanter is the widest point of the hips. Artists commonly exaggerate the gap between
ribcage and pelvis: in a real body it is about the width of four fingers.

Joint directions (never reversed in a pose): the elbow folds forward; the knee folds backward; the elbow has a 10 to 15
degree carrying angle outward; the kneecap points over the second toe; at rest the palms face the thighs, thumbs
forward; feet turn out about 7 to 10 degrees. With the arms hanging, the **elbow sits at the waist** (lowest rib, about
the navel), the **wrist at the crotch / trochanter**, the **fingertips at mid-thigh**.

Standing in profile (the postural plumb line): ear, shoulder joint, hip joint, a point just in front of the knee and a
point just in front of the ankle bone lie on one vertical. The spine is an S: chest forward, lumbar curve hollow,
buttocks behind the line. In profile the chest is about 0.7 as deep as it is wide, so a side view's torso is about 0.55
to 0.6 of the front view's shoulder width, and the arm overlaps it.

### 1.2 Scaling those landmarks onto a 2, 2.5 or 3 head chibi

Super-deformed figures run from 2 to 3 heads tall (the head a third to a half of the height); a 3-head figure reads a
little more grown-up, above 3 it starts to read as a child rather than a chibi. Chibi tutorials usually drop the
shoulders and joints (at 1 to 1.5 heads the elbows and knees disappear). **The owner has asked for the opposite: keep the
chibi head, keep real joints.** So the rule is:

> Make the head as big as the style wants. Then draw the body from the chin down as a **real body, uniformly scaled**:
> every landmark keeps its real share of the chin-to-sole length B (real B = 0.870 H).

Landmarks as a share of B (chin to sole), and in pixels for a figure 60 px tall (a standing figure on the 64 × 64
source):

| Landmark above the sole | share of B | 2 heads (head 30, B 30) | 2.5 heads (head 24, B 36) | 3 heads (head 20, B 40) |
|---|---|---|---|---|
| shoulder joint | 0.94 | 28 | 34 | 38 |
| elbow | 0.72 | 22 | 26 | 29 |
| waist / navel | ~0.69 | 21 | 25 | 28 |
| hip joint | 0.61 | 18 | 22 | 24 |
| wrist | 0.56 | 17 | 20 | 22 |
| crotch | ~0.54 | 16 | 20 | 22 |
| fingertips | 0.43 | 13 | 16 | 17 |
| knee | 0.33 | 10 | 12 | 13 |
| ankle | 0.045 | 1 | 2 | 2 |
| upper arm length | 0.214 | 6 | 8 | 9 |
| forearm | 0.168 | 5 | 6 | 7 |
| hand | 0.124 | 4 | 4–5 | 5 |
| thigh | 0.282 | 8 | 10 | 11 |
| shank | 0.283 | 8–9 | 10 | 11 |
| foot length (side view) | 0.175 | 5 | 6 | 7 |
| shoulder breadth (front) | 0.30 | 9 | 11 | 12 |
| hip breadth (front) | 0.22 | 7 | 8 | 9 |

How to use it:
- **Legs are 61% of the body below the chin** (hip joint to sole), the crotch just above halfway. This is the single
  most important number: today's people and goblins have legs of about 25 to 35% of B (see Part 9).
- **Thigh and shank are equal.** The knee sits a third of the way up B. Show it: a one-pixel notch, a shade change, or a
  kneecap highlight on the front view; a slight forward angle in the side view.
- **Arms reach mid-thigh**, not the belt. The elbow sits level with the waist (belt line), the wrist level with the
  crotch.
- **Shoulders are real**: a corner where the collarbone line meets the arm, one pixel below the base of the neck, the
  arm hung from that corner. The head is wider than the shoulders in a chibi (that is normal: real shoulders are about 2
  head-widths, here they are about half the head's width); do not hide the shoulder corner under the jaw.
- **Width may be thickened, length may not.** For readability at 32 px a limb may be drawn up to about 1.3× its real
  thickness relative to B, never longer or shorter. Hands and feet may be one pixel bigger than the table at 32 px.
- **Neck**: real chin-to-shoulder is 0.06 of B (2 px at 2.5 heads). In a chibi the head overlaps the top of the
  shoulders; keep at least one pixel of neck or trapezius slope visible in front and side views, except on the heavies
  (1.5).
- **Eyes** in the lower half of the oversized head (the chibi look); the face's features below the eye line stay small.
  The head may be up to the size the style wants, but the skull's shape follows the species (a goblin's long nose, a
  troll's heavy jaw).

### 1.3 Contrapposto and weight

In contrapposto the weight sits on one leg (the "engaged" leg). The pelvis rises on that side and drops on the free
side; the spine curves and the shoulders tilt the other way; the free knee bends and drops lower. The centre of gravity
sits over the standing foot: a vertical from the pit of the neck falls through the inner ankle of the standing leg.

At chibi scale on the 64 source: tilt the hip line by 1 px across its width (higher on the standing side), tilt the
shoulder line 1 px the other way, put the head's centre over the standing foot, bend the free knee so its foot sits 1 to
2 px higher or turned out. On the 32 px card these reduce to the head over one foot and one knee bent. In profile,
balance means the head's centre of mass sits over the middle of the foot; a figure leaning forward (a hag, a zombie,
an archer) must put a foot or a staff under the lean.

Front and side are one pose (the brief says the pairs are matched): the leg that stands in the front view is the near or
far leg in the side view consistently, and the profile's stride length matches the front's knee bend.

### 1.4 Heavy bodies: trolls, giants, ogres, brutes, golems

Same joints, different mass. What changes:
- **Mass low, centre of gravity low.** In a heavy body the curves sag: the apex of each form shifts downward (belly over
  the belt, pectorals heavy, calves low). A heavy figure drawn with every curve centred looks weightless, "underwater".
  Put the widest part of the torso at or below the elbow line, and the centre of gravity at or below the hip joint.
- **Short neck.** The trapezius rises from the shoulder to behind the ears, so the jaw line meets the shoulder slope
  directly; the head sits in front of the shoulder joint in profile (ear half to one head-length ahead of the shoulder)
  and its lower third is below the top of the shoulder mass.
- **Legs shorter, arms longer.** Human forelimb-to-hindlimb (intermembral) index is about 70; chimpanzee about 108;
  gorilla higher still (about 115 to 117, not confirmed in this pass). A gorilla's arm span is 2.3 to 2.6 m against 1.4
  to 1.8 m standing height (span about 1.45 × height; a human's span equals height). For trolls and yetis: hip joint at
  0.45 to 0.5 of height, fingertips at the knee.
- **Columnar legs.** Large animals carry weight on straight, column-like limbs set close under the trunk (elephants'
  graviportal stance), which lowers muscle effort. Heavy humanoids stand with knees nearly straight, feet under the
  hips or a little wider, the shank thick to the ankle (no slender ankle), feet short and broad.
- **Square-cube law.** Double the height and mass rises eightfold while bone cross-section only rises fourfold, so a
  bigger body needs thicker limbs relative to its height (Galileo's giant's bone). A 3 m troll is 1.64 × the hero's
  height and about 4.4 × the mass of a scaled-up man: limbs about 1.3 × thicker in proportion than a human's; a 4.2 m
  giant (2.3 × the hero) about 1.5 ×.
- **Barrel chest.** Chest depth 0.85 to 1.0 of chest width (a human's is about 0.7), so the side view stays wide; the
  shoulder blades are pulled forward and the arms hang in front of the thighs, not beside them.
- **Stance.** A wide, low stance reads as stable or aggressive; when the hips move forward the feet must step to catch
  them.

### 1.5 Old bodies: hags, hermits, abbots

Age-related posture: a rounded upper back (kyphosis), head carried ahead of the shoulders, shoulder blades protracted,
flatter lower back, pelvis set further back under a trunk that leans forward from the hips, knees slightly bent,
shorter stride and a wider base. Standing height drops by the curve. A cane or staff takes weight in front.

### 1.6 Cloth and smoke over a body (for every robed, hooded or ghostly figure)

Cloth hangs from **points of support** (crown of the head under a hood, the shoulder points, a belt, a raised forearm)
and falls between them; the depth of a fold is the amount of slack between two supports. Hogarth's seven folds: **pipe**
(tubes hanging from one support: a robe's skirt), **zigzag** (cloth buckling on itself: a bent elbow or knee),
**spiral** (wrapping a cylinder: a sleeve on a raised arm), **half-lock** (a sudden change of direction: inside a bent
joint, or where a hem hits the ground), **diaper** (sagging between two supports: across the chest between the
shoulders, the hood's front between the cheeks), **drop** (hanging from one point: a cape's corner) and **inert**
(slack cloth at rest on the ground). For a ghost: draw the body first (head, shoulder points, an arm if raised), then
hang the cloth; the hood keeps a skull-sized dome, the shoulders keep two corners and the folds radiate from them.

Smoke and flame bodies: a plume rises laminar near its source and turns turbulent higher up; the centre rises faster
than the edges, so the edges curl outward and back in counter-rotating rolls (Kelvin–Helmholtz rolls on the shear
layer). A smoke body is therefore smooth and narrow near where it "comes from" and breaks into paired curls further
away; it widens as it rises. Flames taper upward to points and lean with motion.

### 1.7 Key landmarks to check on every humanoid drawing (checklist)

1. Head count stated (2, 2.5 or 3) and body below the chin drawn to the table.
2. Shoulder corner visible; arm hung from it.
3. Elbow at the belt, wrist at the crotch, fingertips mid-thigh (heavies: at the knee).
4. Hip joint at 61% of B; crotch about halfway; thigh = shank.
5. Knee visible; joints bend the right way.
6. Side view: torso narrows to 0.55 to 0.6 of the front width; near arm overlaps it; the S-curve of the spine; one leg
   forward if the front shows a stance.
7. Weight over a foot (or a staff).

### Part 1 sources
- https://en.wikipedia.org/wiki/Chibi_(style)
- https://www.adobe.com/uk/products/firefly/discover/how-to-draw-chibi.html
- https://tips.clip-studio.com/en-us/articles/4863
- https://tips.clip-studio.com/ja-jp/articles/4829?org=1
- https://manga.fandom.com/wiki/Super_deformed (fan source: joints vanish at about 1 head to 1 body)
- https://pmc.ncbi.nlm.nih.gov/articles/PMC9602786/table/healthcare-10-02054-t004 (thigh 0.242 to 0.245 H)
- https://canada.humankinetics.com/blogs/excerpt/anthropometry-measurements-lab-activity (Drillis & Contini figure)
- https://www.openlab.psu.edu/category/tools (proportionality constants and their limits)
- https://www.proko.com/human-figure-proportions-average-richer
- https://makingcomics.com/2014/01/19/standard-proportions-human-body/
- https://fiveable.me/drawing-foundations/unit-10/skeletal-structure/study-guide/zY5Wu2cKYp5pGgfo (ribcage one head, pelvis half a head)
- https://anatomy4sculptors.com/blog/butt-bones-and-body-proportions/ (iliac crest, greater trochanter)
- https://www.proko.com/course-lesson/anatomy-of-the-rib-cage/
- https://smarthistory.org/technique/contrapposto
- https://discoveringdavinci.com/glossary/contrapposto.html
- https://www.getty.edu/education/k-12-learning/strike-a-pose-exploring-contrapposto
- https://medibangpaint.com/en/use/2020/10/about-posing-basic (centre of gravity over the raised-hip foot)
- https://design.tutsplus.com/articles/human-anatomy-fundamentals-balance-and-movement--vector-20936
- https://www.awn.com/blog/animation-lesson-center-gravity
- https://www.comic-con.org/toucan/carousel-018-anatomy/ (heavy figures: curves shift downward)
- https://en.wikipedia.org/wiki/Intermembral_index ; https://pmc.ncbi.nlm.nih.gov/articles/PMC2872302/table/t1-ijerph-07-01047 (human 69.7, chimp 108)
- https://gorillafund.org/uncategorized/gorilla-anatomy/ ; https://en.wikipedia.org/wiki/Gorilla (span 2.3 to 2.6 m)
- https://pmc.ncbi.nlm.nih.gov/articles/PMC2872429 ; https://cordis.europa.eu/article/id/446694-understanding-bone-adaptation-in-heavy-animals (graviportal, columnar stance)
- https://en.wikipedia.org/wiki/Square%E2%80%93cube_law (not re-checked in this pass)
- https://pmc.ncbi.nlm.nih.gov/articles/PMC2907357 ; https://pubmed.ncbi.nlm.nih.gov/1420405/ (aged posture)
- https://www.proko.com/lesson/a-review-of-the-7-folds ; https://mitpressbookstore.mit.edu/book/9780486418025 ; https://www.swintonsart.com/post/7-kinds-of-fabric-folds-that-are-good-for-painting
- https://doc.comsol.com/6.3/doc/com.comsol.help.models.cfd.incense_stick/models.cfd.incense_stick.pdf ; https://gfm.aps.org/meetings/dfd-2018/5b9c4e1bb8ac3105e5ac91dc (plume, curls)

---

## Part 2. Goblins

Shared basis: the European goblin is a small, grotesque humanoid of folklore, from household nuisance to bestial thief;
the word may come via the German *kobold* or Medieval Latin *cabalus* / Greek *kobalos* ("rogue"); some traditions make
them as small as 30 cm; hobgoblins ("hob", an elf) are the household kind. The tall-eared green goblin is a modern
fantasy convention, so the game's own design is free; keep human joints under it. A goblin body is a small adult, not a
child: adult proportions of B below the big head, long nose and long ears are the skull's features, wiry limbs.

### goblin: Goblin
- **Basis:** folklore goblin (small grotesque humanoid); human skeleton at small-adult proportions.
- **Size:** 1.25 m standing (real_size 1.25: fine for the game's child-height goblins; folklore ranges 0.3 to 1 m).
- **Proportions for the profile:** 2.5 heads. B = 0.6 of height: hip joint 0.61 B, knee 0.33 B, elbow at the belt,
  fingertips mid-thigh. Ears may extend 0.5 head-width sideways; the nose 0.25 head-length forward. Slight forward lean
  of the trunk (a sneak), knees soft.
- **Skeleton and stance:** plantigrade biped; elbows forward, knees back; narrow sloping shoulders, a small pot belly
  over a narrow pelvis; feet long and bare (toes visible) or wrapped.
- **Front view:** shoulders about 0.45 head-width; feet at hip width; one leg engaged (1.3).
- **Signature features:** ear cartilage with a long helix sweep; long pointed nose; underbite or protruding canines;
  wiry forearms; long fingers (hand 0.124 B, may be drawn 1 px longer).
- **Common drawing mistakes:** legs as two stubs under a tunic; arms ending at the belt; ears attached at eye level
  (they attach behind the jaw hinge, top level with the brow).
- **Today's drawing:** legs only about a quarter of the body below the chin and no knee; arms end at the belt; side view
  torso as wide as the front; ears fine.
- **Sources:** https://en.wikipedia.org/wiki/Goblin ; https://blog.oup.com/2013/06/goblin-etymology-word-origin/ ; https://en.wikipedia.org/wiki/Hobgoblin

### goblin_brute: Goblin brute
- **Basis:** the goblin with the heavy-body rules (1.4): a strongman build.
- **Size:** 1.6 m (real_size 1.6: fine).
- **Proportions for the profile:** 2.5 heads but with heavy ratios: hip joint at 0.5 B, fingertips at the knee, chest
  depth equal to its width; head sunk so the jaw meets the trapezius; arms 1.4 × goblin thickness.
- **Skeleton and stance:** plantigrade; columnar legs, knees nearly straight, feet wider than hips; knuckles may touch
  the thigh.
- **Front view:** shoulders 1.4 head-widths (the one goblin wider than its head); legs spaced to the outer hip.
- **Signature features:** deltoid caps, forearm larger than the upper arm (a labourer's); belly over the belt; short
  neck; brow ridge.
- **Common drawing mistakes:** a big torso on goblin-thin legs (mass must reach the ground); shoulders drawn as
  balloons with no joint.
- **Today's drawing:** good hunched mass and sunk head, but the legs are short narrow stumps under a wide torso and the
  side view shows a blob with no hip or knee.
- **Sources:** as goblin; Part 1.4.

### goblin_hexer: Goblin hexer
- **Basis:** goblin as a hedge caster in a robe; human body under cloth (1.6).
- **Size:** 1.15 m (real_size 1.15: fine).
- **Proportions for the profile:** 2.5 heads; robe hangs from the shoulder points and the belt; the casting arm raised
  forward shows a spiral fold on the sleeve; the hem ends 1 to 2 px above the ankle so the feet show.
- **Skeleton and stance:** plantigrade; slight stoop (1.5 lite); knees visible as a break in the robe's pipe folds.
- **Front view:** robe widens from shoulder corners to hem in pipe folds; feet at hip width.
- **Signature features:** long fingers spread in a cast; hood or cap with a sag (diaper fold) at the back.
- **Common drawing mistakes:** a robe as a cone with no shoulders; the raised arm coming out of the chest.
- **Today's drawing:** robe is a cone, shoulders not marked; side view torso wide; otherwise readable.
- **Sources:** as goblin; https://www.proko.com/lesson/a-review-of-the-7-folds

### goblin_raider: Goblin raider
- **Basis:** goblin carrying a loot sack; a load-carrying posture.
- **Size:** 1.2 m (real_size 1.2: fine).
- **Proportions for the profile:** 2.5 heads; trunk leans forward 10 to 15 degrees to put the sack's weight over the
  feet; the strap runs from one shoulder across the chest.
- **Skeleton and stance:** plantigrade; knees bent under load; the free hand forward for balance.
- **Front view:** the sack shoulder lower than the other (load pushes it down).
- **Signature features:** sack drawn as a heavy bag (diaper fold under the strap, bulge at the bottom).
- **Common drawing mistakes:** carrying a big load upright with no lean or knee bend.
- **Today's drawing:** stands upright under a sack as big as itself; no lean, no knee bend.
- **Sources:** as goblin; Part 1.3.

### goblin_slinger: Goblin slinger
- **Basis:** goblin with a sling; the sling throw is an overhand or side-arm swing from the shoulder.
- **Size:** 1.15 m (real_size 1.15: fine).
- **Proportions for the profile:** 2.5 heads; throwing arm cocked back, elbow at shoulder height; the opposite foot
  forward (a throw steps with the opposite leg).
- **Skeleton and stance:** plantigrade; trunk turned toward the throwing side.
- **Front view:** stepping foot forward, shoulders turned.
- **Signature features:** sling cords from the hand, the pouch below the hand when held.
- **Common drawing mistakes:** stepping with the same-side foot as the throwing arm.
- **Today's drawing:** stands square with legs as stubs; side matches front so no throw stance.
- **Sources:** as goblin.

### gobbo: Gobbo (companion, goblin whelp)
- **Basis:** a young goblin. A child's body has a bigger head and shorter legs than an adult's, so the chibi can be
  closer to 2 heads; keep the joints.
- **Size:** 0.75 m (real_size companions table 0.75: fine).
- **Proportions for the profile:** 2 heads; B = 0.5 of height; hip at 0.58 B (a child's legs are a little shorter
  than an adult's share), knee at 0.3 B; belly forward, lower back hollow (toddler posture).
- **Skeleton and stance:** plantigrade, slightly wide stance; round belly.
- **Front view:** feet a little wider than hips.
- **Signature features:** ears proportionally bigger than an adult's; short nose.
- **Common drawing mistakes:** drawing it as a small adult goblin.
- **Today's drawing:** simple and readable; legs short but present; side view stride is fine.
- **Sources:** as goblin.

### grubnash: Grubnash the Goblin Chief (boss)
- **Basis:** a goblin chief: goblin skull, brute's heavy body (1.4), horned helm.
- **Size:** 2.0 m (real_size 2.0: fine for a boss).
- **Proportions for the profile:** 2.5 to 3 heads; heavy ratios (hip at 0.5 B, fingertips at the knee); belly forward
  and low; head forward of the shoulders.
- **Skeleton and stance:** plantigrade; wide columnar stance; weapon hand at the shoulder.
- **Front view:** shoulders 1.3 head-widths; feet outside the hips.
- **Signature features:** chieftain's gear; long ears flattening back under the helm.
- **Common drawing mistakes:** sausage limbs with no elbow or knee.
- **Today's drawing:** the front drawing is reused as the side view (no profile); arms and legs are tubes with no
  elbow or knee; legs very short.
- **Sources:** as goblin; Part 1.4.

---

## Part 3. People

Shared basis: ordinary adult humans (Homo sapiens), human skeleton at the Part 1 ratios, in period clothing. Men's
shoulders wider than hips, women's hips equal to or wider than shoulders (chibi guides say the same). Clothing hangs
from shoulders and belt; boots end below the knee; a coat's skirt shows the leg's movement in zigzag folds.

### bandit: Bandit
- **Basis:** human highwayman; hooded cloak over tunic.
- **Size:** 1.78 m (real_size 1.78: fine).
- **Proportions for the profile:** 2.5 heads; Part 1.2 table; crouched readiness: knees bent 10 degrees, trunk forward.
- **Skeleton and stance:** plantigrade; weight on the front foot, dagger hand low.
- **Front view:** feet a little wider than hips; one leg engaged.
- **Signature features:** hood as a dome over the skull with a diaper fold at the throat; cloak hangs from the
  shoulder points in pipe folds.
- **Common drawing mistakes:** hood drawn flat on top (no skull inside); cloak hiding the shoulders entirely.
- **Today's drawing:** legs are about a third of the body below the chin; no knee; cloak a box; side view torso as wide
  as the front.
- **Sources:** Part 1 sources.

### smuggler: Smuggler
- **Basis:** human coastal smuggler.
- **Size:** 1.74 m (real_size 1.74: fine).
- **Proportions for the profile:** 2.5 heads, table values; coat skirt to mid-thigh shows the knee below it.
- **Skeleton and stance:** plantigrade; relaxed contrapposto.
- **Front view:** standard.
- **Signature features:** headscarf tied at the back (knot, two tails as drop folds).
- **Common drawing mistakes:** coat to the boots hiding the legs.
- **Today's drawing:** legs short (belt low, legs about a third of B); shoulders sloping into the arms with no corner.
- **Sources:** Part 1 sources.

### pirate: Pirate
- **Basis:** human sailor of the age of sail.
- **Size:** 1.8 m (real_size 1.8: fine).
- **Proportions for the profile:** 2.5 heads; a sailor's wide stance (feet beyond hip width) for a rolling deck.
- **Skeleton and stance:** plantigrade; cutlass arm forward, elbow bent.
- **Front view:** feet wide.
- **Signature features:** tricorne sits on the skull (brim wider than the head), coat flare.
- **Common drawing mistakes:** hat as wide as the shoulders with no skull under it.
- **Today's drawing:** torso a box, legs about 5 px of a 28 px figure, no knee; side view keeps front width.
- **Sources:** Part 1 sources.

### pirate_bosun: Pirate bosun
- **Basis:** human petty officer; a heavier build.
- **Size:** 1.9 m (real_size 1.9: fine).
- **Proportions for the profile:** 2.5 heads; broad chest (depth 0.8 of width), thicker neck; peg leg if drawn: the
  peg replaces the shank from the knee down, so the thigh and knee stay and the peg is the shank's length.
- **Skeleton and stance:** plantigrade; weight on the sound leg.
- **Front view:** shoulders 1.2 × a normal man's.
- **Signature features:** peg leg strapped at the knee.
- **Common drawing mistakes:** peg starting at the hip or being shorter than the other shank.
- **Today's drawing:** peg leg starts below a short coat with no knee; legs short.
- **Sources:** Part 1 sources.

### sky_pirate: Sky pirate
- **Basis:** human aviator-pirate (goggles, scarf).
- **Size:** 1.8 m (real_size 1.8: fine).
- **Proportions for the profile:** 2.5 heads, table values.
- **Skeleton and stance:** plantigrade; scarf streams behind as drop folds.
- **Front view:** standard.
- **Signature features:** goggles on the brow over the skull's curve.
- **Common drawing mistakes:** scarf rigid.
- **Today's drawing:** legs short and kneeless; otherwise clean.
- **Sources:** Part 1 sources.

### tide_thief: Tide thief
- **Basis:** human mudlark or wrecker with a boat hook.
- **Size:** 1.7 m (real_size 1.7: fine).
- **Proportions for the profile:** 2.5 heads; a reach with a long pole: both hands on the pole, the rear elbow bent, the
  lead arm straighter; trunk forward.
- **Skeleton and stance:** plantigrade, barefoot or wrapped feet; rolled trousers show the shank and ankle.
- **Front view:** feet apart on uneven ground.
- **Signature features:** bare forearms and calves (a working body).
- **Common drawing mistakes:** pole held in one fist like a sword.
- **Today's drawing:** legs short; side view holds the hook at the hip; feet oversized for the shank.
- **Sources:** Part 1 sources.

### poacher: Poacher
- **Basis:** human hunter wearing a wolf pelt over head and shoulders.
- **Size:** 1.76 m (real_size 1.76: fine).
- **Proportions for the profile:** 2.5 heads; the pelt's head sits on the skull, its forelegs hang over the shoulders,
  so the shoulders' corners still show under it.
- **Skeleton and stance:** plantigrade; stalking crouch.
- **Front view:** standard.
- **Signature features:** the pelt's skull is smaller than the hero's head would suggest (a wolf skull is about 25 cm).
- **Common drawing mistakes:** pelt head bigger than the wearer's.
- **Today's drawing:** the pelt reads as a second creature (two heads stacked); legs short.
- **Sources:** Part 1 sources.

### grave_robber: Grave robber
- **Basis:** human resurrection-man with a spade and lantern.
- **Size:** 1.74 m (real_size 1.74: fine).
- **Proportions for the profile:** 2.5 heads; spade over the shoulder: the haft rests on the shoulder point, the hand
  near the shoulder grips it.
- **Skeleton and stance:** plantigrade; a sack on the back pulls the trunk forward.
- **Front view:** standard.
- **Signature features:** masked lower face.
- **Common drawing mistakes:** carrying with no lean.
- **Today's drawing:** legs short; sack on the back without a forward lean.
- **Sources:** Part 1 sources.

### raider: Dwarf raider
- **Basis:** the folklore dwarf (Norse *dvergr*: mountain-dwelling smiths; shortness only implied, "short like a
  dwarf"); the fantasy dwarf's body borrows the disproportion of short-limbed human stature: a full-length trunk and head
  on short limbs, the upper arm and thigh shortened most.
- **Size:** 1.35 m (real_size 1.35: fine; matches 1.23 to 1.31 m adult averages for short-limbed stature plus a helm).
- **Proportions for the profile:** 2.5 heads; a trunk of normal length with legs about 50% shorter than a man's and
  arm span about 35% shorter: hip joint at about 0.45 B, knee 0.24 B; thigh shorter than shank (shortening is
  rhizomelic, upper segments most); sitting height about two-thirds of standing height; hands broad.
- **Skeleton and stance:** plantigrade; broad chest; lumbar curve deeper; feet short and broad, turned out.
- **Front view:** shoulders broad (1.1 × head-width at chibi scale); stance wide.
- **Signature features:** big beard over the chest (hangs as pipe folds from the chin, splits over the belly); horned
  or nasal helm.
- **Common drawing mistakes:** a uniformly shrunk man (all segments equal); beard hiding the shoulders.
- **Today's drawing:** reads as a small man, the beard as a bib; legs short but without the long-trunk proportions;
  no knee.
- **Sources:** https://en.wikipedia.org/wiki/Dwarf_(folklore) ; https://www.worldhistory.org/article/1695/elves--dwarves-in-norse-mythology/ ; https://pubmed.ncbi.nlm.nih.gov/30152086/

### kobold: Kobold miner
- **Basis:** the German *kobold*: a household spirit and, from about the 1500s, a dirty mine spirit that swapped good
  ore for worthless rock ("cobalt" is named for it). Folklore gives it a small human or child-like form, often hooded.
  The scaly dog-lizard kobold is a modern tabletop invention; the game's reptile head and tail follow that convention.
  If kept, the reptile parts should borrow a monitor lizard's anatomy (Varanus: long neck, skull with nostrils near the
  snout tip, tail as long as head and body, laterally compressed at the end).
- **Size:** 1.0 m (real_size 1.0: fine).
- **Proportions for the profile:** 2.5 heads; human body below the chin; a tail, if drawn, starts at the sacrum (above
  the crotch, behind the hips), thick at the base and as long as the legs at least.
- **Skeleton and stance:** plantigrade (the folklore form) or digitigrade if reptile feet are kept (then the heel is
  raised and the "knee" in profile is the real knee, the ankle the higher joint).
- **Front view:** standard; miner's helmet with a candle.
- **Signature features:** pick held with both hands, the lead hand near the head; hunched miner posture.
- **Common drawing mistakes:** tail from the waistband; snout and helmet fighting for the same space.
- **Today's drawing:** follows the tabletop lizard-kobold look (red scaled head, tail); legs short; the tail starts at
  the belt. Flag for the owner: folklore kobold is a hooded little miner.
- **Sources:** https://en.wikipedia.org/wiki/Kobold ; https://www.ancient-origins.net/node/2121 ; https://en.wikipedia.org/wiki/Cobalt (name from kobold; not re-checked in this pass)

### galehermit: Gale hermit
- **Basis:** an old human recluse flying a kite; aged posture (1.5).
- **Size:** 1.7 m (real_size 1.7: fine).
- **Proportions for the profile:** 2.5 heads; kyphotic upper back, head forward, trunk leaning from the hips, knees
  soft; the kite line hand raised (elbow below the hand).
- **Skeleton and stance:** plantigrade; robe hangs from the stooped shoulders, longer at the back, shorter in front.
- **Front view:** shoulders rounded forward (narrower than a younger man's from the front).
- **Signature features:** long beard; robe whipped by wind on one side (drop folds trailing downwind).
- **Common drawing mistakes:** old figure upright; wind blowing the beard one way and the robe another.
- **Today's drawing:** upright, no stoop; robe a cone with no shoulders; hem drapes but hides the legs entirely.
- **Sources:** https://pmc.ncbi.nlm.nih.gov/articles/PMC2907357 ; Part 1.6.

### ash_cultist: Ash cultist
- **Basis:** a robed human devotee with a torch.
- **Size:** 1.76 m (real_size 1.76: fine).
- **Proportions for the profile:** 2.5 heads; deep hood (face in shadow) still built on a skull dome; robe pipe folds
  from shoulders to ground; sash across the chest as a diaper fold.
- **Skeleton and stance:** plantigrade; torch arm raised, the other at the side.
- **Front view:** robe hem shows toe caps.
- **Signature features:** faceless hood with glowing eyes at the eye line (lower half of the head).
- **Common drawing mistakes:** hood peak too tall (no skull fits).
- **Today's drawing:** hood good; robe a tube with no shoulder corner; side view torso same width as front.
- **Sources:** Part 1.6.

### barnacle: Captain Barnacle (boss)
- **Basis:** a sea captain overgrown by the sea (barnacles, a tentacled beard). Real barnacles (Cirripedia) are
  cone-shaped plates in clusters; the tentacle beard borrows octopus arms (taper, suckers on the underside).
- **Size:** 2.1 m (real_size 2.1: tall for a human; fine only as a boss's exaggeration; 1.9 if he is meant to read as
  a man).
- **Proportions for the profile:** 2.5 to 3 heads; captain's coat with flared skirt; one peg or a heavy boot.
- **Skeleton and stance:** plantigrade; commanding stance, chest out, weight back.
- **Front view:** shoulders 1.2 × a man's; feet wide.
- **Signature features:** barnacle clusters on the hat and shoulders (cones with a slit top); beard arms taper and curl.
- **Common drawing mistakes:** octopus arms of even thickness; barnacles as dots.
- **Today's drawing:** front reused as the side; raised sword arm attaches at the collar, no shoulder; legs short.
- **Sources:** https://en.wikipedia.org/wiki/Barnacle ; https://en.wikipedia.org/wiki/Octopus (anatomy; not re-checked in this pass)

---

## Part 4. Hags and witches

Shared basis: English and Gaelic water and storm hags: **Jenny Greenteeth** (Lancashire river hag: green skin, long
weed-like hair, long algae-stained or sharp teeth, drags people into water), **Black Annis** (Leicestershire: blue
face, iron claws for fingers), **Muireartach** (Hebridean sea form of the Cailleach: a hideous sea woman, possibly
fish-tailed, in some accounts bald, blue-grey and one-eyed; uncertain), and the early-modern witch whose pointed hat
became fixed in printed images and chapbooks (origin disputed). Bodies: aged posture (1.5) with long arms and fingers.

### bog_hag: Bog hag
- **Basis:** Jenny Greenteeth; aged human female body.
- **Size:** 1.6 m (real_size 1.6: fine; stooped height).
- **Proportions for the profile:** 2.5 heads; kyphosis, head forward of the shoulders by a third of a head; trunk
  forward from the hips; knees bent; staff in front taking weight.
- **Skeleton and stance:** plantigrade; long bony fingers (hand 1 px longer than the table); thin shanks.
- **Front view:** shoulders rounded forward; head lower than the shoulder tops if the stoop is strong.
- **Signature features:** weed-like hair in drop folds, green skin, long teeth.
- **Common drawing mistakes:** an upright figure in a hood; hood with no skull.
- **Today's drawing:** upright with a straight back; hood and robe a cone; no stoop despite the staff.
- **Sources:** https://en.wikipedia.org/wiki/Jenny_Greenteeth ; https://en.wikipedia.org/wiki/Hag ; https://pmc.ncbi.nlm.nih.gov/articles/PMC2907357

### sea_hag: Sea hag
- **Basis:** Muireartach and the Cailleach storm hags; aged female body, wet weed hair.
- **Size:** 1.6 m (real_size 1.6: fine).
- **Proportions for the profile:** 2.5 heads; stoop; wet hair clings to the head and shoulders then hangs straight
  (wet cloth and hair hang closer to the body than dry).
- **Skeleton and stance:** plantigrade; webbed fingers if drawn (web between fingers to the middle joint).
- **Front view:** standard aged.
- **Signature features:** net shawl (diaper folds between the shoulders), starfish-tipped staff.
- **Common drawing mistakes:** wet hair drawn fluffy.
- **Today's drawing:** hair as two flat panels; upright; arms tube-like; legs hidden.
- **Sources:** https://marinelexicon.wiki.uib.no/Muireartach ; https://blog.historicenvironment.scot/2025/12/cailleach-scotland-ice-queen/

### bramble_witch: Bramble witch
- **Basis:** a woodland witch overgrown with briars; aged body, bramble crown.
- **Size:** 1.7 m (real_size 1.7: fine).
- **Proportions for the profile:** 2.5 heads; stoop; spell arm raised; shawl and skirt.
- **Skeleton and stance:** plantigrade.
- **Front view:** skirt widens in pipe folds from the hips.
- **Signature features:** bramble (Rubus) stems: arching canes with backward-hooked prickles and five-lobed leaves.
- **Common drawing mistakes:** thorns pointing outward like spikes (bramble prickles hook back).
- **Today's drawing:** huge hair mass and skirt; the raised arm comes out of the chest; no shoulders.
- **Sources:** https://en.wikipedia.org/wiki/Rubus_fruticosus (not re-checked in this pass); Part 1.5.

### morwenna: Morwenna the Bog Witch (boss)
- **Basis:** the early-modern witch image (pointed hat, staff) on a Greenteeth-like bog hag.
- **Size:** 2.3 m (real_size 2.3: high; a 1.75 m woman plus a 0.45 m hat is 2.2; fine for a boss).
- **Proportions for the profile:** 2.5 to 3 heads; stoop, staff forward; the hat's brim wider than the skull, its
  cone tip bending back.
- **Skeleton and stance:** plantigrade; weight on staff and back foot.
- **Front view:** hat brim 1.6 × head width.
- **Signature features:** long fingers, warts, green skin.
- **Common drawing mistakes:** hat as part of the skull.
- **Today's drawing:** front reused as side; body a robe bell with no shoulders or legs.
- **Sources:** https://en.wikipedia.org/wiki/Witch_hat ; https://www.nationalgeographic.com/history/article/witches-gear-broomstick-hat

---

## Part 5. Undead

Shared basis: the real human skeleton (206 bones; 12 pairs of ribs, the lower ones floating; a pelvis about half a head
tall; the femur the longest bone, about a quarter of standing height); Norse revenants (*draugr*, *haugbúi* "barrow
dweller": dark "hel-blár" or corpse-pale, sometimes huge and heavy; the source of the English "barrow-wight" from an
1869 saga translation); the Arabian *ghūl* (graveyard eater, shape-shifter, often hyena-like); the Haitian *zombi* (a
corpse raised and enslaved by a sorcerer; the shambling infectious zombie is mid-20th-century film).

### skeleton: Marsh skeleton
- **Basis:** the human skeleton.
- **Size:** 1.76 m (real_size 1.76: fine; a skeleton loses only 1 to 2 cm of scalp and heel pad).
- **Proportions for the profile:** 2.5 heads (skull enlarged). Below the chin, Part 1.2 exactly, with: ribcage an egg
  one-third of B tall from the collarbones (top just below the shoulder joint, bottom at the elbow line); a gap the
  height of four fingers (about 0.08 B) holding only the spine; pelvis a bowl 0.12 B tall whose top (iliac crest) is at
  the waist and whose hip sockets are at 0.61 B; femur and tibia equal; patella at 0.33 B.
- **Skeleton and stance:** plantigrade; in profile the spine is an S (neck curve forward, thoracic back, lumbar
  forward), the ribcage slopes down and forward (ribs angle down about 30 degrees from the spine), the sternum in front;
  the pelvis tilts forward; femur angles inward from hip to knee (knees closer than hips).
- **Front view:** clavicles a near-horizontal line to the shoulder points; ribcage widest at the eighth rib; pelvis as
  wide as the ribcage (wider in a woman); two forearm bones (radius, ulna), two shank bones (tibia, fibula); the arm
  bones hang just outside the pelvis.
- **Signature features:** skull: eye sockets in the middle of the skull's height, a nasal opening, cheekbones, teeth
  in two rows; jaw hinges just in front of the ear opening.
- **Common drawing mistakes:** ribcage as a ladder from neck to hips; spine missing between ribs and pelvis; one bone
  in the forearm and shank; pelvis as a belt.
- **Today's drawing:** clean and close; the ribcage reaches too low (nearly to the pelvis), the pelvis is a small block,
  legs are short (about 40% of B instead of 61%).
- **Sources:** https://en.wikipedia.org/wiki/Human_skeleton (not re-checked in this pass) ; https://fiveable.me/drawing-foundations/unit-10/skeletal-structure/study-guide/zY5Wu2cKYp5pGgfo ; https://www.proko.com/course-lesson/anatomy-of-the-rib-cage/ ; https://anatomy4sculptors.com/blog/butt-bones-and-body-proportions/

### zombie: Bog zombie
- **Basis:** Haitian zombi (a raised corpse, not a plague) and the film shambler; a decaying human body.
- **Size:** 1.75 m (real_size 1.75: fine).
- **Proportions for the profile:** 2.5 heads, real table; posture slack: head tipped, shoulders slumped forward, one
  arm forward, knees locked or one dragging; an uneven gait.
- **Skeleton and stance:** plantigrade; the dragged foot's toe on the ground.
- **Front view:** shoulders uneven (one dropped); feet apart for balance.
- **Signature features:** bloat and sag in the belly; torn clothes hang as drop folds; exposed bone at a joint.
- **Common drawing mistakes:** a healthy body coloured green.
- **Today's drawing:** a round blob body with no shoulders, legs short stubs; the side reach arm comes from the chest.
- **Sources:** https://en.wikipedia.org/wiki/Zombie ; https://origins.osu.edu/index.php/connecting-history/top-ten-origins-zombies-undead-shuffle

### drowned_sailor: Drowned sailor
- **Basis:** a revenant sailor; immersion changes: white wrinkled ("washerwoman") palms and soles after hours in water,
  peeling skin after a week or two, blue nailbeds.
- **Size:** 1.78 m (real_size 1.78: fine).
- **Proportions for the profile:** 2.5 heads; sailor's body; wet clothes cling to shoulders and thighs (fewer, tighter
  folds), drip at the hem.
- **Skeleton and stance:** plantigrade; slight slump.
- **Front view:** standard.
- **Signature features:** pale blue-grey skin, wrinkled white hands, anchor.
- **Common drawing mistakes:** wet clothes drawn billowing.
- **Today's drawing:** legs short; arms tube-like; side matches front in width.
- **Sources:** https://pmc.ncbi.nlm.nih.gov/articles/PMC6474513 ; https://www.fbi.gov/about-us/lab/forensic-science-communications/fsc/july2007/technical/2007_07_technical01_figure01.htm

### barrow_ghoul: Barrow ghoul
- **Basis:** ghūl (corpse-eater) on a starved human body; the hyena borrowing gives a sloping back and long forelimbs.
  A crouching biped: knuckles to the ground at times.
- **Size:** 1.55 m crouched (real_size 1.55: fine as crouched; standing it would be about 1.8).
- **Proportions for the profile:** heads may be smaller (3 heads); arms long (fingertips at the knee when standing,
  so on the ground in a crouch); hips flexed 70 to 90 degrees, knees bent, heels down or raised.
- **Skeleton and stance:** plantigrade or on toes; spine curved in one long C from pelvis to skull; shoulder blades
  stand out; ribs visible.
- **Front view:** elbows out, hands planted wider than the feet; head low between the shoulders.
- **Signature features:** emaciation: ribs, sunken belly, visible scapulae and pelvis crests, long nails.
- **Common drawing mistakes:** reverse-bent legs on a humanoid; arms jointed like a dog's forelegs.
- **Today's drawing:** strong crouch silhouette; arms like spider legs with the elbow higher than the shoulder; legs
  short; no shoulder blades or ribs on the side view.
- **Sources:** https://en.wikipedia.org/wiki/Ghoul ; https://en.wikipedia.org/wiki/Spotted_hyena (not re-checked in this pass)

### fen_ghoul: Fen ghoul
- **Basis:** as barrow_ghoul; a lower, more quadrupedal crouch (the game makes it a "beast" archetype).
- **Size:** 1.2 m crouched (real_size 1.2: fine as crouched).
- **Proportions for the profile:** in a four-limb crouch a human body puts the shoulders lower than the hips unless
  the arms are long: give it long arms (fingertips at the knee) so the back is level or slopes down to the rear.
  Upper arm 0.214 B, forearm 0.168 B scaled up 1.2×.
- **Skeleton and stance:** hands flat or on knuckles; knees under the hips; the hind foot's heel up.
- **Front view:** elbows out, hands wider than the knees.
- **Signature features:** webbing, gill-like slits at the neck, emaciation.
- **Common drawing mistakes:** human legs bent backward like a dog's (the knee still bends back, the hock is the ankle).
- **Today's drawing:** reads as a frog-dog: hind legs bend like a quadruped's hock with no knee; head jutting from the
  chest.
- **Sources:** https://en.wikipedia.org/wiki/Ghoul ; Part 1.1 joint directions.

### hollow_wight: Hollow wight
- **Basis:** the barrow-wight / draugr in armour; a human skeleton under plate (see Part 7 knights for plate parts).
- **Size:** 2.0 m (real_size 2.0: tall for a man; draugar are said to be huge; fine).
- **Proportions for the profile:** 2.5 heads; armour adds about 5% to each segment's thickness, not its length;
  pauldron on the shoulder joint, couter on the elbow, cuisse on the thigh, poleyn on the knee, greave, sabaton.
- **Skeleton and stance:** plantigrade; upright; sword arm forward.
- **Front view:** shoulders broadened by pauldrons to 1.2 × head width.
- **Signature features:** crowned helm, cape from the shoulders.
- **Common drawing mistakes:** armour as a barrel with no waist; knees without poleyns.
- **Today's drawing:** body a barrel from helm to hips; legs short with no knee plates.
- **Sources:** https://en.wikipedia.org/wiki/Draugr ; https://en.wikipedia.org/wiki/Components_of_medieval_armour

### ice_wight: Ice wight
- **Basis:** a frost draugr: skull with an icicle crown, a cloak of ice. Icicles form point-down from a drip edge,
  thicker at the root.
- **Size:** 1.95 m (real_size 1.95: fine).
- **Proportions for the profile:** spirit-like: the body under the cloak is a human torso to the hips, the cloak hangs
  from the shoulder points and ends in icicles.
- **Skeleton and stance:** floating; the skull on a neck above the shoulder line.
- **Front view:** shoulders 1.2 × skull width.
- **Signature features:** icicle crown points up (that is frost growth, not drip icicles: draw them as crystal spikes,
  narrower at the tip); cloak icicles hang down.
- **Common drawing mistakes:** icicles pointing up from a hem.
- **Today's drawing:** the shoulders are a flat slab with no arms hanging from them; the sword hand comes from the
  middle of the cloak.
- **Sources:** https://en.wikipedia.org/wiki/Draugr ; Part 1.6.

### hollowking: The Hollow King (boss)
- **Basis:** a crowned barrow king (draugr lord): skeleton in plate and royal cape.
- **Size:** 4.2 m (real_size 4.2: fine as a giant boss; at this height use heavy-body thickness, 1.4).
- **Proportions for the profile:** 3 heads (bigger figure, more body); plate armour on a skeleton; cape from the
  shoulders to the ground in pipe folds, drop folds at the corners; the greatsword held point-down in front, both hands
  on the pommel at waist height.
- **Skeleton and stance:** plantigrade, wide columnar stance (square-cube).
- **Front view:** pauldrons 1.6 × skull width; feet beyond the hips.
- **Signature features:** crown, skull face, glowing orb.
- **Common drawing mistakes:** arms drawn as plates bolted to the chest.
- **Today's drawing:** front reused as side; arms are thick bands crossing the chest from huge pauldrons with no
  elbow; legs short.
- **Sources:** https://en.wikipedia.org/wiki/Draugr ; https://www.worldhistory.org/article/1244/the-armour-of-an-english-medieval-knight/

### tw_abbot: The Drowned Abbot (tower mini-boss)
- **Basis:** a drowned abbot: an aged clergyman in chasuble with a mitre (two stiff peaks, front and back, with two
  lappets hanging behind) and a crozier (shepherd's crook staff); drowned-body changes (Part 5 drowned_sailor).
- **Size:** 2.4 m (real_size 2.4: large for a man; a mitre adds 0.3 m; fine as a mini-boss).
- **Proportions for the profile:** 2.5 heads; aged stoop; the crozier held in the left hand, crook facing outward.
- **Skeleton and stance:** plantigrade; weight on the crozier.
- **Front view:** chasuble hangs from both shoulders in a bell with the arms under it.
- **Signature features:** the mitre's two peaks are seen side-on in the profile (front and back peak), face-on in
  the front view (one peak).
- **Common drawing mistakes:** mitre drawn the same in both views.
- **Today's drawing:** front reused as side (so the mitre is front-on in both); no stoop.
- **Sources:** https://en.wikipedia.org/wiki/Mitre ; https://en.wikipedia.org/wiki/Crozier (not re-checked in this pass)

### bellringer: The Drowned Bellringer (mini-boss)
- **Basis:** a drowned church bell-ringer: a hooded figure with a rope and a bell. A ringer pulls the rope's woollen
  grip (the sally) down from above the head to chest height with both hands, knees bending slightly.
- **Size:** 2.6 m (real_size 2.6: fine for a spirit mini-boss).
- **Proportions for the profile:** robed spirit (archetype spirit): human torso under a hood, arms reaching up to the
  rope.
- **Skeleton and stance:** floating or plantigrade; shoulders raise when the arms do (the scapulae rotate up).
- **Front view:** shoulders lift with the arms.
- **Signature features:** a bell's profile: a flared lip, a waist, a crown with a canon on top; the clapper inside.
- **Common drawing mistakes:** arms raised with the shoulders flat.
- **Today's drawing:** front reused as side; the rope arm comes out of the hood's side with no shoulder.
- **Sources:** https://en.wikipedia.org/wiki/Change_ringing ; https://en.wikipedia.org/wiki/Bell (not re-checked in this pass)

### tw_bellringer: The Last Bellringer (tower mini-boss)
- **Basis:** an aged human ringer (not drowned): stoop, a raised hand, the bell beside him.
- **Size:** 2.5 m (real_size 2.5: tall for an old man; 1.8 to 1.9 if he is a man).
- **Proportions for the profile:** 2.5 heads; kyphosis; the arm raised to the brow (shading the eyes) bends at the
  elbow below the hand.
- **Skeleton and stance:** plantigrade.
- **Front view:** rounded shoulders.
- **Signature features:** monk's robe with a rope belt; big white beard.
- **Common drawing mistakes:** bell drawn at the wrong scale (a church tenor bell can be over 1 m across).
- **Today's drawing:** front reused as side; the raised arm has no elbow; legs hidden by the robe.
- **Sources:** https://pmc.ncbi.nlm.nih.gov/articles/PMC2907357 ; https://en.wikipedia.org/wiki/Change_ringing

---

## Part 6. Giants and heavies

Shared basis: heavy-body rules (1.4); the great apes for trolls and yetis; stone and graviportal limbs for golems;
Norse *jötnar* (frost giants descended from Ymir; Surtr and the fire giants of Muspelheim; Surtsey island named for
him); the smith god Hephaestus (burly, strong neck and chest, lame legs, hammer and tongs, Cyclopes as forge hands).

### troll: Mountain troll
- **Basis:** the Scandinavian troll: a large, oafish giant-like being of mountains and forests, sometimes stout with a
  long face and crooked nose, turned to stone by sunlight (landmark rocks are petrified trolls); Theodor Kittelsen
  (1857–1914) fixed the Norwegian image in landscapes of forest and mountain (big noses, moss, trees). Body: the great
  ape plan under human joints.
- **Size:** 3.0 m (real_size 3.0: fine).
- **Proportions for the profile:** 2.5 to 3 heads (but the head small for the style); hip joint at 0.45 B, fingertips
  at the knee; arm span 1.3 to 1.45 × height; chest depth equal to width; head forward of the shoulder by half a head;
  belly low.
- **Skeleton and stance:** plantigrade; columnar legs, knees slightly bent; heavy feet with short toes; may knuckle-lean
  on a club.
- **Front view:** shoulders 1.5 to 1.8 head-widths; arms hang in front of the thighs; feet beyond the hips.
- **Signature features:** long drooping nose, moss and lichen on the back and shoulders, stone-grey skin, tusks.
- **Common drawing mistakes:** a scaled-up man; legs as long as a man's share.
- **Today's drawing:** good mass and sunk head; legs very short (fine for the type) but straight tubes with no knee;
  the side view's arm sits in front of the chest at the right place.
- **Sources:** https://en.wikipedia.org/wiki/Troll ; https://oslo.kommune.no/english/welcome-to-oslo/norwegian-society/cultural-building-blocks/trolls ; https://www.nasjonalmuseet.no/en/stories/explore-the-collection/theodor-kittelsen-the-master-of-horror/ ; Part 1.4 sources.

### frostmaw: Frostmaw the Ice Troll (boss)
- **Basis:** troll with frost: ice crystal growths (hexagonal, growing upward and outward from edges).
- **Size:** 3.9 m (real_size 3.9: fine).
- **Proportions for the profile:** as troll, 1.4 × limb thickness; head lower between the shoulders.
- **Skeleton and stance:** plantigrade, wide stance.
- **Front view:** shoulders 1.8 head-widths.
- **Signature features:** ice spikes on the shoulders, white fur or frost-pale skin, tusks.
- **Common drawing mistakes:** ice spikes pointing down from the shoulder top.
- **Today's drawing:** front reused as side; reads as a muscular man with a loincloth; legs straight tubes.
- **Sources:** as troll.

### frostling: Frostling (companion, ice troll pup)
- **Basis:** a young troll; a child's ratios on the troll plan.
- **Size:** 1.1 m (real_size companions 1.1: fine).
- **Proportions for the profile:** 2 heads; belly forward; arms to the knee.
- **Skeleton and stance:** plantigrade; wide stance.
- **Front view:** feet wide.
- **Signature features:** stubby tusks, frost crest.
- **Common drawing mistakes:** drawing it as a bearded old man (the current crest and white mouth read as a beard).
- **Today's drawing:** reads as a small bearded human in a robe, not a troll pup: no long arms or heavy legs.
- **Sources:** as troll.

### yeti: Yeti
- **Basis:** Himalayan folklore: the *meh-teh* (an ape-like, stocky, man-sized creature with a conical head) and the
  larger, mostly four-footed *dzu-teh* ("cattle bear", identified with the Himalayan red bear). The great white
  "abominable snowman" is a Western image. Anatomy: a gorilla (Gorilla) body: long arms, short legs, cone-shaped torso,
  stiff back, sagittal crest giving the conical crown, no visible neck.
- **Size:** 2.7 m (real_size 2.7: fine as a giant; folklore meh-teh is about man-size).
- **Proportions for the profile:** hip joint at 0.45 B, arm span 1.45 × height, fingertips at the knee or lower;
  intermembral index above 100; knuckle-walk posture when moving (only about 20% of weight on the forelimbs).
- **Skeleton and stance:** plantigrade feet with an opposable-looking big toe (ape) or human-like; knees bent; trunk
  leaning forward 20 to 40 degrees on knuckles.
- **Front view:** shoulders twice hip width; arms hang outside the legs.
- **Signature features:** conical crown (sagittal crest), brow ridge, short muzzle (an ape's, not a bear's), long hair
  tracts falling from the shoulders and forearms.
- **Common drawing mistakes:** bear muzzle on an ape body; equal arm and leg length.
- **Today's drawing:** front face is an ape's, side view has a bear's snout (views disagree); legs about equal to arms.
- **Sources:** https://en.wikipedia.org/wiki/Yeti ; https://gorillafund.org/uncategorized/gorilla-anatomy/ ; https://case.edu/news/why-arent-humans-knuckle-walkers ; https://seaworld.org/animals/all-about/gorilla/characteristics/

### cloud_giant: Cloud giant
- **Basis:** the giants of the sky in folklore (Norse *jötnar*, the beanstalk giant); a huge human body: heavy rules
  (1.4) with human ratios otherwise.
- **Size:** 4.2 m (real_size 4.2: fine).
- **Proportions for the profile:** 3 heads (a giant can carry more body); limbs 1.5 × thickness; head forward; beard
  over the chest.
- **Skeleton and stance:** plantigrade, columnar, wide.
- **Front view:** shoulders 1.8 head-widths; robe hangs from the shoulders.
- **Signature features:** long beard (pipe folds), cloud at the feet.
- **Common drawing mistakes:** a normal man in a robe at scale.
- **Today's drawing:** a slim old man in a robe; shoulders narrow and sloping; no giant mass; feet hidden in cloud.
- **Sources:** https://www.thecollector.com/jotun-giants-norse-mythology/ ; https://en.wikipedia.org/wiki/Ymir

### golem: Sky golem
- **Basis:** the Jewish golem (clay, animated by a divine name or *emet* on the brow; *met*, "dead", unmakes it; early
  images tall, muscular and human-like; the stiff heavy look comes from the 1920 film); here of stone. Stone body: a
  graviportal plan: columnar legs, feet as pads, short thick segments, block joints that pivot (a stone body still needs
  a ball at the shoulder and hip to move).
- **Size:** 3.2 m (real_size 3.2: fine).
- **Proportions for the profile:** 3 heads (small head); hip at 0.45 B; arms to the knee; segments as blocks, each
  joint a visible rounded stone between blocks.
- **Skeleton and stance:** columnar legs, knees straight; feet flat and wide.
- **Front view:** shoulders 2 head-widths; legs under the shoulder corners.
- **Signature features:** the inscription on the brow; moss in the joints.
- **Common drawing mistakes:** a pile of boulders with no shoulder or hip pivot.
- **Today's drawing:** stacked boulders; the arm's top stone sits beside the chest with no shoulder pivot; no visible
  hip.
- **Sources:** https://en.wikipedia.org/wiki/Golem ; https://www.jewishmuseum.cz/novinka/the-golem-of-prague-the-legend-of-rabbi-loew-s-creation ; https://pmc.ncbi.nlm.nih.gov/articles/PMC2872429

### magma_golem: Magma golem
- **Basis:** golem of cooling lava: basalt plates with glowing cracks (pāhoehoe crust over molten interior); cracks
  are polygonal (contraction joints).
- **Size:** 3.1 m (real_size 3.1: fine).
- **Proportions for the profile:** as golem.
- **Skeleton and stance:** columnar.
- **Front view:** as golem.
- **Signature features:** glowing seams at the joints (where the plates flex), a core glow in the chest.
- **Common drawing mistakes:** random cracks; glow everywhere.
- **Today's drawing:** as golem: boulder stack; no shoulder or hip pivot.
- **Sources:** https://en.wikipedia.org/wiki/Golem ; https://en.wikipedia.org/wiki/Columnar_jointing (not re-checked in this pass)

### cairnwarden: The Cairn Warden (mini-boss)
- **Basis:** a cairn (a stack of stones raised as a marker or over a grave) animated as a stone guardian; golem plan.
- **Size:** 3.6 m (real_size 3.6: fine).
- **Proportions for the profile:** as golem; stones flatter (cairn stones are stacked flat side down, smaller toward
  the top).
- **Skeleton and stance:** columnar.
- **Front view:** as golem.
- **Signature features:** balanced flat stones on the head, a rune slab on the chest.
- **Common drawing mistakes:** round boulders that could not stack.
- **Today's drawing:** front reused as side; boulder limbs with no pivots.
- **Sources:** https://en.wikipedia.org/wiki/Cairn ; https://en.wikipedia.org/wiki/Golem

### slagmaw: Slagmaw (mini-boss)
- **Basis:** a lava blob with a toad's plan: eyes on top, a mouth the width of the head. The common toad (Bufo bufo):
  wide flat skull, eyes high with bony ridges, short forelimbs, hind limbs folded under in a Z, warty skin.
- **Size:** 3.0 m (real_size 3.0 as height: wrong for a squat lump; it should be height and length, e.g. [1.8, 3.2]).
- **Proportions for the profile:** toad at rest: body length about 2 × height; forelimbs short and vertical under the
  front; hind limbs folded flat beside the body; mouth line reaching behind the eye.
- **Skeleton and stance:** sprawling; hands with four fingers turned in.
- **Front view:** width about 1.6 × height; eyes on top at the corners.
- **Signature features:** glowing mouth, crust of slag "warts".
- **Common drawing mistakes:** a dome with no limbs.
- **Today's drawing:** front reused as side; a dome of rocks with eyes and a grin; no limbs visible.
- **Sources:** https://en.wikipedia.org/wiki/Common_toad (not re-checked in this pass)

### tw_ashka: Forge-Mother Ashka (tower mini-boss)
- **Basis:** a fire-giant smith (Surtr's kin; the Hephaestus type: burly neck and chest, hammer, tongs, apron); a heavy
  female body.
- **Size:** 2.7 m (real_size 2.7: fine).
- **Proportions for the profile:** 3 heads; forearms and upper arms massive (a smith's), hammer arm raised with the
  elbow above the shoulder; apron hanging from the neck and waist (diaper fold at the chest).
- **Skeleton and stance:** plantigrade; wide stance.
- **Front view:** shoulders 1.6 head-widths; hips as wide.
- **Signature features:** flame hair rising (flame tapers up), goggles, tongs with a glowing bar.
- **Common drawing mistakes:** raising the hammer arm from the side of the chest; tiny legs under a heavy torso.
- **Today's drawing:** front reused as side; strong arms but legs short under the apron; the raised arm's shoulder is
  hidden.
- **Sources:** https://en.wikipedia.org/wiki/Surtr ; https://www.theoi.com/Olympios/Hephaistos.html ; https://www.worldhistory.org/Hephaistos/

### tw_rimebeard: Jarl Rimebeard (tower mini-boss)
- **Basis:** a Norse jarl (chieftain) of the frost; if a frost giant, jötunn proportions (heavy rules). Round shield,
  horned helm (a modern image; Viking helmets were not horned).
- **Size:** 2.9 m (real_size 2.9: fine if a frost giant; a human jarl would be 1.8 to 1.9: decide).
- **Proportions for the profile:** 3 heads; heavy chest; shield on the forearm (held by a central grip behind the
  boss, so the shield's centre is at the fist).
- **Skeleton and stance:** plantigrade; wide.
- **Front view:** shield covers the torso.
- **Signature features:** beard frozen into icicles (point down).
- **Common drawing mistakes:** shield strapped to the shoulder.
- **Today's drawing:** front reused as side; the beard covers the whole torso, legs short.
- **Sources:** https://www.thecollector.com/jotun-giants-norse-mythology/ ; https://en.wikipedia.org/wiki/Round_shield (not re-checked in this pass)

---

## Part 7. Small folk, knights and plant folk

### imp: Fire imp
- **Basis:** the imp: a small demon or mischievous fairy (Germanic), by the 17th century a witch's familiar; the
  Lincoln Imp is a 30 cm cathedral grotesque. Bat-like wings follow the medieval demon convention. **Bat wing anatomy:**
  the membrane (patagium) is stretched on the arm and four very long fingers; the thumb is short and clawed and free at
  the leading edge; the membrane runs from the fifth finger to the body and **anchors at the ankle**. A winged humanoid
  with arms needs the wings as a second pair of limbs from the shoulder blades, each a bat's arm and hand.
- **Size:** 0.9 m (real_size 0.9: fine; folklore imps run smaller).
- **Proportions for the profile:** 2.5 heads; wing upper arm and forearm together about 0.6 of height, the longest
  finger as long again; wings folded, the fingers lie along the forearm.
- **Skeleton and stance:** digitigrade goat feet are common in devil imagery (then the hock is the ankle, high, and the
  knee bends back); otherwise plantigrade. Tail from the sacrum.
- **Front view:** wings spread behind the shoulders, membrane edges scalloped between finger tips.
- **Signature features:** horns from the brow; pointed ears; trident.
- **Common drawing mistakes:** wing membrane with no finger bones; membrane ending at the waist with no attachment.
- **Today's drawing:** wings are scalloped panels without finger bones, attached at the armpits; legs short; tail from
  the belt.
- **Sources:** https://en.wikipedia.org/wiki/Imp ; https://en.wikipedia.org/wiki/Lincoln_Imp ; https://animaldiversity.org/collections/mammal_anatomy/bat_wings/ ; https://ucmp.berkeley.edu/mammal/eutheria/chiromm.html

### biscuit: Biscuit (companion, hearth brownie)
- **Basis:** the Scottish brownie ("little brown man"): a small, meagre, shaggy, ragged household helper; some accounts
  about 3 ft (0.9 m) tall, regional variants with no fingers or no nose; repaid with food and offended by gifts of
  clothes.
- **Size:** 0.45 m (real_size companions 0.45: small for folklore's ~0.9 m; a design choice).
- **Proportions for the profile:** 2 to 2.5 heads; thin limbs (meagre); hair covering the body.
- **Skeleton and stance:** plantigrade; bare feet.
- **Front view:** standard.
- **Signature features:** ragged brown hood or hair, a biscuit in hand.
- **Common drawing mistakes:** neat clothing (a brownie is shabby).
- **Today's drawing:** reads as a hooded child with a biscuit; tidy clothes; legs short.
- **Sources:** https://en.wikipedia.org/wiki/Brownie_(folklore) ; https://sacred-texts.com/neu/celt/tfm/tfm130.htm

### tattercap: Tattercap
- **Basis:** a mushroom folk on the fly agaric (Amanita muscaria): red cap 8 to 25 cm across with white warts (veil
  remnants), white free gills underneath, a skirt-like ring on the stem, a bulbous base with ragged rings of veil. Stem
  7 to 25 cm tall, 1.5 to 4 cm thick. On a humanoid: the cap is the head's crown, the stem is the trunk, the ring a
  collar, the bulb the hips.
- **Size:** 1.0 m (real_size 1.0: fine as fiction; real fly agaric 0.2 m).
- **Proportions for the profile:** cap diameter 1.2 to 1.6 × stem height above the ring (for a mature cap); stem
  slightly thicker at the base; the gills visible under the cap's rim in the side view.
- **Skeleton and stance:** no skeleton; limbs as soft stalks from the stem; a waddle.
- **Front view:** cap width 2 × stem width or more.
- **Signature features:** white warts in a loose pattern, ring, bulb.
- **Common drawing mistakes:** a dome cap with no gills; a pink cap (fly agaric is red to orange).
- **Today's drawing:** pink-purple cap with square warts; stem body with arm stubs; no ring or bulb.
- **Sources:** https://en.wikipedia.org/wiki/Amanita_muscaria ; https://mushroomexpert.com/amanita_muscaria_muscaria.html ; https://explore.beatymuseum.ubc.ca/mushroomsup/A_muscaria.html

### mudling: Mudling
- **Basis:** a living lump of mud (a boggart-like fen sprite; a mud golem in miniature). Mud slumps: wide base, rounded
  top, drips and a skirt where it meets the ground.
- **Size:** 0.6 m (real_size 0.6: fine).
- **Proportions for the profile:** width about 1.5 × height; the face in the upper third.
- **Skeleton and stance:** none; moves by slumping forward.
- **Front view:** dome.
- **Signature features:** reeds sprouting from the top, pebbles in the surface.
- **Common drawing mistakes:** a hard outline with no slump at the base.
- **Today's drawing:** good slumped blob; fine.
- **Sources:** https://en.wikipedia.org/wiki/Boggart (not re-checked in this pass)

### scarecrow: Haunted scarecrow
- **Basis:** a traditional scarecrow: a wooden cross (long pole for the body, a short cross-pole for the shoulders)
  driven into the ground; a burlap sack head stuffed with straw; old clothes stuffed with straw, gloves on the
  cross-pole's ends.
- **Size:** 2.0 m (real_size 2.0: fine: a man's clothes on a pole set above the ground).
- **Proportions for the profile:** the cross-pole sets a straight shoulder line wider than a man's; arms are the
  sleeves hanging from it (straw spilling at the cuffs); trousers either hang empty from the waist or are stuffed;
  the pole shows below; the head is a sack tied at the neck.
- **Skeleton and stance:** none: the cross is the skeleton. When haunted and walking, the joints are where the
  stuffing folds: sleeves zigzag at the elbow, trousers at the knee.
- **Front view:** a T; shoulders straight and level, 2.5 × head width.
- **Signature features:** straw at cuffs, hem and neck; stitched face; a crow on the hat.
- **Common drawing mistakes:** human sloping shoulders (the cross-pole is straight).
- **Today's drawing:** good T silhouette; the side view should narrow the cross-pole to its end (it stays full width).
- **Sources:** https://modernfarmer.com/2014/05/scarecrow-history-effigy/ ; https://www.popsci.com/environment/scarecrow-history/

### rootbound: The Rootbound
- **Basis:** tree folk: the leshy (Slavic forest lord: changes height with the vegetation around him, bark-like skin,
  grass or moss hair and beard) and the green man (a carved foliate face: leaves sprouting from mouth, nose, brows).
  Anatomy: a human-like plan made of trunk and roots; trees grow thicker at the base (root flare) and branch with each
  branch thinner than its parent (about the parent's cross-section split between children, Leonardo's rule).
- **Size:** 2.3 m (real_size 2.3: fine).
- **Proportions for the profile:** 3 heads; arms as branches from the shoulder that taper; legs as two roots flaring
  at the "feet" into root fingers; trunk thickest at the base.
- **Skeleton and stance:** the knee is a bend in the root; root feet splay.
- **Front view:** base wider than shoulders (root flare).
- **Signature features:** bark ridges running lengthways; moss on the north (shaded) side; leafy crown.
- **Common drawing mistakes:** branches thicker toward their tips; a human trunk shape (widest at the shoulders).
- **Today's drawing:** strong shape; the arms are as thick at the hand as at the shoulder; legs short.
- **Sources:** https://en.wikipedia.org/wiki/Leshy ; https://en.wikipedia.org/wiki/Green_Man ; https://blogs.loc.gov/folklife/2023/10/green-man-connections-the-foliate-head/

### gnarlroot: Gnarlroot (mini-boss)
- **Basis:** a living stump (leshy / green man tradition): a broken trunk with a face, an apple-bearing branch arm.
- **Size:** 3.2 m (real_size 3.2: fine).
- **Proportions for the profile:** stump diameter about half its height; roots spread to 1.5 × the trunk's width;
  the face cut into the trunk's upper half.
- **Skeleton and stance:** walks on roots.
- **Front view:** root flare.
- **Signature features:** growth rings on the top; apples on the living branch.
- **Common drawing mistakes:** a cylinder with no flare.
- **Today's drawing:** front reused as side; a good stump, but branch arms come from the face's sides.
- **Sources:** https://en.wikipedia.org/wiki/Leshy ; https://en.wikipedia.org/wiki/Green_Man

### lanternjack: Lanternjack (mini-boss)
- **Basis:** Stingy Jack (Irish): a man barred from heaven and hell, wandering with a coal in a hollowed turnip (the
  jack-o'-lantern; also an old English name for the will-o'-the-wisp). A tall, thin man.
- **Size:** 2.6 m (real_size 2.6: tall for a man; with a top hat 2.0 to 2.1 would read as Jack; fine if he is meant
  to loom).
- **Proportions for the profile:** 3 heads; gaunt: thin limbs, long coat; a slight stoop; lantern held out at arm's
  length (elbow nearly straight), a crook staff in the other hand.
- **Skeleton and stance:** plantigrade.
- **Front view:** narrow shoulders.
- **Signature features:** a lantern (or a carved turnip), top hat, pale face.
- **Common drawing mistakes:** lantern arm with no elbow.
- **Today's drawing:** front reused as side; coat a block; legs short and hidden.
- **Sources:** https://en.wikipedia.org/wiki/Jack-o%27-lantern ; https://www.snopes.com/articles/373299/stingy-jack-origins-jack-o-lantern/ ; https://en.wikipedia.org/wiki/Will-o%27-the-wisp

### tw_greenknight: The Green Knight (tower mini-boss)
- **Basis:** *Sir Gawain and the Green Knight* (late 14th c.): a huge man, "half a giant", all green (skin, hair, beard,
  clothes and horse), richly dressed, carrying a **holly bough in one hand and a great axe in the other**; he picks up
  his severed head and rides off. Not an armoured knight in the poem: he comes without helmet or mail.
- **Size:** 2.4 m (real_size 2.4: fine, "half a giant").
- **Proportions for the profile:** 3 heads; a big man's build (heavy rules light: shoulders 1.3 ×); long green hair
  and beard to the chest; axe held at the haft's end, head down or on the shoulder.
- **Skeleton and stance:** plantigrade.
- **Front view:** broad shoulders, narrow waist (the poem praises his slim waist).
- **Signature features:** holly (spiny leaves, red berries), axe with a long haft, green skin.
- **Common drawing mistakes:** full plate armour and shield (not in the poem).
- **Today's drawing:** front reused as side; drawn as a plated knight with shield and sword, not the poem's unarmoured
  axe-and-holly giant.
- **Sources:** https://www.wikipedia.org/wiki/Gawain_and_the_Green_Knight ; https://d.lib.rochester.edu/camelot/text/weston-sir-gawain-and-the-green-knight ; https://www.sparknotes.com/lit/gawain/quotes/character/the-green-knight

### tw_keeper: The Keeper of the Lamp (tower mini-boss)
- **Basis:** a lighthouse keeper: a stout older man in a pea coat and cap, a hand lamp, an oil can.
- **Size:** 2.3 m (real_size 2.3: tall for a man; 1.8 to 1.9 if he is a man).
- **Proportions for the profile:** 2.5 heads; stout; slight stoop.
- **Skeleton and stance:** plantigrade.
- **Front view:** double-breasted coat buttons in two columns.
- **Signature features:** pipe, beard, lamp.
- **Common drawing mistakes:** lamp held from the chest.
- **Today's drawing:** front reused as side; coat a block; legs short.
- **Sources:** https://en.wikipedia.org/wiki/Lighthouse_keeper (not re-checked in this pass)

### tw_shadow: The King's Shadow (tower mini-boss)
- **Basis:** a shade (Greek *skia*, the shadow-self of the dead) of the Hollow King: a crowned silhouette in a long
  robe; draped over a body (1.6).
- **Size:** 3.4 m (real_size 3.4: fine as a looming shadow).
- **Proportions for the profile:** 3 heads; the robe hangs from the shoulder points in long pipe folds, pooling at the
  floor (inert folds); the raised arm a spiral-fold sleeve.
- **Skeleton and stance:** floating or standing.
- **Front view:** shoulders 1.3 × head width.
- **Signature features:** crown ring, a staff.
- **Common drawing mistakes:** robe as a triangle with no shoulder corners.
- **Today's drawing:** front reused as side; a robe triangle; the staff arm is a thin line from the side.
- **Sources:** Part 1.6 ; https://www.merriam-webster.com/dictionary/wraith

### emberlord: Cinder knight
- **Basis:** a knight in plate. Plate armour's parts: helm, gorget (neck), pauldron and its cop (shoulder and armpit),
  rerebrace (upper arm), couter (elbow, articulated lames), vambrace (forearm), gauntlet; breastplate and backplate,
  fauld and tassets (hips); cuisse (thigh, with a stop-rib), poleyn (knee, overlapping lames), greave (shin, front and
  back), sabaton (foot). Plate follows the body: waist pinched by the breastplate, joints covered by articulated lames.
- **Size:** 2.2 m (real_size 2.2: a giant's height; a man in armour is about 1.85: flag).
- **Proportions for the profile:** 2.5 heads; armour thickens each segment 5 to 10%, never lengthens it; the
  breastplate's front bulges (the "peascod" or globose shape), the backplate follows the spine's curve.
- **Skeleton and stance:** plantigrade; sabatons pointed.
- **Front view:** pauldrons 1.2 × head width; knees marked by poleyns.
- **Signature features:** glowing seams (embers) at the lames, visor slit.
- **Common drawing mistakes:** armour as a cylinder with no waist; no poleyn or couter.
- **Today's drawing:** body a box with short legs; couters and poleyns missing; side view as wide as front.
- **Sources:** https://en.wikipedia.org/wiki/Components_of_medieval_armour ; https://www.worldhistory.org/article/1244/the-armour-of-an-english-medieval-knight/ ; https://www.metmuseum.org/art/collection/search/24814

### voidknight: Void knight
- **Basis:** as emberlord; Gothic plate (fluted, pointed) with a crest.
- **Size:** 2.3 m (real_size 2.3: as emberlord, flag).
- **Proportions for the profile:** as emberlord; cape from the shoulders (under the pauldrons).
- **Skeleton and stance:** plantigrade.
- **Front view:** as emberlord.
- **Signature features:** crest, fluted plates.
- **Common drawing mistakes:** as emberlord.
- **Today's drawing:** as emberlord: box torso, short legs, no knee plates.
- **Sources:** as emberlord.

---

## Part 8. Spirits and draped forms

Shared basis: Part 1.6 (cloth from supports, the seven folds; smoke laminar then curling). Words: *wraith* (Scots, from
1513: an apparition of a living person foretelling death, or a ghost), *shade* (the shadow of the dead). Draw a body or a
body's ghost first: crown, shoulder points, arms. Ghost cloth hangs from those points; below the hips it trails in drop
folds and frays.

### wraith: Fen wraith
- **Basis:** the Scots wraith; a hooded shroud with a lantern.
- **Size:** 2.0 m (real_size 2.0: fine).
- **Proportions for the profile:** 2.5 heads; hood around a skull-sized dome; shoulders as two cloth corners; the
  lantern arm a sleeve with an elbow; below the waist the shroud trails back in the side view (it drifts).
- **Skeleton and stance:** floating; trunk leaning forward.
- **Front view:** shoulders 1 × hood width.
- **Signature features:** two eye lights in the hood's shadow, frayed hem.
- **Common drawing mistakes:** a cone with no shoulders.
- **Today's drawing:** hood tall and pointed; no shoulder corners; the lantern arm comes from the cone's middle.
- **Sources:** https://dsl.ac.uk/entry/snd00087174 ; https://www.merriam-webster.com/dictionary/wraith ; Part 1.6.

### shade: Hollow shade
- **Basis:** the shade (shadow of the dead): a dark human silhouette; wisps rising from the head like smoke.
- **Size:** 2.0 m (real_size 2.0: fine).
- **Proportions for the profile:** human body (Part 1.2) dissolving below the hips into a tail of smoke that curls
  (narrow near the body, curling and widening as it trails).
- **Skeleton and stance:** floating.
- **Front view:** shoulders, elbows and hands kept (it is a body's shadow).
- **Signature features:** eye lights, smoke wisps rising (they should drift and curl, not stand as rigid antennae).
- **Common drawing mistakes:** smoke drawn as solid zigzags.
- **Today's drawing:** good body with arms; the head wisps are rigid zigzags; legs merge into a tail fine.
- **Sources:** Part 1.6 smoke sources.

### ember_wraith: Ember wraith
- **Basis:** a fire spirit: a skull in a flame body. Flames taper up into tongues; the base glows hotter (yellow-white)
  and cools outward (orange, red) and upward.
- **Size:** 2.0 m (real_size 2.0: fine).
- **Proportions for the profile:** a torso of flame with arms (shoulder, elbow, hand as bright knots); trailing below.
- **Skeleton and stance:** floating.
- **Front view:** shoulders as two flame tongues.
- **Signature features:** hot core, flame tongues pointing up and back with motion.
- **Common drawing mistakes:** flame tongues pointing down.
- **Today's drawing:** fine silhouette; flame tongues around the head point outward evenly (should rise); the arms are
  limp lines.
- **Sources:** Part 1.6.

### ashveil: Ashveil
- **Basis:** a veiled widow-like figure of ash: a hooded mantle over a body with hands held at the chest; embers at the
  hem.
- **Size:** 1.9 m (real_size 1.9: fine).
- **Proportions for the profile:** 2.5 heads; mantle hangs from crown and shoulders (diaper fold under the clasped
  hands); hem trails behind.
- **Skeleton and stance:** floating.
- **Front view:** shoulders under the mantle as corners.
- **Signature features:** ember-lit hem, ash flakes rising.
- **Common drawing mistakes:** mantle as a bell.
- **Today's drawing:** a bell shape; clasped hands at the right height (good); no shoulders.
- **Sources:** Part 1.6.

### threadsaint: Threadbare saint
- **Basis:** a medieval saint's statue or icon come to life: halo (a disc behind the head, not a ring on it), a long
  robe and veil, hands held in front; the cloth worn to threads with loose threads hanging.
- **Size:** 2.0 m (real_size 2.0: fine).
- **Proportions for the profile:** 3 heads (statues are often elongated); veil from the crown in pipe folds to the
  shoulders; robe to the ground.
- **Skeleton and stance:** standing or floating; a slight contrapposto (Gothic statues sway).
- **Front view:** narrow sloping shoulders.
- **Signature features:** halo as a disc behind the head (in the side view an ellipse or a line behind the skull),
  hanging threads (straight drop lines).
- **Common drawing mistakes:** the halo the same circle in front and side views.
- **Today's drawing:** halo drawn as the same circle behind the head in the side view (should foreshorten to a thin
  ellipse); robe a box.
- **Sources:** https://en.wikipedia.org/wiki/Halo_(religious_iconography) (not re-checked in this pass); https://smarthistory.org/technique/contrapposto

### will_o_wisp: Will-o'-the-wisp (beast to capture)
- **Basis:** *ignis fatuus* ("foolish fire"), the German *Irrlicht*: a cold light over bogs at night that leads walkers
  astray; English names jack-o'-lantern, hinkypunk, friar's lantern. A flame or glow with no body: the light is a
  teardrop (rounded base, tapering wisp above or trailing behind with motion).
- **Size:** 0.35 m (real_size MYTH 0.35: fine).
- **Proportions for the profile:** teardrop, tail length 1 to 2 × the body's diameter trailing opposite the motion.
- **Skeleton and stance:** none; bobbing.
- **Front view:** round glow.
- **Signature features:** a pale green-blue cold light, a carried lantern in the game's design.
- **Common drawing mistakes:** a solid leaf shape with hard edges (it is light).
- **Today's drawing:** a leaf shape with a face and an arm; hard outline; fine as a character, but the arm has no
  shoulder.
- **Sources:** https://en.wikipedia.org/wiki/Will-o%27-the-wisp ; https://sites.pitt.edu/~dash/willowisp.html

---

## Part 9. Odd monsters

### horror: Abyssal horror
- **Basis:** deep-sea cosmic horror in the Lovecraft tradition (a formless mass forming eyes; avoid copying any single
  design). Real parts to borrow: the **lamprey's oral disc** (a round sucker mouth with concentric rows of teeth), the
  octopus mantle (a soft dome that slumps at rest) and arms (taper from base to tip, suckers below), many simple eyes.
- **Size:** 3.2 m (real_size 3.2: fine; as a dome it is wider than tall: [2.6, 3.4] would be closer).
- **Proportions for the profile:** dome body about 1.2 × as wide as tall; arms from the base about 0.8 × body width,
  thick at the root; mouth on the front face (in profile a slit or a cone of teeth).
- **Skeleton and stance:** none; slumps on its arms.
- **Front view:** mouth central, eyes scattered on the upper dome, bigger toward the top.
- **Signature features:** concentric teeth, eyes of different sizes.
- **Common drawing mistakes:** jointed crab legs on a soft body.
- **Today's drawing:** legs drawn as jointed crab legs (a soft body would have tapering arms); good dome and mouth.
- **Sources:** https://en.wikipedia.org/wiki/Shoggoth (tradition, not re-checked) ; https://en.wikipedia.org/wiki/Lamprey (not re-checked in this pass)

### nullbloom: Nullbloom
- **Basis:** a walking flower: a sunflower-type head (Helianthus: a disc of florets ringed by ray petals, the head
  turning to the sun) on a stem whose roots split into legs, the mandrake tradition (a root shaped like a person).
- **Size:** 1.6 m (real_size 1.6: fine).
- **Proportions for the profile:** head diameter 0.3 to 0.4 × height; the head nods forward on a curved stem in
  profile (flower heads are heavy and droop); leaves alternate up the stem; roots split at about 0.4 of height into two
  legs that taper.
- **Skeleton and stance:** none; root "knees" are bends.
- **Front view:** the disc faces us; petals in two overlapping rings.
- **Signature features:** void starfield disc.
- **Common drawing mistakes:** a straight stem with the head flat on top in profile (in profile the disc is an
  ellipse or a line tilted forward).
- **Today's drawing:** profile shows the disc face-on (should foreshorten to an ellipse); leaf arms fine.
- **Sources:** https://en.wikipedia.org/wiki/Helianthus_annuus ; https://en.wikipedia.org/wiki/Mandrake (not re-checked in this pass)

### siltmarionette: Silt marionette
- **Basis:** a string puppet (marionette): wooden segments joined by leather, cord or screw-eyes (1 to 3 degrees of
  freedom), hung on strings from a control bar: two to the head, two to the shoulders, two to the hands, two to the
  knees, one to the back. A marionette hangs: its weight pulls the joints straight and the feet barely touch.
- **Size:** 1.9 m (real_size 1.9: fine, life-size).
- **Proportions for the profile:** human Part 1.2 ratios with segments as separate blocks and ball joints at
  shoulder, elbow, wrist, hip, knee, ankle; strings run straight up from the attachment points.
- **Skeleton and stance:** hanging: arms dangle from the strings at the hands, knees lifted by their strings, toes
  down.
- **Front view:** strings vertical, attached at the named points.
- **Signature features:** visible pegs and gaps at joints; control bar above.
- **Common drawing mistakes:** strings attached to random points; a standing marionette with weight on its heels.
- **Today's drawing:** strings and control bar good; body a dress shape with no hip joints; legs short; the side view
  strings come from the front edge.
- **Sources:** https://en.wikipedia.org/wiki/Marionette ; https://stormthecastle.com/how-to-make-a/how-to-make-a-marionette.htm ; https://mrl.cs.nyu.edu/~perlin/courses/spring2006/class-0424/04-c-hmm-puppet-d[1].pdf

### echohusk: Echo husk
- **Basis:** an empty moulted shell, the cicada exuvia: the nymph's whole exoskeleton left split along the back (the
  ecdysial suture), with digging forelegs (swollen femur with a comb of spines, curved tibia ending in a hook), six
  legs, a domed thorax and a segmented abdomen.
- **Size:** 1.6 m (real_size 1.6: fine).
- **Proportions for the profile:** insect plan: head small at the front, thorax domed, abdomen tapering and segmented;
  six legs from the thorax only (not the abdomen); the forelegs held raised in front.
- **Skeleton and stance:** exoskeleton; leg joints bend outward then down (coxa, femur, tibia, tarsus).
- **Front view:** legs splay sideways; the split runs down the back.
- **Signature features:** the empty split, translucent brown, a mask-like face.
- **Common drawing mistakes:** four limbs (insects have six); legs from the abdomen.
- **Today's drawing:** four limbs only; the "crack" runs down the face rather than the back; legs from the abdomen.
- **Sources:** https://extension.msstate.edu/newsletters/bugs-eye-view/2019/cicada-exuviae-vol-5-no-21 ; https://mississippientomologicalmuseum.org.msstate.edu/MIMS/FactSheets/83_Cicada.pdf ; https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6681316/

### reedstalker: Reedstalker
- **Basis:** a stalker that mimics reeds: the stick insect plan (Phasmatodea: long thin thorax segments, six long legs,
  the front legs held forward beside the head to lengthen the stick) with a bulrush (Typha) head: a brown cigar-shaped
  seed spike on a stalk. Reeds stand 1.5 to 3 m.
- **Size:** 2.1 m (real_size 2.1: fine).
- **Proportions for the profile:** body upright and very slender, about 0.06 of height wide; six limbs from the
  thorax (three pairs, one segment apart); the legs longer than the body is wide by 10 ×; joints bend outward and down.
- **Skeleton and stance:** exoskeleton; sways like reeds.
- **Front view:** limbs splayed.
- **Signature features:** bulrush head spike, leaf blades along the limbs.
- **Common drawing mistakes:** human legs on an insect.
- **Today's drawing:** six limbs (good) but the bottom pair are human legs with feet; the body is a segmented human
  torso; head is a bulrush spike (good).
- **Sources:** https://en.wikipedia.org/wiki/Phasmatodea ; https://en.wikipedia.org/wiki/Typha (not re-checked in this pass)

### paleorbit: Pale orbit
- **Basis:** the ophanim of Ezekiel: wheels within wheels whose rims are "full of eyes all around" (Ezekiel 1 and 10),
  later counted as a class of angel (Thrones); and a ringed planet. An eyeball's anatomy: a sphere with the iris and
  pupil on the front, the white sclera, the eye turning in its orbit.
- **Size:** 1.3 m (real_size 1.3: fine).
- **Proportions for the profile:** sphere; ring tilted 20 to 30 degrees; in profile the eye is on the side facing the
  hero, the ring an ellipse seen nearly edge-on.
- **Skeleton and stance:** none; hovering.
- **Front view:** eye centred.
- **Signature features:** eyes on the ring, small moons.
- **Common drawing mistakes:** the ring the same ellipse in both views.
- **Today's drawing:** fine; the side view keeps the ring at the same tilt rather than rotating it.
- **Sources:** https://en.wikipedia.org/wiki/Ophan ; https://www.biblegateway.com/verse/en/eze+10:12

### cairnmimic: Cairn mimic
- **Basis:** the mimic (a modern tabletop invention: a monster disguised as an object; keep it original) as a cairn on
  legs; legs borrowed from the harvestman (Opiliones: one oval body, eight very long thin legs, the second pair longest
  and used as feelers; legs rise high above the body then drop to the ground).
- **Size:** 1.2 m (real_size 1.2: fine).
- **Proportions for the profile:** cairn as tall as its base is wide; leg length 3 to 5 × body width; knees above the
  top of the body; eight legs from under the bottom stone.
- **Skeleton and stance:** arthropod; legs in four pairs, front pairs reaching forward, back pairs backward.
- **Front view:** legs fanning both sides symmetrically.
- **Signature features:** the toothed seam between two stones.
- **Common drawing mistakes:** legs all vertical like table legs.
- **Today's drawing:** legs straight down like table legs from a raised knee; knees not above the body.
- **Sources:** https://en.wikipedia.org/wiki/Opiliones_anatomy ; https://mdc.mo.gov/discover-nature/field-guide/daddy-longlegs-harvestmen ; https://en.wikipedia.org/wiki/Cairn

### storm_elemental: Storm elemental
- **Basis:** the air elemental (Paracelsus's sylph tradition) shaped as a thunderstorm: a cumulonimbus tower (cauliflower
  billows, widening into a flat anvil at the top) above a wall cloud from which a funnel descends. As a figure: the
  billowed chest and shoulders are the cloud tower, the funnel tapers below the waist.
- **Size:** 2.7 m (real_size 2.7: fine).
- **Proportions for the profile:** head small on top (overshooting top); shoulders and chest the broadest (the anvil);
  torso narrowing to a wall cloud at the hips; funnel 0.4 of height, tapering to a point and leaning (tornadoes lean
  with the storm's motion).
- **Skeleton and stance:** none; the arms are cloud rolls with a fist of lightning.
- **Front view:** anvil wider than tall.
- **Signature features:** lightning (branching downward, each branch thinner), rain curtains under the arms.
- **Common drawing mistakes:** a funnel that widens toward the ground (it narrows).
- **Today's drawing:** good cloud and funnel; lightning bolts drawn as zigzags of equal thickness without branches.
- **Sources:** https://www.weather.gov/media/lmk/soo/Supercell_Structure.pdf ; https://en.wikipedia.org/wiki/Supercell ; https://en.wikipedia.org/wiki/Elemental (not re-checked in this pass)

---

## Part 10. real_size.js figures that look wrong

| id | real_size | Suggestion | Why |
|---|---|---|---|
| slagmaw | 3.0 (height) | [1.8, 3.2] | a squat toad-like lump: height is well under its length |
| horror | 3.2 (height) | [2.6, 3.4] (optional) | a slumped dome, wider than tall |
| emberlord | 2.2 | 1.85–1.9 (if a human knight) | plate adds a few cm, not 35 |
| voidknight | 2.3 | 1.85–1.9 (if a human knight) | as above |
| lanternjack | 2.6 | 2.0–2.1 | Stingy Jack is a man; a top hat adds 0.2 m |
| tw_keeper | 2.3 | 1.85–1.95 | a lighthouse keeper is a man |
| tw_bellringer | 2.5 | 1.75–1.85 | a stooped old man |
| tw_rimebeard | 2.9 | keep if a frost giant, else 1.9 | decide what he is |
| barnacle | 2.1 | 1.9 (optional) | a human captain; 2.1 is giant-tall |
| biscuit | 0.45 | 0.6–0.9 (optional) | folklore brownies are about 3 ft; a design choice |
| gobbo, frostling, biscuit, will_o_wisp | PET/MYTH 0.75, 1.1, 0.45, 0.35 (`DQ.realSize('pet', id)`) | none | correct through the 'pet' and 'beast' kinds; `realSize('creature', id)` falls back to 1.0 for them, so any drawing tool that asks with kind 'creature' gets the wrong size |

Everything else in this group matches its basis or is a reasonable fiction (goblins at 1.15–1.6, the dwarf at 1.35,
trolls at 3.0–3.9, giants 4.2, the yeti at 2.7 as the Western giant image).

## Part 11. The five biggest problems in today's drawings

1. **Legs and arms are too short for a real body under the chibi head.** On people, goblins, hags and knights the hip
   joint sits at about 25–40% of the chin-to-sole length instead of 61%, knees are not drawn, and the arms end at the
   belt instead of mid-thigh (pirate: about 5 px of leg in a 28 px figure). This is the change the owner asked for.
2. **No profile for bosses and big mini-bosses.** grubnash, barnacle, morwenna, hollowking, frostmaw, tw_abbot,
   bellringer, tw_bellringer, cairnwarden, slagmaw, tw_ashka, tw_rimebeard, gnarlroot, lanternjack, tw_greenknight,
   tw_keeper and tw_shadow use the front drawing for both views.
3. **Side views are front torsos turned.** The torso keeps its full front width (it should be 0.55–0.6 of it), there
   is no spine S-curve, and raised arms come out of the chest with no shoulder corner (barnacle, bramble_witch,
   ice_wight, wraith, lanternjack, the knights).
4. **Robed and ghostly figures have no body under the cloth.** Hoods are cones with no skull, robes are bells with no
   shoulder points, so the folds don't hang from anything (bog_hag, goblin_hexer, galehermit, ash_cultist, wraith,
   ashveil, threadsaint, tw_shadow); aged figures (hags, hermit, abbot, bell-ringers) stand bolt upright with no stoop.
5. **Heavy and odd bodies borrow the wrong parts.** The yeti's front is an ape and its side a bear; golems are boulder
   piles with no shoulder or hip pivot; the cloud giant is a slim man; echohusk has four limbs and the split on its
   face (a cicada husk has six legs and splits down the back); the horror's soft body walks on crab legs; imp wings
   have no finger bones; the Green Knight wears plate and a shield where the poem gives him no armour, an axe and a
   holly bough.

# Level-99 guilds: design note (polish sweep step 7, 21 Dec 2026)

Owner's answers: every guild rewritten ("Top tier + a late system"), Defence and Health become one Old fighter's guild,
Athleticism gets a guild that asks for par times on the top course.

**Shape.** Each guild keeps its master, town, voice, title and two quests. *Joining* asks for the skill's best content.
The *specialist trial* asks for one of the skill's late systems, used for real. A quest takes two hours at most at level 99 with the best tools, the
ancient tree and the deep shaft three (`node scripts/sim-guilds.cjs` times all 42 on the real engine; `tests/guild-sizing.cjs`
keeps them there). Most take under an hour, all 42 about 31, and none was made longer to fill the time.

**What counts** (owner, 22 Dec 2026: "All of it, to join"). A joining quest counts everything the hero has already done, read from
the save's own records (`DQ.guildPrior`), and shows it before the quest is accepted; a hero with enough hands it in at once. The
field guide counts burnt suppers too, so for dishes that can burn seven in ten are credited. A specialist trial counts from
when it is taken on. Every guild also has a line of its own (`ABOUT`), shown on its page and in its joining quest.

| Guild (master) | Joining: best content | Specialist: late system |
|---|---|---|
| Fishing (Chef Piers) | Catch ghostfin and void eels | Land prize ghostfin; empty your fish pots |
| Woodcutting (Foreman Dunmore) | Cut wraithbark and gloomwood logs | Fell an ancient tree |
| Mining (Old Brannoc) | Mine nullite and voidstone | Dig a deep shaft to the bottom |
| Thieving (Whisper) | Clean lifts from the steward; rob the royal vault room by room | Crack the castle's last vault |
| Farming (Granny Bramble) | Harvest starfruit and moonmelon | Harvest a cross-bred crop; raise a new generation of livestock |
| Cooking (Mabel) | Cook ghostfin suppers | Cook masterwork ghostfin suppers; cook travel meals |
| Smithing (Smith Grotta) | Smith an astral body, legs and shield | A masterwork astral piece; shared-heat steel |
| Crafting (Seamstress Hettie) | Craft wraithbark shields and nullite charms | A masterwork piece; wear a matched ring and amulet |
| Carpentry (Boatwright Sorrel) | Saw elder planks | Masterwork elder planks; fit a part on the galleon |
| Herbalism (Mother Alder) | Brew scholar's and fortune potions | Brew Goodtrail decoctions |
| Enchanting (The Last Herald) | Infuse a starmetal staff and bow | Raise a worn piece to its top rank |
| Magic (Archivist Merrow) | Defeat Shadow Court creatures with a staff or wand | Win the Examination's fifth rank |
| Melee (Captain Hrod) | Defeat Shadow Court creatures with a melee weapon | Win the Duelling circuit's fifth rank; beat the Hollow King |
| Ranged (Hunter Wynn) | Defeat Shadow Court creatures with a ranged weapon | Win the Shooting match's fifth rank; beat the Hollow King |
| Hunting (Sergeant Orrin) | Hunt polar bears and gaur (real game, never fights) | Take prize trophies from the great beasts |
| Exploration (Brother Aldous) | Go for walks round the Hollow Crown | Remarkable finds on those walks; Scholars' expeditions |
| Scholarship (Abbot Tull) | Field notes studies | Orders from the Notice board that ask for studies |
| Sailing (Harbourmaster Ilsa) | Return from World's Edge and the Sunken Crown | Prize hauls from World's Edge |
| Beastmastery (Elder Peg) | Spring the trap on an eclipse roc and a celestial unicorn | Drills to a full bond; a second companion along |
| Athleticism (new: Coach Marro, Cold Edge) | A lap on each of the three level-80 stations | A personal best under par on all three |
| Old fighter: Defence and Health (Warden Ignis) | Near-level wins, invited at Defence and Health 99 | Come through boss specials (answered, braced or shrugged off) |

**What changes for players.** Hearthkeeper Brunn's guild goes; he stays a townsperson. The Mastery page lists 21 guilds
(Athleticism added, Health folded into the Old fighter). A hero who already earned a guild's title keeps it; a quest
already in progress keeps its old objectives so no work is lost.

**Built new.** Counters where the game keeps none: fish pots emptied, Dodge shrugs. Everything else reads the save's
existing records (field-guide counts, grade records, ancient tree and shaft counts, heist locks, trials, best lap
times, kills by style, near-level kills).

**Not covered by this step.** Carpentry has nothing above level 82 and Scholarship nothing above 30, so their joining
asks for their best existing work; content for those levels is part of the island-skills piece (decision 27).

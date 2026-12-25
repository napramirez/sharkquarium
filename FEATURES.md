# Sharkquarium — Feature Requirements

This document tracks the game-specific requirements: lore, navigation, controls,
entities, scoring, HUD/feedback, and art/audio direction. It describes **what the game
is and must do**; how it is built lives in `GAME_DESIGN.md`. Tuning values referenced
here are implemented in `src/config.js` and must stay in sync with this file.

Status: the scaffold currently implements the starter concept below. Replace or extend
these requirements as the design evolves.

## 1. Lore and Setting

The aquarium has closed for the night: the last visitors are gone, the hall lights are
dimming, and the tank is settling into its quiet blue dark.

- The player is a young resident shark sneaking in one last lap before lights-out.
- Bubbles are stray air puffs from the filter pumps. Popping one is satisfying and buys
  the shark a moment more.
- Jellyfish are grumpy night drifters. Brushing one stings and costs time.
- The reef floor is dressed with swaying corals and a boulder in each bottom corner,
  and schools of brightly colored fish drift through as pure scenery — they cannot be
  caught or touched.
- At 60 points the tank teleports the player into the Stingray Tank: a sand-floored
  arena with a rock archway where a pack of moray eels lurks in five holes, peeking
  before they swarm out to hunt.
- At 250 points the run is pulled deeper into the Deep Sea Tank: a lightless arena with
  two stone ledges full of hiding holes, roaming anglerfish, and crabs raining from the
  surface.
- After 40 bubbles collected in the Deep Sea Tank, the run surfaces into the Arctic
  Tank: a grey shrimp riding sardine schools under the watch of two ice-perched seals,
  with plankton drifting past.
- After 30 plankton collected there, the run is pulled into the Kelp Forest Tank: a
  rust-red crab scuttling among swaying kelp under the watch of an octopus boss whose
  lunges must be dodged and whose head can be rammed to stun it.
- Collecting 25 bubbles there pulls the run into the Jelly Tank: the player is a
  jellyfish tangling minnows while dodging a charging turtle miniboss.
- Clearing the Jelly Tank drops the run into the Nautilus Tank: the chase turns
  vertical — a nautilus sinks past whale skeletons and zip eels while a shark stalks
  from above, and the squids it dodges become shark bait.
- Collecting 120 bubbles in the Nautilus Tank pulls the run into the Freshwater Tank: a
  scrolling river chase where a round, dark-grey freshwater stingray (a flat triangular
  snout, small eyes, and a short tail) outruns a giant catfish through logs,
  rocks, plants, and piranha schools.
- When the clock hits zero the lights go out and the lap ends.

Tone: calm, cozy, friendly. No gore; the clock is the only pressure.

## 2. Core Loop and Session

1. A dive starts with 30 seconds on the clock.
2. Collect a bubble: +1 score and +1.25 seconds.
3. Bump a jellyfish: −3 seconds, knockback, and 1.2 seconds of blinking invulnerability.
4. At zero: show the score, persist a new best, and offer another dive.
5. At 60 points the dive is teleported into the Stingray Tank, where score and timer
   carry over and the moray hunt begins (§5.7–5.9).
6. At 250 points the Stingray Tank teleports into the Deep Sea Tank, where the player
   becomes a squid hiding in ledge holes from roaming anglerfish (§5.11–5.14).
7. Collect 40 bubbles in the Deep Sea Tank to be teleported into the Arctic Tank, where
   the shrimp hides inside sardine schools from the seals (§5.15–5.19).
8. Collect 30 plankton in the Arctic Tank to enter the Kelp Forest Tank: the crab dodges
   the octopus boss and rams its head to stun it and burst bubbles free (§5.36–5.38);
   collecting 25 bubbles opens the Jelly Tank miniboss.
9. In the Jelly Tank the jellyfish tangles minnows for points and stuns the turtle by
   ramming its head (§5.20–5.22); 10 points opens the nautilus chase.
10. Collect 120 bubbles in the Nautilus Tank to be pulled into the Freshwater Tank
    chase: an auto-scrolling river where the ray outruns a giant catfish (§5.23–5.26).
11. Collect 150 bubbles in the Freshwater Tank to complete the run — best score and
    stats are saved and the dawn cutscene plays.
12. Completed dives also pay sea coins, scaled by difficulty, which the SHOP spends on
    character colors and playpasses (§10).

Chaining bubbles extends the run, so difficulty is player-driven rather than scripted.
The tank also gets busier over time: spawn rates ramp up and jellyfish grow more
numerous during the first minute (§6). Session length is about one minute, longer for
strong runs that descend through the tanks.

## 3. Navigation and Screens

Flow: `boot → intro → menu → play ⇄ pause → game over → play or menu`, with a descent
cutscene between tanks.

Requirements:

- Every screen is fully operable with the keyboard alone; mouse hover and click are
  convenience layers, never required.
- Selection lists wrap around, play a blip when the selection moves, and confirm with
  Enter, Space, or a click.
- `Esc` resumes from pause and closes overlays; `Esc` on game over returns to the menu.
- Touch play is fully supported: drag anywhere on the tank to steer, drag the on-screen
  joystick in the bottom-right corner, and tap the on-screen pause button.
- Tanks are not menu options: the run teleports mid-dive through the reef, Stingray,
  Deep Sea, Arctic, Jelly, and Freshwater tanks as its challenges are met (§6).
- CHOOSE TANK opens the tank select, where any tank — and the empty-tank test mode — can
  be started directly with an optional co-op toggle. A chosen tank starts with a fresh
  score and continues the normal chain from there.
- SETTINGS holds the `CO-OP TANK SELECT` switch, the `DIFFICULTY` selector
  (EASY / NORMAL / HARD / APOCALYPTIC WIPEOUT / FRANTIC FRENZY), the `VOLUME` slider (stepped in 10%
  steps; `Left`/`Right` adjust, clicking the track sets it), the `SFX` switch, the
  `3D MODE` switch (renders the game in 3D: every enemy, bubble, prop, and the player is
  drawn as a shaded 3D volume with a ground shadow, the background becomes a perspective
  sky and grid floor, and the whole canvas tilts onto a perspective plane), the
  `SCREEN SHAKE`, `SCREEN FLASH` and `REDUCE MOTION` switches (independent accessibility
  toggles for camera shake, full-screen flashes and sweeping motion), the
  `MOBILITE RIGHT THUMB` and `MOBILITE BIG BUTTONS` switches (right-handed on-screen pad and
  larger touch buttons), the
  `FIRST PERSON MODE` switch (renders every dive and minigame as a first-person
  **raycast** view from the selected creature's eyes — a software raycaster of a 3D room
  built from the level's walls, with depth-sorted billboards for the enemies, bubbles, and
  props; it goes fullscreen and locks the pointer so the mouse turns the view endlessly
  (never sticking at a screen edge), the diver is hidden, the cursor is hidden, a corner
  **minimap** overlays the arena with walls and entity blips, and `W`/`S` move the diver
  forward/back while `A`/`D` strafe — all relative to where you're looking, and never
  turning the camera), and the
  `TRACK PLAYER` (opens the track player screen). When
  co-op tank select is ON, the tank select starts with co-op enabled (still adjustable
  per visit), so players can run co-op dives in any tank. Preferences persist under
  `sharkquarium.settings`.
- The main menu shows the story blurb (§1, condensed) above the options list.
- The cutscene pack frames the gauntlet: an intro splash plays on boot — a **huge, crammed
  school of fish** covers the screen, then **pulls apart like stage curtains** to reveal a **vibrant
  reef**: a sandy sea floor, tall multi-colored coral of every shape and size, **crabs** scuttling
  on the sand (the **playable crab model**), **stingrays and manta rays** gliding (the playable
  **stingray** and **manta** models), and **sperm whales** cruising the background, over
  which the story cards and `ENTER — BEGIN` fade in (skippable, and the school clears in under two
  seconds). Every tank teleport
  plays a short descent interstitial before the next tank loads. Both are skippable and
  auto-advance, so the pack never blocks play. The CUTSCENE THEATRE (SETTINGS) also hosts
  a full **GAME TRAILER** — nine letterboxed shots with hard cuts, push-ins, and title
  cards that tour every tank, the minibosses, the minigames, the shop (cycling colors and
  trinkets live), the pets tank, the aquarium builder, and the labyrinth — plus an
  **ALL-TANK GAMEPLAY** trailer that runs the whole gauntlet in one continuous cut (a
  title card, one live gameplay shot per tank in chain order, and a closing card), the
  longest cut — **SHARKQUARIUM: THE MOVIE** — which strings the nine tank gameplay shots
  and all four minigame sets together between an INTERMISSION card and a THE END card
  (sixteen shots, around 55 seconds), a
  nested **TANK TRAILERS** page with a three-shot quick cut for each of the nine tanks
  (reef, stingray, deep sea, arctic, kelp, jelly, nautilus, freshwater, and pets), each
  cast from that tank's real roster and bathed in its palette, and a nested
  **MINIGAME TRAILERS** page with a three-shot cut-down for competitions, tag,
  pufferfish dodgeball, and labyrinth. A **SHOP TRAILER** stages the shop itself in
  motion: nine shots that cycle the thirteen colors, head and body trinkets, the six
  trails and forty-eight dive buddies, and the twelve auras live across a seven-creature
  lineup, bracketed by sea-coin, playpass, and play-now cards. The theatre also lists the three
  seasonal greeting trailers, the COGNITO HAZARDS intro page, the thirteen DESCENT cards, and an
  intro plus an ending cutscene for each of the five cutscene horror tanks (THE THERMOCLINE,
  WHITEOUT, THE BALLAST, THE SECOND DIVE, THE SANDLURK). A **WRECK ARRIVAL**
  reel plays the labyrinth's opening: the ten divers swim in to the sunken liner and
  the MEGASQUID rises out of the dark behind it.
- SHOP (always on the menu) sells character colors, accessories, and the playpasses:
  `Left`/`Right` browses the color and pass catalogs, and `Enter` buys with enough sea
  coins.
- MINIGAMES appears on the menu once PLAYPASS 1 is owned; it hosts the local races,
  tag, dodgeball, labyrinth, puffer ball, roundup, stealth, jelly, cleanup, and trench
  games (§10). The ticketed games (the arcade games, REEF RUSH and BOSS RUSH) charge
  sea-coin tickets at the door.
- PETS TANK appears on the menu — and in the tank select — once PLAYPASS 3 is owned: the
  special-play tank where you feed the sea creatures (§5.40).
- ENDLESS DIVE appears with PLAYPASS 4: the full gauntlet opens from the menu with **no
  clock at all** — three hits end the run and the HUD shows `LIVES` pips; goals still
  teleport through every tank, and the sunrise cutscene still wins the run.
- AQUARIUM BUILDER appears with PLAYPASS 9: a decorator and free-swim tank saved under
  `sharkquarium.aquarium`. `ITEM` browses twenty-five palette entries with `Left`/`Right` —
  coral, coral fan, coral spire, rock, weed, ice floes, sardine schools, all eight pets, seven enemies (jellyfish,
  turtle, pufferfish, anglerfish, zip eel, moray eel, seal), and three habitats (eel
  archway, angler ledges, reef garden); clicking the tank places as many as you like, `UNDO` removes the last one, and
  `CLEAR ALL` empties it. `LABYRINTH MODE: ON/OFF` raises the wreck's furniture in your
  tank — four gate walls with lane gaps and hull tunnels, alternating stubs, two hanging
  cracked supports, floor crack mounds, and creaking ceiling beams — placed clear of the
  palette, regenerated from a saved seed, and solid in `DIVE AS` (the diver collides with
  the gates and supports and threads the tunnels; the maze is cosmetic to the residents).
  The mode also **adds nine wreck pieces to the palette** so the player builds their own
  labyrinth by hand: WRECK WALL (a hanging wall as long as you click), RISING WALL (from
  the floor up), HOLED WALL / HOLED RISING WALL (with a swimmable tunnel hole, shaded in
  the same plank grain a shade darker than the wall, where you
  click), CEILING STUB and FLOOR STUB, a CRACKED SUPPORT, and two **tentacle bursters** —
  TENTACLE CRACK (a floor mound) and TENTACLE BEAM (a ceiling seam). Placed walls and
  supports are solid in `DIVE AS`; a burster glows when the diver comes near, breaks open
  in a spray of dust and spinning planking, and spears its tentacles out straight — the
  ripple mid-arm first, a small beat apart — then every tip curls at once: a hook that
  knocks the diver back and leaves the crack on its cooldown. The TENTACLE BEAM fires off
  a diver anywhere in the water column, stretches longer than the crack — a thin
  club-tipped squid feeding rope with a pale diamond at the end — and leans after
  the diver until it runs out of reach. Bursters only arm in
  `DIVE AS`, and never in CHILL mode.
  `DIVE AS` picks one of ten playable creatures (shark,
  stingray, squid, shrimp, crab, jelly, nautilus, cuttlefish, dolphin, sea turtle) and Enter dives in — `WASD`, arrows, or
  drag to swim (the nautilus can swim up and down here, unlike its tank); a bump with a
  resident only knocks the diver back, and Esc surfaces to
  the workshop (Esc again returns to the menu). `CHILL MODE` toggles the residents'
  moods: when on, every placed enemy wanders peacefully, pets stay calm, and the diver
  can swim right through anything. The toggle is remembered with the layout.

| Screen        | Options                              | Behavior                                                              |
| ------------- | ------------------------------------ | --------------------------------------------------------------------- |
| Boot          | —                                    | Loads the asset manifest, then hands off to the intro splash          |
| Intro splash  | —                                    | Story cards over the ambient shark; ENTER or a click begins, auto-advances after 8 s |
| Descent       | —                                    | One per tank teleport: the tank name and tagline rise through streaking bubbles; ENTER skips, auto-advances after 1.7 s |
| Main menu     | START DIVE, CHOOSE TANK, CO-OP DIVE (2P), MINIGAMES (with playpass 1), PETS TANK (with playpass 3), ENDLESS DIVE (with playpass 4), AQUARIUM BUILDER (with playpass 9), DAILY DIVE, WEEKLY CHALLENGE, SHOP, SETTINGS, HOW TO PLAY, LORE, SEA FACTS, ANIMATION CENTER, HATCHERY, FAVOURITE CREATURE, ACHIEVEMENTS, HORROR BINGE, ACCOUNT | Story blurb, best score, and sea-coin balance above the list; the option list scrolls in a fixed window (arrow keys, the mouse wheel, or a draggable vertical scroll slider on the right for touch screens) so the options never overlap; a FULLSCREEN / EXIT FULLSCREEN toggle button sits in the bottom-left corner of the screen; **ACCOUNT** creates local accounts (a name plus a custom password) that snapshot and save your progress, lists saved accounts so you pick one and key its password to sign in (a wrong password is refused), banks progress (**SAVE PROGRESS**), ends the session (**LOG OUT**), reveals the password you keyed (**FORGOT PASSWORD**), deletes an account (**DELETE ACCOUNT**, which always opens the account list and deletes the clicked account instantly with no password step), and moves an account to another device with **TRANSFER CODE / ENTER TRANSFER CODE** — TRANSFER CODE shows a short, memorable **six-digit code ending in a check letter (A–D)** and copies it to the clipboard; on the other device ENTER TRANSFER CODE takes that code and your **password** (the **account name** is optional) and signs you in (the short code carries your identity, while each device keeps its own local save); HOW TO PLAY opens an overlay closed with Enter or Esc; DAILY DIVE is a fresh date-seeded endless dive with a rotating mutator (and a hidden day-streak coin bonus); WEEKLY CHALLENGE starts a week-seeded endless dive; SEA FACTS is a browsable board of real-world facts about each playable creature, each shown beside the **full model** of that creature and its **scientific name**; ANIMATION CENTER lists every sea creature that has its own animation (feeding strikes, lure waves, gulps, glows and ripples) and plays that animation live in a preview panel, leaving out creatures that only have emotes, and ENTER overlays **anatomy callout labels** on the selected creature; HATCHERY combines two dive buddies into one **hybrid hatchling** for 250 sea coins — combining the two into one creature (parent A's body with **parent B's signature animated part** overlaid — e.g. a cuttlefish parent contributes only its **mantle fin**, replacing a fish's fins) whose name fuses the two (snowfish + ghostfish = GHOST SNOWFISH) — which then becomes your equipped DIVE BUDDIES companion; FAVOURITE CREATURE lets you pick your favourite creature out of the whole codex (playable or enemy), shown portrait-first and saved — and it then does something: FINN answers about it, the SEA FACTS board opens on it with a star, and a **FAVOURITE** buddy appears on the DIVE BUDDIES shelf that draws that creature as your companion; ACHIEVEMENTS opens the trophy board |
| LORE          | THE WRECK, THE TANKS, THE DIVERS, THE HAZARDS, THE MUTANT HORRORS, THE DEEP & THE REEF, THE MINIGAMES, THE MODES, THE MIRROREALM, THE COGNITO       | The story codex: every character, level, and mode name with its lore and a picture of the creature beside it; the **groups sit in a scroll list on the left** (Left/Right switches group, and the **mouse wheel scrolls whichever list it is over**), Up/Down steps entries (with an n/m counter), long entries split onto extra pages you turn with Enter, and Esc returns to the menu |
| Shop          | COLOR picker, CREATURE, HEAD, BODY, TRAIL, DIVE BUDDIES, AURA, EMOTES, PLAYPASS, PLAYER, COSTUMES, BACK | Left/Right browses the selected shelf and Enter buys/wears with sea coins (pass cosmetics equip for free); EMOTES is a set of cheap (≤15 coin) performances — equip one and press **V** in a dive to play it (CHAIN-FIN TRANSFORM yanks the belly rip cord to slide the chainsaw visor on, then off after three seconds); the playpass adds MINIGAMES to the menu |
| Minigames     | COMPETITIONS (2P RACE), RACE (1P), TAG (2P + 5 CPU), TAG SOLO (1P + 5 CPU), PUFFERFISH DODGEBALL (2P), DODGEBALL SOLO (1P), LABYRINTH (2P), LABYRINTH SOLO (1P), PUFFER BALL (2P), PUFFER BALL VS CPU (1P), SCHOOL ROUNDUP (1P), JELLY ASCENT (1P), STEALTH DIVE (2P), STEALTH DIVE SOLO (1P), REEF CLEANUP (2P), REEF CLEANUP SOLO (1P), DRESS UP BATTLE (2P), TRENCH DIVE (1P), TRENCH EXPLORE (1P), THE POD (1P), REEF RUSH — LEVELS, REEF RUSH (1P), REEF RUSH — ENDLESS (1P), REEF RUSH — MY TRACK (1P), REEF RUSH — MY COURSE (1P), REEF RUSH — START MODE, REEF RUSH — COURSE BUILDER, BOSS RUSH (1P), WRAP THE PRESENTS (1P)†, SANTA'S NET (1P)†, JACK-O'-LANTERN HUNT (1P)‡, SPECTRE SWEEP (1P)‡, MIDNIGHT FIREWORKS (1P)§, CONFETTI RUSH (1P)§, BLOSSOM DRIFT (1P)¶, SUNSET SURF (1P)‖, AI CHAT (CPU), MUTATOR: OFF/ON, RECORDS, BACK | Listed when the competitions playpass is owned; every game has a singleplayer variant beside its two-player mode. The arcade games charge a sea-coin ticket on every entry from this menu (the bank and each price are shown); the free games never charge. REEF RUSH is the original rhythm-runner (one-click jump, cone-shell spikes, cube-rock blocks, an original hand-authored course in the classic rhythm-runner pacing), REEF RUSH — MY TRACK runs it on a course built from the player's saved composer song, REEF RUSH — LEVELS is a sideways-scrolling shelf with eleven demonstration levels (one per portal mode, plus BUBBLES, BUBBLE PADS and PORTALS) plus five original hand-built levels (each level opens a paged briefing before the run, and a first clear plays an end cutscene and unlocks a free skin), REEF RUSH — MY COURSE runs a hand-built course and COURSE BUILDER is its editor, REEF RUSH — ENDLESS runs a procedurally generated, never-ending course with ramping speed and periodic boss waves, REEF RUSH — START MODE opens a picker (`src/scenes/rushstart.js`) that sets which portal mode every run starts as — saved to SETTINGS and applied to the classic, endless, MY TRACK and MY COURSE runs, while the demonstration levels keep their own starting swimmer — BOSS RUSH chains every horror boss into one gauntlet (also ticketed), MUTATOR opens the modifier picker, RECORDS opens the best-time board, and TAG LEADERBOARD opens the tag taggers/runners board. †WRAP THE PRESENTS and SANTA'S NET are CHRISTMAS-mode exclusives; ‡JACK-O'-LANTERN HUNT and SPECTRE SWEEP are HALLOWEEN-mode exclusives; §MIDNIGHT FIREWORKS and CONFETTI RUSH are NEW YEAR-mode exclusives; ¶BLOSSOM DRIFT is a SPRING-mode exclusive and ‖SUNSET SURF a SUMMER-mode exclusive. Each only appears while its mode is on. THE POD is a coastal hide-and-seek where a pod of five dolphins sweeps the water and you must duck inside the coral clumps to survive every sweep. AI CHAT (CPU) opens a chat with FINN, the CPU you dive with — its bubbles are yellow with black text and yours are light blue with gray text; FINN answers real questions about tanks, minigames, the shop, difficulty and more, and now remembers your name, does math, tells jokes and riddles, reacts to your mood, recommends a game, and follows up on the last topic. The SELECT list scrolls with the arrow keys and the mouse wheel. |
| Tank select   | CO-OP: OFF/ON, REEF TANK, STINGRAY TANK, DEEP SEA TANK, ARCTIC TANK, KELP FOREST TANK, JELLY TANK, NAUTILUS TANK, FRESHWATER TANK, ABYSS TRENCH TANK, REEF SWARM QUEEN, RAYCAST TANK, MYSTERIOUSLY QUIET TANK, THE ESCAPE, THE WATCHER, THE TRENCH MOUTH, PREHISTORIC TANK, PLAYTOY EXPLORATION, MANTA RAY GLIDE, COASTAL TANK, HERMIT CRAB HOLD, THE LIGHTHOUSE, THE PRESSURE, THE CLEANER STATION, THE MIGRATION, DEAD CALM, THE TWILIGHT TANK, THE HAGFISH BLOOM, THE OARFISH, THE WHALE FALL, THE GOBLIN DEEP, THE MIRROREALM, THE ARCHER'S MANGROVE, THE THRESHER'S LAGOON, THE SAWFISH FLATS, THE TIDE-POOL WALKER, THE FROGFISH GARDEN, THE SUNFISH DRIFT, THE BLACK SWALLOWER, THE EVOLUTION TANK, THE FLOODED SCHOOL, THE THERMOCLINE, WHITEOUT, THE BALLAST, THE SECOND DIVE, THE SANDLURK, MUTANT HORRORS (a submenu of ten original flesh-horror tanks), COGNITO HAZARDS (a submenu of six looking-horrors), PETS TANK (with playpass 3), EMPTY TANK, MUTATOR: OFF/ON, BACK | ESC or BACK returns to the menu; choosing a tank starts it immediately. ABYSS TRENCH and REEF SWARM QUEEN run boss arenas (the leviathan and the swarm queen), RAYCAST runs the first-person wreck maze, MYSTERIOUSLY QUIET is the horror stealth tank, THE ESCAPE is its standalone escape chase, THE WATCHER is the look-away horror tank, THE TRENCH MOUTH is the anchor-against-the-gulp horror tank, PREHISTORIC TANK is the playable-lungfish chase, PLAYTOY EXPLORATION is the sunken toy-liner exploration tank (Anchor-Pack tool), THE FLOODED SCHOOL is a blind-monster school-survey where a freshwater stingray forges a key from keyshards while a mega, eyeless thing hunts by the scent of rust, THE THERMOCLINE, WHITEOUT, THE BALLAST and THE SECOND DIVE are four cutscene horror story tanks (heat, weather, pressure and a time loop), THE SANDLURK is a top-down escape from a giant blind sand monster hunting a curious blue-spotted stingray by vibration (movement raises a NOISE meter; hold still to hide) that opens on a bright, happy reef cutscene, MANTA RAY GLIDE is a flap-to-glide ring run, COASTAL TANK is a camouflage stealth dive where the cuttlefish grabs sea slugs with its feeding tentacles while turtles drift through the brightest blue water, HERMIT CRAB HOLD is a shell-swapping seabed crawl, THE LIGHTHOUSE is a shadow-stealth tower climb under a sweeping beam, THE PRESSURE is a vent-to-vent depth descent, THE CLEANER STATION is a clean-the-clients symbiosis run past parasites and a lurker, THE MIGRATION is a stay-in-the-school current ride, DEAD CALM is a pistol-shrimp platformer over a mutagenic seabed stalked by an eyeless vibration-hunter, THE TWILIGHT TANK is a glow-stealth swim where a hatchetfish baits a light-hunting stoplight loosejaw with bioluminescent decoys, THE HAGFISH BLOOM is a scent-stealth swim where a gray Caridean shrimp hides its fear-scent from a blind slime-knot and washes in clean currents, THE OARFISH is a minimalist crossing where you must swim slowly to keep a colossal ribbon's lateral line calm, THE WHALE FALL is a scavenger stealth run where you play a Japanese juvenile spider crab picking a carcass clean while a sixgill shark circles, THE GOBLIN DEEP is a pitch-black hunt where you play the stoplight loosejaw, eating shrimp to charge a stoplight meter you toggle with E to cast a red ray that reveals swarms of squids, while a slow goblin shark shoots its jaws out at short range, THE MIRROREALM is the creepy tank \u2014 a spectral shard shows a reflection that is not yours (press and hold E to close your eyes), then you wake in a dark mirror of home where you shine your stoplight (E) to burn REFLECTRES into flakes and glass shards, pass a checkpoint cutscene with the anglerfish friend, and fight twisted white versions of your friends (shark, stingray, cuttlefish) and last of all yourself before the GRIMSHARD shatters, THE ARCHER'S MANGROVE has you spit water jets to knock insects off mangroves past a needlefish, THE THRESHER'S LAGOON pits a sardine against a tail-whipping thresher shark, THE SAWFISH FLATS has you sweep a toothed rostrum through the sand past a bull shark, THE TIDE-POOL WALKER is a mudskipper that hops onto the mud and dives back to shake a crab, THE FROGFISH GARDEN is a camouflaged angler that lures prey to its mouth past a moray, THE SUNFISH DRIFT is a great sinking ocean sunfish that must surface for air between jellyfish while dodging a sea lion, THE BLACK SWALLOWER is a baiting dodge run where you play a sardine and steer the lunging swallower through schools of fish and squid to defeat it, THE EVOLUTION TANK lets you pick a depth region and a lineage and eat your way up a real evolution chain (cookiecutter shark to ray to shark; copepod to krill to shrimp; jelly to octopus to squid; plankton to hatchetfish to loosejaw to dragonfish), and MUTANT HORRORS opens a submenu of ten original flesh-horror tanks (THE GRAFT, THE BROODMOTHER, THE SPINE, THE EYESWARM, THE MOULT, THE PUPIL, THE MUTAGEN, THE HARVEST, THE SOMATIC, and THE TERATOMA), each with its own monster and gimmick. **COGNITO HAZARDS** opens a submenu of six original **gaze-monsters** — THE LID, THE AUDIENCE, THE UNDERSTUDY, THE FRAME, THE WITNESS and THE GALLERY — things that **kill, stun, or drag you into a dark dimension merely by being looked at**: cross each hall to the EXIT while a **GAZE meter** fills when a hazard sits in your view, and manage it by **holding `E` to close your eyes**, **tapping Space to blink**, or turning away (THE AUDIENCE and THE FRAME drag you into a short shard-hunt when the meter fills). Every one of the **twenty-one deep-sea and reef codex creatures** also has a **playable tank of its own** — VAMPIRE SQUID TANK, BARRELEYE TANK, … up to BOBBIT QUEEN TANK — where you free-swim as that creature, collect bubbles and dodge jellyfish. The list is long, so it **scrolls in a fixed window** (with up/down caret hints) as you move the selection, keeping the highlighted tank always on screen. A **SEARCH bar** sits above the list: type letters/digits (or click the bar and paste) to filter the tanks live — matching ignores spaces and punctuation, the match count is shown, and the first result is highlighted — Backspace edits the query and **Esc clears an active search first** (a second Esc/back leaves to the menu); CO-OP, MUTATOR and BACK stay in the list. MUTATOR opens the modifier picker; each tank card shows your best time/score |
| Settings      | CO-OP TANK SELECT switch, DIFFICULTY selector, VOLUME slider, SFX switch, 3D MODE switch, FIRST PERSON MODE switch, CUTE MODE switch, SCREEN SHAKE switch, SCREEN FLASH switch, REDUCE MOTION switch, CHRISTMAS MODE switch, HALLOWEEN MODE switch, NEW YEAR MODE switch, SPRING MODE switch, SUMMER MODE switch, 8-BIT MODE switch, MEME MODE switch, MOBILITE MODE switch, MOBILITE RIGHT THUMB switch, MOBILITE BIG BUTTONS switch, COLORBLIND HAZARDS switch, TRACK PLAYER, CUTSCENE THEATRE, BACK | Toggles co-op tank select, picks EASY/NORMAL/HARD/APOCALYPTIC WIPEOUT/FRANTIC FRENZY (Left/Right or click), adjusts master volume plus SFX, renders every object and background in 3D (extruded volumes, sphere bubbles, a perspective floor) and tilts the canvas, and switches every dive and minigame to a fullscreen, pointer-locked first-person raycast view from the selected creature (diver hidden, cursor hidden, mouse looks endlessly, WASD steers, a corner minimap); CUTE MODE gives every creature blush and a floating heart, gives every enemy model a big-eyed smiling cartoon face that blinks, drifts pink glow over the water, and replaces the horror tanks' jump scares with a pastel big-eyed card while damping shake, zoom, and flash (it does the job of the old REDUCE MOTION switch); the seasonal modes (SPRING, SUMMER, CHRISTMAS, HALLOWEEN, NEW YEAR) swap the soundtrack, menu particles, enemy hats, cosmetics, and theatre trailers; COLORBLIND HAZARDS swaps the red/green danger cues for a high-contrast palette and stamps shape-coded chevrons on hazards; 8-BIT MODE renders everything to a tiny blocky pixel buffer with chiptune audio; MEME MODE sprinkles original comic pop-up words, speed lines and goofy captions over every screen and renames every creature in the codex and shop (shark SHIRCK, stingray WATER PANCAKE, squid SQUITT, shrimp SHROMP, crab CROMB, jelly JIGGLE BLUB BLUB, nautilus VERY OLD SQUITT, cuttlefish THAT ONE TOY LOOKIN SQUITT, dolphin AIR BREATHING FIH, turtle TURDLE, everything else FEH); MOBILITE MODE adds large on-screen WASD, SPACE, E and ESC buttons (W up, A left, S down, D right) and **hides the on-screen joystick** (the pad is the movement) and forces 3D, first person, 8-bit and the course builder off, with MOBILITE RIGHT THUMB moving the pad to the right side (A stays on the left and D on the right) and MOBILITE BIG BUTTONS enlarging it; SCREEN SHAKE, SCREEN FLASH and REDUCE MOTION independently damp camera shake, full-screen flashes and fast camera motion; opens the track player or the cutscene theatre (a **scrollable list** of every replayable cutscene, with wheel/arrow paging like the main menu); the list scrolls with the arrow keys or the mouse wheel; preferences persist |
| Track player  | MENU TRACK, REEF TRACK, STINGRAY TRACK, DEEP SEA TRACK, ARCTIC TRACK, KELP TRACK, PETS TRACK, JELLY TRACK, FRESHWATER TRACK, NAUTILUS TRACK, LABYRINTH TRACK, QUIET TRACK, REEF RUSH TRACK, MY TRACK, RUSH MY TRACK, EDIT MY TRACK, BACK | Plays or stops any level theme through the shared sequencer; the selected track shows its mood and BPM, the playing one shows a live equalizer; MY TRACK plays (or stops) the saved composition, RUSH MY TRACK runs REEF RUSH on a course built from it, and EDIT MY TRACK opens the builder; ESC returns to settings and the chosen track keeps playing |
| Cutscene theatre | GAME TRAILER, SHARKQUARIUM: THE MOVIE, ALL-TANK GAMEPLAY, TANK TRAILERS, MINIGAME TRAILERS, COGNITO HAZARDS, SHOP TRAILER, MERRY CHRISTMAS, HAPPY HALLOWEEN, HAPPY NEW YEAR, INTRO SPLASH, DESCENT: REEF, DESCENT: STINGRAY, DESCENT: DEEP SEA, DESCENT: ARCTIC, DESCENT: KELP FOREST, DESCENT: JELLY, DESCENT: NAUTILUS, DESCENT: FRESHWATER, DESCENT: THE THERMOCLINE, DESCENT: WHITEOUT, DESCENT: THE BALLAST, DESCENT: THE SECOND DIVE, DESCENT: THE SANDLURK, DAWN BREAKS, LABYRINTH TRAILER, WRECK ARRIVAL, MEGASQUID ENDING, THE ESCAPE, THE RISING, THE THERMOCLINE, THE THERMOCLINE — ENDING, WHITEOUT, WHITEOUT — ENDING, THE BALLAST, THE BALLAST — ENDING, THE SECOND DIVE, THE SECOND DIVE — ENDING, THE SANDLURK, THE SANDLURK — ENDING, BACK | Replays any cutscene on demand without reaching it in play; each cutscene returns to the theatre when skipped or finished; SHARKQUARIUM: THE MOVIE is the longest cut — every tank and minigame in one ~55 s feature — ALL-TANK GAMEPLAY cuts the whole gauntlet into one run, TANK TRAILERS opens a nested nine-tank page of three-shot cut-downs, MINIGAME TRAILERS does the same for race, tag, dodgeball, and labyrinth, COGNITO HAZARDS opens a nested page of the six looking-horror intros, the three seasonal greeting trailers (MERRY CHRISTMAS, HAPPY HALLOWEEN, HAPPY NEW YEAR) play the holiday shorts, the thirteen DESCENT rows play each tank's descent cutscene (the eight original tanks plus the five cutscene horror tanks), and each of the five cutscene horror tanks (THE THERMOCLINE, WHITEOUT, THE BALLAST, THE SECOND DIVE, THE SANDLURK) also has an intro row and an — ENDING row, SHOP TRAILER tours the shop shelves with live-cycling colors, trinkets, trails, buddies, and auras, WRECK ARRIVAL stages the divers' arrival before the MEGASQUID appears on cue, THE ESCAPE replays the flooded-lab glass-shatter finale, and THE RISING replays the megasquid tearing a wreck apart |
| Dawn cutscene | —                                    | Plays when the freshwater goal is met; ENTER returns to the menu |
| Labyrinth arrival | —                                 | Plays once after the labyrinth picker and replays from the theatre: all ten playable creatures swim in to the sunken liner, then the MEGASQUID rises out of the dark and its glowing yellow eye locks onto them; ENTER skips straight into the part |
| Labyrinth ending | —                                 | Plays after escaping all seven labyrinth parts: the MEGASQUID tangles in the wreck and sinks into the trench as the eight creatures escape; ENTER skips to the results |
| Aquarium builder | DIVE AS (character), CHILL MODE, ITEM, UNDO, CLEAR ALL, LABYRINTH MODE, BACK | Left/Right cycles the dive character on the DIVE AS row or the palette on the ITEM row; clicking the tank places the current item with no cap (habitats are single-instance); Enter on DIVE AS dives as the chosen creature (Esc surfaces); CHILL MODE turns residents peaceful and persists; LABYRINTH MODE raises a seeded wreck course (gates, tunnels, stubs, supports, cracks, beams) that blocks the diver in DIVE AS, and adds nine hand-placed wreck pieces to the palette — walls, stubs, supports, and two tentacle bursters that spear out and knock the diver back; every change saves immediately |
| Play          | —                                    | HUD visible; Esc opens the pause overlay                              |
| Pause overlay | RESUME, RESTART, QUIT TO MENU        | Gameplay state stays intact; Esc also resumes; RESTART keeps the mode |
| Game over     | PLAY AGAIN, MENU                     | Elastic panel; PLAY AGAIN preserves the previous mode (empty or full) |

Two standalone tanks sit at the bottom of the tank select:

- **ABYSS TRENCH TANK** — a three-phase boss arena (one or two divers vs a leviathan).
  The **LEVIATHAN** is a navy-blue hunter whose tentacles and long tail are lined with
  glowing cyan dots, lit by a big bright-blue eye whose **white circular pupil tracks the
  nearest diver**, flanked by two smaller eyes with the same look (the middle one
  glows brightest); all three eyes blink. It hunts, telegraphs, then lunges; while
  it staggers (after a lunge or a
  hit) its glowing eye is the weak point — ram it fast enough and it takes damage, and its
  phase climbs at 1/3 and 2/3 health (faster lunges, more **trenchlings** summoned each
  cycle), each a navy-blue trenchling with glowing dots and one giant leviathan eye.
  Lunge contact costs one of **three lives**; trenchlings only shove. Clear all
  twelve hits to win — the leviathan lunges faster and more often as it loses health, and
  its stagger (the ram window) shortens each phase. WASD or drag steers; ESC returns to
  the tanks.
- **RAYCAST TANK** — a first-person wreck maze rendered with a software raycaster
  (distance-shaded wall columns, a looking cone, and a minimap). Collect every floating
  bubble in the procedurally generated corridors, then reach the exit light. `W`/`S` move,
  `A`/`D` turn, dragging looks; ESC returns to the tanks.
- **REEF SWARM QUEEN** — a three-phase swarm boss (one or two divers vs the queen). The
  queen hovers, then either **summons a swarm** of **swarmlings** or telegraphs and
  **charges**; after each it **opens**, exposing a glowing core — ram the core while it is
  open to deal damage, and ram swarmlings to pop them before they shove you. Its phase
  climbs at 1/3 and 2/3 health (faster charges, bigger swarms, shorter openings). A charge
  that connects costs one of **three lives**; swarmlings only shove. Clear ten hits to win.
  WASD or drag steers; ESC returns to the tanks.
- **MYSTERIOUSLY QUIET TANK** — a horror stealth dive through an **abandoned underwater
  research lab that the alien attacked**, laid out like the labyrinth in scrolling
  **sections with checkpoint masts**: metal bulkheads split by swim-through gaps, dead
  consoles and canisters strewn across the flooded decks, and flickering warning lights. It
  opens with a **diver picker** (all ten playable creatures) and an **arrival cutscene**:
  an **intergalactic atom rift tears open in the lab** and the **ECHOEEL comes through**
  it — driven here when its home planet ran out of prey — just as the
  **ten divers arrive**. It
  is banked from **checkpoint masts**: pass one and it lights up, and if the ECHOEEL
  catches you the jumpscare plays and you **respawn at the last mast** instead of losing
  the run. A really dark-grey, finless, eyeless **ECHOEEL** — a long,
  eel-bodied thing whose armored head has no eyes and hinges open from the teeth to the
  top with an **unnaturally wide, unhinging gape** (the lower jaw drops and the upper folds
  back far past any natural mouth) over a stretched black gullet, revealing the dark inside
  of its mouth, between rows of long needle teeth that jut
  out past its silhouette, on a long, undulating tail lined with tiny black spikes and
  tipped with a black shark caudal
  fin — drifts
  through the lab; it cannot see, only *hear*. Bumping the scattered **clutter** knocks it
  over and makes noise, which sends the alien **charging at that junk at an
  unoutswimmable speed** — blind, it thinks the diver is there, so it lunges at the
  touched junk and **shatters it, even while the diver hides**. It never homes on the
  diver and only ever strikes the junk it heard: if the diver is still **beside that junk**
  when it strikes — and not in a hide alcove or behind a **bulkhead** — it takes them;
  drift **right up against it** in the open and it takes them too; swim clear and it just
  shatters the wreckage. Every few seconds it **echolocates** — a visible sonar sweep that
  expands out to its range — and a diver **caught in the ping** in the open is
  **jumpscared**, while a **hide alcove** or a **bulkhead between you and it** blocks the
  ping. The diver must slip between the wreckage, stay silent, and reach the
  **exit hatch** at the end. If the **noise meter stays full for more than two seconds**, it
  finds you no matter what: a **jumpscare** lunges at the screen, its head splitting apart
  to bare its needle teeth, and ends the run. The lab is **near-black**: only a small,
  flickering pool of light follows your diver, so the corridor is mostly darkness and the
  scatter you cannot see is easy to knock — while the **ECHOEEL stays fully visible**,
  gliding out of the black. A **proximity heartbeat** quickens as it nears, and low ambient
  **rumble, metal groans, creaks, water drips, and radio static** build the dread; **claw
  marks** score the bulkheads and the **crew's empty dive suits** drift in the dark.
  The **jumpscare has several variants** — a sonar catch, an instant snap, a lunge, and a
  drawn-out breach. The light **tightens as it nears** (and as your noise rises), and
  **swimming fast makes noise too**, so you must drift; **steam vents** erupt and lure it,
  **bulkhead doors slam shut behind you**, the **remains of the six scientists who crewed
  the lab** are found one by one (each surfacing a final log line), and the dark sometimes
  conjures a **false echoeel** that drifts and
  dissolves. Reach the **hatch** at the far end to escape — but in the last **four
  bulkheads** it makes a **desperate lunge**, charging straight at you; it **barely
  misses**, snapping at your tail as you slip through the hatch first (there is no
  roaming end-of-run chase — that belongs to its own tank, **THE ESCAPE**). The tank
  also runs under **FIRST PERSON MODE** as a tight, fogged raycast dive.
  WASD or drag steers; ESC returns to the tanks.
- **THE ESCAPE** — the standalone **escape** tank carved out of the quiet lab's
  climax: pick a diver and the lab is already collapsing, the **ECHOEEL awake and
  relentless** from the first second. It is a **straight sprint** down a collapsing
  corridor: the shade drifts just slower than a clean diver, so **keep moving** — the
  **ceiling debris** telegraphs and then crashes down into your path as blocking rubble,
  and every dodge costs ground. **Checkpoint masts** bank your progress, and it shares the
  near-black light, dread drone, and **four-variant jumpscare** (including a
  **FIRST PERSON MODE** fogged raycast). Outswim it, or be taken — and if you reach the
  **exit**, an **escape cutscene** plays: the ECHOEEL **slams into a pane of glass**, the
  pane **shatters**, and its **high speed combined with its weight sinks it down into the
  trench** as you get clear.
- **THE WATCHER** — a **look-away** horror tank: your **gaze is both your light and your
  weapon**. The trench is pitch black except a **beam you aim with the mouse** (in
  **FIRST PERSON MODE** the camera itself is the beam), and the blind **WATCHERS** —
  lumpy, barbed-tendril things crowned with a huge **slit-pupiled eye** ringed by **six
  smaller blinking eyes** and a needle-toothed **maw** that gapes wider as they close —
  **petrify inside the beam** (eyes glazing and locking onto you) and **only crawl toward
  you when you are not looking**. A **STARE meter** drains as you look and forces a
  **blink** when it empties: for a beat the light dies and every watcher **surges**. Gather
  **sea coin bubbles** and push through four sectors that field **more and faster
  watchers**; **checkpoint masts** respawn you when one catches you (a jumpscare), and the
  last stretch is a **GREAT EYE** you must hold in the beam while edging to the hatch.
- **THE TRENCH MOUTH** — the **anchor-against-the-gulp** horror tank: the **floor of the
  trench is one colossal maw**. It **rests**, the water **rumbles**, then it **inhales** —
  the gulp **drags you down toward the jaws** — and **snaps**; anything low enough is
  **swallowed**. Ceiling **anchors** are your only grip: press **`SPACE`** near one to
  **brace** and the suction can't move you, so you release to advance and re-grip before
  each gulp. Four sections reach stronger, longer gulps and sparser holds; **checkpoint
  masts** respawn you when the maw takes you, and picking up **sea coin bubbles** clears
  each stretch on the way to the exit (with the shared darkness, heartbeat, and
  **FIRST PERSON MODE** fogged raycast).
- **THE FLOODED SCHOOL** — a standalone **exploration** tank (not a run) that opens on a
  **cutscene**: a **small town floods in a flash flood**, and **years later the fish live in
  the drowned town** — but they **keep clear of the town's school**, swearing something
  roams its halls. You are a **curious FRESHWATER STINGRAY** (the same model as the
  freshwater tank) who goes in to see. The school is a **labyrinth of halls** you swim **back
  and forth like a platformer** (WASD or arrow keys), lined with an **interactive
  background**: **lockers** (press **`E`** to look **inside one**, for **RUSTED PLATES** and
  lore) and **doorways** (`E` to step **into a classroom, a washroom, or the principal's
  office**), each room holding **LORE** or a **KEYSHARD**. Gather **three keyshards** (one
  hidden in each of a classroom, a washroom, and the office) to forge the **key** and **open
  the chained exit**. **Every room kind has its own different-looking, different-functioning
  monster**: the **CLASSROOM** is stalked by the pale, mega **NAMELESS** — a blind moray
  that **hunts by the rust-scent of keyshards** (and follows you whenever the **floor
  rumbles**) and noses in as **head and neck**, and the halls **stay quiet until you carry a
  keyshard out of a room** (it then **slips back into hiding once it catches you**, so the
  only way it ever appears is a keyshard-room exit); the **WASHROOM** hides **THE CLOG**, a
  bloated, tendriled drain-thing with a ring of tiny teeth that **hunts by sound** (keep
  still or the splashing brings it); and the **PRINCIPAL'S OFFICE** holds **THE PRINCIPAL**,
  a gaunt, towering column with a **vertical tooth-lined maw** and a long many-fingered arm
  that **hunts by sight** — it watches the whole time you're in the open, so **hide under the
  desk** to break its gaze; and the **CAFETERIA** is home to **THE LUNCHLADY**, a huge
  many-armed cook with a **wide toothy grin** and two glowing eyes who **lunges on a hungry
  rhythm** (she winds up, then dashes at where you were — keep moving, and duck into the
  **freezer**). Every room has its own **hiding spot** (**cabinet**, shower
  **stall**, **under-the-desk**, or **freezer**) that freezes you to break the hunt. The halls are
  **MEGA-sized and blind**, **crammed** and **felt before they're seen**: the **screen
  rumbles**, the **heartbeat quickens** (both **panned to where it is**), a low **ambient
  dread** of creaks, drips and groans plays, and the dark sometimes conjures a **false
  glimpse** of one of the four monsters — and the **first time it locks onto you it only
  lunges past**. Progress **escalates** it: each keyshard **tightens your light**, quickens
  the heartbeat and speeds it up, and **once the key is forged it is relentless**. Search the
  **lockers for RUSTED PLATES** and **drop one with a LEFT CLICK** in the halls to **lure it
  away**; **`E`** opens lockers, enters rooms and hides, and a **LEFT CLICK** also **picks
  up** plates, keyshards, and lore. The walls carry **claw-scratches, missing-student
  posters and rust-stains**. Escape the school to win.
- **THE THERMOCLINE** — a cutscene horror story tank. It opens on a **dive-log briefing**
  over a **vent field** and ends on a **steam-eruption outro**. The twist is **heat**: the
  thing down here is **blind and reads body temperature, not light**, so your **HEAT meter**
  (climbing as you swim and in hot **vents**) is the tell, and the **cold pockets** are your
  only cover — cool down and it loses you. Reach the **exit hatch** to win (a catch sends you
  back to the last checkpoint, cooler).
- **WHITEOUT** — a cutscene horror story tank framed as an **ice-station log** (a briefing
  intro, a "the storm breaks" outro). An **eleven-second weather cycle** brings a **whiteout**
  that kills visibility; in the blow the thing **hunts**, and the only safe places are the
  **shelter lamps** — be **under a lamp** when it hits or it takes you. Reach the far exit.
- **THE BALLAST** — a cutscene horror story tank framed as a **survey-drone log** at crush
  depth (a briefing intro, a "you vent ballast" outro). It senses **pressure, not sight or
  sound**, so **thrusting makes a noise** on the **WATER PRESSURE** meter and **gliding
  (neutral buoyancy) keeps you invisible** — tap to steer, then drift. Reach the **ascent
  line**.
- **THE SECOND DIVE** — a cutscene horror story tank told as a **recovered dive tape** (an
  intro where **your own tape ends at 01:30**, an outro where the tape records you
  **surfacing**). You **relive the same 90 seconds**: the same current, the same **five
  sweeping things** on a **fixed, learnable pattern**. Dying **rewinds the tape and bumps the
  LOOP counter**; learn the pattern and reach the exit before 01:30 to break the loop.
- **THE SANDLURK** — a **top-down** cutscene horror escape tank framed as a **bright, vibrant coral
  reef**: an intro cutscene shows a **curious BLUE-SPOTTED STINGRAY** (the same blue-spotted ray
  model as the resident rays) happily living among the colourful coral, never noticing the sand — or
  what the sand is breathing. Then the view is **overhead**: you
  swim the blue-spotted stingray with WASD/arrows or drag across a vivid reef of colourful corals and
  sand ripples while a **giant blind monster lurks under the sand**. In **LEVEL 1** it is visible
  only as a shifting **sand mound**; reaching the first checkpoint enters **LEVEL 2**, where it
  **shows itself as the SANDSHRIMP** — emerging in stages: first **two long, thin sand-coloured
  arms with small sharp pincers**, then **another pair of the same arms**, then **many shorter
  crustacean legs**, then an **eyeless, kunai-shaped head with long thin antennae and a bobbit-worm
  style mouth** bursts out (sand flying), and finally a **long segmented tail with a fan tail** —
  before **walking on its two pairs of long thin pincer legs** with a diagonal stepping animation.
  It cannot see; it **hears
  footsteps/vibration** — moving inflates a **NOISE** meter and past the lock threshold it **hunts**;
  **holding still** drains the noise. **Coral platforms** (bright raised
  coral pads) can be stepped on to **remain undetected** — noise drains while on them and the monster
  cannot lock on or catch you there. Press **`E`** near a resident — **STINGRAYS** (blue-spotted
  rays), **MANTIS SHRIMPS** (some of the resident rays are mantis shrimps), **SHARKS**,
  **CRABS** and **SCHOOLS OF FISH** — to **ask** them; each has fixed and auto-generated dialogue, and
  a fish school answers through four labelled fish (**FISH 1**, **FISH 2**, **FISH 3**, **FISH 4**)
  rather than the whole shoal. When the SANDSHRIMP emerges in level 2, **all the residents panic and
  flee** away from it (swimming/walking off the map, dropping their labels and no longer askable). Reach the **OPEN WATER** at the far side (two checkpoints bank
  progress) to trigger the ending where the sand erupts behind you and the blue-spotted stingray escapes.
- **PREHISTORIC TANK** — you play a **lungfish** fleeing through deep time in three
  thirds. The **first third** is the **Devonian sea**: swim from a **DUNKLEOSTEUS** while
  dodging floating **ammonites** — touching one knocks you back, but letting the armored
  fish run into one **distracts** it (stunned) and buys you open water. The **second
  third** is a **swamp** where the lungfish **runs on its fleshy fins** from a
  **VELOCIRAPTOR** that lunges — dive through the **water pools**, which the raptor will
  not enter. The **final third** opens with a **cutscene: the TITANOBOA coiled in a tree,
  slowly moving** — then it drops and the chase begins across mixed **land and water**
  against the giant snake, which trails a **long fixed-length body** (faster on land, slower through water). **Checkpoint masts**
  bank each third and a three-part **progress bar** tracks the run.

- **PLAYTOY EXPLORATION** — a third-person scrolling dive through the sunken cargo liner of
  the **PlayToy Company**, a maker of goofy fantasy sea-creature plush. Flooded holds are
  lined with **bulkheads**, **machinery, crates, pipes, and glowing portholes**, and roamed
  by **living toys** (`src/entities/livingtoy.js`) — **BUBBLE-FANG**, **WIBBLE**,
  **CRANK-FIN**, and **GLOOP-LO**, button-eyed plush that wander, then latch onto the diver
  on contact (a knockback, never a death). Eight **lore notes** recount PlayToy's recipe for
  sparking a toy alive; collected notes persist between runs and can be re-read any time from
  the tank's **inventory** (`I` / `Tab` opens a scrollable **PLAYTOY INVENTORY** panel,
  Up/Down browses the papers, `I`/`Esc` closes). **Typed gates** seal some bulkhead gaps — a
  **BOLT LATCH**, a **LIVE
  CIRCUIT**, and a **PRESSURE VALVE** — and only the matching head of the **ANCHOR-PACK**
  opens each. Past the third hold, waking the **EEL TOY** — PlayToy's giant stitched plush
  eel whose face has come apart (button eyes ripped out and dangling by threads, lips torn
  off to bare pink gums and interlocking teeth) — turns the last stretch into a **chase**:
  the toy ripples through the bulkheads after you, lunging and sweeping its long body, and
  the diver must outrun it to the surface hatch (a catch plays a zoom-in scare and returns
  you to the stretch's checkpoint). Two chase latches help: the **LIVE CIRCUIT** stuns the
  eel toy with the ELECTRICONDUCTOR head, and the **CARGO LATCH** drops a crate to stagger
  it with the PRESSURE head. Four **toy parts** are tucked around the holds — collect all
  four and the wreck assembles them into a friendly **BUILT TOY** that trails your diver
  (the EEL TOY chase is billed as the **TOY BOSS**). Reach the surface hatch to win.
- **THE ANCHOR-PACK** — the PlayToy tank's tool, and an original design (not a licensed
  gadget): a wrist **winch** that fires a barbed **clamp head** on a tether line. Fire with
  `F` or **right-click**, aimed at the pointer (or the crosshair in first-person); swap
  heads with `E`. **MAIN ANCHOR** (gold) hauls loot and swings you to rings, **ELECTRICONDUCTOR
  ANCHOR** (cyan) feeds live circuits and stuns toys, **PRESSURE ANCHOR** (orange) pries
  valves and heaves heavy wrecks. Hitting a toy has the head's effect: knock, stun, or shove.
  Firing at a plain hull wall makes the clamp **bounce off** (a slip and a spark, no grapple),
  so you cannot accidentally pin yourself to the wreck; a **grapple** only takes on the
  glowing **anchor rings**.
  The tank plays third-person, but the **FIRST PERSON MODE** switch still applies to it.
- **MUTANT HORRORS** — a submenu of ten original flesh-horror tanks, each a scrolling dive
  through a dark facility with **three lives**, **checkpoint respawns**, and a scare card on
  death (softened in CUTE MODE). Each tank and minigame also shows a one-time **first-run hint card** naming the controls and goal (dismissed by any input or after a few seconds, then never shown again). The shared kit is **WASD / drag to swim** and **SPACE / click**
  for the tank's action. **THE GRAFT**: a stitched hunter that grafts limbs from corpses —
  burn the corpses to keep it slow. **THE BROODMOTHER**: it births spawn waves; reach the
  incubator sac and hold the action to cauterize it. **THE SPINE**: an eyeless vertebral
  hunter that hears movement, so go still to lose it. **THE EYESWARM**: a mass of eyes with
  one blind cone — stay inside it. **THE MOULT**: it sheds decoy skins and re-appears
  elsewhere. **THE PUPIL**: a colossal eye; the gates open only on its blink. **THE MUTAGEN**:
  an exposure meter buds grotesque parts on your diver (faster, then twitchy) — purge at the
  scrubbers before you turn. **THE HARVEST**: a collector grafting divers into the walls —
  free the grafted, then run. **THE SOMATIC**: flesh walls digest whatever holds still, so
  vent heat and never stop. **THE TERATOMA**: sever four numbered veins in order before the
  clock runs out. Every name, monster, and design is original.
- **MANTA RAY GLIDE** — an original third-person glide (`src/scenes/mantaray.js`,
  `src/entities/mantaray.js`): you fly a manta ray through open water, **holding UP / SPACE to
  flap** against a constant sink, steering with WASD / drag. Thread the pulsing **scoring
  rings** for points and drift past drifting **jellyfish** that cost a life on contact. Three
  lives, checkpoint respawns (which return you up-current), and a CUTE-MODE scare card; reach
  the far **OPEN WATER** to win.
- **COASTAL TANK** — an original hunting tank (`src/scenes/cuttlefish.js`,
  `src/entities/cuttlefish.js`): the **brightest, bluest water** on the map, with **turtles**
  paddling through the background and a **coral-lined seabed** below. The **cuttlefish** wears a translucent blue **mantle fin**
  along its mantle edges and a solid **triangle-shaped clump of short tentacles** at the front
  (with lines drawn across it; the clump **frays open when it swims or shoots**). **Two
  feeding tentacles** — the same color as the body — hide inside the clump until you press
  **SPACE**, when they shoot out, each tipped with a diamond **sucker pad**, to hook prey and
  **drag it into the beak**. Prey is wary: approach a **sea slug** while visible and it grows
  frightened and, if it fills with fear, **poisons the water**, so hold **RIGHT CLICK** to
  **camouflage** before closing in. **Small octopuses** (drawn with the kelp forest's own
  octopus model) **jet away** the instant you near them unless you **hold E** to emit a
  **HYPNO-COLOR-PULSE** — while pulsing, a **bright-blue gradient wave ripples across** the
  cuttlefish's body — that
  **stuns** them so they can be grabbed. Every so often a **pod of five dolphins** sweeps the
  shallows (a warning flashes first); a visible cuttlefish in their path is **eaten**, so
  camouflage and hold against the coral beds — tall, short, big and small — until they pass.
  Three lives, checkpoint respawns, and a scare card; reach the **WARMER WATERS** exit to win.
- **HERMIT CRAB HOLD** — an original seabed crawl (`src/scenes/hermitcrab.js`,
  `src/entities/hermitcrab.js`): a **hermit crab** walks the ocean floor (A / D to crawl,
  SPACE to hop) and **swaps shells with E** — bigger shells raise its **armor** but slow it
  down. **Urchins** bristle along the floor; a shell whose armor is too thin means a catch,
  while a strong enough shell **bounces you off** smaller urchins unharmed. Touch **shell
  pickups** to upgrade mid-run. Three lives, checkpoint respawns, and a scare card; reach the
  **SAFE ROCK** to win.
- **THE LIGHTHOUSE** — an original vertical stealth climb (`src/scenes/lighthouse.js`): a
  flooded lighthouse shaft with a rotating **lantern beam**. Swim the shaft with WASD / drag;
  the beam does not touch you, but while it covers you an **EXPOSURE** meter fills (drains in
  the dark), and a full meter means the keeper finds you. **Falling debris** rains down the
  shaft. Reach the **lantern room** at the top to win. Three lives, checkpoint respawns, a
  CUTE-MODE scare card, and its own record.
- **THE PRESSURE** — an original depth-descent (`src/scenes/pressure.js`): dive from the top
  of a trench to the floor while a **PRESSURE** meter rises with depth (faster the deeper you
  are). Warm **air vents** bubble along the walls — hold still inside one and pressure bleeds
  off. Roaming **trench fish** ram you on contact. Three lives, checkpoint respawns, a scare
  card; reach the **floor** to win.
- **THE CLEANER STATION** — an original symbiosis run (`src/scenes/cleaner.js`): you are a
  **cleaning shrimp** (orange and translucent, a red back stripe laced with a thinner white
  stripe, white antennae and legs), and the clients are the stingray tank's own **moray
  eels**. Each moray wears a **speech bubble**: a bubble showing the **cleaning shrimp**
  means it wants its mouth debris picked clean — swim to its **face** (the cleaning hitbox)
  and hold **SPACE**; a bubble showing an **open mouth** means it is **hungry** and will snap
  you up, so steer clear. **Parasites** drift loose and burrow into whatever they touch, and a
  **lurker** patrols the reef for distracted cleaners. Clean **every shrimp-bubble moray** to
  win. Three lives, checkpoint respawns, and a scare card.
- **THE MIGRATION** — an original current ride (`src/scenes/migration.js`): stay inside the
  drifting **band of the school** as it snakes across the ocean; slip outside and your
  **SCHOOL** meter drains until the current takes you. **Hunters** break the line from below.
  Reach the **spawning grounds** at the far end to win. Three lives, checkpoint respawns, and
  a scare card.
- **DEAD CALM** — an original platformer (`src/scenes/deadcalm.js`): the shallow channel's old
  floor is **natural, accidental mutagen** \u2014 fall in and it **traps and holds you with a loud
  splash** (mash jump to break free). You are a **PISTOL SHRIMP**
  — solid red with white stripes and one **giant claw** — leaping the wide stone causeways.
  **A / D** runs, **W / UP** jumps high (and holding it **flutters** the swimmerets so you
  sink slowly, then drop), and the **mouse** raises or lowers the claw. **Left-click fires a
  cavitation bubble with no cooldown** \u2014 silent as it flies, but it **pops in a small shockwave** (or bursts on
  the mutagen) that knocks **sea snails and smaller shrimps** off the stones and into the
  sludge; the **pop** is the noise the hunter hears. Fall into the sludge and it **traps you with a loud splash** — **mash jump to break free**
  before the hunter arrives. Down there is a **giant mutated moray eel** — grown huge, its **eyes dissolved away by the
  mutagen**. It is now much **longer, bigger, and faster**, and its body trails a long chain of
  **tapering segments** that follow its own path like a great sea serpent, curling behind the
  head without ever clumping on itself. It **hears the whole map** (its hearing spans the entire
  level), and when a splash rings out it **courses five times faster than the echoeel swims** along
  the sludge toward the **most recent splash**, and when idle it **roams the whole channel** on its own.
  Every segment of its body stays in the sludge — it **dives down**, then **erupts out in a
  rainbow arch**, its whole segmented body curving through the air, and **lands right on the splash**.
  The stone causeways sit **low, just over the sludge**, so the eel rides right alongside you \u2014 while you
  run it passes harmlessly, and it only **jumpscares** when its **arch jump ends** right on you —
  whether the **mutagen has you trapped** or you are simply **standing on the splash/pop** it lunged at. You are **silent as you run and jump**
  (the only noises are your bubble **popping** and creatures you knock into the sludge), so make noise
  somewhere else and it leaps there. Three lives, checkpoint respawns, a CUTE-MODE scare card,
  and its own record.
- **THE TWILIGHT TANK** — an original mesopelagic swim (`src/scenes/twilight.js`): the dark band
  between the sunlit shallows and the lightless deep. You are a **HATCHETFISH** \u2014 thin as a
  blade, silvered, with a row of **photophores** along your belly \u2014 and you **swim freely**
  with **WASD / arrows**. Your **GLOW** meter climbs the faster you swim, and the **STOPLIGHT
  LOOSEJAW** \u2014 a long, thin **jet-black dragonfish** (echoing the echoeel's tapering tail and
  tail fin, but with no dorsal spikes, **small black pizza-slice back fins beside the tail on each side**, no long fin along the back, and a pair of **leaf-shaped belly fins tilted back** (one behind the neck, one in front of the back fins), and a black **pizza-slice tail fin** whose point meets the body at the tail junction) whose flat **leaf-shaped** head is drawn at **roughly six-tenths the body's scale**, its **upper jaw made deep** and pinned by its **snout**
  (poking a little past the body's front tip) and angled so the snout points **forward and up at about 30°**,
  with small **fins at the back of the head** behind the jaw joint, and a long **lower jaw hinged at the back of the head** that hangs open and **juts forward past the snout** in an **underbite**. Its head hinges at the **head-to-body junction**: on the strike the **head/upper jaw swings backward** (the mouth gapes wide), then the **jaws snap fully shut while the head is still leaning back**, and the head **swings smoothly back to normal right after the bite**, both jaws
  lined with small sharp teeth and longer front fangs (the lower jaw's underbite is a tooth shorter,
  tipped by a single longer tooth curved inward), a **solid red eye with a big black pupil** set near the
  snout of the leaf, a **glowing red bean-shaped stoplight under the eye** (its curved edge facing the eye) and,
  **behind the eye**, a smaller **glowing lime-green circle** stoplight that **pulse alternately** \u2014 one
  fading into black as the other glows, and three rows of small
  **bright-blue spots** down the body \u2014 **hunts by light**, driving down whatever
  glows brightest. It senses your glow from **anywhere in the tank** and swims at **double speed**, and
  its short, offset teeth interlock without overlapping. Swim slowly to stay dark, or **press SPACE to FLASH**: you dump your light
  into a **drifting decoy** and go **counter-illuminated** (briefly dark and invulnerable to
  the hunter's eye) while the loosejaw charges the bait instead, then **snaps it** and recovers.
  Ambient **lanternfish** scatter when it nears. Three lives, checkpoint respawns, a CUTE-MODE
  scare card, and its own record.
- **THE HAGFISH BLOOM** — an original scent-stealth swim (`src/scenes/hagfish.js`): a silty channel
  where the current always runs one way. You are a plain **gray Caridean shrimp** (the arctic
  shrimp model, no lantern colours). The terror is the **HAGFISH BLOOM** \u2014 a knot of blind,
  eyeless slime-worms that can feel nothing but the water and follows **SCENT** alone. Every fast
  stroke and every scare pumps your own fear-and-blood plume into the current: your **SCENT** meter
  climbs as you speed up and when the bloom draws near, and it is the strongest smell in the channel
  that the bloom homes on. Swim gently and ride the current, and pass through the **CLEAN** upwelling
  columns \u2014 standing in one **washes your scent away** fast. When it closes in, press **SPACE** to
  drop **CHUM**: a rich bait plume the bloom will chase and consume instead. Reach the **CLEAR WATER**
  at the far end. Three lives, checkpoint respawns, a CUTE-MODE scare card, and its own record.
- **THE OARFISH** — an original minimalist crossing (`src/scenes/oarfish.js`): open, featureless blue
  with nothing to hide behind but distance. A colossal **OARFISH** \u2014 a silver ribbon longer than the
  tank, crested in red \u2014 drifts through it, and its **LATERAL LINE** along the whole body reads the
  water you push. Swim fast while you are on that line and its **alert** climbs; let it fill and the
  ribbon whips around and **sweeps you aside** in one lunging pass. A slow, quiet stroke lets it settle
  back to drifting, so the whole run is a slow weave past the giant. Cross the blue to the **open water**
  at the far end. Three lives, checkpoint respawns, a CUTE-MODE scare card, and its own record.
- **THE WHALE FALL** — an original scavenger stealth (`src/scenes/whalefall.js`): a dead whale has become
  one enormous **lump of grey-pink blubber** lying on the seafloor \u2014 eyes shut, a long crooked mouth, its hide torn into pink **flesh-coloured gashes**, some showing **thick white ribs**.
  You are a **Japanese juvenile spider crab** on top of it, and you **climb the whale** (A/D or arrows walk its slope) picking **SCRAPS** off the corpse. A **SIXGILL SHARK** circles the whole site
  and **lunges** the moment it sees you in the open, so tuck into a **gash** to go hidden and let
  it cruise past. Pale-pink **HAGFISH** \u2014 lone eels with tiny vestigial white eyes, two stumpy antennae and a diamond tail \u2014 hide in **lumps** on the whale and **burst out** when you come close; blunder into one and it snags you in
  place, thrashing loud enough to bring the sixgill running \u2014 **mash to wriggle free**. Pick the carcass
  clean, then reach the **far ledge**. Three lives, checkpoint respawns, a CUTE-MODE scare card, and its
  own record.
- **THE GOBLIN DEEP** — an original pitch-black hunt (`src/scenes/goblindep.js`): the last of the light is
  gone. For once **YOU** are the **STOPLIGHT LOOSEJAW** — the same light-hunting dragonfish that stalks THE
  TWILIGHT TANK (`drawLoosejaw`), and it uses the **same bite animation**, its body lit by **three rows**
  of small blue photophores. Small **SQUIDS** drift all
  around you, invisible in the black: red light is invisible to them, and without a chemical only
  **SHRIMP** carry it is invisible to you too. Eat **shrimp** to fill your **STOPLIGHT METER**; once it is
  charged, press **E** to switch your **RED RAY** on and **E** again to switch it off — a beam of red
  light that **reveals the deep-sea squids ahead** so you can **snap them up** (eating plays the loosejaw's
  bite). The ray is a beacon to a **GOBLIN SHARK** (`drawGoblinShark`) — a **pale greyish-pink** blacktip-shark body with dark-tipped fins, a **super flat leaf rostrum** and dark black circle eyes: it drifts **slow** enough to outswim, then swims in close to **shoot its jaws out and chomp**,
  but its jaws are slung on elastic ligaments and **shoot forward at short range**, so keep your distance.
  Eat a full tally of **squids** to survive the dark. Three lives, a CUTE-MODE scare card, and its own
  record.
- **THE MIRROREALM** — an original creepy tank (`src/scenes/mirror.js`) that opens on a **cutscene**: a
  **spectral shard of glass** sinks down into the stoplight loosejaw's den, and the reflection in it is
  **not the loosejaw's** — a white creature with **hollow eyes** and a **smile far too wide**. Staring at it
  fills a tension meter; **press and hold `E` to close your eyes** and drop it, or look too long and it
  **jumpscares** you. Either way you eventually look too long: the creature **screeches**, raises its claws
  and **scratches at the glass**, and the screen goes black. You wake in the **MIRROREALM** — a long,
  **dark corridor** shaped like home (like the MYSTERIOUSLY QUIET tank, you travel **forward** through it)
  whose walls are black except for a few **shiny patches** that still reflect the real world; a lamp of
  light follows you and the dark closes in around it.
  Pale **REFLECTRES** drift there and the dark hides them, so **press `E` to switch on your red stoplight**:
  its glow **burns a reflectre away** into a drift of **flakes and triangular glass shards**. Reach the
  far **checkpoint** and a second cutscene plays back home: the loosejaw's friend the **ANGLERFISH** asks
  *“Hey, are you Okay?”* — but the creature is taking over, and the loosejaw becomes the **GRIMSHARD**, a
  pale, rib-thin **T-shaped** thing with no legs: its two-rod arms end in long-fingered hands it scuttles
  on like a spider, its legless **cavity is full of more hands reaching out**, and its twitching small
  head has leaf-shaped eyes and a shuddering black oval mouth. Back in the MIRROREALM you must **fight twisted white versions of your friends** — shark, stingray
  and cuttlefish — and **last of all yourself**, the twisted loosejaw. Clear the whole line and the final
  cutscene plays: the **GRIMSHARD shrieks and fades away**, and in its place is the **stoplight loosejaw**.
  Own record, run timer and lives.
- **THE ARCHER'S MANGROVE** — a real-fish tank (`src/scenes/archer.js`): you are an **ARCHERFISH**
  (`drawArcherfish`) hunting just below a mangrove surface. Insects perch on the branches above; **click or
  SPACE to SPIT a water jet** (aimed at the pointer, or auto-aimed at the nearest insect) to knock one off
  its leaf, then eat it as it floats. A **NEEDLEFISH** (`drawNeedlefish`) patrols at the surface, so do not
  rise too high. Shoot down `insectGoal` insects to win.
- **THE THRESHER'S LAGOON** — a real-fish tank (`src/scenes/thresher.js`): you are a **SARDINE**
  (`drawSardine`) grazing on drifting **krill**. A **THRESHER SHARK** (`drawThresher`) hunts you with a
  **tail as long as its body**: it **winds up** (telegraphed glow), then **whips** that scythe through a
  wide arc — being anywhere in the swing costs a life. Eat `foodGoal` krill without being caught in the arc.
- **THE SAWFISH FLATS** — a real-fish tank (`src/scenes/sawfish.js`): you are a **SMALLTOOTH SAWFISH**
  (`drawSawfish`). **Hold SPACE to lower the toothed rostrum into the sand and sweep** — buried prey pop
  out for you to eat — but while sweeping you are slow and loud, and a **BULL SHARK** (`drawBullShark`)
  patrols and charges the exposed. Eat `preyGoal` prey to clear the flats.
- **THE TIDE-POOL WALKER** — a real-fish tank (`src/scenes/mudskipper.js`): you are a **MUDSKIPPER**
  (`drawMudskipper`), a fish that walks. Move onto the **mud bank** to hop (SPACE) and snap up hovering
  **flies**, and **dive back into the water** to escape the shore **CRAB** (drawn by `drawKelpCrabBody`),
  which cannot follow you in. Catch `bugGoal` flies to win.
- **THE FROGFISH GARDEN** — a real-fish tank (`src/scenes/frogfish.js`): you are a **FROGFISH**
  (`drawFrogfish`). **Stay still** to camouflage; **hold SPACE to wave the head lure**, drawing shrimp and
  small fish within reach to swallow. Move too much and nearby prey flee (and you show up), while a **GREEN
  MORAY** (`drawMorayBody`) charges whatever moves. Eat `preyGoal` meals without startling the moray.
- **THE SUNFISH DRIFT** — a real-fish tank (`src/scenes/sunfish.js`): you are an **OCEAN SUNFISH**
  (`drawOceanSunfish`), a great slow disc that **sinks** unless you rise. Keep an **AIR** meter full by
  surfacing to **gulp air**, then dive to graze on **MOON JELLIES** (`drawMoonJellyBody`) down the column.
  A **SEA LION** (`drawSeaLion`) patrols and **bats** you on contact. Eat `jellyGoal` jellies and keep
  breathing.
- **THE BLACK SWALLOWER** — a baiting dodge tank (`src/scenes/swallower.js`, `SWALLOWER_TANK`): you play a
  **SARDINE** (`drawSardine`) and must **make the giant BLACK SWALLOWER eat the schools of fish and squid**.
  The swallower patrols, **winds up** (a telegraphed aim line), then fires a **straight lunge** along it,
  **mouth gaping** (`drawBlackSwallower`, the lower jaw swings open while it lunges). Dodge the lunge and
  steer so it passes through a **school**, which it **gulps** (its belly swells); get caught and you lose
  one of three lives. Eat `goal` schools to defeat it.
- **THE EVOLUTION TANK** — a choice-and-evolve tank (`src/scenes/evolution.js`, `EVOLUTION`): you pick a
  **REGION OF DEPTH** (up to THE ABYSS), a **CATEGORY**, and how many **LIVES**, then begin as the smallest
  creature in your line and **EAT to evolve**, growing bigger and faster. Four lineages: **CARTILAGINOUS**
  (COOKIECUTTER SHARK → STINGRAY → REEF SHARK → HAMMERHEAD → GREAT WHITE), **EXOSKELETAL** (COPEPOD →
  KRILL → SHRIMP → CRAB → LOBSTER), **BONELESS** (JELLY → OCTOPUS → SQUID → CUTTLEFISH → GIANT SQUID)
  and **DEEP SEA** (GLOWING PLANKTON → HATCHETFISH → LOOSEJAW → DRAGONFISH → SPIDER CRAB). Reach the final
  form to win; a **predator** stalks you until you are grown, and a catch drops you back a form.

### 3.x Replayability: Mutators, Boss Rush, and Records
- **Mutators** — an optional handicap chosen before any dive or minigame (from the
  MUTATORS screen reachable in CHOOSE TANK and MINIGAMES). One at a time: **OFF**, **FAST**
  (everything 60% faster), **ONE HIT** (a single hit ends the run), **NO AIR** (the clock
  runs twice as fast), **LIGHTS OUT** (the tank goes dark), **GOLD RUSH** (double coins, no
  recovery frames), **GLASS** (no invulnerability window), and **TIME PRESSURE** (tighter
  clock, heavier spawns). Each carries a score and coin multiplier shown on the picker and
  a HUD badge during the run; the choice is remembered and applies to play tanks, every
  minigame, and every horror arena alike.
- **Boss Rush** — a ticketed gauntlet that runs the five horror bosses back to back with a
  running clock: the **Echoeel**, the **Watcher**, the **Trench Mouth**, the **Megasquid**,
  and the **Titanoboa**. An interlude card previews each wave; clearing every wave pays a
  per-boss bounty plus a full-clear bonus, and Esc abandons the run to the minigames.
- **Records** — every tank, boss arena, and minigame banks a best time and score, shown
  inline beside tank cards and minigame entries and collected on the **RECORDS** board
  (grouped into tanks, boss arenas, and minigames with a cleared count). Winning a run that
  beats a best stamps **NEW RECORD** on the results screen.

## 4. Controls
| Action       | Bindings                                |
| ------------ | --------------------------------------- |
| Move         | `WASD` / arrow keys                     |
| Co-op P1     | `WASD`                                  |
| Co-op P2     | arrow keys                              |
| Steer (drag) | drag anywhere on the tank (touch or mouse) |
| Joystick     | drag the on-screen joystick (bottom-right) — touch or mouse, steers P1 |
| Feed (bubble) | left click / tap (Pets Tank) |
| Feed (critter) | right click (Pets Tank) — becomes a despawn lure while an enemy is loose |
| Snack button | `SNACK` button, bottom-right (Pets Tank) — drops a critter mid-tank |
| Lure button | `LURE` button, bottom-right (Pets Tank) — lights up while enemies are loose |
| Pet buttons | `TOY` / `PHOTO` / `MEALS 25` buttons above the snack row (Pets Tank) — drop a bouncing toy, save a postcard, or buy a 250-snack meal pack |
| Hide in sand | hold `Down` / `S` or `Shift` (or drag down) over the sand to bury; `Up` (or drag up) to surface (Stingray Tank) |
| Hide in hole | hold `Down` / `S` or `Shift` (or drag down) by a stone-ledge hole to tuck in; release to swim out (Deep Sea Tank) |
| Crawl        | `Left` / `Right` while buried in the sand (Stingray Tank) |
| Break away   | `Up` / `W` (or drag up) to leave a sardine school (Arctic Tank) |
| Dodge sideways | `Left` / `Right` (`A`/`D`, or drag sideways) in the Nautilus Tank |
| Pause        | `Escape` / `P`                          |
| Pause button | on-screen button, bottom-left corner    |
| Confirm      | `Enter` / `Space` / mouse / tap         |
| Back         | `Escape` (overlays and menu screens)    |
| Fire Anchor-Pack | `F` / right click, aimed at the pointer (PlayToy Exploration; the crosshair in first person) |
| Swap anchor head | `E` cycles MAIN / ELECTRICONDUCTOR / PRESSURE (PlayToy Exploration) |
| Inventory    | `I` / `Tab` opens the read-your-papers panel; Up/Down browse, `I` / `Esc` closes (PlayToy Exploration) |

In **CO-OP DIVE (2P)** the tank holds two of the player creature — two sharks, two
stingrays, or two squids — and each player controls their own: P1 on `WASD`, P2 on the
arrow keys. Score, timer, and tank teleports are shared, and the mode threads through
RESTART and PLAY AGAIN. Pointer drag — including the on-screen joystick — steers only
P1.

In the **Freshwater Tank** chase the river scrolls the ray right automatically, so
strafing is unnecessary: only `Up`/`Down` (arrow keys or `W`/`S`, or drag up/down) steer
the ray, while left/right input is ignored.

In the **Nautilus Tank** the descent scrolls downward automatically: the nautilus is
locked to its depth lane and only `Left`/`Right` (arrow keys or `A`/`D`, or a sideways
drag) steer it, while up/down input is ignored.

## 5. Entities

All entities are procedurally drawn and share the engine `Entity` base: center
position, velocity, collision radius, age, an `alive` flag, and a `facing` (-1/1).
Playable creatures render upright and mirror horizontally to face their swim direction,
so a diver heading left faces left rather than turning upside down. In co-op dives two
player creatures exist (two sharks, stingrays, or squids), one per player; predators
target the nearest visible player.

### 5.1 Shark (player)

- Role: player avatar.
- Look: a soft gray-blue symmetrical **leaf-shaped** body with counter-shading,
  **back-slanted triangle fins** (dorsal, second dorsal, pectoral, and pelvic), five gill
  slits, a lateral line, a nostril, and a single eye with pupil; a short horizontal **trapezoid tail
  stalk** extends from the back of the body, wiggling faster as speed rises, capped with the
  original two-lobe **tail**. Blinks translucent while invulnerable. (Every playable creature — shark, stingray, squid, arctic shrimp, kelp crab,
  moon jelly, lungfish, and nautilus — now draws with this detailed, natural anatomy while
  still recoloring to the equipped COLOR.)
- Idle & eyes (shared by every playable creature): the eyes blink from time to time,
  and while the diver drifts still it runs an idle routine that alternates — a slow full
  backflip (upright → upside down → upright), then blowing a huge bubble that grows, pops
  in a burst of droplets, and makes its eyes flinch shut from the surprise, then another
  backflip, and so on.
- Movement: exponential steering toward the input direction; max speed 430 px/s,
  response 7/s, turn response 12/s; always confined to the tank.
- Collision radius: 26 px.

### 5.2 Bubble (collectible)

- Role: score and time pickup.
- Look: translucent pale-blue circle with a rim and a highlight dot.
- Behavior: rises 55–95 px/s with a 6–18 px sine wobble; despawns above the tank.
- Collision radius: 9–14 px.
- Spawn: every 0.45–0.95 s, cap 14, at a random x below the tank.
- On collect: +1 score, +1.25 s, foam particle burst, triangle pop blip.

### 5.3 Jellyfish (hazard)

- Role: hazard that punishes greed.
- Look: pulsing pink bell with four waving tentacles and a white highlight.
- Behavior: bobs 40–80 px vertically around its spawn height, drifts horizontally at
  42 px/s, and turns around 70 px from the tank edges.
- Collision radius: 24 px.
- Spawn: every 4.5–7.5 s, cap 3, kept at least 240 px away from the player.
- On contact: −3 s, knockback impulse 520, 1.2 s invulnerability, red flash, screen
  shake, red particle burst, sawtooth hit sound.

### 5.4 Golden Bubble (rare collectible)

- Role: rare time and score boon.
- Look: glowing gold bubble with a slowly rotating sparkle.
- Spawn: 8% chance per bubble spawn, only while no other golden bubble is active.
- Behavior: rises 40–70 px/s (slower than regular bubbles) with the same wobble model.
- Collision radius: 13 px.
- On collect: +5 score, +5 seconds, gold particle burst, two-tone chime.

### 5.5 Angelfish (bonus)

- Role: risky bonus chase target that rewards points, not time.
- Look: tall silver body with two dark stripes, gold fins, gliding with a gentle bob.
- Behavior: enters from either side at 150 px/s, bobs ±11–18 px, despawns after
  crossing the tank.
- Collision radius: 22 px.
- Spawn: reef tank only, every 14–22 s, at most one at a time.
- On contact: +10 score, sparkle burst, ascending chime.

### 5.6 Current and Updraft Zones (environment)

- Role: environment forces that reward route planning.
- Current zone: full-width band 130 px tall that drifts vertically and **carries the shark
  horizontally along its flow direction** (a steady 320 px/s drift that is applied directly to the
  shark's position, so steering input no longer cancels it — the shark can still swim against it,
  just slower); drawn as faint foam streaks. While the shark is inside a current and the player
  **holds the left mouse button**, the shark **dashes forward along the current (760 px/s)** until
  the button is released — and the dash **latches** on touch, so it keeps going even after the
  shark leaves the current as long as the button stays held.
- Updraft zone: vertical column 140 px wide that **carries the shark upward** (a steady 300 px/s
  lift, applied directly to the shark's position); drawn as rising bubble streaks.
- Spawn: every 10–16 s, at most one zone at a time; each lasts 8 s with a 0.7 s
  fade-out.
- Zones affect the shark only.

### 5.7 Stingray (Stingray Tank player)

- Role: the player's avatar after the 60-point teleport.
- Look: flat kite-shaped body with dark spots, whip tail, two top eyes; when hidden,
  only a moving sand mound with peeking eyes shows.
- Movement: exponential steering at 400 px/s, response 5/s, turn response 9/s.
- Burrow: hold `Down`/`S` (or drag down) while over the sand to sink into it. While
  hidden the stingray can only crawl left/right at 130 px/s, dragging its mound along;
  `Up` (or drag up) surfaces. No bubbles can be collected while hidden, so hiding costs
  score and time.
- Surfacing alone does not summon the pack; hunts are gated by how many bubbles the
  stingray collects (§5.8). Surfaced stingrays are still chased more aggressively.
- Collision radius: 24 px.

### 5.8 Moray Eel Pack (Stingray Tank hazard)

- Role: the Stingray Tank's threat: five moray eels, one in each archway hole.
- Look: long eel bodies — a smooth torso that tapers from the head to a thin tail with a
  lighter dorsal ridge, and an elongated snout in the zip eel's face style (rounded
  wedge, a single white-rimmed eye, small pectoral fins) whose hinged lower jaw is lined
  with small, needle-like white teeth. The jaws gape open only when a hunting moray comes
  within 140 px of a surfaced stingray — or of the Aquarium Builder's diver, even when
  CHILL MODE suppresses the chase — easing shut otherwise. The body keeps its full length
  at any swimming speed. Each of the five morays wears its own palette — brown, olive, yellow
  with black body spots, sage grey, and grey with blue eyes — so the pack reads as five
  individuals. Inside their holes they are invisible, and peeking shows only the head
  sliding out of the dark hole.
- Cycle: in their holes until the stingray has collected 10 bubbles since the last hunt
  → peek warning (2.2 s, each moray peeks at a random moment) → all five emerge and hunt
  together (6 s) → retreat into their own holes → repeat. The wait is progress-gated,
  not time-gated, so the morays never become a constant threat; leftover bubbles carry
  toward the next hunt.
- Retreat: a moray returning home **slides into its hole tail-first** — once its head
  reaches the archway it keeps gliding in at 150 px/s (`EEL.enterSpeed`), and the body
  stays at full length until the head slips into the dark, then the visible length
  shortens as the rest follows over about a second before it vanishes. A moray that was
  merely peeking retracts its neck along the same path instead.
- Hunting: 240 px/s toward the stingray, ×1.25 while it is surfaced. A hidden stingray
  cannot be tracked: the pack loses it and scatters instead of swarming one spot — each
  moray picks roam waypoints at least 180 px away from the last-seen place and patrols at
  80 px/s, re-targeting about once a second — so a buried mound can crawl away unseen;
  a hidden stingray can never be bitten.
- Bite (surfaced contact): −15 points (floor 0, a severe deduction), knockback 500,
  1.5 s invulnerability, red flash, screen shake, green particle burst. A landed bite
  plays a chomp: the jaws flare wider than the warning gape (`EEL.biteGape`) and clamp
  shut (`EEL.biteSnap`) over `EEL.biteDuration` before easing back.
- Collision radius: 16 px.

### 5.9 Rock Archway (Stingray Tank scenery)

- A rock archway spanning the tank: two legs rising from the sand and a curved beam
  across the top with five evenly spaced arch holes.
- Hole centers sit at x = width × (i+1)/6 along the beam; the moray pack lives in them.
- Purely decorative: it does not block movement; only the morays use it.
- Colors: `rock` and `rockDark` with near-black holes.

### 5.10 Red Shrimp (Stingray Tank bonus)

- Role: the bonus chase target inside the Stingray Tank, replacing the angelfish.
- Look: small red shrimp with a curved segmented body, a tail fan that flicks as it
  falls, thin antennae, and a single dark eye.
- Behavior: spawns at the top of the tank and sinks 55–90 px/s with a gentle horizontal
  wiggle; despawns when it reaches the sand.
- Collision radius: 14 px.
- Spawn: stingray tank only, every 7–12 s, at most one at a time.
- On contact: +10 score, red sparkle burst, bonus chime (same as the angelfish).

### 5.11 Squid (Deep Sea Tank player)

- Role: the player's avatar in the Deep Sea Tank.
- Look: pale rose torpedo mantle with fin markings, two large eyes, and four wavy arms
  trailing from the front; fades and shrinks while tucked into a hole.
- Movement: exponential steering at 420 px/s, response 6/s, turn response 10/s.
- Hiding: hold `Down`/`S` (or drag down) near a stone-ledge hole to tuck inside. A
  hidden squid is anchored in the hole and cannot be bitten or tracked by anglerfish;
  releasing `Down` swims back out.
- Collision radius: 22 px.

### 5.12 Anglerfish (Deep Sea Tank hazard)

- Role: the Deep Sea Tank's roamers.
- Look: dark round body with a huge gaping jaw full of long needle teeth, a small eye,
  a tail fin, and a pale glowing lure swinging above the head (brighter while hunting).
- Behavior: three of them actively roam waypoints at 55 px/s. A surfaced squid within
  320 px is chased at 115 px/s; when the squid hides, they lose track, search the last
  seen spot for up to 4 s, then resume roaming.
- Spacing: the three spawn one per third of the tank — at least 240 px apart — each placed
  on the sampled spot farthest from the players, and hold a soft 76 px personal space
  while roaming, hunting, or searching, so they push past each other instead of stacking.
- On contact with a surfaced squid: −20 points (floor 0), knockback 520, 1.5 s
  invulnerability, red flash, screen shake, lure-green burst.
- Collision radius: 22 px.

### 5.13 Deep Sea Tank: Crab bonus, Giant Isopod & Black Swallower

- Role: the deep-sea bonus bounty.
- Look: small crab with a round shell, two snapping claws, six legs, and eyes on stalks.
- Behavior: spawns at the top of the tank and sinks 50–80 px/s with a gentle horizontal
  wiggle; despawns at the sea floor.
- Collision radius: 16 px.
- Spawn: deep sea only, every 9–14 s, at most one at a time.
- On contact: +15 score, orange sparkle burst, bonus chime.
- **Giant Isopod** (deep-sea hazard): an armoured, plated sea-woodlouse that crawls the
  sea floor on seven pairs of legs, turning at random and bouncing off the tank walls.
  Collision radius 20 px; on contact −10 points, knockback 360, 1.2 s invulnerability.
  Two roam the deep sea.
- **Black Swallower** (deep-sea hazard): a small jet-black fish with an inflating stomach
  that drifts until a diver comes within 190 px, then darts in at 120 px/s to gulp you.
  Collision radius 18 px; on contact −14 points, knockback 420, 1.3 s invulnerability,
  and its stomach visibly swells. Two roam the deep sea.

### 5.14 Stone Ledges (Deep Sea Tank hiding spots)

- Role: the deep sea's hiding places.
- Layout: two rounded stone slabs (220×56 px) at different depths, each pierced by two
  dark oval holes (52×46 px).
- Behavior: purely decorative except for hiding — holding `Down` within 52 px of a hole
  tucks the squid inside; anglerfish cannot track a squid in a hole.
- Colors: `rock` and `rockDark`.

### 5.15 Arctic Shrimp (Arctic Tank player)

- Role: the player's avatar in the Arctic Tank.
- Look: small grey shrimp with a segmented body, a flicking tail fan, antennae, and a
  dark eye.
- Movement: exponential steering at 430 px/s, response 6/s, turn response 10/s.
- Schools: swimming into a sardine school automatically attaches the shrimp to it — it
  rides along with the school and becomes concealed (seals cannot track or bite it, and
  it cannot collect). `Up` (or drag up) breaks away, with a short re-entry cooldown.
- Collision radius: 20 px.

### 5.16 Seals (Arctic Tank hazard)

- Role: two seals perched on the ice chunk.
- Look: grey seals with round heads, whiskers, and flippers — perched upright on the
  ice, sleek trail-bodied swimmers when hunting.
- Cycle: perched → **every 15 plankton collected** sends both diving off the ice (0.8 s)
  → chase for 7 s at 130 px/s → climb back to their perch → repeat. Leftover plankton
  carry toward the next dive.
- Tracking: they chase the nearest surfaced shrimp; a shrimp sheltered in a sardine
  school is untrackable, so they circle the last-seen spot (90 px/s search) until the
  chase ends.
- Bite (unsheltered contact): −25 points (floor 0), knockback 540, 1.5 s invulnerability,
  red flash, screen shake, icy particle burst.
- Collision radius: 22 px.

### 5.17 Plankton (Arctic Tank bonus)

- Role: the arctic collectible, replacing crabs.
- Look: small glowing green specks with antennae and a soft halo.
- Behavior: drift from the right edge to the left at 60–100 px/s with a gentle bob;
  despawn off the left edge. Several can drift at once (cap 8).
- Collision radius: 8 px.
- Spawn: every 1.2–2.4 s.
- On contact: +5 score, green sparkle burst, bonus chime; each plankton adds one to the
  seals' charge toward their next dive.

### 5.18 Sardine Schools (Arctic Tank hiding spots)

- Role: the arctic hiding places.
- Look: two wandering shoals of 12 tiny silver sardines fluttering around a drifting
  center.
- Behavior: each school drifts on a slow lissajous wander; swimming into one attaches
  the shrimp to it automatically (§5.15). Seals cannot track a shrimp inside a school.

### 5.19 Ice Chunk (Arctic Tank scenery)

- Role: the floating ice floe the seals perch on.
- Look: a 250×52 px slab of pale ice with darker cracks and an underwater underside.
- Perches: two spots on its top edge where the seals sit; purely decorative otherwise.

### 5.20 Moon Jelly (Jelly Tank player)

- Role: the player's avatar in the Jelly Tank.
- Look: pulsing pink bell with a scalloped rim, five wavy stinging tentacles, and a soft
  highlight; tilts slightly with its drift.
- Movement: exponential steering at 350 px/s, response 5/s, turn response 8/s; the bell
  pulses continuously.
- Tangling: simply swimming into a minnow tangles it in the tentacles — it wriggles
  attached below the bell for 0.7 s, then yields +1 miniboss point and +5 score.
- Collision radius: 22 px.

### 5.21 Turtle (Jelly Tank miniboss)

- Role: the tank's miniboss; it patrols and periodically charges the player.
- Look: green plated shell with flippers and a tail, and a distinct lighter head with
  two eyes; circling gold stars when stunned.
- Behavior: patrols slowly (60 px/s) between waypoints, charges the nearest player every
  4–6.5 s for 1.6 s at 170 px/s, then recovers briefly before patrolling again.
- Head stun: ramming the **head** (the front hitbox) stuns the turtle for 4 s, during
  which it drifts harmlessly and cannot attack; the head is the only way to stun it.
- Body contact while not stunned: −10 points, knockback 480, 1.2 s invulnerability, red
  flash, screen shake.
- Collision radius: 30 px body, 18 px head at a 40 px forward offset.

### 5.22 Minnow (Jelly Tank collectible)

- Role: the rare swimming target that supplies miniboss points.
- Look: small tan fish that darts around and wriggles hard while tangled.
- Behavior: wanders in short random darts at 60–110 px/s; spawns rarely (every 4–7 s,
  at most 2 at a time).
- On tangle: +1 miniboss point, +5 score, tan sparkle burst, soft chime.
- Collision radius: 12 px.

### 5.23 Freshwater Stingray (Freshwater Tank player)

- Role: the player's avatar in the auto-scrolling chase.
- Look: freshwater stingray — darker brown body with yellow spots and black dot eyes.
- Movement: the river pins the ray to a screen lane (x ≈ 280) and scrolls the world
  right-to-left at 150 px/s; only vertical steering applies (`Up`/`Down`, `W`/`S`, or
  drag), and horizontal input is ignored.
- Burrow: unchanged — hold `Down` over the sand to hide and let large rocks roll over.
- Tangling: freshwater plants briefly tangle the ray (inputs dampened, and the lane
  drags 70 px back toward the catfish) and cost 5 score.
- Collision radius: 24 px.

### 5.24 Catfish (Freshwater Tank chaser)

- Role: the giant catfish chasing from behind.
- Look: massive mottled brown catfish with a broad head, three barbels, fins, and a
  single dark eye; circling gold stars when stunned.
- Behavior: creeps toward the nearest player at 45 px/s, tracking vertically slowly. It
  starts off-screen behind at x = −160 and only overtakes if the player is slowed.
- Stun: a piranha school reaching the catfish stuns it for 4.5 s, during which it falls
  back at 90 px/s — the only way to buy distance.
- Bite: −15 points, knockback 300, 1.5 s invulnerability, red flash, screen shake, and
  the catfish is shoved back 320 px.
- Collision radius: 34 px.

### 5.25 Freshwater Obstacles

- Logs: bob in the lower water; hitting one costs 5 points.
- Large rocks: roll along the riverbed; hitting one costs 10 points — burrow under the
  sand to let them pass.
- Freshwater plants: sway up from the riverbed; brushing one tangles the ray (−5).
- Piranha schools: dark fish with red bellies swimming leftward; hitting one costs 10
  points and scatters it, but letting one past the player stuns the catfish.
- Difficulty ramp: as sunrise progress grows, spawn intervals shrink toward ×0.55, the
  river scrolls up to ×1.35, and the catfish chases up to ×1.6 faster.
- All of them scroll with the current and despawn off-screen; contact requires a
  surfaced ray.

### 5.26 Bubble Lines (Freshwater Tank goal)

- Freshwater bubbles spawn in horizontal rows of 4–7, spaced 64 px apart, at a random
  height, and scroll left with the current.
- They do not rise or wobble; collect them by lining up as the row passes through the
  ray's lane. Each bubble gives +1 score and +1.25 seconds and counts toward the goal.
- Goal: the tank's objective is **150 bubbles** — the `sunrise` meter. The HUD shows
  `SUNRISE n%`, and reaching 100% ends the chase in the dawn cutscene, which announces
  `YOU SURFACED 150 BUBBLES`.

### 5.27 Electric Eels (Freshwater Tank late hazard)

- Role: the late-chase threat that forces burrowing; they only appear once sunrise
  progress passes 20%.
- Look: long olive eel with an elongated tapering fish body, a wavy dorsal fin and anal
  fin running the length of the body, small pectoral fins behind the head, and glowing
  spark arcs around a faint electric field ring.
- Behavior: swims in from the right slightly faster than the current, seeking the depth
  of the nearest surfaced ray; spawns every 6.5–9.5 s (scaled by the ramp).
- Shock: touching the 44 px field costs 15 points, knocks the ray back, and paralyzes
  it for 0.8 s (dampened controls, lane dragged toward the catfish).
- Burrowing under the sand is the counter — a concealed ray is immune and untracked.
- Collision radius: 20 px body, 44 px field.

### 5.28 Coral (Reef Tank scenery)

- Role: the reef tank's floor decoration.
- Look: six swaying coral clusters along the bottom edge in three shapes — branching
  staghorn, webbed fan, and tube coral — each in one of five colors (orange, pink,
  purple, teal, gold), rooted on a small dark rock mound.
- Behavior: purely decorative — the shark swims over them and nothing collides; they
  sway gently in place.
- Placement: spread evenly across the floor with a random jitter, shape, and height,
  fixed for the dive.

### 5.29 Colorful School (Reef Tank cosmetics)

- Role: pure ambience for the starting tank — a school of tropical fish crossing by.
- Look: five to seven fish per school, each a different color from the seven-tone
  school palette (gold, pink, sky, lilac, lime, apricot, cream), with tail and dorsal
  fins, fluttering around a drifting center.
- Behavior: enters from a random side, swims across at 65–95 px/s with a gentle vertical
  bob, and leaves the far edge; about one school every 7–12 s, at most one at a time.
- No interaction: the school cannot be caught, collected, bumped, or tracked — it never
  touches the score, timer, or collision system.

### 5.30 Reef Boulders (Reef Tank corner scenery)

- Role: the reef tank's corner anchors.
- Look: one large rounded boulder in each bottom corner — roughly 100–128 px across and
  82–105 px tall, with a jittered hump silhouette, a shaded base, a darker outline, and
  crevice lines.
- Behavior: purely decorative — the shark swims over them and nothing collides.
- Colors: `rock` and `rockDark`.

### 5.31 Nautilus (Nautilus Tank player)

- Role: the player's avatar in the vertical chase.
- Look: cream-and-brown spiral shell that wobbles gently, a small hooded head with a dark
  eye, and five wavy tentacles trailing beneath; flips to face the swim direction.
- Movement: locked to the depth lane (`autoScrollY` ≈ 190); only `Left`/`Right` (`A`/`D`,
  or a sideways drag) steer at 390 px/s with response 6/s. Up/down input is ignored. In
  the Aquarium Builder dive the lane lock is lifted (`vertical: true`): the nautilus
  also swims `Up`/`Down` (`W`/`S`, or a vertical drag) at the same speed.
- Tangling: intercepting squids tangle the nautilus — dampened steering for 0.8 s.
- Collision radius: 24 px.

### 5.32 Chaser Shark (Nautilus Tank chaser)

- Role: the threat above, the nautilus tank's catfish counterpart.
- Look: full-size grey-blue shark with a pale belly, dorsal and pectoral fins, gill arcs,
  a dark jaw line, and circling gold stars while distracted.
- Behavior: starts above at y = −170 and creeps down at 46 px/s while tracking sideways
  slowly; the creep accelerates up to ×1.6 with depth progress.
- Distraction: a dodged bait squid is eaten — the shark is distracted for 4.5 s and
  falls back at 90 px/s. This is the only way to buy distance.
- Bite: −15 points, knockback 300, 1.5 s invulnerability, then it is shoved back 320 px.
- Collision radius: 38 px.

### 5.33 Whale Skeleton (Nautilus Tank obstacle)

- Role: the big obstacle to dodge sideways.
- Look: ivory ribcage — five rib pairs, a beaded spine, and a whale skull hint with a
  dark eye socket and jaw line — with a randomized scale and slight lean.
- Behavior: drifts upward with the scroll, tilting gently like a falling ruin.
- Contact: −10 points, knockback 320, 1 s invulnerability.
- Collision radius: 46 px.

### 5.34 Zip Eel (Nautilus Tank obstacle)

- Role: the fast sideways sweeper.
- Look: slim green eel with a long tapered ribbon body that ripples head-to-tail, a pale
  dorsal ridge, small pectoral fins, an elongated snout with a jaw line, and a
  white-rimmed dark eye.
- Behavior: crosses the tank horizontally at 360–460 px/s, bouncing off the side walls,
  while drifting upward with the scroll.
- Contact: −15 points, knockback 300, 1 s invulnerability.
- Collision radius: 16 px.

### 5.35 Bait Squid (Nautilus Tank interceptor)

- Role: the homing pest that doubles as shark bait.
- Look: small rose squid with side fins and four trailing tentacles.
- Behavior: rises faster than the scroll (+60 px/s) while steering sideways toward the
  nearest player at 90 px/s, so it can intercept the nautilus.
- Contact with the nautilus: −10 points, knockback 260, 1 s invulnerability, and a 0.8 s
  tangle; the squid is lost.
- Dodged squids: any squid that slips past the nautilus's depth lane without touching it
  is instantly fed to the shark — it pops in a burst, and the shark is distracted for
  4.5 s and falls back. Simply dodging is all it takes; no contact with the shark is
  needed.
- Collision radius: 16 px.

### 5.36 Kelp Crab (Kelp Forest Tank player)

- Role: the player's avatar in the kelp forest.
- Look: rounded rust-red shell with a ridge pattern, three scuttling legs per side, two
  claws out front, and eyestalks with white-capped eyes; blinks while invulnerable.
- Movement: exponential steering at 380 px/s, response 6/s, turn response 10/s, always
  confined to the tank.
- Collision radius: 24 px.

### 5.37 Octopus (Kelp Forest Tank boss)

- Role: the tank's boss; patrols the kelp and lunges at intruders.
- Look: plump purple-rose mantle with darker spots and two big eyes, six wavy arms
  trailing behind, circling gold stars when stunned, and a pink flush while lunging.
- Behavior: patrols slowly (55 px/s) between waypoints, lunges at the nearest player
  every 4–6.5 s for 1.5 s at 165 px/s, then recovers briefly before patrolling again.
- Head stun: ramming the head (the front hitbox) stuns it for 4 s, awards +10 score,
  and bursts four free bubbles (which count toward the tank goal).
- Body contact while not stunned: −10 points, knockback 480, 1.2 s invulnerability.
- Collision radius: 30 px body, 18 px head at a 42 px forward offset.

### 5.38 Kelp Stalks (Kelp Forest Tank scenery)

- Role: the forest itself plus the tank's soft seabed.
- Look: five tall stalks (190–330 px) rising from a dark moss floor, each a swaying
  stem with alternating leaf blades; the floor is a mossy gradient with speckles.
- Behavior: purely decorative — nothing collides.

### 5.39 Tank Backdrops (themed decor)

- Every tank carries a themed background layer behind the gameplay: starfish and
  dark purple spiked urchins on the Stingray Tank sand, pulsing hydrothermal vents and tube
  worms in the Deep Sea, drifting snow and small ice floes in the Arctic, glowing
  spores and ghost-jelly silhouettes in the Jelly Tank, lily pads with blossoms on the
  Freshwater surface, drifting motes and half-buried spiral shells in the Nautilus
  Tank, and floating motes through the Kelp Forest. Purely decorative in every case.

### 5.40 Pets Tank (Special Play)

- Role: the playpass-3 special mode — a friendly tank where you feed every sea creature
  from the shop, opened from the menu's PETS TANK entry or the tank select.
- No player: the tank has no player creature at all — the pointer is the caretaker, and
  the pets are the stars.
- Pets: one of each shop creature — shark, stingray, squid, arctic shrimp, kelp crab,
  jellyfish, nautilus, and a moray eel — swims freely around the tank as miniature pets.
  The **nautilus** pet shares the playable NAUTILUS and mini-nautilus dive-buddy body, so
  all three read the same.
- Menagerie: eight pets by default, and eleven with PLAYPASS 6 (the pass adds a golden
  bubble-fish, a baby shark, and a ghost jelly). The same pass trains the pets: **every
  snack they eat counts twice** toward the goal.
- Feeding: **left click** (or tap) drops a bubble that floats up; **right click** drops
  a random edible critter from the levels (plankton, shrimp, minnow, crab, angelfish, or
  a kelp pod) while no enemy is loose. The on-screen **SNACK** and **LURE** buttons in
  the bottom-right do the same for touch play — their drops land at the centre of the
  tank, and the lure button only lights up while enemies are loose (it blips when
  pressed too early). Pets seek any food within 170 px and eat it (+1
  score each), but **only critters count as snacks** — bubbles are play-food and never
  advance the goal. The HUD counts `PETS: 8 — FED n/10000`, and the tally resets to zero
  once the goal is met, ready for the next helping.
- Moods and tastes: every pet carries a mood — calm, hungry, sleepy (it dozes at its
  waypoint with drifting `Z`s until food lands nearby), happy, playful, grumpy (after an
  enemy bite), or scared — shown as an emote above it. Each kind has a favorite critter
  (`PETS.tastes`: the shark loves MINNOW, the crab KELP POD, the jelly PLANKTON, and so
  on); eating its favorite fills the belly completely instead of 60%, pops a heart, and
  has a 50% chance of shedding a golden coin bubble. Heart, angry-brow, `Z`, and sparkle
  emotes render above the pet, with the hungry `!` keeping its usual spot.
- Tricks: clicking a pet makes it perform — it spins or rolls with a hop while hearts
  pop, then rests for a 4 s cooldown. A successful trick always sheds a **coin bubble**;
  clicking a sleepy pet wakes it instead, pets that are scared or mid-trick refuse (a
  soft blip), and a grumpy or scared pet never performs. Coin bubbles rise and wobble
  for 9 s (six at most) and pay **5 sea coins** when clicked, so the tank feeds the shop
  economy right back.
- Toys: the **TOY** button (or key row) drops a BALL, HOOP, or WAND into the tank;
  toys bounce off the walls, drift for 12 s, and a pet that bumps one sets it flying
  with a sparkle — the pet turns playful, gets a little happier, and has a 25% chance
  of shedding a coin bubble. Two toys can be out at once.
- Postcards: the **PHOTO** button snaps the moment — it saves a postcard card
  (`POSTCARD n`, the fed tally, pet and happy counts, and a random pet stamp) and holds
  the card up in the corner for a few seconds with a flash and shutter blips. The last
  twelve postcards persist under `sharkquarium.pets` beside the meals, and the HUD keeps
  a `POSTCARDS SAVED: n` line.
- Meal packs: the **MEALS** button buys 250 snacks for **25 sea coins** (the button dims
  when the bank is short and toasts the price). Pack snacks never spawn enemy waves —
  the next-wave threshold simply jumps ahead — so they are pure catch-up help, and they
  still count toward the 10,000-snack goal.
- Hunger: every pet gets hungry slowly — a full belly takes about 55 s to empty on
  NORMAL, with the hungry `!` appearing at 60% after roughly 33 s — shown as a pulsing
  gold `!` bubble above it and a `HUNGRY: n — DROP SNACKS!` line on the HUD. **Hungry
  pets swarm**: they spot any snack within 520 px (not just 170) and charge it at
  195 px/s (up from 130). Eating — bubble or critter — eases a pet's hunger by 60%.
- Despawn lure: while an enemy is loose, **right click** drops a pulsing lure instead.
  Enemies within 320 px are drawn to it at 150 px/s, and the first one to reach it
  despawns in a burst (consuming the lure); an unclaimed lure fades after 6 s.
- Enemy waves: for every **20 snacks** eaten, three enemies attack at once — each from a
  different level (jellyfish, turtle, pufferfish, anglerfish, moray eel) — announced by a flashing
  `WAVE INCOMING — 3 ENEMIES!` banner. The moray hunter swims in its hunting state with a
  random palette, bares its needle teeth whenever it is near a pet, and plays its full
  chomp animation when it lands a bite. Enemies hunt the nearest pet at 110 px/s (slower
  than the pets' 170 px/s flee, so escapes are possible), and an enemy that catches one
  **bites it for 5 snacks off the tally** (once per 1.4 s per enemy, saved immediately).
  Lured enemies ignore the pets; roaming enemies fade after 14 s, but pufferfish never
  leave on their own — they bounce off the tank walls and stay put until a lure claims
  them. With no player creature around, the lure and the puffers' own bouncing are the
  only ways the tank changes hands.
- Difficulty: the SETTINGS tier applies here too — enemy hunt speed scales with enemy
  speed (×0.5–×2.4), a bite drains `5 × penalty` snacks (2 / 5 / 10 / 15), and hunger
  drains at `1 / grace` (about 83 s to an empty belly on EASY, down to 19 s on
  APOCALYPTIC WIPEOUT).
- No clock: the pets tank runs **no timer at all** — the time bar and countdown are
  hidden, nothing ticks, and the tank never times out.
- Goal: feeding **10,000 snacks** completes the special play in the dawn cutscene,
  announced as `YOU FED THE PETS 10000 SNACKS — SCORE n`. Feeding progress persists
  under `sharkquarium.pets` (the meals tally plus up to twelve saved postcards): every
  snack eaten saves immediately, leaving the tank saves
  again, and closing or backgrounding the game flushes it too (`pagehide` /
  `beforeunload` / hidden tab), so the tally always survives a restart.
- Look: soft teal water (`PETS_PALETTE`: `#2f6f7a` → `#123a40`) with drifting motes.
- Music: the bouncy C-major PETS TRACK at 128 BPM.

### 5.41 Pet Menagerie (Pets Tank companions)

- The eight pets are miniature versions of the shop roster: a grey-blue shark, a spotted
  stingray, a rose squid, a grey arctic shrimp, a rust kelp crab, a bright-blue moon jelly, a
  spiral-shelled nautilus, and a green moray eel with needle teeth.
- Each drifts between wander waypoints at a gentle 45–75 px/s, glides to food at
  130 px/s, and flees enemies at 170 px/s (darting and shimmering while scared); the
  fright lasts only about half a second after the threat passes, so pets resume roaming
  and feeding right away instead of fleeing forever. Eating shows a little heart.
- Movement is smoothed with velocity easing instead of per-frame snapping, so pets never
  jitter, and each keeps a 46 px personal space (with a separation push) so the seven
  never clump in one spot — except when hunger wins: hungry pets all swarm the same
  snack and crowd it. Pets also steer clear of the tank walls (a 120 px margin with a
  repulsion push), so they roam the tank instead of pressing into the glass. Pets are never lost or removed — an enemy bite only scares them
  into a 1.5 s dart away and drains the snack tally.

### 5.42 Deep-Sea and Reef Codex Creatures (21)

- Twenty-one new real creatures join the codex with original art in `src/entities/creatures.js`:
  the **VAMPIRE SQUID** (webbed cloak arms and glowing photophores), **BARRELEYE** (a
  transparent dome over upward tube eyes), **GULPER EEL** (a long dark-brown loosejaw body with a
  big triangular upper jaw and a leaf-shaped tail), **VIPERFISH** (a long loosejaw body with a
  pizza-slice head, a hanging lower jaw, extra-long fangs, and long anglerfish-style spine fins
  webbed like the vampire squid that end in a spiny tail), **DUMBO OCTOPUS** (a dark-red oval
  like the vampire squid, with side fins and short webbed tentacles and no glow), **FANGTOOTH** (the anglerfish's body without its lure or spine fins — ordinary fins instead — with black eyes and a beige pupil), **TRIPOD FISH** (a metallic silver-blue flat leaf with a V tail and three stilt legs, a loosejaw-style light-gray dorsal fin, a curved gill line, tiny vestigial eyes, and two upward ear-like grasping fins; it escapes with quick short darting thrusts), **SEA PIG**
  (tube feet and dorsal papillae), **YETI CRAB** (a teardrop body with antennae and vestigial eyes, three legs a side, and long thick white-haired arms), **CHIMAERA** (ghost-shark wing-like pectoral fins, a rhombus diamond tail with a second dorsal fin on the tail stalk), **COELACANTH** (lobed fins and heavy scales), **GIANT GROUPER**
  (a vast inhaling mouth), **NAPOLEON WRASSE** (a forehead hump), **NUDIBRANCH** (gill plumes
  and rhinophores), **BLUE-RINGED OCTOPUS** (flashing blue warning rings), **EAGLE RAY**
  (soaring wings and a barbed tail), **WHALE SHARK** (a spotted hide and a wide mouth),
  **BOBBIT WORM** (scissor jaws and armoured segments), **FRILLED SHARK** (the loosejaw's body model in brown with no photophores, topped with its original frilled head — frilled gills, needle teeth, and a black-sclera eye with a dark-green pupil), **SPERM WHALE** (a **shark-shaped** grey body — the shark model's smooth, pointed oval — with a tail fluke, a dorsal fin, and black leaf-shaped eyes), and the **BOBBIT QUEEN**.
- Each gets a SEA FACTS entry, a LORE section entry (THE DEEP & THE REEF), a FINN answer, a
  circular codex portrait, a DIVE BUDDIES mini buddy, and an ANATOMY entry in the ANIMATION
  CENTER. They are browsable, described, and collectible but are not playable divers.



- Score = bubbles collected, +5 for golden bubbles, +10 for angelfish and shrimps, +15
  for crabs, +5 for plankton, +5 per tangled minnow. Penalties: −5 for logs and plant
  tangles, −10 for rocks, piranhas, whale skeletons, intercepting squids, and octopus
  body hits, −15 for catfish bites, zip eels, and shark bites; octopus head stuns
  award +10. The timer is the only resource; there
  are no lives.
- Difficulty ramps over the first 60 seconds of a dive:

  | Effect                   | Base        | Ramp                                  |
  | ------------------------ | ----------- | ------------------------------------- |
  | Bubble spawn interval    | 0.45–0.95 s | ×0.55 by 60 s                         |
  | Jellyfish spawn interval | 4.5–7.5 s   | ×0.5 by 60 s                          |
  | Jellyfish cap            | 3           | +1 every 30 s, up to 5                |

- Difficulty (SETTINGS): EASY / NORMAL / HARD / APOCALYPTIC WIPEOUT / FRANTIC FRENZY
  are a dramatic
  spread over enemy speeds (×0.5 / ×1 / ×1.6 / ×2.4 / ×4.5), spawn intervals (×2 / ×1 / ×0.5 /
  ×0.3 / ×0.15), score penalties (×0.4 / ×1 / ×2 / ×3 / ×5, rounded), invulnerability grace (×1.5 /
  ×1 / ×0.6 / ×0.35 / ×0.15), tank clocks (×1.5 / ×1 / ×0.75 / ×0.6 / ×0.35), and pack charge
  thresholds (×1.5 / ×1 / ×0.6 / ×0.4 / ×0.2). APOCALYPTIC WIPEOUT compresses the
  spawn-rate ramp from 60 s to 30 s and floods the reef's jellyfish caps with two extra
  slots; **FRANTIC FRENZY** is the deliberately absurd top tier — the fastest, tightest,
  most crowded run in the game (ramp 15 s, five extra hazard slots). NORMAL is the default and
  matches the tuning tables above.
- Best score persists under `sharkquarium.best-score` and is shown on the menu, the
  HUD, and the game over panel (`NEW BEST!` when beaten).
- Settings persist under `sharkquarium.settings` as
  `{ coopTankSelect, difficulty, volume, sfx }`.
- Lifetime stats persist under `sharkquarium.stats` as
  `{ games, bubbles, longestRun, minigames, minigameWins }`, where the dive counters are
  recorded only when a non-empty dive completes and the minigame counters when any
  minigame round finishes:
  - games: completed dives; bubbles: total bubbles collected (golden included);
    longestRun: longest dive in seconds; minigames: finished minigame rounds;
    minigameWins: rounds won.
  - Shown on the menu; the game over panel adds a `LONGEST RUN` line and highlights
    `NEW LONGEST RUN` records.
  - The EMPTY TANK test mode never writes score or stats.
- Tank teleports: at 60 points the reef dive becomes the Stingray Tank; at 250 points
  that becomes the Deep Sea Tank; after 40 bubbles collected there it becomes the Arctic
  Tank; after 30 plankton collected there it becomes the Kelp Forest Tank; collecting 25
  bubbles there becomes the Jelly Tank miniboss; clearing that opens the Nautilus Tank
  chase, and its 120-bubble goal opens the Freshwater Tank chase. Score, timer, bubbles
  collected, and elapsed time carry over so the whole run stays one continuous score.
- Kelp goal: collecting 25 bubbles in the Kelp Forest Tank opens the Jelly Tank
  miniboss; stunning the octopus head drops four free bubbles and +10 score.
- Miniboss clear: tangling 10 minnows opens the Nautilus Tank chase with a fanfare.
- Nautilus goal: collecting 120 bubbles in the Nautilus Tank opens the Freshwater Tank
  chase, carrying score, timer, and totals into the river.
- Pets goal: feeding 10,000 snacks to the pets ends the special play in the same dawn
  cutscene, announced as `YOU FED THE PETS 10000 SNACKS — SCORE n`; progress persists
  under `sharkquarium.pets` after every snack, on leaving the tank, and when the game is
  closed or backgrounded. With no clock in the tank, the goal (or leaving it) is the
  only way the session ends.
- Freshwater goal: collecting 150 bubbles in the tank completes the run — best score
  and stats are saved and the dawn cutscene plays before returning to the menu.

## 7. HUD and Player Feedback

- Top-left: bubble icon and score; the icon and number pulse gold when the score rises.
- Top-right: best score.
- Top-center: time bar smoothed toward `timeLeft / timeLimit` plus a numeric countdown;
  both turn red and pulse during the final 5 seconds, with a tick sound each second.
- Bottom-left: on-screen pause button (mouse and touch).
- Bottom-right: the on-screen joystick pad, with the `ESC — PAUSE` hint beneath it.
- Bottom-center: `EMPTY TANK — UI TEST` badge in the test mode, a burrow hint in the
  Stingray Tank (`HOLD DOWN ON THE SAND TO HIDE FROM THE MORAY EELS`, switching to
  `LEFT / RIGHT TO CRAWL — UP TO SURFACE` while hidden), or a ledge hint in the Deep Sea
  Tank (`HOLD DOWN NEAR A LEDGE HOLE TO HIDE FROM THE ANGLERFISH`, switching to
  `HIDDEN IN THE LEDGE — RELEASE DOWN TO SWIM OUT`).
- Stingray Tank: a moray status line under the timer (`MORAY EELS — IN THEIR HOLES
  n/need`, 10 on NORMAL, counting down to the next hunt, then `PEEKING OUT / HUNTING /
  RETREATING`), pulsing red while hunting.
- Deep Sea Tank: an anglerfish status line (`ANGLERFISH — ROAMING / SEARCHING /
  HUNTING`), pulsing red while hunting.
- Arctic Tank: a seal status line (`SEALS — ON THE ICE n/need`, 15 on NORMAL, then
  `DIVING / HUNTING / CLIMBING BACK`), pulsing red while hunting, plus a school hint
  (`SWIM INTO A SARDINE SCHOOL TO HIDE FROM THE SEALS`, switching to
  `IN THE SARDINE SCHOOL — PRESS UP TO BREAK AWAY`).
- Kelp Forest Tank: an octopus status line (`OCTOPUS — PATROLLING / LUNGING /
  RECOVERING / STUNNED — GRAB THE BUBBLES`), pulsing red while lunging, plus a hint
  (`RAM THE OCTOPUS HEAD TO STUN IT — IT DROPS BUBBLES`).
- Jelly Tank: a miniboss status line (`MINIBOSS n/10 — TURTLE PATROLLING / CHARGING /
  RECOVERING / STUNNED`), pulsing red while charging, plus a hint
  (`SWIM INTO MINNOWS TO TANGLE THEM — RAM THE TURTLE'S HEAD TO STUN IT`).
- Freshwater Tank: a catfish status line (`CATFISH — LURKING BEHIND / CHASING /
  STUNNED — SUNRISE n%`), pulsing red while chasing, plus a hint
  (`DOWN OVER THE SAND DODGES ROCKS — LET PIRANHAS PAST TO STUN THE CATFISH`).
- Nautilus Tank: a shark status line (`SHARK — LURKING ABOVE / HUNTING / DISTRACTED —
  DEPTH n%`), pulsing red while hunting, plus a hint
  (`DODGE SIDE TO SIDE — LET SQUIDS FEED THE SHARK`).
- Competitions: a race tally under the timer — `P1: n` in bubble blue over `P2: n` in
  gold — and the results panel replaces the score with the two totals and the winner.
- Pets Tank: **no time bar or countdown** — the `PETS: n — FED n/10000` line sits where
  the timer would, with a hint
  (`LEFT CLICK — BUBBLES      RIGHT CLICK — SNACKS / LURE      OR TAP THE BUTTONS`),
  the SNACK / LURE buttons in the bottom-right (the joystick is hidden here — there is
  no player to steer), a
  pulsing `HUNGRY: n — DROP SNACKS!` line when any pet is hungry, and a
  `WAVE INCOMING — 3 ENEMIES!` flash on every 20-snack wave.
- Pufferfish Dodgeball: three mini puffer icons per player in the top corners (filled
  while alive, dimmed when lost) and **no timer bar** — the panel only ends on a
  knockout.
- Reef Cleanup: **no timer at all** — the `RECYCLED n/8` counter is the whole score
  line and the round only ends when the target is recycled.
- ENDLESS DIVE: three `LIVES` pips in the top-centre instead of the time bar; the
  results panel reads `OUT OF LIVES` when the last hit lands.
- Shop: the coin balance, the browsable color-and-creature panel — every playable
  creature (shark, stingray, squid, arctic shrimp, kelp crab, jellyfish, nautilus, cuttlefish, dolphin, sea turtle)
  rendered live with the selected color, including the SHADOW and RAINBOW specials — plus its
  price/owned/equipped status, its dive payout bonus (`DIVE PAYOUT +n%`), a worn-accessory
  line, the accessory panel (label, cheap price, `WORN`/`OWNED — ENTER TO WEAR`/`TAKE
  OFF`), the playpass panel, and purchase feedback lines
  (`COLOR UNLOCKED AND EQUIPPED`, `PLAYPASS BOUGHT — MINIGAMES UNLOCKED`,
  `NOT ENOUGH SEA COINS`).
- Game over: a `+n SEA COINS` payout line; the menu shows `BEST n — SEA COINS n` and,
  once any minigame has finished, `w/t MINIGAMES WON` beneath the dive stats. Minigame
  results panels show their own `+n SEA COINS` payout.
- Dawn cutscene: the window fills the screen as the sun rises — night fading, stars,
  glitter on the water, glass reflections, and light entering the tank — with the score
  and goal shown (`YOU SURFACED n BUBBLES`, or the Pets Tank's
  `YOU FED THE PETS n SNACKS`); ENTER returns to the menu.
- Teleport arrival: each teleport plays the descent cutscene — the tank name rises
  through streaking bubbles with its tagline (`STINGRAY TANK — THE MORAY EELS ARE WATCHING`,
  `DEEP SEA TANK — THE LURES ARE LIGHTS`, `ARCTIC TANK — THE SEALS ARE WATCHING`,
  `KELP FOREST TANK — THE OCTOPUS IS WATCHING`, `JELLY TANK — TANGLE THE MINNOWS — STUN
  THE TURTLE`, `NAUTILUS TANK — DODGE THE BONES — FEED THE SHARK`, or
  `FRESHWATER TANK — OUTRUN THE CATFISH`) — and ENTER skips it.
- Co-op dives show a two-color control legend under the score (`P1 — WASD` in bubble
  blue, `P2 — ARROWS` in gold).
- Game over panel: score, best, and a `LONGEST RUN` line.
- Feedback: particle bursts, red hit flash, screen shake, invulnerable blinking, and the
  elastic scale-in on the game over panel.

## 8. Art and Audio Direction

Palette:

| Token      | Value                     | Use                              |
| ---------- | ------------------------- | -------------------------------- |
| abyss      | `#04101d`                 | deep water, page background      |
| deep       | `#0a2740`                 | upper water gradient             |
| mid        | `#10456b`                 | water accent                     |
| ray        | `rgba(191, 233, 255, .06)`| light shafts                     |
| bubble     | `#cfefff`                 | bubbles, UI glow                 |
| foam       | `#8fd0ef`                 | secondary text                   |
| text       | `#eaf6ff`                 | primary text                     |
| textDim    | `rgba(234, 246, 255, .65)`| muted text                       |
| accent     | `#ffd166`                 | time bar, selections, highlights |
| danger     | `#ff6b81`                 | jellyfish hits, low time         |
| shark      | `#6f8fa6`                 | shark body                       |
| sharkFin   | `#54748b`                 | fins and tail                    |
| sharkBelly | `#d9e8f0`                 | shark belly                      |
| jelly      | `#ff8fa3`                 | jellyfish                        |
| sand       | `#c4af87`                 | Stingray Tank floor              |
| sandDark   | `#b09a72`                 | sand shading and burrow mounds   |
| rock       | `#6d7178`                 | archway rock, reef boulders      |
| rockDark   | `#565a61`                 | rock texture and shading         |
| stingray   | `#8b8272`                 | stingray body                    |
| eel        | `#5d7a52`                 | zip eel bodies (Nautilus Tank)  |
| eelDark    | `#3f5a37`                 | zip eel outline and fins        |
| eelBelly   | `#c7d6a4`                 | zip eel dorsal ridge            |
| shrimp     | `#e26052`                 | red shrimp                       |
| squid      | `#d29aa6`                 | squid body                       |
| angler     | `#454e5b`                 | anglerfish body                  |
| lure       | `#baf7d8`                 | anglerfish glowing lure          |
| crab       | `#d96448`                 | crab shell and claws             |
| arcticshrimp | `#9aa0a6`               | grey arctic shrimp               |
| seal       | `#93a3b1`                 | seal body                        |
| sardine    | `#c9d8e2`                 | sardine bodies                   |
| ice        | `#dcecf5`                 | ice chunk                        |
| iceDark    | `#b3d0e0`                 | ice shading and cracks           |
| plankton   | `#cdeec2`                 | glowing plankton                 |
| turtle     | `#5d8f6a`                 | turtle shell                     |
| turtleDark | `#3f6b4d`                 | shell plates, flippers, head     |
| minnow     | `#d6bd8a`                 | minnow bodies                    |
| rayFresh   | `#6b4a34`                 | freshwater stingray body         |
| raySpot    | `#e8c95a`                 | freshwater ray spots             |
| catfish    | `#7a6a58`                 | catfish body                     |
| catfishDark| `#5f5244`                 | catfish fins, mottling, barbels  |
| log        | `#7d5c3f`                 | drifting logs                    |
| weed       | `#4f7a3a`                 | freshwater plants                |
| weedDark   | `#3a5c2a`                 | plant roots and shadows          |
| electric   | `#8a9a4f`                 | electric eel bodies              |
| urchin     | `#4b2e59`                 | sea-urchin balls                 |
| urchinSpike | `#6d4884`                | urchin spikes and rims           |
| octopus    | `#a8567a`                 | octopus mantle and arms          |
| octopusDark| `#7c3d58`                 | octopus shading and spots        |
| octopusAlert | `#e2758f`               | octopus lunge flush              |
| kelpLeaf   | `#3f7a4a`                 | kelp blades                      |
| kelpLeafDark | `#2c5a37`               | kelp stems                       |
| kelpFloor  | `#22382a`                 | kelp forest seabed               |
| bone       | `#e8e2d0`                 | whale skeleton bones             |
| boneDark   | `#bdb49b`                 | bone shading and sockets         |
| nautilusShell | `#d9b28c`              | nautilus shell                   |
| nautilusShellDark | `#9c6b4d`          | shell spiral and outline         |
| nautilusSkin | `#c98d6b`                | nautilus head and tentacles      |
| puffer     | `#e0c56a`                 | pufferfish bodies                |
| pufferSpike | `#9c8340`                | pufferfish spikes and rims       |

- All art is procedural canvas drawing; no image files ship in the artifact.
- Backdrop: vertical gradient, three swaying light shafts, vignette. The menu adds
  ambient rising bubbles and a shark gliding across the tank. The Deep Sea Tank uses a
  darker water palette (`DEEPSEA_PALETTE`: `#07202f` → `#010406`); the Arctic Tank uses
  a pale icy palette (`ARCTIC_PALETTE`: `#10394f` → `#061a26`); the Jelly Tank uses an
  indigo palette (`JELLY_PALETTE`: `#1b2447` → `#0a0d1f`); the Freshwater Tank uses a
  murky green palette (`FRESHWATER_PALETTE`: `#33513a` → `#16251c`); the Nautilus Tank
  uses a cold trench palette (`NAUTILUS_PALETTE`: `#123c4a` → `#04181f`); the Kelp
  Forest uses a mossy green palette (`KELP_PALETTE`: `#1d4230` → `#0a1d14`); the Pets
  Tank uses a soft teal palette (`PETS_PALETTE`: `#2f6f7a` → `#123a40`). The reef tank
  adds five-tone corals (`CORAL_PALETTE`: `#e8834f` / `#d95f8a` / `#a06fd0` / `#4fb3a5` /
  `#e8b04f`), seven-tone cosmetic fish schools (`COLORSCHOOL_PALETTE`: `#ffd166` /
  `#ff8fa3` / `#7bdff2` / `#c1a3ff` / `#9be564` / `#ffb26b` / `#f4e6c4`), and the five
  Stingray Tank moray eel palettes (`EEL_VARIANTS`: brown, olive, spotted yellow, sage grey,
  blue-eyed grey).
- Audio is synthesized WebAudio only. Master volume (default 80%, with a loud 0.9 base
  gain) and the SFX switch
  live in SETTINGS: SFX off mutes every cue, and the volume slider scales the whole
  bus; both are re-applied on startup from the saved settings.
- Music: every tank plays a looping synthesized theme — reef: a bright C-major saunter
  at 104 BPM; stingray: a warm D-minor sway at 112 BPM; deep sea: a sparse C-minor drone
  at 90 BPM (no hats); arctic: a glassy F-major shimmer at 120 BPM; jelly: the A-minor
  turtle pulse at 140 BPM; freshwater: the D-minor catfish drive at 150 BPM; kelp: a
  deep G-major groove at 108 BPM; pets: a bouncy C-major play theme at 128 BPM;
  nautilus: an E-minor descent at 96 BPM (no hats); the labyrinth: a menacing
  D-minor tritone chase at 138 BPM that layers tritone stabs over a chromatic descending
  bass; and the mysteriously quiet lab: a slow **horror D-tritone drone at 64 BPM**, sparse
  low clusters pulsing a tritone and a minor second under isolated high stabs — sequenced in eighth notes through
  the same bus. The intro splash and the whole menu family (menu, tank select, settings,
  shop, minigames, tag, dodgeball, and the track player) share a cozy A-minor **MENU
  lullaby at 92 BPM** that carries across screens and hands off to the tank theme the
  moment a dive starts; the labyrinth and the quiet lab swap it for their own themes and
  restore whatever was held when they are left. Themes pause with gameplay, follow the volume and SFX settings,
  and the EMPTY TANK test mode stays silent. The TRACK PLAYER (SETTINGS) lists all twelve —
  MENU TRACK, REEF TRACK, STINGRAY TRACK, DEEP SEA TRACK, ARCTIC TRACK, KELP TRACK,
  PETS TRACK, JELLY TRACK, FRESHWATER TRACK, NAUTILUS TRACK, LABYRINTH TRACK, and QUIET TRACK — and plays or stops any
  of them on demand, showing the theme's mood and BPM plus a live equalizer while it
  plays. A theme started there is **held**:
  it keeps playing as you leave the player and roam the menus and settings, and only
  ends when you stop it in the player or start a dive, which takes over with that tank's
  own theme.

The **TRACK BUILDER** (a row in the track player) is a small four-track sequencer with
**DRUMS / BASS / SYNTH / PIANO tabs** above a **piano-roll surface of horizontal lines**
(one line per note or drum, no grid). The **DRUMS** tab has **HAT / CLAP / SNARE / KICK**
lines (the snare is a two-layer noise-crack-plus-body hit), **BASS** has six, and the
**SYNTH** has **twenty-eight** notes spanning two-and-a-bit octaves below C4. Clicking a line places or removes a **tone block**
(higher lines are higher notes, and blocks can be stacked into chords); **left-click, hold,
and drag right stretches a block longer** (a tap on an existing block removes it). Blocks
placed on the **other tracks show through as colored outlines** at the same step and height,
so you can line the parts up. The
**arrow keys slide the script side to side**, with a sweeping playhead while **PLAY** loops
it. Each
track holds its own blocks, **CLEAR** empties the current one, tempo is adjustable
(60–200 BPM), and the whole song saves to `TRACK_BUILDER_KEY`. Clearing a track banks it,
so the **UNDO TRACK** button (or **Z**) restores the **most recently deleted track**. **L+ / L- stretch the script
longer or shorter** (8–128 steps), so you can build a longer song. The saved song is a
**playable track in the TRACK PLAYER**: the **MY TRACK** row plays or stops it (through the
shared `MusicPlayer`), and **EDIT MY TRACK** reopens the builder. The menu music **goes
silent** while the builder is open (restored when you leave) so you can hear only your own
loop.

| Cue        | Shape                                                              |
| ---------- | ------------------------------------------------------------------ |
| UI confirm | Sine 300 → 620 Hz, 0.14–0.16 s (menu choices, pause actions, game over) |
| UI back    | Sine 520 → 320 Hz, 0.1 s (closing HOW TO PLAY)                     |
| UI navigate| Sine 640 Hz, 0.05 s (selection changes)                            |
| Pause      | Sine 300 Hz pause / 560 Hz resume, 0.08 s                          |
| Bubble pop | Triangle 480 → 900 Hz, 0.11 s                                      |
| Golden pop | Triangle 620 → 980 Hz + 980 → 1240 Hz, 0.12 / 0.14 s               |
| Angelfish  | Triangle 740 → 1180 Hz, 0.18 s                                     |
| Jelly hit  | Sawtooth 160 → 70 Hz, 0.3 s                                        |
| Low time   | Square 720 Hz tick, 0.06 s, at ≤ 5 s remaining                     |
| Burrow     | Sine 220 → 90 Hz, 0.25 s                                           |
| Surface    | Sine 120 → 380 Hz, 0.2 s                                           |
| Squid hide | Sine 320 → 140 Hz, 0.22 s                                          |
| Squid exit | Sine 140 → 420 Hz, 0.18 s                                          |
| Moray hit  | Sawtooth 120 → 60 Hz, 0.4 s                                        |
| Angler hit | Sawtooth 100 → 50 Hz, 0.45 s                                       |
| Seal hit   | Sawtooth 140 → 60 Hz, 0.4 s                                        |
| Turtle hit | Sawtooth 90 → 50 Hz, 0.35 s                                        |
| Tangle     | Triangle 520 → 880 Hz, 0.12 s                                      |
| Stun       | Triangle 880 → 1320 Hz + 1320 → 1760 Hz, 0.15 / 0.2 s              |
| Log thud   | Sine 120 → 60 Hz, 0.2 s                                            |
| Rock crash | Sawtooth 80 → 40 Hz, 0.4 s                                         |
| Plant tangle | Triangle 200 → 120 Hz, 0.25 s                                    |
| Piranha bite | Sawtooth 200 → 90 Hz, 0.25 s                                     |
| Catfish stun | Triangle 660 → 990 Hz + 990 → 1320 Hz, 0.15 / 0.2 s              |
| Catfish bite | Sawtooth 70 → 35 Hz, 0.5 s                                       |
| Shark bite | Sawtooth 70 → 35 Hz, 0.5 s                                        |
| Skeleton crash | Sawtooth 90 → 45 Hz, 0.4 s                                    |
| Zip eel zap | Sawtooth 240 → 90 Hz, 0.22 s                                   |
| Squid intercept | Triangle 200 → 110 Hz, 0.25 s                               |
| Squid fed  | Triangle 420 → 180 Hz, 0.3 s                                      |
| Electric shock | Sawtooth 300 → 80 Hz, 0.3 s                                    |
| Purchase   | Triangle 520 → 880 Hz + 880 → 1320 Hz, 0.14 / 0.2 s (shop buys, equip) |
| Denied     | Sawtooth 180 → 90 Hz, 0.2 s (not enough sea coins)                 |
| Dawn       | Triangle arpeggio 392 / 523 / 659 / 784 Hz                         |
| Tank music | Looping triangle bass + square lead (+ hats), 90–150 BPM       |
| Miniboss   | Triangle arpeggio 523 / 659 / 784 / 1047 Hz                        |
| Teleport   | Triangle 200 → 1200 Hz, 0.5 s                                      |
| Game over  | Triangle arpeggio 392 / 523 / 659 Hz                               |

**Seasonal modes** (mutually exclusive SETTINGS switches — CHRISTMAS, HALLOWEEN, NEW YEAR)
reseason the world for the holidays:

- **Music** — every looping theme is transparently replaced by a themed score, and the
  **top-right corner names the song that is playing**:
  - **CHRISTMAS** carols (public domain): Jingle Bells on the menu, with Deck the Halls,
    Silent Night, We Wish You a Merry Christmas, Joy to the World, and Angels We Have Heard
    on High through the tanks. (Twinkle Twinkle Little Star is deliberately not used.)
  - **HALLOWEEN** originals: Haunted Drift on the menu, with Witches Waltz, Midnight Hunt,
    and Graveyard Bells through the tanks.
  - **NEW YEAR**: Auld Lang Syne on the menu, with Firework Finale and Countdown Party
    through the tanks.
  - Toggling a season swaps the track already playing immediately (no track-player detour).
- **Menu ambient** — the rising bubbles are replaced by themed falling particles: slow
  **snowflakes** (Christmas), drifting **autumn leaves** (Halloween), or **confetti**
  (New Year).
- **Enemy hats** — every enemy and boss wears a little seasonal hat (a santa hat, a witch
  hat, or a party hat); players, collectibles, and scenery do not. The morays' hats ride
  their heads and fade into the holes as they retreat.
- **Free cosmetics** — Christmas: **SANTA HAT**, **REINDEER ANTLERS**, **CARROT NOSE**, and
  the **SNOWFISH** buddy. Halloween: **WITCH HAT**, **PUMPKIN HEAD**, and the **GHOST FISH**
  buddy. New Year: **NEW YEAR GLASSES** and the **FIREWORK FISH** buddy.
- **Theatre trailers** — **MERRY CHRISTMAS**, **HAPPY HALLOWEEN**, and **HAPPY NEW YEAR**,
  each a wholesome holiday greeting from the tank.

**8-bit mode** (a SETTINGS switch) turns the whole game retro:

- **Pixelated rendering** — the game is drawn to a tiny **256×144** buffer and blown up with
  nearest-neighbour scaling (`imageSmoothingEnabled = false`), so text, creatures, and UI are
  chunky blocks like an old console. Text switches to a crisp **monospace pixel font** (glow
  blur is disabled), and the final image gets **CRT scanlines**.
- **Chiptune audio** — every tone becomes a warm **square-wave pulse** with a soft chiptune
  envelope, the music's hats become gentle **noise percussion**, and the master is lightly
  band-limited (low-pass) and softly **bit-crushed** — retro character without the harsh
  buzz; the themes stay the same but come out as chiptunes.

**Meme mode** (a SETTINGS switch) is a purely cosmetic, all-original layer of internet-style
silliness — no third-party memes, images, or characters are used. It draws **comic pop-up words**
(original onomatopoeia like BONK, BLORP, SPLOOSH, CHOMP, ZOOP) that pop, rotate and radiate
speed lines at a new spot every ~1.7 s, plus a rotating **goofy caption bar** along the bottom
(CERTIFIED REEF MOMENT, SHARK.EXE IS VIBING, SIR THIS IS A KELP FOREST, and similar original
lines) and a small MEME MODE badge. It also renames every fish in the game to **FEH** everywhere a
name is printed (the SEA FACTS board, the LORE codex, and the SHOP's creature shelf), keeping the real
names in the data. It overlays every screen — menu, dives, minigames — and works in 8-bit mode and 3D
mode too. It changes no gameplay.

**Mobilite mode** (a SETTINGS switch) is an on-screen-controls / accessibility mode that works
alongside any seasonal mode. It draws large **W / A / S / D**, **SPACE**, **E** and **ESC**
buttons you can press or tap, and feeds them into the game as if those keys were held. In
**REEF RUSH** the W/A/S/D buttons disappear, leaving the **SPACE** bar (plus ESC); the **E**
button appears for **WRAP THE PRESENTS**, **SANTA'S NET** and **JACK-O'-LANTERN HUNT**; for text entry — **FINN's AI CHAT** and the **TAG** name screen — the pad becomes a **full on-screen keyboard** with DEL, SPACE, ENTER and ESC. Because the on-screen pad replaces
a keyboard, Mobilite mode **forces off 3D mode, First Person mode and 8-bit mode** (and blocks
toggling them back on), and it **hides the REEF RUSH course builder** from the minigames menu.

## 9. Test Modes

`EMPTY TANK` (tank select) starts a dive with spawning disabled and a 10 second clock. It
exists so the full navigation shell — HUD, pause menu, game over — can be exercised
while the game itself is a stub; the HUD shows an `EMPTY TANK — UI TEST` badge. It still
ends in game over, PLAY AGAIN keeps the mode, and it never writes score or stats.

## 10. Shop, Sea Coins, and Minigames

Sea coins are the soft currency, earned by completing dives — never in EMPTY TANK or in
competitions. A completed dive banks `5 + 2 × score + 1 × elapsed seconds`, multiplied
by the difficulty (EASY ×1, NORMAL ×1.5, HARD ×2.5, APOCALYPTIC WIPEOUT ×4, FRANTIC FRENZY ×8) and by the
equipped color's payout bonus (below). The bank persists under `sharkquarium.coins`; new
players start with a 500-coin welcome bank (`COINS.starting`), the game over panel shows
the payout, and the menu shows the balance.

The SHOP (always on the menu) persists under `sharkquarium.shop` as
`{ owned, skin, skin2, passes, accessories, trails, companions, auras, head, head2, back, back2, trail, trail2, companion, companion2, aura, aura2 }`
(a legacy single `accessory` equips into its slot on first load):

- PLAYER — the wardrobe is per diver. The PLAYER row switches between P1 and P2, and
  every COLOR, HEAD, BODY, TRAIL, DIVE BUDDIES, and AURA pick afterward applies to the
  active player only — one diver can wear SUNSET ORANGE while the other wears RED.
  Purchases stay shared: one unlock dresses both. The second set lives in the `*2` keys,
  defaults to matching P1 on old saves, and follows P2 into every co-op dive, race,
  dodgeball match, and labyrinth run (solo dives always use the P1 set).
- COLOR — thirty-six character colors. NATURAL is free; the accessory-priced PINK 60,
  RED 90, GRAY 120, and SUNSET ORANGE 150 open the catalog; then LAGOON 200, CORAL 450,
  MIDNIGHT 900, GOLD 1400; the pass-exclusive MONSOON and EMBER arrive with PLAYPASS 2;
  and the rare SHADOW, RAINBOW and CHAOS sit at 2500 each. A purchase
  deducts the coins and equips immediately; owned colors re-equip for free.
- CREATURE — browses all ten playable creatures (shark, stingray, squid, arctic
  shrimp, kelp crab, jellyfish, nautilus, cuttlefish, dolphin, sea turtle) in the preview panel, each rendered
  live in the selected color.
- HEAD and BODY trinkets are two independent slots — a hat and a back item combine.
  Every trinket belongs to one slot (NONE is free in both). Coin trinkets: HEAD — PARTY
  CONE 60, SUNGLASSES 70, TOP HAT 80, EYE PATCH 90, SNORKEL & MASK 110, DEVIL HORNS 120,
  CROWN 150, STINGRAY HAT 160, CUTTLEFISH HAT 170; BODY — BOW TIE 50, SHELL ARMOR 120, EEL SCARF 140,
  **RIP CORD 160** (a starter-cord handle dangling on a verlet-physics rope that lags and swings
  with your motion), ANGEL WINGS 220 — plus
  the pass-exclusive PIRATE HAT, PROPELLER CAP, and the PLAYPASS 5 cosmetics: the
  hue-cycling **NEON JACKET** and **twelve ragdoll plushies** (shark, stingray, squid,
  shrimp, crab, jelly, nautilus, moray, goldfish, baby shark, ghost jelly, cuttlefish) that ride on
  the creature's back and let their limbs, tails, and tentacles flop: each appendage is
  a springy chain that trails opposite the swimmer's motion, stretches out at speed, and
  sways when idle. Left/Right browses the slot's own catalog; Enter buys and wears the
  trinket, or wears an owned one for free (NONE takes it off). Looks: a black top
  hat with a red band, a striped pink party cone with a gold pompom, dark sunglasses
  with a white outline and glints, a red bow tie, a scalloped cream shell breastplate,
  a gold crown, a dark back-worn jacket with RGB neon collar/zip/hem glow, tailored per
  creature to hug every body — shark, stingray, squid, shrimp, crab, jelly, nautilus, cuttlefish —
  while leaving its eyes clear, a leather eye patch
  with a strap, a snorkel mask with a tinted lens and an orange tube, red curved devil
  horns, a coiled moray eel scarf with a yellow eye, feathered wings that flap harder
  with speed, a perching stingray hat with spots, button eyes, and a swaying tail plume, a perching
  red cuttlefish hat with a blue mantle fin, dark stripes, and a forward tentacle triangle,
  and twelve stitched button-eyed plushies with dark fabric outlines.
  The cuttlefish is also the newest official shop creature in the CREATURE browser. The **CHAOS STINGRAY
  HAT** 340 and **CHAOS JACKET** 340 are red-glow chaos redraws of the STINGRAY HAT and
  NEON JACKET, edged in crackling red lightning like the CHAOS color.
  Trinkets ride on the creature in every tank, on the menu shark, and in the shop
  preview; old saves with a single `accessory` migrate into their slot automatically.
- **COSTUMES** — a third equip slot turns a diver into a dish: **SHARK FIN DISH** 130 (a
  white plate holding a gray fin with a sauce drizzle and green onion), **SAMBAL
  STINGRAY** 150 (a banana-leaf plate with a sambal-coated ray and a lime wedge),
  **GRILLED SQUID** 120 (a char-striped squid threaded on a skewer with waving
  tentacles), **PRAWN CRACKERS** 100 (a pink bag of speckled crackers), and **CHAIN-FIN** 180
  (the chainsaw-snout fish look — a **rounded toothed tip** on its blade with a **sliding, running chain**, top and rear
  handles, fanged mouth, and a glowing vent eye). The costume is
  drawn over the whole creature in every tank, on the menu shark, the cutscenes, and the
  shop preview; Left/Right browses the COSTUMES row and Enter buys and wears the dish, or
  wears an owned one for free (NONE takes it off).
- **EMOTES** — a cheap one-slot collection of little performances, each **15 or fewer sea
  coins**, bought and equipped on the shop's EMOTES row. Equipping one demos it on the shop
  preview, and pressing **V** in any dive plays it on your creature (shark, stingray, squid,
  arcticshrimp, kelpcrab, jellyfish, nautilus, and tag swimmers). **CHAIN-FIN TRANSFORM** (15):
  the creature stays in its normal pose and **reaches a fin/tentacle down to the rip cord on its
  tummy**, gives it an animated **yank**, and the **chain-fin chainsaw visor slides on
  horizontally** with its running chain; after **three seconds** the fin/tentacle reaches down and
  yanks the cord again to **slide the visor back off**. Also **SPIN BARREL ROLL** (10, a spinning
  sparkle ring), **BOOP** (10, a nose boop with a floating heart), **TAIL WIGGLE** (12, a wiggly
  dance with music notes), and **BUBBLE BLOW** (12, a stream of rising bubbles).
- **AI CHAT (CPU)** — a chat screen reached from MINIGAMES where you talk to **FINN**, the CPU
  you dive with. Type with the keyboard (letters/digits/Space, Backspace deletes, Enter sends,
  Esc back); the player's messages sit right in **light-blue bubbles with gray text** and FINN's
  replies sit left in **yellow bubbles with black text**, both in the game font over the navy
  Sharkquarium water. FINN draws on a built-in knowledge base covering controls, every tank, every minigame (including Reef Rush and the seasonal games), the shop and emotes, difficulty, settings, coins, and lore, but he answers **freely in his own words** — no canned replies: he **composes** each answer with a randomized voice (openers, asides and sign-offs), and when he has no file on a topic he **improvises** a custom answer on the spot (still no external service). He also **remembers your name**, does **arithmetic** ("what is 2 plus 2"), tells **jokes and riddles** (and gives the answer if you give up), reacts to how you feel (sad, bored, stuck), hands out **tips** and **recommendations**, and **follows up** when you say "tell me more" — all while dodging repeated phrasings and staying in sunny FINN voice.
- TRAIL — a separate equip slot for swim wakes, browsed on the TRAIL row with its
  PLAYPASS 7 catalog: **BUBBLE STREAM** (wobbling bubbles), **STARDUST** (twinkling
  gold sparks), **INK PUFF** (dark spreading clouds), **ELECTRIC CRACKLE** (three-layer
  jagged lightning), **RAINBOW RIBBON** (a hue-cycling tapered ribbon) and **CHAOS VOLT
  CRACKLE** (red chaos electricity: the swimmer crackles with red sparks, and the lines you
  leave behind are glowing red lightning that crackle and spark in place, fizzling into
  smaller sparks before they fade, laid down only while you swim — a big spark down the
  middle of the path with smaller sparks scattered unevenly on either side, and the whole
  wake flaring bright with a high-pitched zap whenever the diver takes a hit). Each wake
  samples the swimmer's recent world positions, so it curls through every turn, and
  draws behind the creature in every tank, minigame, the menu, and the shop preview.
- DIVE BUDDIES — an equip slot, browsed on the DIVE BUDDIES row with its PLAYPASS 8
  catalog of **forty-eight floating buddies**: the five favourites (BUBBLE PAL, BABY MORAY,
  LANTERN FISH, TINY JELLY, MINI CRAB), mini versions of every playable creature
  (MINI SHARK, MINI STINGRAY, MINI SQUID, MINI SHRIMP, MINI NAUTILUS — the crab, jelly,
  and moray join via MINI CRAB, TINY JELLY, and BABY MORAY), mini versions of every
  enemy (MINI ANGLER with its glowing lure, MINI SEAL with whiskers, MINI OCTOPUS with
  wavy arms and angry brows, MINI TURTLE with paddling flippers, MINI CHASER with a red
  eye and jagged teeth, MINI ZIP EEL, MINI CATFISH with swaying barbels, MINI VOLT EEL
  with crackling sparks, MINI PIRANHA, and the inflating MINI PUFFER), the deep-sea **MINI STOPLIGHT LOOSEJAW** and **MINI BLACK SWALLOWER**, mini versions of the 21 deep-sea and reef creatures (MINI VAMPIRE SQUID, MINI BARRELEYE, MINI GULPER EEL, MINI VIPERFISH, MINI DUMBO OCTOPUS, MINI FANGTOOTH, MINI TRIPOD FISH, MINI SEA PIG, MINI YETI CRAB, MINI CHIMAERA, MINI COELACANTH, MINI GIANT GROUPER, MINI NAPOLEON WRASSE, MINI NUDIBRANCH, MINI BLUE-RINGED OCTOPUS, MINI EAGLE RAY, MINI WHALE SHARK, MINI BOBBIT WORM, MINI FRILLED SHARK, MINI SPERM WHALE, MINI BOBBIT QUEEN — each drawn through its own codex body in `src/entities/creatures.js`), and the **MINI
  MEGASQUID** — the labyrinth's boss shrunk to buddy size, arms and tentacles waving,
  a periodically blinking glowing yellow eye, and drawn through the same megasquid
  shapes as the cutscene — solid and opaque like the boss. The buddy eases
  along behind the creature, bobbing higher when idle, and follows through every scene
  the diver appears in; the seven buddies that mirror the playable creatures wear their
  exact silhouettes and colors — shark, stingray, squid, shrimp, crab, jelly, and
  nautilus alike — down to the stingray's waving tail, wing curve, spots, and side eyes,
  and the BABY MORAY, MINI ZIP EEL, and MINI VOLT EEL redraw the tank eels through the
  same shared renderers: the moray's jaws, teeth, ridge, and olive palette, the dart
  eel's ribbon body and head fins, and the volt eel's crackling field, fins, and sparks.
  Because they are living pets, the shop asks you to pick a buddy (`ENTER — PICK`,
  `DIVE BUDDY PICKED`) rather than wear one.
- AURA — a separate equip slot for full-body rings, browsed on the AURA row: the
  PLAYPASS 5 **EEL AURA** sends three morays orbiting the diver, and eleven coin auras
  join it — **BUBBLE AURA** 180 (a ring of rising bubbles), **NEON AURA** 200 (glowing
  streaks), **STINGRAY AURA** 220 (three mini stingrays), **TRIDENT AURA** 240 (three
  pronged spears), **KARAMBIT AURA** 260 (three curved claws), **SHARK AURA** 280 (three mini
  sharks), **SWORD AURA** 300 (three blades), **OCTOPUS AURA** 320 (three curling
  suckered arms), **CUTTLEFISH AURA** 320 (three little cuttlefish orbiting with a pulsing
  ring), **SNOWFLAKE AURA** 200 (orbiting six-pointed snow crystals, an icy
  halo, and drifting sparkles) and **CHAOS KARAMBIT** 340 (the KARAMBIT AURA's own curved
  claws, glitching from time to time: a short burst
  where a transparent blue shadow flickers on the diver's left edge and a red one on the
  right, or each edge flickers its own random color, while the blades jitter — mostly the
  glitch is not there at all). Every aura is fully removable and attachable — NONE takes the ring off
  and Enter wears it again for free. The rings keep their own palettes and hue-cycle
  with RAINBOW — except the KARAMBIT AURA, whose short, curved blades and loop follow the
  diver's equipped color (the handle stays black): NATURAL gives a silver blade with a
  gold loop, RED makes both blade and loop pure red, and SHADOW pulses the blade between a
  faintly glowing pure red and pure black — and they show in every tank, minigame, the
  menu, and the shop preview.
- Payout bonus — the equipped color raises dive payouts by `1 + cost / 8000`: the
  accessory-priced colors add +1–2%, LAGOON +3%, CORAL +6%, MIDNIGHT +11%, GOLD +18%,
  and SHADOW, RAINBOW and CHAOS +31%. It stacks on top of the difficulty scale, so bought
  colors pay more even on EASY. The shop shows each color's bonus (`DIVE PAYOUT +n%`).
- SHADOW is near-black with pulsing red fins and a pulsing red aura ring. Its eyes **pulse
  red to white** (and back) in this color — the shrimp, stingray, and nautilus dot eyes
  (via `shadowEyeColor()`/`eyeLight()`) glow red at the low end of the pulse and white at the
  high end so they stay visible against the dark body. The
  EEL AURA trinket adds three dark morays with pulsing red eyes and ridge glow orbiting
  the diver on top of it.
- RAINBOW cycles body, accent, and belly through hues over time and draws rotating
  rainbow aura rings. The EEL AURA trinket adds three hue-cycling morays orbiting the
  diver.
- CHAOS is a pure glowing red all over — body, fins, and belly share one pulsing red, with
  no separate belly shade — while short red lightning bolts flicker around the diver's edge,
  so it glows like the CHAOS VOLT CRACKLE sparks. Its eyes invert (the white part turns
  black and the pupil turns white) and its tail pulses black. The shop's chaos trinkets
  carry the same red crackle: **CHAOS STINGRAY HAT** 340 (a red, glowing redraw of the
  STINGRAY HAT) and **CHAOS JACKET** 340 (a red, glowing redraw of the NEON JACKET).
- Colors recolor the player creature in every tank and the menu shark: body, accent
  (fins/spots/shell), and belly slots map onto each creature's palette.
- PLAYPASSES — every pass costs 1200 sea coins, browsed with `Left`/`Right` and bought
  with `Enter`:
  - PLAYPASS 1 unlocks MINIGAMES on the menu (every race, tag, dodgeball, and labyrinth
    mode).
  - PLAYPASS 2 unlocks a cosmetic bundle: the pass-exclusive MONSOON and EMBER colors
    plus the PIRATE HAT and PROPELLER CAP trinkets. Pass items cannot be bought with
    coins — owning the pass owns them (the shop labels them `INCLUDED WITH PLAYPASS 2`,
    and they equip for free).
  - PLAYPASS 3 unlocks special play: the PETS TANK menu entry and tank-select option.
  - PLAYPASS 4 unlocks ENDLESS DIVE: the gauntlet with no clock and three lives.
  - PLAYPASS 5 unlocks a cosmetics bundle: twelve ragdoll plushies, the per-creature RGB
    NEON JACKET trinket, and the removable EEL AURA trinket (blood-red, hue-cycling with
    RAINBOW). Pass items cannot be bought with coins —
    owning the pass owns them (the shop labels them `INCLUDED WITH PLAYPASS 5`, and they
    equip for free).
  - PLAYPASS 6 unlocks PET PLAY: three rare pets (golden bubble-fish, baby shark, ghost
    jelly) and trained fetching — every snack a pet eats counts twice.
  - PLAYPASS 7 unlocks TRAILS: the six swim wakes browsed on the shop's TRAIL row.
  - PLAYPASS 8 unlocks DIVE BUDDIES: the forty-eight floating buddies browsed on the shop's
    DIVE BUDDIES row, covering the favourites plus mini versions of every playable
    creature (wearing the playable shape and color), every enemy, and the deep-sea codex creatures, plus a mini cuttlefish and the MINI MEGASQUID.
  - PLAYPASS 9 unlocks the AQUARIUM BUILDER: decorate your own tank with decor, pets,
    enemies, and habitats, then dive in as any of the ten playable creatures.
  - PLAYPASS 10 unlocks the CUTTLEFISH PACK: the cuttlefish hat, plush cuttlefish, and
    cuttlefish aura, plus the mini-cuttlefish dive buddy (from pass 8).
  - PLAYPASS 11 unlocks DEEP CORAL: a DEEP CORAL color for every diver. The
    layout is kept between visits and placements are unlimited.

MINIGAMES hosts the unlocked passes. The COMPETITIONS pass unlocks the arcade:

- COMPETITIONS — the bubble race runs for 30 seconds on NORMAL with hazards on, and
  **follows the SETTINGS difficulty**: the clock scales to 45 / 30 / 22.5 / 18 seconds
  and hazard rates and caps use the same difficulty levers as the tanks. Two sharks
  race in the two-player mode (P1 `WASD`, P2 arrows) with
  `P1 WINS` / `P2 WINS` / `IT'S A TIE` on the results panel, or one shark for
  RACE (1P), where beating the **12-bubble solo target** earns the win bonus (the HUD
  counts `BUBBLES: n` against `TARGET: 12`).
- PUFFERFISH DODGEBALL — the arena's only rule is survive: **no timer runs**, each
  player has three lives, and the two-player round ends the instant either player loses
  their third. DODGEBALL SOLO gives one shark the same three lives and endless
  escalation; the match ends when they are out, and **surviving 45 seconds** earns the
  win bonus. Pufferfish speed and spawn rates scale with the difficulty's enemy speed
  and spawn interval — speed is capped at ×2.2 of base so stacked difficulty and
  overtime scaling can never run away — and the endless ramp window compresses on
  APOCALYPTIC WIPEOUT (×0.5). Pufferfish telegraph at a random edge by inflating with a red warning ring,
  then fly across the arena on wobbling lines; a hit costs a life, pops the fish, knocks
  the player back, and grants 1.6 s of blinking invulnerability. The pressure escalates
  endlessly: over a 60 s ramp spawns tighten from every 1.4–2.2 s toward ×0.35 and keep
  shrinking in overtime (`/(1 + overtime × 0.35)`); pufferfish speed rises to ×1.5 at
  full ramp and up to the ×2.2 playability cap; telegraphs shrink from 0.8 s to 0.44 s
  and down to the 0.28 s floor; and past the ramp an increasing share of launches become
  aimed at a player's position (up to 75%) and double volleys (up to 65%). The results
  panel announces `P1 WINS`, `P2 WINS`, or `DOUBLE KO` with the lives left, and offers
  PLAY AGAIN or MINIGAMES.
- TAG — players type their names first (two fields, or one in TAG SOLO), and each field has a
  **COSTUME** picker (`Tab` cycles it) and a **COLOR** picker (`◀`/`▶` cycles a shared palette)
  for their tag fish — original looks like CHAIN-FIN (a fish with a chainsaw snout (rounded, toothed tip) and
  top handle, a rear handle overlapping its own tail fin, fangs, a **running chain** that slides
  along the blade, and a **ragdoll-physics starter ripcord** dangling behind), with an eye vent painted
  in the player's color whose three black slits let a small glowing yellow eye show through,
  DEVIL FISH, FANG
  FISH, CYBER FIN, ANGEL FIN, LANTERN FISH, SPOOK FIN, plus **CRIMSON MANE** (red curved horns
  and a jagged mane), **TOPKNOT** (a black topknot), and **FALLEN ANGEL** (spread wings and a
  halo). Type your name as **FIH** and you get a secret **SACABAMBASPIS** costume — the goofy
  flat oval-bodied Ordovician jawless fish. Then they join five
  randomly named CPU swimmers in a 1760×990 arena shown fully zoomed out (everything on
  one screen); the SETTINGS difficulty scales the whole round's pace uniformly — ×0.5 /
  ×1 / ×1.6 / ×2.4 for players and CPUs alike — so relative speeds stay fair at every
  difficulty, and a CPU that is it is deliberately slow (72% of the round pace), so
  anyone fleeing — player or CPU — can always outswim the tagger.
  The starting tagger is random; the screen flashes `<NAME> IS IT!` whenever the tag
  passes; the tagger hands off by touching anyone. Every tag shoves the newly tagged
  swimmer away from the original tagger (26 px plus a 320 px/s impulse) with a 1.4 s
  grace, so the pair can never get stuck together or ping-pong the tag. CPU swimmers flee whoever is it; when a CPU holds the tag it chases a random
  swimmer — player or CPU, re-rolled every time it takes the tag — instead of
  homing on whoever happens to be closest. After 60
  seconds the swimmer still it loses; the results panel lists every name with its **tags made**
  count and **times it was IT**, names the match's **BEST TAGGER** (most tags made) and
  **BEST RUNNER** (least times IT), records both on a persistent **TAG LEADERBOARD**
  (`LEADERBOARD` on the results, or the MINIGAMES **TAG LEADERBOARD** row), and offers
  PLAY AGAIN (same names and costumes, fresh CPUs) or MINIGAMES.
- **WRAP THE PRESENTS** (Christmas-exclusive) — set in a **flooded cruise-shipwreck lounge**
  (wood panelling, portholes, a bar, velvet armchairs, a rug, a tilted chandelier, and a
  fireplace that holds four **bioluminescent squids instead of fire**). You play as your **own
  shark in its current skin and wardrobe**. **Ten presents** are **hidden in unexpected places**
  around the lounge — tucked inside the fireplace among the squids, behind the armchairs, under
  the table, by the portholes, and in the far corners. They only fade into view very close up
  (far away they are near-invisible glints), and **E** only takes one within a few fin-lengths.
  **WASD** swims, then **hold left-click and sweep the cursor** to wind the paper — a top-right
  **checklist (tick box + present picture, two columns)** ticks off as each is finished, and a
  slow timer bar runs down. Wrap all ten to win.
- **SANTA'S NET** (Christmas-exclusive) — the same **sunken cruise lounge**, where you sleep as
  your **current shark** under a **draped net bag** holding **sixteen gifts** scattered through
  it (not a neat row), watched by a **fast** sweeping camera. The presents are **hidden until you
  peek** (dim shapes show only while your eyes are open). **Hold E** to open your eyes — but the peek meter fills, and while it is **near full
  your eyes close again**; release E and they close too, so you must peek in short bursts.
  **Left-click the wishlist slate** on the rug to study the **four wished shapes**, then
  **left-click matching presents** (eight of them) to sneak them out — but only while the
  camera's red ring is away, or you are caught. The net is full of **near-identical flawed
  decoys** (a star with one short point, a lopsided heart, a skewed triangle) that are refused as
  "not yours".
- **JACK-O'-LANTERN HUNT** (Halloween-exclusive) — the lounge becomes a **dark crypt** (stone
  arches, flickering candles, cobwebs, coffins, drifting bats and fog). As your **own shark**,
  swim with **WASD** and press **E** (or click) near each of **eight jack-o'-lanterns** to light
  it; lit pumpkins cast a warm glow and grin. **Ghost jellies** drift toward you — if one touches
  you it snuffs a lit lantern and shoves you back, so relight it. Light all eight before the
  timer runs out.
- **SPECTRE SWEEP** (Halloween-exclusive) — same crypt, a reaction game: pale **spectres** rise
  from seven graves, hover, and sink back. **Left-click** a spectre to banish it before it
  escapes; an escape costs a **strike**. The occasional **friendly ghostfish** (green glow) will
  cost a strike if clicked. Banish **12** before three strikes or the timer ends.
- **MIDNIGHT FIREWORKS** (New Year-exclusive) — a party deck with bunting, balloons, a countdown
  clock and fireworks in the portholes. **Click** the launcher to fire a rocket, then **click
  again** to burst it inside the **glowing target band**; perfect bursts build a **combo** and
  score. Land **10** bursts before three misses (or the timer) fizzle the party.
- **CONFETTI RUSH** (New Year-exclusive) — an auto-swim dash across the party deck: steer your
  **current shark** up and down (**W/S or Up/Down**) to catch falling **stars** and dodge red
  **party poppers**. Every star and popper now drops down the shark's own lane at a gentler
  fall speed, so the run is won with well-timed vertical dodging rather than a sideways chase
  you cannot make. Collect **25** stars before three hits or the clock runs out; bursts, trail
  speed lines and confetti sell the sprint.
- LABYRINTH — a seven-part shipwreck escape split into 1500 px sections, played by two
  players or LABYRINTH SOLO (1P). Every run opens with a picker: a `PART: n/7` row lets
  you drop straight into any of the seven stretches (it defaults to your saved progress,
  and picking one never overwrites that progress), and `Left`/`Right` cycles the seven
  playable creatures (shark, stingray, squid, shrimp, crab, jelly,
  nautilus) with a live preview. Solo gets one `CREATURE` row; co-op gives P1 and P2
  their own rows and previews, so each diver picks independently. Both picks are saved
  separately under `sharkquarium.labyrinth`, and Enter plays a skippable **arrival
  cutscene** — all eight creatures swim in to the sunken liner as a group, then the
  MEGASQUID rises out of the dark behind the wreck with its glowing yellow eye tracking
  them, and the chase begins. The CUTSCENE THEATRE
  can also replay the arrival on demand, or play a **LABYRINTH TRAILER**: a letterboxed cinematic montage — seven
  scripted shots with hard cuts, camera push-ins, screen flashes, and title cards (`THE
  WRECK AWAITS`, `ONE TANGLE OF TENTACLES`, `RAM THE CRACKED SUPPORTS`, `DUCK THE
  AMBUSHES`, `ARM THE CHECKPOINTS`, `OUTRUN THE TANGLE`, and the `LABYRINTH` title
  card) — that pitches the mode without playing a single part. The nautilus swims
  freely up, down, left, and right here, and the stingray **cannot bury itself in the
  wreck's deck** (there is no sand), so no diver gets a hidden-gear speed quirk. The
  tentacle tangle is also capped at `wallPlayerRatio` (66%) of the slowest diver's swim
  speed on top of the per-part cap, so no creature can be outrun by it on any part or
  difficulty, and cracked supports give way to a 190 px/s ram (well under every diver's
  top speed) with a flashing `RAM IT!` hint when a diver comes close — the collapse
  restarts the tentacle tangle at the start of the part, never forward and just as far
  on APOCALYPTIC WIPEOUT as on EASY, and tears the ceiling loose above the tangle: the
  closest hanging ceiling stub rips off the course and tumbles down over the frozen tangle
  (opening the gap it braced) — still painted black at the collapse site as it recedes to
  the part start — and bursts into dust, splinters, and red sucker sparks where it lands.
  If no stub is close enough, a rain of stub-sized planks drops in its place. **Grab-chance
  bubbles** float through every part in **clumps of three to five**: a fresh clump is
  seeded ahead of the pack about every three and a half seconds (four clumps at most at
  once), and
  each bubble grabbed grants +1 grab with a `+1 GRAB` popup — there is no ceiling on
  the count, so parts 1
  through 7 always keep a supply of second chances. The chase itself is a little calmer
  now, too: the tangle advances at 100 px/s and its arms wave more slowly. Dying on
  a part
  after the first saves the part reached, so the next visit resumes there; escaping all
  seven clears the save. Escaping a part drops the divers at the entrance of the
  next stretch, and every part escalates: an extra section every three parts, an extra
  grabbing arm every four, the tentacle tangle gaining `partSpeedRamp` per part with its
  speed cap rising `partCeilingRamp`, ambush and ceiling warning windows and cooldowns
  shrinking 3% per part, ceiling chunks falling a little faster, extra cracked mounds
  every three parts, extra wall ambushes every four, and fewer tunnels to hide in (the
  tunnel margin grows `partTunnelMargin` per part) — with fresh grab points at every
  part. A tangle of
  giant red octopus tentacles chases from
  behind, accelerating through the course and scaling with the difficulty's enemy speed
  under a 300 px/s ceiling, with everything it has swallowed fading to pitch black; seven
  suckered arms lunge out of the tangle at anyone ahead of it, their tips curling into a
  hook as they reach. The wreck's wooden gates weave across the corridor, and tall gates
  are bored through with hull tunnels — shadowed plank openings, the same wood grain a
  shade darker than the walls — so a tight passage always has a swim-through
  shortcut.
  Every part opens with a four-second head start: the tangle does not appear or move —
  and cannot grab — while a `TENTACLES IN n` countdown ticks down, so divers get a beat to
  read the wreck before the chase begins.
  The HUD keeps each diver's `P1`/`P2` grab count in the top corners (gold for P1, foam
  for P2), a `PART n/7 — SECTION x/y` line with a course progress bar, and the bottom-right
  **on-screen joystick** — P1 steers with `WASD`, a drag anywhere, or the joystick, and P2
  with the arrow keys.
  Every section starts with a checkpoint mast: touching it lights the lantern, arms the
  respawn, and drives the tentacle wall back 360 px. A wall or tentacle contact costs one
  of a player's **seven grabs**: they are held for 0.9 s, then respawn at their last
  checkpoint with 2 s of invulnerability, and running out of grabs means the tentacles
  drag them under — **that ends the run for everyone**. Escaping every player is what
  opens the next part, and clearing the seventh with nobody caught wins the bonus — which
  plays the **ending cutscene** in two beats: first the wreck collapses around the
  entangled MEGASQUID as all ten creatures (shark, stingray, squid, shrimp, crab, jelly,
  nautilus, cuttlefish, dolphin, sea turtle) race clear with the wreck's planks tumbling; then the scene cuts to a distance
  view where the ten survivors float in the foreground and look back at the liner
  perched on a ledge, and the wreck and the MEGASQUID topple off the rim and sink into the
  dark trench. ENTER skips straight to
  the results. The floor is scarred with
  cracked mounds and the wooden gates hide their own ambushes: come close and the spot
  glows red for half a second before tentacles erupt — a whole bunch spearing straight up
  out of a floor crack in a spray of dust and spinning planks, each tentacle cracking
  through a beat behind the last with its own thwip and thud, holding the rigid lance a
  beat longer, before every tip curls at
  once to grab, or a single arm
  lancing sideways out of the planking — and, deeper in, arms spearing straight DOWN from
  the ceiling planks — the MEGASQUID's own feeding tentacles in the boss's deep red:
  thin rope-width tentacles with their own sucker rows, each ending in a big diamond
  feeding pad studded with
  suckers, longer than
  every other ambush, triggered the moment a diver is
  under the seam no matter how deep they hug the deck, stretching down or diagonally
  toward them and tracking them until they pass out of its reach, holding rigid like a
  spear — a long lance beat — with chunks of wood flying off the breach and only curling
  at the end — grabbing
  anyone it touches. The floor stubs sprout their own hazard: a scatter of tiny moray
  holes in the wood, and a diver who lingers over one gets a moray rearing up to bite —
  the REEF CLEANUP peek/bite/retreat in the stingray tank's brown-to-spotted-yellow moray
  colors — staggering them for a second while the tangle closes in. The ruined ceiling joins in too: stand directly under a creaking beam
  and it glows, sheds dust, then drops a spinning hunk of planking that staggers whoever
  it lands on for a second, leaving them drifting while the tangle closes in. Behind the
  whole wreck a colossal squid
  hangs in the dark in the same deep red as its feeding tentacles — solid, not a ghost —
  its single glowing yellow eye tracking the nearest swimmer and
  blinking now and then. The results panel lists each
  player's fate and offers PLAY AGAIN or MINIGAMES.

The arcade games (tickets in the payouts note below):

- PUFFER BALL — puffer volleyball: bump the spiked seed through the tiny slot in the far
  goal wall, first to three. Both goals are walled pockets with front frames — only the
  glowing slot scores — and the CPU chaser steers smoothly and re-angles its approach
  when the ball is pinned in a corner or jammed between both players, backing off and
  circling to a fresh push angle.
- SCHOOL ROUNDUP — herd three fleeing sardine schools into the left net in 45 seconds
  while drifting jellyfish sting any diver that brushes them.
- JELLY ASCENT — pulse a moon jelly up a scrolling shaft, threading 22 ring gaps and
  riding updrafts; three sinks and the climb is over.
- STEALTH DIVE — sneak a shrimp (solo) or a shrimp and a kelp crab (co-op) past three
  patrolling seals with vision cones, using rock cover and checkpoint respawns; three
  spot-outs and the dive is caught.
- REEF CLEANUP — nudge floating wreckage into the left recycle net while three moray
  holes (the stingray tank's brown, olive, and spotted-yellow morays) smoothly peek
  their long bodies out, bite, and retreat from the floor; there is **no clock at all**
  — the HUD counts `RECYCLED n/8` and the round ends when the target is recycled.
- DRESS UP BATTLE (2P) — both divers first dress in an in-game replica of the SHOP
  (COLOR, CREATURE, HEAD, BODY, TRAIL, DIVE BUDDIES, AURA, COSTUMES, PLAYER; no playpasses) and then
  brawl, using their cosmetics as weapons. The dresser is private — it never changes the
  main shop avatar or spends coins, and only the battle fighters wear the choices. **J / 1** lunges (with a **CHAIN-FIN** costume
  it becomes a heavier saw-lunge) and **K / 2** deploys the equipped aura for 5 seconds.
  Weapon auras shoot — trident and sword fire straight shots then cool down, while the
  karambits (normal and CHAOS) are thrown one at a time and boomerang back on their loop,
  so they need no cooldown. Living auras (octopus, stingray, shark, eel) unleash an
  attack creature — drawn in the matching octopus, stingray, shark, or eel model with its
  natural colors, flipping to face the way it swims — that chases and chips the foe (it can be killed) and upgrades the owner's lunge to an
  unstoppable dive. **DIVE BUDDIES attack too**: each fighter's equipped buddy (any of the
  forty-eight buddies, the favourite or a hatched hybrid, in its own model) joins the fight,
  chases and orbits the opponent, periodically **lunges in** and bites for 3 damage, and can be
  knocked down for a couple of seconds by the opponent's projectiles or lunge before it rejoins.
  Power auras do power damage — NEON kills aura creatures
  outright and blinds the foe, SNOWFLAKE freezes the foe's tail (slowing them), and
  BUBBLE knocks them back. Food costumes (SHARK FIN DISH, SAMBAL STINGRAY, GRILLED SQUID,
  PRAWN CRACKERS) auto-heal their eater when health is low, and a trail stuns a foe on a
  fast contact. Drop the other diver to zero HP to win.
- TRENCH DIVE — a 60-second descent through scrolling ice barriers, gold pearls, pushing
  currents, and bands of black water; three crunches and the trench keeps you. Each ice
  wall's gap is placed within a diver's reach of the last one (`maxGapShift`), so the run
  is always threadable — hard, but never a wall you cannot cross.
- TRENCH EXPLORE — a **timeless** buoyancy dive: `SPACE` kicks you up while you sink under
  your own weight, so you hover, rise, and drop through a vertical trench to gather **sea
  coin bubbles**. A **fishing boat and net** sit on the surface; the winch rattles, the net
  **drops**, and you have to sink beneath its reach until it retracts. Grab every bubble to
  clear a trench and move on — each trench reaches **deeper** with a faster net. Clear all
  four and the **MEGASQUID rises from the last trench**, tentacles tangled in a shipwreck,
  and **tears the wreck apart**; the finale is a **thrilling boss chase**: the dive
  becomes a **rightward run** with **fishing nets hanging from the surface** to swim under,
  while you **round the drifting fish schools into a net to bait it**. The baited net **lures
  the megasquid in**, and the net **deals damage** — each hit stuns it while its **health
  bar** drains (it rages as it drops and lunges harder). Deplete its health to zero to **drive
  it off and escape**. No clock at all; the run ends when a net or the squid takes you, or when you
  surface. The trench is alive with **cosmetics** — **morays** cruising past, swaying
  **seaweed**, **crabs** scuttling the floor that bolt away when you near them, and
  **octopus** and **squid** (each with a pair of eyes) that jet around the trench **hunting the small shrimps** that dart through it. A whole **rainbow of stingrays** drifts it —
  spotted (dark yellow, bright blue spots, orange-ringed dark blue tail), plain gray, tiger,
  blue, green, violet, crimson, red, sunset, mint, gold, silver, pink, cyan, copper, and night,
  plus tiny translucent **baby rays** with one big spot (pink, blue, green, yellow, or
  purple). Chase any ray toward the descending net and it is **scooped up**, unlocking that
  ray's **free color skin** in the shop — no coins needed (twenty ray skins in all). The
  **crabs** scuttling the floor **naturally keep their distance** from the diver (drifting
  and speeding away), and **burrow under the sand when cornered** at the trench edge
  (sinking out of sight) before **resurfacing once the diver swims far enough**. The floor is **solid**
  and the coin bubbles have roomy hitboxes.

- REEF RUSH — an **original rhythm-runner** through a neon reef (not a Geometry Dash clone:
  its own name, art, music, and courses). The reef auto-scrolls and the fish auto-runs; **one
  left-click (or Space) jumps**. Its hazards and pickups are all original sea pieces, laid out
  on the beat of its own driving theme: **SHELL** (a proper **cone shell** — a pointed spire with whorl bands and a flared aperture lip, with a dark oval hole at its base out of which a little **hermit crab** pokes its head, snaps a claw a couple of times and ducks back in every so often) and low **SEAWEED** are ground spikes (with
  matching **CEILING SHELL** and **CEILING WEED** hanging down from the roof), **ROCK** is a
  floor block you land on and **CEILING ROCK** is a matching block that hangs from the roof
  (both stack), **PEARL** is a collectible, the **PRESSURE BUBBLE** is an air pickup — click
  while touching one for a free jump-boost even in mid-water (it has a generous hitbox) — and
  it comes in **colour variants**: **RED** launches you **higher** (`jump × 1.7`), **PINK** gives
  only a **weak bounce** (`jump × 0.55`), and **BLACK** slams you **straight to the ground** (to
  the **ceiling** when you are upside down), and
  the **GRAVITY BUBBLE** is an air pickup that **turns gravity upside-down whatever mode you
  are in** (click while touching it to reverse which way you fall, and another one sends you back
  down instead) — a **GREEN GRAVITY BUBBLE** is a gravity bubble too, **curving** you into the
  switch instead of flipping instantly, and **clicking it while upside down switches you back to
  normal gravity** — the **GRAVITY BUBBLE PAD** / **CEILING GRAVITY
  BUBBLE PAD** flip gravity on **mere touch** (and stay flipped until you touch another), the
  **THRUST BUBBLE PAD** / **CEILING THRUST BUBBLE PAD** are the rhythm-runner's jump pads
  (touching one fires an automatic extra jump away from the surface it's mounted on, no click
  needed) and also come in **RED** (launches **higher**, `jump × 1.75`) and **PINK** (**weak
  bounce**, `jump × 0.6`) — there is no green or black pad — the **BOBBIT WORM** is a ground
  **obstacle** (lethal on contact) the player can choose the **height it emerges** from the
  seabed: it is   **three rocks wide**, with a **wide segmented body of overlapping trapezoids alternating brown
  and beige** (no outline) and a **flat oval head** — **beige with big black flecks and a thick white outline** — carrying a **black crescent-shaped fang on each side** (no outline), curved **inward**
  with **serration along the inward curve**, plus **three long, thin beige pointy antennae with brown stripes** on top, and a shifting **rainbow shine** across its body and head —   the fangs **chomp** — folding completely **inward** to shut the mouth, then swinging wide open and snapping fully shut on a staggered 1.8 s cycle — the **FLOATING LEDGE** is a standable platform you can hang at any height from
  just above the floor to just under the roof, and the **SLOPE UP** / **SLOPE DOWN** ramps
  carry the swimmer smoothly uphill or downhill. **PORTAL** pieces transform you into one
  of eight swimmer **modes** — a plain **FISH** portal turns you back into the normal fish —
  with their own movement — **STINGRAY** (a free-flying swimmer: hold to fly **up**, release to
  **swim down** — it no longer sinks under gravity but eases into each direction), **DART
  EEL** (the Nautilus Tank's zip-eel head on a body that trails behind along the path it has
  swum, rendered with the moray eel's own trail; hold to climb, tap for a small zig, and it
  dives back down on its own — but a **rock or ceiling rock is fatal**), **CRAB** (each click flips
  gravity, snapping it to the nearest landable surface — floor, ceiling, rock, or floating ledge —
  so it can hop between ledges; it also **falls under gravity** and **tucks its legs** while
  airborne),
  **URCHIN** (like the crab but it drifts up instead of snapping, and it can only flip gravity
  while touching a surface), **JELLY** (tap to hop; holding
  does nothing and it sinks back, so spam the click to hover; a **ceiling rock is safe to touch** —
  it rests under it instead of dying), **NAUTILUS** (a **swing**: each click
  **turns its glide down**, the next click turns it **up**, holding a **constant, non-changing pace**
  while going up or down (no speed surges) — a click also gives a brief boost to how quickly it eases
  into the new direction (slightly click-sensitive, still a smooth curve) — it stays **floaty**
  (`waveEase` 2.8, `drift` 420), and a **gravity portal flips its direction** so it glides the opposite
  way and jets the other way; it **rests**
  on the floor/ceiling and a **ceiling rock's underside**, and **lands on a floating ledge's top or
  bottom face** — but **the ends of a ledge**, the **side of any rock**, and shells/weeds are
  **fatal**; it puffs a water-and-bubble jet from its funnel, slanted up before a drop and
  slanted down before a rise), and
  **MANTIS SHRIMP** (a **teal oval** **jumper** — no robot, it just leaps as high as one —
  with a **segmented teal tail** ending in a **fan tail**, **red crab-mode legs**, **arms with ovular red dactyl clubs** (bobbing like
  the crab form's arms), **red swimmerets** (arctic-shrimp-style paddles) **under the tail** that row while you **hold
  the jump** (click or Space), **red teardrop eyestalks**, **bright lime downward-pointing
  teardrop antennal scales** (black spot in the middle, thick red outline) whose **pointed ends
  attach to the body**, and a long **red antenna** on each side **pointing up** (separate from
  the scales): **pressing hops at once**,
  then **holding** adds a brief **swimmeret** boost so the jump goes **higher the longer you hold** —
  a **jump, not flight** (the boost ends and it arcs back down).
  **GRAVITY PORTAL** pieces flip you upside-down and **NORMAL GRAVITY PORTAL** pieces set gravity
  back to normal, regardless of mode.
  The **STINGRAY** mode uses the game's own **spotted-ray model** and skin (drawn smaller) so
  it matches the Stingray Tank, and the HUD shows your current mode, a running **CLICKS**
  counter that tallies every jump/click you have made that run, and an **ATTEMPT** counter
  that numbers each try and bumps on every restart. Reach the distance marker
  to win. Difficulty renames the settings tiers **CALM / CHOPPY / RIPTIDE / MAELSTROM / FRANTIC FRENZY** and
  scales speed, gap spacing, and spike height. Costs 40 sea coins.
- **REEF RUSH — LEVELS** is a **sideways-scrolling** shelf of original hand-built courses
  (scroll with Left/Right, play with Enter). **Clearing a level plays an end cutscene** (bubbles
  and confetti, the level name, your time and pearls) and, on the **first clear**, **unlocks a
  free skin**; progress is saved. The more levels cleared, the more skins unlocked. Each level
  is a mode showcase, and **eleven of the cards are demonstration levels** — **FISH BASICS, STINGRAY FLIGHT, ZIP EEL WAVE, CRAB HOP, URCHIN DRIFT, JELLY HOVER, NAUTILUS SWING and SHRIMP SUPER-JUMP** (one per mode) plus **BUBBLES, BUBBLE PADS and PORTALS** (teaching the pressure/gravity bubbles, the bubble pads, and the mode/gravity portals). **Every level opens a paged briefing first**: turn pages with Left/Right, advance with Enter/click, and the last page starts the run. The five classic courses are **SUNLIT REEF** (fish — simple shell jumps), **KELP CROSSING** (zip eel —
  tight weed-and-rock gates), **STINGRAY ALLEY** and **JELLY BLOOM** (those swimmers — pillars of
  ceiling rocks and rocks with a hole to thread), and **DEEP CURRENT** (urchin pillars then a
  crab section of ceiling shells and shells with gaps, via portals).
- **REEF RUSH — SHOP** (opened from the REEF RUSH — LEVELS shelf) turns your farthest **REEF RUSH
  — ENDLESS** run into skins: a ladder of eight original **RUSH** colors — **RUSH BLUE** 250 m,
  **RUSH LIME** 550 m, **RUSH PINK** 900 m, **RUSH GOLD** 1300 m, **RUSH VIOLET** 1800 m, **RUSH
  TEAL** 2500 m, **RUSH CRIMSON** 3300 m, **RUSH VOID** 4400 m — plus the REEF-RUSH-only fish skins
  **AUV** 700 m (described below), **CUBEFISH** 5200 m, **SACABAMBASPIS** 2000 m (only while **MEME
  MODE** is on), **DARTFISH** 800 m (a sharp dart/arrowhead with a slim chevron tail and chevron
  stripe), **BEADFISH** 2900 m (a round bead with one big ring eye and a three-bead chain tail) and
  **CHECKERFISH** 6200 m (a flat square split into a two-tone checker pattern with corner fins).
  **CUBEFISH** is an original orange/amber **square fish** — a full square body with top/bottom fins
  and a small tailfin, and a face (two big bright-blue square eyes with large dark glossy pupils and
  white glints, and a bright-blue rectangular mouth, each outlined in black) that spans the whole
  square. It **flips** (a fast quarter-turn) whenever it **jumps or leaves the ground**, and holds
  that rotated pose until the next jump. **SACABAMBASPIS** is a REEF-RUSH-only skin: in a REEF RUSH
  run it turns the fish into a goofy **Sacabambaspis** (the flat oval-bodied Ordovician jawless fish
  with small eyes beside two nostril dots, an upside-down triangle mouth, a little blush and four
  gill holes), and it does **not** colour your diver in any normal dive. Every
  such fish skin is **REEF-RUSH-only**: the farther your best endless distance, the more RUSH skins
  are granted (banked automatically as you run, with an in-run **UNLOCKED** callout); the shop shows
  each skin's distance bar and equips any you own. A RUSH colour or REEF RUSH fish skin is saved for
  **REEF RUSH only** (`rushFish`): it colours the **REEF RUSH fish** and never the player's diver in
  the menu or a normal dive. RUSH colors are endless-only — the main SHOP lists them as **EARN IN
  REEF RUSH — ENDLESS** and will not sell or equip them.
- **REEF RUSH — SHOP — FORM TABS** — the REEF RUSH SHOP is split into a **tab per portal form** (FISH,
  STINGRAY, ZIP EEL, CRAB, URCHIN, JELLY, NAUTILUS, MANTIS SHRIMP, CUTTLEFISH; Up/Down switches form,
  Left/Right picks a skin, Enter or click wears it). Besides the FISH tab's RUSH colors — and the **AUV** (a **dark-grey square** hull with **black flecks**, a **black trapezoid on the top and bottom**, a **glowing red eye**, a **periscope**, and a **down-angled propeller at the back that kicks on every jump** in place of a tail) — each form tab
  can wear a **cross-over creature skin**: the **ZIP EEL** can become a **STOPLIGHT LOOSEJAW** (its body trails behind it like the zip eel, via the head-only `drawLoosejawHead` plus the trail), the
  **NAUTILUS** an **AMMONITE**, a **HYDROSWING** (a dark-grey hull with a **glowing red eye** set high on its right, a **periscope**, a **three-slit bubble vent** with a **door** above it at the back, and **three spinning fans** — the middle one always turns, the bottom one spins while rising, and the top one while diving, each of those two **spinning up and spooling down smoothly** when gravity flips instead of snapping on/off),   or the **SWING BLOCK-TER** (a plain **gray square** hull with a **glowing square red eye** and **three rear thrusters** instead of propellers — no door, bubble vent or periscope — the **middle always on**, the **upper on during a drop**, the **lower on during a rise**   — each shooting **pixelated fire**, and unlike the hydroswing's slow fans these thrusters **fade off smoothly but fast** when the drop/rise stops) or the **SWING POLYCOPTER** (the SWING BLOCK-TER's octagonal cousin: a solid dark-gray **octagonal** hull with a darker gray horizontal **seam** spanning the whole hull's middle (the **octagonal glowing red eye** overlaps it), four small screws spaced along the top of the seam (one past the eye), and **three octagonal rear thrusters** — middle always on, upper on drops, lower on rises — shooting **polygonal flames** that fade off slowly), the   **STINGRAY** a **DOLPHIN**, a **SHIPRAY** (an original arrowhead ship-ray with swept wings, a glowing cyan cockpit dome, an amber tail fin and a flickering rear engine flame), a **SAUCER RAY** (a classic flying-saucer disc with a glowing dome, rim lights and a soft beam), a **RING RAY** (a torus/hoop with a bright core and trailing ribbons) or an **ANCHOR RAY** (a delta ray with an anchor tail), the **URCHIN** a **PUFFERFISH**, a **SAWBLADE URCHIN** (a spinning toothed gear disc), a **STAR URCHIN** (a five-pointed star with a glowing core), a **MINE URCHIN** (a studded dark sphere with a blinking core) or a **CROWN URCHIN** (a ring of tall golden spikes around a dark violet orb with a glowing cyan core), the **ZIP EEL** a **CHEVRON EEL** (nested chevrons along the trail), a **ZIGZAG EEL** (a zigzag lightning ribbon) or a **MAGNET EEL** (alternating red/blue beads with a sparking magnet head),   the **CRAB** a **SPIDER CRAB** (a small block body on four sharply jointed legs), a **ROTOR CRAB** (a gear body with spinning saw-claw arms), a **SPRING CRAB** (a boxy crab on two coiled springs) or the **POLYGONAL MECHARACHNID** (a lime-green **upside-down trapezoid** hull with the SWING POLYCOPTER's octagonal **glowing blue eye** and the **crab gamemode's original four legs** recolored **lime**), the **JELLY** a **BALL JELLY** (a bouncy banded ball), a **DOME JELLY** (a glassy saucer dome with bead tentacles) or an **ORB JELLY** (concentric pulsing rings), the **NAUTILUS** a **PENDULUM** (a ringed bob on an arc trail), a **POCKET ROCKET** (a stubby round-nose rocket with a pulsing nozzle) or a **SPOOL** (a flanged spool with winding bands), the **MANTIS SHRIMP** a **ROBOT SHRIMP** (a riveted square robot with an antenna and spring legs), a **PISTON SHRIMP** (two side pistons that pump with the hold-boost) or a **WRENCH SHRIMP** (snapping wrench-claw arms), and the **CUTTLEFISH** a **CLUSTER CUTTLEFISH** (small rotating squares that pull together), a **TILECUTTLE** (a shuffling mosaic of plates) or a **PRISM CUTTLE** (a faceted crystal mantle with a rainbow edge) (each
  tab also has the form's original look). Picks are saved per form and only change how that portal form
  looks in REEF RUSH — they never touch any other tank.
- **REEF RUSH — MY TRACK** turns the composer's saved song into a course: **3 loops** of the
  song are laid out on the beat, with **drum hits as shell spikes**, **bass notes as rock
  blocks** (sometimes a two-high stack), and **synth/piano notes as pearls**, plus **hanging
  ceiling shells/weeds** on synth beats. It is built to be **clearable but lively**: a chord
  becomes a single spike/block, every obstacle is capped at a jumpable height, consecutive
  ground obstacles are kept at least a jump apart, and the gaps between them **rotate through
  gamemode devices** — a **portal** (stingray / zip eel / crab / urchin / jelly / nautilus / shrimp / fish), a
  **floating ledge**, a **thrust bubble pad**, or a **gravity bubble** — so the course suits
  every mode's movement. The run plays your song and banks its own record.
- **REEF RUSH — COURSE BUILDER** lets the player design their own course by hand (no
  copyrighted layout is shipped): move a cursor along the track with the arrows (hold Shift to
  skip), **scroll the vertical item list on the right with `Q`/`E` or the mouse wheel** (or
  `1`–`0`) and click a row to pick it. The list holds the **pieces** — SHELL / SEAWEED /
  CEILING SHELL / CEILING WEED / ROCK / CEILING ROCK / FAKE ROCK / CEILING FAKE ROCK / PEARL / PRESSURE BUBBLE / GRAVITY
  BUBBLE / GRAVITY BUBBLE PAD / CEILING GRAVITY BUBBLE PAD / THRUST BUBBLE PAD / CEILING
  THRUST BUBBLE PAD / FLOATING LEDGE / SLOPE UP / SLOPE DOWN / DASH CURRENT / LAUNCH CURRENT /
  CEILING LAUNCH CURRENT / CALM WATER / CHOPPY WATER /
  FRENZY WATER / BLACK, RED and PINK PRESSURE BUBBLE / GREEN GRAVITY BUBBLE / RED and
  PINK THRUST BUBBLE PAD / RED and PINK CEILING THRUST BUBBLE PAD / BOBBIT WORM — then the **modes** — STINGRAY /
  ZIP EEL / CRAB / URCHIN / JELLY / FISH / NAUTILUS / SHRIMP (each places a
  portal with that target) — and the **gravity portals**: **GRAVITY PORTAL** flips you
  upside-down and **NORMAL GRAVITY PORTAL** sets gravity back to normal. A **DASH CURRENT** is a small
  horizontal gust with a hitbox just like the pressure/gravity bubbles: touch one and **hold the
  left mouse button** to **dash the run forward** — the dash **latches**, so it keeps going after you
  pass the current and **holds you frozen at the exact height you touched it** for as long as you keep
  holding. A **LAUNCH CURRENT** (with its **CEILING LAUNCH CURRENT** twin) is a piece that can only
  rest **on the floor or the ceiling** (it snaps to them, never floating): **click** (or press Space)
  while touching one and your **gravity flips — on any mode**, exactly like the crab's click, so every
  swimmer can use it. **Speed waters** are full-height zones that change your run speed while you are inside them —
  **CALM WATER** slows the run, **CHOPPY WATER** speeds it up, and **FRENZY WATER** makes it super fast.
  A **PRESSURE BUBBLE** and every **portal** (the mode and gravity portals) can be placed at **any height**. A **scrub slider at the
  bottom of the course** lets you drag the cursor quickly across the whole track (a goal tick marks
  the finish) instead of tapping the arrow keys. The course view now fills the **whole screen**: it
  opens in **FIT** mode showing the **entire level at once**. Zoom freely with `-` / `=` or
  **Shift + mouse wheel** (15%–400%), press `Z` (or the **FIT** button) to snap back to the whole
  level, and use the **triangle handle on the right edge to slide the item shelf** in and out
  (`Tab` toggles it too) for an unobstructed view. **Every piece can be placed at any height**: hold **Shift** and press **Up**/**Down** to change the placement lift (the HUD shows the live `LIFT`), and pieces still snap to the ground, ceiling, or a stacked block by default. Press Enter or click to place at the
  cursor (X removes, C clears, G-/G+ set the goal). **Clicking a rock or ceiling rock again
  stacks it**, **holding and dragging up/down resizes a piece**, and a **shell, ceiling shell,
  or bubble pad   placed over a rock, ceiling rock, or floating ledge rests on it** (its hitbox
  lifts onto the block). **FAKE ROCK / CEILING FAKE ROCK** look like darker rocks, can rest on a
  normal rock (and stack), and normal or ceiling rocks can in turn be built on top of them; the
  fakes are pure decoys, so the player passes straight through them. **TEST** (or `P`) launches the course from the start, and **TEST
  HERE** (or `T`) launches it from the cursor — spawning the fish on the nearest landable
  surface (ground, rock, or floating ledge) at that spot — so you can try any part; when you crash during a
  test the results screen adds a **BACK TO BUILDING** button (and `ESC` returns you to the
  editor too), and that run's **debug overlay** appears in the editor: a dashed **trajectory
  line**, a big blinking red **death circle**, a red **up-triangle** at each jump, and a red
  **square** at each landing, so you can see exactly where a course is unfair. Courses autosave to the active **named course**; the **course bar** at the
  top shows COURSE n/N and its name, with `<` / `>` buttons (or `[` / `]`) to switch between
  saved courses, **RENAME** (or `R`) to type a new name, and **NEW** (or `N`) to save the
  current course and start another; a **START** button cycles which **portal mode the course starts
  as** (saved per-course, and used by REEF RUSH — MY COURSE). A **DELETE** button removes the current
  course and an **UNDO** button **restores the last deleted course — or a CLEAR — so an accidental
  deletion can be brought back**. All courses live in `RUSH_COURSES_KEY`
  (`sharkquarium.rushcourses`), and the active one also mirrors to `RUSH_BUILDER_KEY`;
  **REEF RUSH — MY COURSE** and the LEVELS shelf run the active course, banking a
  **REEF RUSH — MY COURSE** record. Every course is player-authored.

Minigames pay sea coins — 30 for finishing plus a 60-coin win bonus (the race isn't a
tie or beats its solo target, a CPU is still it in tag, dodgeball isn't a double KO,
solo dodgeball survives its 45-second target, or labyrinth escapes all seven parts) — and count in
`sharkquarium.stats` as `minigames` / `minigameWins`, shown on the menu as
`w/t MINIGAMES WON`. They never touch the best score or the dive stats.

The arcade games charge a ticket at the door: **PUFFER BALL 25, SCHOOL ROUNDUP 30,
JELLY ASCENT 30, STEALTH DIVE 35, REEF CLEANUP 40, TRENCH DIVE 45, TRENCH EXPLORE 50, REEF RUSH 40, BOSS RUSH 60** sea coins
(`MINIGAME_FEES`). The ticket is charged by the MINIGAMES menu on **every entry** — exit
to the menu and entering again pays again; `PLAY AGAIN` after a round stays inside the
paid session. The menu shows the bank, each price (red when unaffordable), and quotes the
ticket when the purse is short. Every paid game still pays the standard finish and win
coins, so a win nets more than the ticket cost.

## 11. HORROR BINGE and Touch Comforts

- **Vertical scroll sliders** — every scroll-required screen (the main menu, SETTINGS, CHOOSE
  TANK, the shop, SEA FACTS, LORE, the CUTSCENE THEATRE, the animation center, and the codex
  boards) now shows a **draggable vertical scroll slider** on the right of its list
  (`src/engine/scrollbar.js`, wired through `SelectList` and the SEA FACTS board). Phone players
  without a scroll wheel can drag the thumb (or tap the track to jump) to move up and down; the
  track and thumb are padded and enlarged for touch.
- **FULLSCREEN button** — the main menu carries a **FULLSCREEN / EXIT FULLSCREEN** toggle in its
  **bottom-left corner** (`MenuScene.renderFullscreenButton`), so a phone (or any browser) can
  enter and leave fullscreen without digging into SETTINGS.
- **HORROR BINGE** — a new main-menu option opening a **vertical streaming feed of original
  horror shorts** (`src/scenes/horrorbinge.js`, art in `src/engine/horrorart.js`, data in
  `HORROR_STORIES` in `src/config.js`). Swipe up, scroll, or press Down for the **next** short
  (reverse for the previous). Every short is a **little animated video** that plays out what the
  story says — a scripted scene with a **subtitle line** keeping pace with the action, played on a
  looping timeline.
  - **Play / pause** — a PLAY/PAUSE button (or SPACE) freezes and resumes the video.
  - **Paragraph mode** — a PARAGRAPH toggle (or P) swaps the video for the **written version** of
    the same story, so players who would rather imagine the creature than look at it can read
    instead.
  - **A different monster in every short, and a panicking victim** — all thirteen shorts have their
    **own original creature** with no repeats: the **VIGIL** (a tall pale eyeless thing), the **GRIN**
    (a huge floating mouth of teeth), the **THING** (a shifting olive blob with two eyes), the
    **HANDS** (a ring of pale reaching hands), the **ECHO** (a ringed toothy maw of sonar), the
    **WIDTH** (a wide, flat, calm shape), the **NAMES** (a figure spelled out of staff names), the
    **LAMPREY** (rings of teeth around a puckered maw), the **VOICE** (a screaming mouth that throws
    sound rings), the **CRAWL** (a many-legged scuttling thing), the **HOLLOW** (a smooth eyeless
    head), the **REFLECT** (a cracked mirror that shows a face), and the **STATIC** (a face breaking
    through television static). No two shorts share a monster, and each short shows the story's own
    **character shivering and panicking** in the foreground — trembling, arms up, wide eyes and
    sweat — instead of the same animation looping over and over.
  - **Jumpscares** — quick, fast scares fire at scripted beats: a full-screen **uncanny face**
    appears for a fraction of a second with a screen shake and a harsh screech, or a hard white
    **flash**.
  - **Like button** — a **solid yellow circle holding a small dark fish silhouette**; tapping it
    plays an animation in which the **playable shark model rendered completely black** swims in and
    eats the fish. Tapping it again **dislikes** the short (the circle turns dark red with a red
    ring).
  - **Clickable reaction emojis** — a reaction bar under every short shows the three emojis with
    live counts; **tapping one records your reaction** (it highlights and the count ticks up, and
    tapping a different one moves your vote). The emojis are also **clickable on each comment** to
    vote it up.
  - **Comments** — a comments button opens a **comments panel** showing comments from
    **Sharkquarium players worldwide** (a seeded pool), each with a username, the comment, and a
    reaction emoji. You can **type a comment** and post it with ENTER; a **moderation filter**
    (`moderate()` against `HORROR_BINGE.banned`) refuses offensive, racist, or disrespectful
    comments and shows a "KEPT IT KIND" notice instead. Comments are kept local in this build.
  - **Custom emojis** — three original reaction faces (`drawHorrorEmoji`): a **flipped-over
    stingray** for HAPPY, a **blobfish** for SAD, and a **shark** for ANGRY.

## 12. Backlog

- [ ] Replace the starter concept and lore with the real design.
- [x] Difficulty ramp: spawn-rate and jellyfish-cap curves over elapsed time.
- [x] New entities: golden bubble, angelfish bonus, current/updraft zones.
- [x] Touch controls: drag-to-swim, on-screen pause.
- [x] Persistent stats: games played, total bubbles, longest run.

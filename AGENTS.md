# Sodden Green

Offline landscape Android game set around rainy Sodden Green and Bateson in London. Beta 1 starts on the train from Liverpool. Leroy has already lined up the rider’s first Cluck Off shift. Keep the dry humour, regional British dialogue, occasional profanity and gradual reveal of Leroy’s other work.

## Working with the owner

- Inspect the current branch, tags and uncommitted work first. Check for newer instructions.
- For new ideas, interpret the request, draft gameplay and dialogue, generate required art previews and wait for approval before implementing. Respect subsequent amendments. Do not ask twice for approved work.
- Preserve unrelated features and saves. After approval, test and prepare the requested local build. Publish a GitHub prerelease only if Jarell explicitly requests publication. Return the verified local APK path or requested download link, device checklist, assumptions and untested areas. Update this guide as systems change.

## Local Windows workflow and assistant handoff

- This project is Sodden Green only. Keep it separate from CamZ. Do not use CamZ's project folder, repo, exports, test install, configuration or signing files. Shared system tools may be read/reused; do not change or remove them for this game. Keep the working copy, outputs, and build cache separate.
- On Windows, read the local-only WINDOWS-LOCAL.md if present. Use its build helper rather than reinstalling tooling or creating a new project. The first local build reproduces the existing Beta 27 baseline. Do not assume future sessions are still on that version: check Git status, HEAD, version metadata and the owner's newest request.
- Jarell leads creative direction. Ask him about significant atmosphere, gameplay, progression or asset changes; handle routine implementation and quality checks independently. Offer a small in-game-scale preview before rolling out new major artwork. Keep the scrappy, funny British voice and bike-first direction; do not turn it into a different game without approval.
- Keep scopes small and avoid needless churn. Only one assistant should edit this checkout at a time. Before handoff, report the current revision, remaining changes, tested build and next step; preserve existing uncommitted work and never reset it to match a remote automatically.
- Default to local testing/builds. Do not commit, push, change repository visibility, create a tag or GitHub release, install to a phone, or alter the updater without explicit approval for that action. Do not start a second project in this folder. No spending or public promotion without approval.
- Use the existing Android package, release signer, and save identifiers. Never read out, print, copy into Git or transmit signing credentials. Verify the resulting APK and separate simulated/desktop checks from real Android results. For visual changes, inspect rendered gameplay at relevant positions before handing over the APK; for touch changes, verify landscape layout and interactions. Do not claim a physical-device pass unless actually tested.


## Source map

- Edit src, game-source and scripts. Never hand-edit app/src/main/assets/game.html. The bundler strips imports and concatenates modules into one scope. Add new files to JS_MODULES in scripts/build.mjs in dependency order. Avoid duplicate top-level names.
- src/game/main.js handles screen transitions, HUD, world camera, inventory, save data, interactions and rendering. src/index.html and src/styles.css are the touch UI. src/engine handles controls and procedural audio.
- train.js runs the single skippable opening, then mission.js handles the station walk, phone and first job. dialogue.js contains scripts. cluckoff.js handles timed food jobs, damage and customer reactions. leroy.js handles later drops. destinations.js weights longer trips. Keep delivery targets accessible from a visible door.
- world.js owns streets, bridges, collision, shadows and building depth. traffic.js and police.js handle vehicles and pursuits. Match UK lanes and test chase reversals. Garage entry pauses heat, a different outfit clears it. interior.js, garage.js and minimap.js handle shops, lock-up and navigation.
- Match game-source/art/menu.webp for the rider, blue striped tracksuit, black balaclava, beige pack and black e-bike. Preserve pixel edges, occlusion and roof perspective. World-space speech should leave the viewport with its doorway. Draw navigation above scenery.
- Keep game.londonbike.ridetest, file:///android_asset/game.html and soddenGreen.v2.save stable. Migrate older data in loadSave. Export covers persisted progress, excludes settings and live jobs. Validate imports before replacement. Keep Android file selection user-initiated and WebView offline.

## Verification and publication

Run node --test, npm run build:android and git diff --check. If a commit is explicitly requested, include the regenerated Android asset. Check landscape touch UI at 800×360, new game, skip, replay, calls, missions, save restore and changed systems. Verify actual Android installs separately. Keep dev mode available for beta.
See README.md for release signing. Increment versionCode every release, sync display version, package metadata and tag. Never commit keys, passwords or tokens, print them in logs or replace the signing identity. If GitHub secrets are missing, sign locally with the existing key. Never publish a debug build as a beta.

### Beta 2 regression checks

Use python tests/restore_browser.py after bundling with Python Playwright and Chromium installed. The test exercises import cancellation, pre-sale and post-sale checkpoints, persistence, skip and replay. Keep the live session in sync with imported storage without depending on WebView navigation. Cover the street with the blackout until the station renders. Test Android document selection and updating over the prior signed APK on a real device.

### Beta 3

- salbo.js handles Wrong End of Town, rival lines, sight and pursuit. Street updates in main.js connect Leroy’s desk, Block A, Bossman Fuels and the payout. Old Green Run saves default to waiting. Persist collect/drop/meet/return/done checkpoints, with a live pursuit resuming at meet after restart. Avoid duplicating £450. streets.js manages neighbourhood groups, speech and positional audio.
- Android update checks are manual by default. Beta 4 adds optional startup checks. Keep downloads user-initiated. Updates.java reads public GitHub releases including prereleases from jarell444/london-bike-game. UpdateProvider grants a read-only URI for a single cached APK. Keep the browser offline. Require the published digest, same package and signer, higher version code and Android approval. Use v2.0-beta.N tags and sodden-green-v2.0-beta.N.apk assets. Keep the Settings version in sync. Private releases cannot be fetched anonymously. Never embed GitHub credentials.

### Beta 4

- After Green Run, Mission 3 requires 30 seconds of free roaming plus a new purchase or paid job. After 120 seconds of free roaming the call can arrive without an activity. Visiting the lock-up alone never counts. Preserve roamingSeconds and rivalActivity across saves.
- Keep the forecourt name hidden until the introduction. Beta 5 uses a 1.5-second head start on every attempt and a 14-second search. Update guide.js when adding gameplay tips or changing release notes.

### Beta 5

- Green Run starts by talking to Leroy at his desk after the invite. Keep the desk for hand-ins and later work. Use the approved leroyDesk.webp and LEROY_M2_BRIEF_SCRIPT.
- SaveFiles mirrors localStorage in private Android preferences. Keep both keys stable, load the newest valid revision, and write both stores before installation and on import or reset. Preserve unversioned saves. Test missing and corrupt browser storage with tests/restore_browser.py.

### Beta 6

- progress.js owns chapter descriptions, replay checkpoint creation, stats defaults and map listings. Only offer playable work. The map tutorial on leaving Leroy after Mission 3 (or resuming a completed save) gates the pins. Sprite order follows pinTypes and places. Use the availability and completion filters for future jobs.
- Replays use a deep copy and suppress saves, including background and periodic writes. Restore the real checkpoint on exit or completion. Verify the balance, inventory and stats after reload. Legacy stats start at zero apart from completed chapters.
- Police front contact has a separate short cooldown for knockback. Preserve physical separation during that cooldown.

### Publishing branch cleanup

- For locally signed betas, base publish-betaN-CODE on the tagged main commit. Only add the signed APK and change .github/workflows/android.yml. Keep the workflow name Build Sodden Green. The cleanup workflow verifies the public APK against the publishing commit and retires the unchanged branch after a successful push run. Check that it succeeded. Never merge publishing branches or remove release tags.

### Beta 7

- police.js manages response vehicles and search timers. pursuit.js handles foot navigation. Check wall collisions, car re-entry, escape with and without Cool Head, and traffic yielding at junctions. Only active police pursuits bypass traffic queues.
- Mission Select lives in Pause. Completion and Exit Replay should return directly to gameplay with the original checkpoint. Check paused simulation and avoid opening the title or chapter list automatically.

### Beta 8

- police.js selects the carrier spawn by road travel distance. Search assignments split at 5 seconds and widen at 12. Keep footSearches aligned with the actual alley, estate paths and park gates. Hidden riders must never steer search routes. Run tests/pursuit.test.js after road or collider changes.

### Beta 9

- Repeatable Leroy phone jobs call police.phoneTheft. Seeing both parties gives two stars. Hearing a shout or receiving a delayed civilian report sends a patrol to the reported scene. Identification there gives one star. Reports are temporary and cleared on outfit changes. The scripted intro and witnessed handovers retain their own rules.
- BikePhysics locks boost at empty until release and 20% charge. Salbo and the SUV appear only in the mission and replays. Keep the post-mission rumours in StreetLife.

### Beta 10

- updatePoliceHUD renders one chequered badge per level, a lens during investigation and bars for escape and arrest. Foot pursuit has no extra HUD icon. Check the escape flash is clear of banners.
- RideActivity and page visibility both gate SoundEngine playback. Check the train announcement separately. Preserve bumper deflection when tuning grip. Police sightlines remain as in Beta 9.

### Beta 11 expansion · Stage 1

- src/game/city.js builds CITY from the original district and an optional extension list. Keep the existing origin. Negative Y is north. Bounds drive collision limits, camera and full map framing. Roads feed street paint, tyres and map rendering. A path appears on the map without road paint. New buildings provide collision, sight blocking, roof rendering and default map footprints. Supply normal world.js building texture keys and height. Labels are [text,x,y,colour]. Use tests/city.test.js as a synthetic example.
- The Bateson roadworks stay closed unless an extension opts into connectBatesonSpur with a matching road. Art, kerbs, crossings, police routes, traffic loops, jobs and story triggers still require explicit design. Plan the owner's personal references before finalising names and landmarks.
- Updates.java reads successive release pages. ReleaseCatalog.java chooses the highest valid numeric version before comparing against the installed version. Run the Java checks with a JDK 17 in PATH. The Stage 1 testing release uses v2.0-beta.11, code 59. Never reuse its tag or version code for later expansion builds.

### Beta 12 · Barrenwell
- barrenwell.js defines the northern district, static props, road markings and railway spans. The two road links run at x=-518 and x=694. The x=210 gap west of the station is for bikes and pedestrians. Keep the railway fade tied to the rider. Buildings and shops here are exteriors for this map stage.
- Keep police.js lane centres and traffic.js loops aligned with the painted streets. The bw PNGs are individual game-scale assets from the approved artwork. The build picks them up in sorted order. Check the old bookshop and pub drops after any East Lane edits.

### Beta 13 · Ditton and Scabby Arches
- Use BARRENWELL.entrances (NW, NE, SW, SE) for future door targets. Approach from positive Y. Leave the 34-unit paved routes unobstructed. Ditton remains exterior-only.
- Railway spans share a fixed projection. railPier rectangles supply map and collision only. Keep them out of the general roof pass to avoid camera drift. Check the three individual fades.

### Beta 14 · Railway and lights
- The viaduct shares one camera projection anchored at y=-190. drawPortal cuts the road or path out of the wall. spanOpacity fades only the occupied crossing based on rider distance. Keep street posts decorative and their lamp heads projected over the kerb. The Old Market Road postbox collides only at its base.

### Beta 15 · Civilian animation
- civilians.js uses two east-facing 3×2 sheets. Keep the same variant from handover through escape or doorway entry. Pass distance travelled for the walking cycle and zero at rest. Keep the route south of Dodgy Dave's clear and draw street posts before roofs.

### Beta 16 · Neighbourhood outfits
- locals.webp is a 4×4 east-facing sheet. Row one is the constable and dressing gown. Rows two to four supply civilian variants 12–23. dressNeighbourhood compares full routes and reserves fixed story buyers. Assign appearances once per encounter. Both police patrols and foot pursuits use drawConstable.

### Beta 17 · Walking trial
- strides.webp uses pixel anchors in civilians.js. Rows are officer, robe, orange beanie outfit, teal hood and ginger braids. Keep the three walkers on Bateson Park routes for testing. Draw one whole frame per trial character. Police mirror the first stride for the opposite lead boot. The rest of the roster retains Beta 16 animation until review.

### Beta 18 · Smooth walking trial
- Only the Beta 17 trial characters use strideCycles.webp. Rebuild it with scripts/bake-strides.html from strides.webp. The game draws a single precomputed pose per actor. Each 48-frame cycle covers 18 world units walking or 26 running. Keep the three park assignments until the owner reviews the trial.

### Beta 19 · Full pedestrian roster
- All 24 civilian variants, the officer and dressing-gown customer use strideCycles.webp. Bake from the four original art sheets via scripts/bake-strides.html. Rows are paired by character, officer first, robe second, then civilian variants in order. Keep sprite scale and ground distance coupled. Park outfits use normal neighbourhood allocation again.

### Beta 20 · Barrenwell
- Use projected decorative posts with matching light pools. Keep bwLight3 for wall lights inside portals. Track and girder crops share a single world origin across fading spans. Splash and Dash is cosmetic and solid. Match its neighbour’s projection and align the bay guides with the apron.

### Beta 21 · NOKOFF
- src/game/nokoff.js renders the phone apps. Use game-source/art/nokoff WebP files for both apps and story calls. All calls go through triggerIncomingCall with the existing timed answer. The modal pauses gameplay. Notifications wait until free street play.
- Append to nkChats without reordering saved indices. States 0/1/2/3 mean locked, unread, read and replied. Keep phoneSave compatible with older saves. Review message timing on returning saves and during replay.
- Barrenwell has 30 posts with a minimum 100-unit separation. Southern Ditton uses roadside lighting for both entrance paths.

### Beta 22 · Phone and bike polish
- Phone save version 2 completes earlier legacy exchanges once. Keep the latest state and preserve new unanswered messages. The phone button sits above Boost. Close the modal after the slide finishes so gameplay stays paused.
- main.js drawBike uses parkedBike.png while the station rider is on foot. Keep mounted and parked alignment shared. Dismounting during free ride is still future work.

### Barrenwell cast
- Craig works at the original Cluck Off. Keep his existing NOKOFF contact at index 1 so past replies survive. Cluck Off remains the business name.
- Ashraf runs Happy Slapper. Neither Ashraf nor the Cluck Around employee belongs in NOKOFF yet. Leave the two new contact portraits out.

### Beta 23 · Barrenwell
- Happy Slapper shares the full convenience catalogue. Cluck Around sells meals and slush only. Keep jobs locked until the later story update.
- northernStops supplies repeat deliveries. Run tests/barrenwell.test.js after moving doors, yard props or districtPeople routes. Keep the two industrial police lanes open and station officers in witness and arrest checks.
- NOKOFF mirrors the HUD button inside the modal so tapping the same spot dismisses any app with the usual slide.

### Beta 24 · Baitman and custody
- Use Baitman, Baitman Street and Baitman Park in all player-facing text. Retain older save IDs. NOKOFF moves the original button into the modal and animates only nk-body.
- riderSide.png contains two 24-frame rows, east then west. Keep the original north/south rows in riderIndoorWalk. Apply the wardrobe palette to both sheets.
- jobStops tracks recent locations per giver across repeat job types. Keep all targets and patrol paths clear using tests/beta24.test.js.
- Five regular patrols share two primary response slots. Maintain the van and backup thresholds, industrial alley coverage, £100 per star fine capped at wallet balance and four seconds of grace after station release.

### Beta 25 · Local patrols and buyer exits
- Routine patrols stay out of the industrial apron (26–27) and lock-up branch (6–28). Keep the court end turn clear of the divider. Only a witnessed garage entry moves a responder outside during indoor play. Never award indoor escape credit.
- Keep two primary patrol slots plus temporary direct witnesses. Preserve the existing heat thresholds for dispatching the carrier and backup.
- Buyer departures in civilians.js share footPath with officers. Keep the original appearance until outside the camera. SoundEngine.playBusted schedules the metallic sting for the NICKED title at 0.9s.

### Beta 26 · Lock-up passage and phone
- Search the passage east of the garage from a report or sighting. Keep the car turn paused during deployment and cover the court entrance. Preserve unseen escapes. Run tests/beta26.test.js for garage coverage.
- The NOKOFF toggle is a 54px CSS handset centred over Boost. Keep the unread count as its last child and move the same button into the dialog.

### Beta 27 · Scabby Arches and touch opacity
- Apply the Touch Controls Opacity setting through --touch-opacity to the touch layer and the separate NOKOFF button, including when reparented into the open dialog. Keep the handset itself opaque.
- The two Scabby Arches portals use last-known motion and a through-route on foot. Keep hidden movement independent of the search and test both approaches with tests/beta27.test.js.

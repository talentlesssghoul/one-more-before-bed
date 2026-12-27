# One More Before Bed · 1.8.0

An arcade short from Iznanka. I fell asleep scrolling. My cat Hikari fell into somebody’s profile.

The first four places grew out of the interests behind four viewers’ worlds in episode four of our animated series. The station is part of the fictional ending. Every model in the miniature sets is drawn from code. The sample profiles are fictional.

[Play in the browser](https://talentlesssghoul.github.io/one-more-before-bed/)

Made with GPT-6.3 Astra in Codex. Later work, versions 1.3 to 1.8, by Claude Opus.

## Play

Open the built `index.html` in a browser with WebGL 2. The HTML contains its own art, scripts, fonts and sampled instruments. It also works as a single static page offline.

* Pick one of two objects in each world. Click it, tap it, press 1 or 2, or use the arrow keys and Enter.
* Move the mouse or drag a finger horizontally. The arrow keys and A / D also steer. Aim for the middle of the gold rings. You can get home even if you miss.
* Use Esc or P to pause and M for music. The pause menu can slow down a flight or restart just the current world.
* At dawn, open **Pass the thread**. When the game runs from a web address you get a link. On a phone the button opens the system share sheet. Your friend lands on the title screen with your blue thread already loaded. The postcard and its text code work everywhere, including a copy opened from disk. Drop the picture onto the title screen, or choose **Open a thread** to select a picture or paste a link or code. To play alone against an example, try Bonya’s route.

## At 06:05

At dawn, choose **Mine**. The five things in the cups become a sixth island. Each of the 32 paths has a different combination of a foundation, a landmark and a flock of things overhead. Fly through six rings here and go back to the desk. Your island now hangs in a glass ornament. Tap it to visit again.

For the shortest route, choose **My island** on the title screen.

1. Choose **My profile**. Try **books, vinyl, sea**. A gramophone plays on a book with goldfish in the air. Drag the island to see the other side.
2. Select **Open island** and **Try an example**. The other island is an observatory on a record. Select **Our island** to meet on a reef under flying books.
3. Fly with Hikari, then select **Thread & music**. Share the PNG yourself. A friend can open the picture through **Open a thread**. The blue thread remembers the flight.
4. Select a theme to change the arrangement, sky and speed. Select the small question mark near the title to see what shaped the objects. Saving an island is optional. Save a postcard before reloading if you want to return.

### Take your music home

Choose **Card & music** before flying, or **Thread & music** afterwards. Choose **Island music**, wait for the recording and select **Save WAV**. On a shared screen with smaller buttons, open **Postcard**. The player appears only when silent test mode is off. The WAV stays on your device.

The first three piano notes follow the interests on the island. Palette changes the key, pace sets the pulse and the five choices answer on the harp. Pair two worlds for a second line. On the island the string of lights follows the note attacks. During a flight the distance between rings is one bar of 6/8. A perfect catch adds a high chime.

### Optional input

**My profile** accepts a short list of interests, favourite titles or one JSON file up to 128 KiB. A fictional test profile follows.

```json
{
  "tags": ["books", "vinyl", "shoegaze"],
  "skin": "ukiyo",
  "taste": {
    "books": [{"n": "Pride and Prejudice"}],
    "artists": [{"n": "Ocean Waves"}],
    "style": ["vintage"]
  }
}
```

The browser uses tag IDs, the skin family, style IDs and selected titles in the books, films, anime, comics, manga, toons, games, artists and anthem fields. There are at most 24 entries per list and 128 characters per string. Known keywords add weight. A title outside the vocabulary contributes through its category. If some details are missing, Hikari fills in the scene. Different answers can lead to the same place.

The game never contacts a profile service. Names, photos, location, chats and private questionnaires have no role. Titles you enter stand around your island as books, records, posters, arcade cabinets and a gramophone. Only the words are shown, never a cover. They stay in memory for this screen and are absent from the picture, the dot pattern, the codes and local storage. Shared themes are visible to the recipient.

## Build

Use Node 24 or newer and npm. In this directory run

```sh
npm ci --ignore-scripts
npm test
npm run build
```

The build writes `dist/index.html`. The package uses its own Vite build configuration. No application server, API key or live AI calls are involved. A browser may need a tap to start audio. The game can remember the language, pace, mute setting and best result in local storage.

## What travels with the postcard

**H1 for the story**

The game samples Hikari’s horizontal position 24 times per world at equal distances. Each sample takes four bits. Five choices and 120 samples become an 83-character code including the H1 version prefix. It describes an approximate path. It contains no name, device ID, real-world time, photo or conversation.

The six rows of dots below the flight graphs carry a second copy of the code. The first and last columns mark orientation. Two checks help detect a misread. The receiver reads the printed marks locally with Canvas, even if image metadata is gone. Cropping the border or heavily compressing the file can interfere with reading the dots. The printed text still works. The guest’s path is interpolated by distance, so a slow flight can accompany a fast one. Different choices can send the two threads down different routes.

**W2 for a single island**

An island fits in nine characters including its prefix and a check digit. It describes three motifs, palette, pace and layout. A 33-character postcard adds 24 positions from a finished island flight. The code appears as five rows of dots under the picture. This is a public replay format. The code contains no contact data. In a link either code follows the `#`, so the web server never receives it. Either of two players can derive the same shared island from a pair of W2 codes, in either order.

The main menu accepts both formats. H1 starts the story alongside a guest. W2 visits that island directly. The island screen also recognises an H1 postcard, building an island from the guest’s five keepsakes. A story card contains no invented sixth flight.

## Inside the game

* `flight.ts` contains the 120 Hz simulation, moving rings, retry checkpoints, guest recording and postcard format. `flight.test.mjs` covers the 32 routes at both speeds.
* `light/seam.ts` draws the stitched tear at the end of each world, the coloured dissolve that follows it and the threads of light that pass by in flight. The dissolve is applied to finished colours, after the tone curve.
* `bridge.ts` lets the Iznanka app open this page in a sandboxed frame (`?in=iznanka`) and hand over the taste part of one or two profiles. The island is worked out on the device and nothing about either person is sent back. Outside such a frame it does nothing. `bridge.test.mjs` covers the messages.
* `link.ts` writes and reads the links. `quality.ts` lowers the resolution while that raises the frame rate and restores it when the display itself holds the pace, as phones do in low power mode. `link.test.mjs` covers both.
* `clay.ts`, `hikari.ts` and `finds.ts` build the tabby, keepsakes and curved threads. The cat has separate paw, head and ear pivots. A weighted coat pattern follows the head surface.
* `places.ts`, `journey.ts` and `room.ts` build the worlds and choreograph the cast. Small static parts share vertex-colour buffers. Sets change as the cat crosses a portal.
* `glass.ts` and `light/` draw contact shadows, two scales of glow, distant focus, fur and the sky. The moving water and reflected signs are shaders. The instrument marks on a gate lie outside its playable hole.
* `music/score.ts` contains the original score “06:05”. `music/transport.ts` maps the flight and the island to note windows. `piano.ts` uses the same sampler for live input and the silent capture. `music/record.ts` writes a stereo WAV with credits. The two MP3 files are groups of separate instrument notes used by the sampler.
* `postcard.ts` draws the picture, plots the routes and reads the stitch pattern. `hud.ts` and `story.ts` handle the two languages.

* `worlds/recipe.ts` interprets the selected fields, creates the route and encodes island cards. `worlds/scene.ts`, `miniatures.ts` and `ride.ts` build the floating worlds. `worlds/things.ts` turns named favourites into labelled objects.
* `finale/album.ts` assigns the five keepsakes to island motifs and handles exchanges. `arrival.ts` lifts the objects out of the cups. `charm.ts` creates the glass ornament when you return to the room. The whole experience shares one WebGL renderer.

## Repeatable views

Append `?mute&lang=en` or `?mute&lang=ru` to silence the game and force a language. `?mute&stage=3` opens the garden for practice. `?mute&bot&bonya` plays an example with the companion. For a fixed frame use `?mute&review&frame=24&width=1280&height=720&dpr=1&bonya`. To reproduce Bonya’s path exactly, add `&route=9` at normal speed. In that mode the pilot advances in simulation seconds and interactive controls are omitted from the recording. `window.__game()`, `__buttons()` and `__perf()` expose the current state and draw counters for testing.

Use `?mute&island&lang=en` to open the island directly. `?mute&review&frame=77&route=6` opens the morning desk for a recorded playtest. In that mode, activate **Mine**, then call `__seek(80)` to see the sixth island. Call `__pilot()`, `__seek(95)`, then select **keepsakes** and call `__seek(97)`. The readouts are `__island()` and `__game()`. The review clock only moves forward.

See [the creative prompt and build notes](PROMPT.md). The [notices](notices/) cover Three.js, Playfair Display, Rubik and the edited Salamander Grand Piano samples by Alexander Holm, CC BY 3.0. The orchestral and percussion notes come from the CC0 Versilian Studios libraries VSCO 2 CE and VCSL. Those notices are embedded in the built file.

## Licence

The code of the game is under the [MIT licence](LICENSE). The fonts, Three.js and the instrument samples keep their own licences, listed in [notices](notices/).

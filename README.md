# සන්නි 18 — Sanni 18

ගමේ යකා කවුද? A Sri Lankan village multiplayer social-deduction game. One of the **18 Sanni demons (දහඅට සන්නිය)** walks the village disguised as a villager and slowly curses people. Villagers do village chores, heal the cursed at the **thovil maduwa**, and call the **gam sabhawa** (village council) to drive the demon out.

Works in any modern browser on phones and computers. Played with the phone held **horizontally** (the installed app locks to landscape; in a browser a "turn your phone" screen appears in portrait). No server of your own needed.

## How a round works

| | |
|---|---|
| **ගැමියෝ (villagers)** | 5 chores each: meditation at the Bodhi tree, lighting lamps, thovil drumming, drawing water, planting paddy, picking coconuts, stirring kiribath, a reload at the kade, and **eating together** (needs a second person on the mat). |
| **සන්නි යකා (demon)** | Looks like everyone else. Curses a nearby villager — their mask flashes for a moment, so it's risky. Each round the demon is a random Sanni with a power: *swift* (shorter curse cooldown), *dark* (villagers can't see for 15 s) or *slow* (villagers walk slowly for 12 s). |
| **ශාපය (curse)** | The cursed villager dies after 40 s (host can set 30/40/60). |
| **ශාන්තිකර්මය (healing)** | The cursed person stands inside the thovil maduwa with another living villager for 6 s and is cured. A demon standing there doesn't help — that's a clue. |
| **ගම් සභාව (meeting)** | Ring the bell in front of the ambalama (once per player) or report a body. Chat, vote, exile. |
| **Win** | Villagers: exile every demon, or finish all chores. Demons: equal or outnumber the villagers. |

**Demon powers:** curse, **disguise** (look like a nearby villager for 20 s — witnesses blame the wrong person), **yaka paths** (secret crossroads only the demon sees, jump between them), **put out the great lamp** (the village slowly goes dark; two villagers must stand at the pansala lamp to relight it within 45 s or the demon wins), plus the Sanni's own gift (night, heaviness or swift curses).

**Village roles** (given secretly to some villagers): **කට්ටඩිරාළ** can test one person per round for a demon and heals twice as fast at the maduwa; **වෙද මහත්තයා** gives medicine that adds 20 s to a curse; **ගම්මුලාදෑනි** has a double vote and can ring the bell twice.

**Drama:** jump-scare mask when you're cursed, meeting splash with bell and drums, drum-roll before the exile reveal, rain with lightning that lights up the whole village, midnight after 2½ minutes (demons curse faster, villagers see less), end-of-round awards and your own win record.

**Each of the 18 Sanni has its own power:** Maru (curses kill faster, mark a victim), Amukku (hidden vomit trap), Gulma (freeze a villager), Kana (blind), Kora (whole village slow), Golu (mute someone for the next meeting), Bihiri (everyone looks the same to a victim), Vatha (wind blast), Pith (sprint), Sem (fog cloud), Gini Jala (ring of fire that traps people), Naga (a cobra that curses whoever comes close), Deva (village goes dark), Butha (invisible), Abutha (swap places with someone far away), Pissu (reversed controls), Jala (whirlpool pull), Vedi (gunpowder blast).

**යක් සාන්තිය:** three villagers dancing together at the maduwa for 10 s cures every cursed person, adds 10% to the village, and blocks curses for 30 s. If a demon joins the dance, the ritual breaks and everyone is told a demon is among the dancers.

**Activities (15):** meditation, lamps, thovil drum, well, paddy planting, coconuts, kiribath, reload, eating together, winnowing paddy, pounding rice, washing clothes at the wewa, gokkola decorations, grating coconut, scaring birds.

**Sound:** synthesised yak bera (thom, tha, mid stroke, thalampota) with a thovil rhythm and horanewa that grow louder near a ritual and during meetings.

3–12 players. 5–8 is best.

## Files

```
index.html             page + styles
js/rules.js            map data and host (game master) rules
js/net.js              networking (PeerJS / Claude room / local tabs)
js/art.js              all drawing: villagers, masks, village
js/game.js             game client
manifest.webmanifest   PWA install info
sw.js                  offline cache
icons/                 app icons
```

## 1. Put it online with GitHub Pages (free)

1. Create a new **public** repository on GitHub, e.g. `sanni`.
2. Upload every file and folder from this zip to the repository root (Add file → Upload files, or `git push`).
3. Repository **Settings → Pages** → Source: *Deploy from a branch* → Branch `main`, folder `/ (root)` → Save.
4. After a minute the game is live at `https://<your-username>.github.io/sanni/`.
5. Send the link to the team. Everyone types the **same room code** and joins. A link with the code built in: `https://<your-username>.github.io/sanni/#design`.

On a phone, "Add to Home screen" installs it like an app (full screen, own icon).

## 2. Play Store

The simplest route is a **Trusted Web Activity** built from the live GitHub Pages site:

1. Go to **pwabuilder.com**, paste your GitHub Pages URL, and choose **Package for stores → Android**.
2. Download the package (`.aab` + signing key). **Keep the key safe** — every future update needs it.
3. PWABuilder gives you an `assetlinks.json`. It must be served at `https://<your-username>.github.io/.well-known/assetlinks.json`. This means it goes in a repository named exactly `<your-username>.github.io` (folder `.well-known`). Without it, the app shows a browser address bar.
4. Create a Google Play Console developer account (one-time USD 25 fee), make a new app, upload the `.aab`, fill in the store listing (screenshots, content rating, privacy policy) and send it for review.

A custom domain (e.g. `sanni.lk`) makes step 3 simpler, because `.well-known` then sits on your own domain.

## How multiplayer works (and its limits)

- The public app uses **PeerJS** (WebRTC). The first person to open a room code becomes its **host** — their phone runs the game rules and relays everyone's moves. No server of your own.
- If the **host closes the app, the round ends** for everyone. Pick someone with a good connection to open the room first.
- It uses the free public PeerJS signalling server and Google STUN. Most home and mobile networks work. Some strict office firewalls block WebRTC; if people can't connect on office Wi-Fi, try mobile data. For a public launch, run your own PeerJS server and add a TURN server.
- Inside Claude (the artifact link), the same code uses Claude's built-in rooms instead.
- The secret demon list is only lightly hidden in the game data. Fine for friends, not cheat-proof.

## Practice alone

On the start screen: **යකා වෙලා බලන්න** puts you in a round as the demon against five computer villagers (they do chores, heal each other at the maduwa, report bodies, ring the bell if they see your mask, and argue and vote in the meeting). **ගැමියෙක් ලෙස පුහුණුව** lets you try the chores.

## Testing on one computer

Open `index.html?local` in several tabs of the same browser (serve the folder first, e.g. `npx serve .` or `python3 -m http.server`). The tabs play together without internet.

## Ideas for next versions

Sound recordings of real bera and horanewa, more maps (estate, coastal village), the 18 Sanni dance at the end of a round, proper accounts and friend lists, a dedicated server so the host can leave.

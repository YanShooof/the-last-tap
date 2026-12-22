# The Last Tap

Extract the whole archive, then open `index.html` in a WebGL-capable browser. Solo play works offline. A local save remembers the host’s current chapter in this browser. If you move the game or switch browsers, that save may stay behind.

## Start playing

- Choose **Play solo** to play as Adam with Leo as your companion. Leo helps with switches, launches, and combat.
- Choose **Host co-op** to create a room as Adam. Your friend opens this same edition, chooses **Join a friend**, and enters your five-character code to play Leo. Both devices need internet access. The connection uses PeerJS signaling and browser WebRTC. Some networks block direct connections.
- The language button switches between English and Hebrew. The game follows your browser language on first use. The gear opens audio, subtitle, motion, and look settings.
- Stand on separate gold plates and offer the handshake to leave a chapter. In co-op, both players press the handshake control. In solo, Leo responds to you.

## Controls

| Action | Desktop | Touch |
| --- | --- | --- |
| Move | WASD or arrow keys | Drag on the left |
| Look around | Drag, or turn with Q and R | Drag on the right |
| Jump or rise | Space | Up arrow |
| Crouch or dive | C | Down arrow |
| Handshake or special ability | E | Hand |
| Shoot | F | Crosshair |
| Pause | Escape or pause button | Pause button |
| Skip a memory | Enter or Skip memory | Skip memory |
| Mute | M or settings | Settings |

Flight and gravity routes steer with the movement controls. Boss arenas have a fixed camera. In the Sky Spiral, use the gold direction arrow to find the next landing. An orange edge in In Rhythm warns that a platform is about to disappear.

## עברית

חלצו את כל הקבצים ופתחו את `index.html` בדפדפן. במשחק יחיד ליאו מצטרף אליכם אוטומטית. למשחק משותף בחרו **יצירת חדר** ושלחו לחבר את הקוד בן חמשת התווים. החבר פותח את אותה גרסה ובוחר **הצטרפות לחבר**. משחק משותף דורש אינטרנט.

עמדו על שני הלוחות הזהובים ולחצו ידיים עם E או כפתור היד. בטלפון גררו משמאל כדי לזוז ומימין כדי לסובב את המצלמה.

## Sound and artwork

The built-in score and effects use Web Audio. The 122 lines per language use local recordings. The narrator plays directly from `narrator english` and `narrator hebrew`. Their timestamp mapping is in `src/audio.js`. The other dialogue uses `voices` and `voices-he`. Keep the names and folder layout intact.

For an optional recorded soundtrack, place loop-ready MP3s in `assets` and enter their filenames in [music.js](assets/music.js). The four slots cover the title, journey, tense scenes, and memories. Empty slots keep the live score. No additional assets are required.

The title painting is in [sunset.png](assets/sunset.png). The built-in imagegen tool created it from the [art prompt](tools/art-prompt.md). The characters, environments, lighting, movement, and effects render in real time. Local Three.js, PeerJS, Nunito, Heebo, and Caveat Brush licenses are in `vendor`.

## Hosting

For a web build, serve the complete extracted folder on a static HTTPS host. Use the same version on both devices. Invite links work from the hosted URL. When opened directly from disk, the game copies the room code instead.

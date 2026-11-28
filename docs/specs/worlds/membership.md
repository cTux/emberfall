# World membership, updates and acceptance

[Back to Worlds and chat](../worlds-and-chat.md).

## WORLD-01 — Discovery and membership

Worlds are public in the server directory, optionally password protected, and limited to 8 players, except the permanent playtest world which permits 32. The browser presents a server table with Name, Latency and Players columns, without a "Playing as" line. Clicking anywhere in an available server row joins that world; the name button also supports keyboard activation. Full worlds and disabled joining prevent activation across the entire row. World creation is disabled in the browser. The server creates an unlocked "Playtest Default" on first startup, visible and joinable through the normal world browser without a password. Existing permanent worlds are renamed on startup while retaining their UUID and recovery records. It retains its UUID when empty and across restarts; its host label and scene reset on the last departure, and its next player receives the host label. Creation joins the creator. A host leaving transfers the host label to the next player. Explicit leave removes the player immediately and clears automatic recovery; the final departure removes player-created worlds. In the new runtime, interrupted connections and browser navigation retain the player and world for 10 seconds, including position, portal vote and forest membership. During this grace period the player has a Reconnecting status debuff and red sprite tint, cannot move or attack, and cannot be targeted or hit by enemies. Successful recovery clears the debuff and tint. The client retries immediately after a failed connection or interruption, then once per second after repeated connection failures. It authenticates with its existing character key to resume without a password prompt. Movement input is cleared on interruption. The shared world continues running during recovery. New-runtime sessions are saved and removed when the 10-second grace period expires; failed saves retain the player for an autosave retry. World UUIDs, names, password hashes and each character's most recent authorized world are stored in the character SQLite database. Shutdown preserves world records. Restarting resets temporary scenes, positions and chat; recovery then rejoins the same world in its village with saved character progress. Recovery rejects another live session, an unauthorized character, a full world or a deleted world. If unavailable, the client shows an error and the world browser. Steam accounts provide identity; there are no private/unlisted worlds or ownership privileges.

The desktop world picker is 800 px wide including its side tabs when space allows. Playtest Default fits on one line.

![Verified desktop world picker showing the full Playtest Default name](../../images/world-browser-desktop.png)

## WORLD-02 — Client updates

The first versioned release is `1.0.375` and increases its patch number once per merge
to main (`1.0.376`, `1.0.377`, …). Both builds embed the version derived from the
same Git revision. The bottom-right circle is green when client and server
versions match, yellow when the connected server reports a different or unknown
version, and red when the server is unavailable, including reconnect attempts.
Hovering the circle shows the client and server versions. A mismatch warns
without interrupting gameplay. A newer app build also shows yellow and never
reloads automatically; players refresh manually when ready. Each latency reply
reports the running server version. Missing
replies for five seconds close the connection and begin recovery.

![Concept preview: matching, mismatched and unavailable server indicators.](../../images/server-versions.svg)

Every production client build embeds a unique build ID and emits matching `version.json`. Before resuming gameplay on each WebSocket connection, the client requests that file with `cache: no-store`. Failed, malformed or timed-out checks retry the connection; a different build ID shows an update warning and allows gameplay to resume without reloading. The current world UUID is saved in per-tab `sessionStorage` on successful join, restored on page load and cleared on explicit leave or rejected recovery. Production character identity belongs to the Steam account; the HttpOnly login session authorizes recovery. Browsers with disabled storage can recover within the current page, but cannot guarantee recovery across reloads.

## Acceptance

- Creating joins the creator; wrong passwords and full worlds reject entry. Other worlds receive no state or chat.
- Leaving transfers the host label; the last departure removes a player-created world but preserves the permanent world.
- On interruption, immediately show the world browser's server list, close gameplay dialogs and clear the displayed world while preserving the recovery target. Resume automatically when the server is available, without duplicating the player or losing position, vote or scene within the grace period. After server restart, authorized recovery enters the village.
- Explicit leave revokes recovery. Failed build checks retry; changed build IDs warn without automatic reloads or blocking gameplay.
- Typing never moves the character. Invalid or rate-limited chat is rejected; only the newest ten messages remain.
- System messages do not overwrite speech bubbles or consume player chat cooldowns.

Evidence: [worlds.test.ts](../../../packages/server/src/worlds.test.ts), [reconnect.test.ts](../../../packages/server/src/reconnect.test.ts), [update-recovery.test.ts](../../../packages/server/src/update-recovery.test.ts), [chat.test.ts](../../../packages/server/src/chat.test.ts), [client recovery](../../../tests/reconnect.spec.ts), [Steam recovery](../../../tests/accounts.spec.ts).

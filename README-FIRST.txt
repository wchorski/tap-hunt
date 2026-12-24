TAPHUNT | THE ZENITH CREATIVE
Standalone NFC scavenger hunt — prototype v9 — cinematic final gateway reveal
===========================================

PURPOSE
-------
This package contains the mobile-friendly TapHunt web application, including
the three collectible fragments, any-order collection, adaptive clues, the locked final checkpoint,
the animated gateway, three shard reveal videos, a seven-second gateway unlock video, a camera overlay preview
and NFC checkpoint URLs.

The website runs entirely in a browser. No WordPress plugins, external scripts,
API keys, paid services, build commands, or database are required for this
prototype. It is not a WordPress plugin or a WordPress theme. Do not upload
this ZIP to WordPress's plugin or theme installer.

INSTALLATION (FOR THE HOSTING ADMINISTRATOR)
------------------------------------------
1. In the existing web hosting control panel (cPanel, Plesk, or equivalent),
   create a new subdomain named taphunt.thezenithcreative.com. Give the subdomain
   its own dedicated document root / website folder, separate from the main
   WordPress site's files.
2. Extract this ZIP. Upload the *contents* of the website folder into the new
   subdomain's document root using your hosting file manager, SFTP, or FTP:
     index.html
     style.css
     app.js
     logic.js
     reveal.js
     gateway-electric.js
     media/shard-lumen.mp4
     media/shard-echo.mp4
     media/shard-ember.mp4
     media/gateway-unlock.mp4
     media/shard-lumen.webp
     media/shard-echo.webp
     media/shard-ember.webp
     media/gateway-unlock.webp
     media/socket-lumen.png
     media/socket-echo.png
     media/socket-ember.png
   The index.html file should sit directly in the subdomain's document root.
   Keep those files and the media folder together. Serve .js files as
   JavaScript and .mp4 files as video/mp4.
3. Ask the hosting provider for the exact public IP address or CNAME target
   required for the subdomain. The domain owner should add ONLY the new DNS
   record(s) for taphunt in Wix:
   - If the host supplies an IPv4 address: A record, host name taphunt,
     value the provider's IPv4 address.
   - If the host supplies a CNAME target: CNAME record, host name taphunt,
     value the provider's hostname.
   Use the specific DNS records the hosting provider requires. Do not create
   both A and CNAME records for the same hostname. Do not change or remove
   the main website's A, CNAME, MX, TXT, nameservers or email records.
   If old taphunt records from a previous setup were entered, replace the
   conflicting taphunt record and remove obsolete verification records only
   after confirming they belong to that previous setup.
   Typical TTL: 1 hour. DNS propagation may take time.
4. Enable a trusted HTTPS/SSL certificate for taphunt.thezenithcreative.com
   through the hosting control panel. Force HTTPS only after SSL is active.
   HTTPS is necessary for the camera preview to work in supported browsers.
5. Visit https://taphunt.thezenithcreative.com/ and confirm the game loads.

If your WordPress account does not offer access to a custom subdomain and
its static document root, ask the current hosting provider about supporting
a separate static site. A standard WordPress content editor alone is not
enough to deploy these files as a standalone application.

UPGRADING AN EXISTING INSTALLATION
----------------------------------
Because the permanent domain already works, no DNS or NFC changes are
required. Back up the current site, then replace the contents of its
document root with the contents of the new website folder, including
reveal.js and the entire media folder. The NFC tag identifiers and URLs
have not changed. The original browser storage key is retained, so
existing progress remains. Version 9 includes cache-busting query strings
for the changed stylesheet and app script. It also ignores accidental
spaces or capitalization in checkpoint codes and removes referral tracking
parameters from the address bar after loading. If a browser still shows the
old version, clear the site cache or use a private tab to test.

SHARD REVEAL AND HAPTICS
----------------------
Each valid, newly collected artifact automatically shows a five-second
vertical H.264 MP4 before revealing the updated clue and inventory.
The video starts automatically, muted and inline, without a Play reveal button.
If video autoplay is refused or startup fails, a one-shot animated WebP copy
plays automatically. The Skip button advances to the description.
Reduced-motion users bypass the video. Duplicate and invalid scans do not
replay the animation.

The first successful final-tag scan after collecting all three shards plays
a seven-second full-screen gateway reveal: kaleidoscopic plasma, three
converging crystals and a luminous portal opening. Stronger timed haptics
accompany the climax. The electric border stays inside the portrait stage
when viewed on desktop and fits the phone viewport on mobile. An early final scan remains locked, and re-scanning an
unlocked gateway does not repeat its video. Skip and reduced-motion settings
also apply to the finale.

Supported browsers attempt continuous vibration for each five-second shard
reveal, and two-second pulses with short rests during the seven-second
finale. Haptics stop at the description/main page, when playback pauses or
when the page is hidden. Android browsers may require a direct tap on the
web page before vibrating, so Tap for vibration appears only when needed. iPhone Safari does not provide
the standard web Vibration API. Some other browsers or device settings
also disable it. In those cases the visual reveal still works.

NFC PROGRAMMING (FOR BRIAN)
--------------------------
Wait until HTTPS and the subdomain work before writing permanent tag URLs.
Program each NTAG215 tag as a URL / URI record using NFC Tools. Keep the
tags rewritable while testing.

NFC 1 — Lumen:
https://taphunt.thezenithcreative.com/?tag=v7m2q

NFC 2 — Echo:
https://taphunt.thezenithcreative.com/?tag=x4r8c

NFC 3 — Ember:
https://taphunt.thezenithcreative.com/?tag=k9p3s

NFC 4 — Gateway (final):
https://taphunt.thezenithcreative.com/?tag=z6n1w

Each player should open all four tags using the same phone and browser.
The physical tags hold these links; the website handles the game.
Phone OS behavior may require the player to tap a notification.

TESTING
-------
Player mode:
https://taphunt.thezenithcreative.com/

Demo mode (testing controls enabled, separate saved progress):
https://taphunt.thezenithcreative.com/?demo=1

1. Open demo mode. Tap the final tag before collecting the fragments;
   confirm that it is locked.
2. Try fragment 3 first; confirm that Ember is collected and the other
   two fragments remain empty.
3. Simulate the remaining tags in either order. Each new fragment
   should play a full-screen, muted five-second crystal video followed by
   the description and a clue to a missing fragment before the interface.
   Try scanning a duplicate; confirm the count does
   not increase and its reveal video does not replay.
4. Verify the final clue appears only after all three are collected.
5. Simulate the final tag. Confirm the seven-second cinematic plays, then
   the animated gateway unlocks. Scan again; the cinematic must not replay.
6. Refresh to confirm progress remains saved. Use Restart to clear progress.
7. Test the four actual NFC URLs in player mode on Android and iPhone,
   including the final tag before collecting the other three.
8. On a compatible phone, allow the camera when you choose Open camera
   preview after unlocking. Confirm Close camera stops the camera.
   If permission is denied, the animated art remains available.

CUSTOMIZATION
-------------
Edit website/logic.js for the sample clue titles, clues, fragment names,
colors and checkpoint identifiers. If identifiers change, the physical NFC
tags must be reprogrammed. The sample clues reference a bookshelf, window,
speaker and mirror; change them to your real hunt locations before deployment.
Edit index.html and style.css for player-facing copy and visual styling.
The portal and fragment artwork are rendered procedurally by app.js.

PROTOTYPE LIMITATIONS
---------------------
This version stores progress locally in the user's browser, so it is not
secure against a participant modifying browser storage or sharing checkpoint
URLs. Demo mode is a testing tool, not an administrator authentication system.
Clearing storage, switching browser, or changing devices may reset player
progress. It requires connectivity to load the website.

The final artwork is an animated canvas with an optional live camera overlay
(not image-tracked, spatially anchored, or true WebAR). For a public commercial
deployment, add server-side anonymous sessions and checkpoint validation,
secure access to final artwork assets, real AR tracking, and device testing.

No external platform is required for these website files.

ENTRANCE QR CODE (new in v9)
---------------------------
Print a QR code pointing to:
https://taphunt.thezenithcreative.com/?start=1

This opens the welcome guide and lets a new player select any of the three
starting clues. Selecting a clue does NOT award a crystal or unlock any tag.
A returning player can select from remaining fragments or resume the Gateway.
The standard four NFC URLs remain unchanged, and NFC scans skip the welcome
screen. After starting, the selected clue is saved in the same browser until
the next unique fragment is acquired. The intro is also linked from How to play.

TAPHUNT | THE ZENITH CREATIVE
Standalone NFC scavenger hunt — prototype v1
===========================================

PURPOSE
-------
This package contains the mobile-friendly TapHunt web application, including
the three collectible fragments, sequential clues, the locked final checkpoint,
the animated gateway, a camera overlay preview and NFC checkpoint URLs.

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
   The index.html file should sit directly in the subdomain's document root.
   Keep the four files together. Serve .js files as JavaScript.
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
2. Try fragment 2 before fragment 1; confirm it is rejected.
3. Simulate fragment 1, then fragment 2, then fragment 3. Try scanning
   a duplicate; confirm the count does not increase.
4. Verify the final clue appears only after all three are collected.
5. Simulate the final tag. Confirm the animated gateway unlocks.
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

No external platform is required for these four website files.

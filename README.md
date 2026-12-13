# Turbo Arena

## Run

Turbo Arena is an original, stylized 3D car-soccer game. Serve this folder with any static web server and open `index.html`. The 3D engine is included locally in `vendor/three.min.js`; there is no build step, package installation, or game server. The Three.js license is in `vendor/THREE-LICENSE.txt`.

## Play online

The game connects players directly with WebRTC:

1. Player 1 selects **Create Invite** and sends the generated code to Player 2.
2. Player 2 pastes it and selects **Accept Offer**, then sends the generated answer code back.
3. Player 1 pastes the answer and selects **Connect Answer**.

The host plays blue; Player 2 plays orange. Use WASD or the arrow keys to drive, Shift to boost, Space to jump, and R to start a new match. Connection codes include network connection details, so only share them with the person you intend to play with.

WebRTC uses Google's public STUN service to help peers connect. Some restrictive networks require a TURN relay, which would need an external service; in those networks, a direct connection may fail.

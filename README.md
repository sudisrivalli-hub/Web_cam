# Prism Live Camera

A dependency-free browser webcam app with 15 live visual looks, Snapchat-inspired face lenses, and photo capture.

## Run it

Camera access only works from a secure context, so do not open `index.html` directly from the file system.

1. Open the `outputs` folder in a terminal.
2. Start any static server, for example: `python -m http.server 8000`.
3. Visit `http://localhost:8000` in a current desktop or mobile browser.
4. Select **Enable camera** and grant the browser permission.

On a phone, open the app over HTTPS; the camera-switch icon toggles front and rear cameras when available.

## Capture behavior

The download button (or Space bar) saves a PNG. The capture canvas mirrors the preview and applies the same filter string and selected lens as the live video, so the saved image matches the shown look.

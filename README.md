# Tohir Atabayev: portfolio

My personal website, told through a 3D chess set.

Plain HTML, CSS and JavaScript with no build step. The chess pieces, board and lighting are modelled in code in `scene.js` using three.js (MIT licence, included as `three.js`). `main.js` ties the camera to the scroll position and runs the mate-in-one puzzle.

Run it locally:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

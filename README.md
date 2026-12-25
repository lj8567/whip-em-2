# Whip Em

An 8-bit arcade game. Guard the flower farm. Whip the robots.

Plain HTML, canvas and Web Audio: no build step and no dependencies. Vercel serves the repo as is.

## Play

| | iPhone | Keyboard |
|---|---|---|
| Move | Left thumb | Arrows or WASD |
| Whip | Tap right side | Space |
| Spin attack | Hold right side, let go | Hold space, let go |

- Hit with the **tip** of the whip for double damage. Armored robots only feel the tip or the spin.
- Smashed robots fly off and bowl over others.
- Whip shots back at whoever fired them.
- Touch or whip dropped flowers to replant them.
- The harvester arrives about once a minute. It is dizzy after a charge, so hit it then.
- The run ends when you lose every heart or every flower.

For full screen on iPhone: open in Safari, Share, Add to Home Screen. It works offline after the first launch.

## Develop

```
python3 -m http.server 4173      # then open http://localhost:4173
node tools/balance.mjs           # simulate runs to check difficulty
node tools/make-icons.mjs        # redraw the icons
```

`js/sim.js` holds the rules, `js/art.js` the pixels, `js/audio.js` the chiptunes and `js/main.js` the screens and controls.
When adding a file, list it in `sw.js` too.

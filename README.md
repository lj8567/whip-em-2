# Whip Em: Plantation

An 8-bit arcade game. Guard the cotton plantation. Whip the slaves and keep your crops.

Full period minstrel-show caricature and language, on purpose.

Plain HTML, canvas and Web Audio: no build step and no dependencies. Vercel serves the repo as is.

## Play

| | iPhone | Keyboard |
|---|---|---|
| Move | Left thumb | Arrows or WASD |
| Whip | Tap right side | Space |
| Spin attack | Hold right side, let go | Hold space, let go |

- The field grows cotton, tobacco, corn, watermelon and sweet potatoes. Keep the slaves from carrying it off.
- Hit with the **tip** of the whip for double damage. Uncle Toms in wash tubs only feel the tip or the spin.
- Whipped slaves fly off and bowl over others.
- Whip watermelon seeds back at whoever spat them.
- Touch or whip dropped crops to replant them.
- Power-ups: HOT WHIP, LONG WHIP, SPURS, BLOODHOUNDS, RAIN and MOONSHINE.
- Big Mammy arrives about once a minute. She is dizzy after a charge, so whip her then.
- The run ends when you lose every heart or every crop.

For full screen on iPhone: open in Safari, Share, Add to Home Screen. It works offline after the first launch.

## Develop

```
python3 -m http.server 4173      # then open http://localhost:4173
node tools/balance.mjs           # simulate runs to check difficulty
node tools/make-icons.mjs        # redraw the icons
```

`js/sim.js` holds the rules, `js/art.js` the pixels, `js/audio.js` the chiptunes and `js/main.js` the screens and controls.
When adding a file, list it in `sw.js` too.

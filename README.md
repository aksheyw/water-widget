<div align="center">

# 💧 Three Bottles: a water widget that looks like a game

### Drink three bottles a day. Fill a reactor, win back three lives, or jump to warp.

![designs](https://img.shields.io/badge/designs-3-D97757) ![pictures](https://img.shields.io/badge/pictures-48-0E9384) ![rendered in](https://img.shields.io/badge/rendered%20in-Blender-1B2A4A) ![license](https://img.shields.io/badge/license-MIT-green)

<img src="docs/demo.webp" width="100%"
     alt="The three designs side by side, each going from zero to three bottles. Core: three reactor tanks fill with blue coolant one by one while the room turns from red to orange to blue to green. Three lives: three pixel hearts fill from the bottom up, from GAME OVER? to FULL HP!. Warp: the stars outside a starship window stretch into streaks, from Adrift to Warp 3.">

</div>

---

A widget is the small live panel you put on your phone's home screen. This one counts bottles of water: tap once per bottle, and the scene changes with you. This repo holds the pictures it loads. The widget's code isn't here.

## Why I built it

The first designs I looked at were too boring to put on a home screen. I wanted one worth looking at, so I took the ideas from sci-fi and games and made the scene itself the count. An empty tank or a dark heart is a bottle you still have to drink.

## The three designs

| Design | 0 of 3 | 1 of 3 | 2 of 3 | 3 of 3 |
|---|---|---|---|---|
| **Core** | Core critical | Core unstable | Core holding | Core stable |
| **Three lives** | Game over? | Low HP | Healing | Full HP! |
| **Warp** | Adrift | Warp 1 | Warp 2 | Warp 3 |

<img src="docs/every-scene.jpg" width="100%"
     alt="A grid of all twelve scenes. Each row is one design, Core, Three lives and Warp, and each column is one count, from 0 of 3 to 3 of 3.">

Every scene is an original design. None of them copies a real game, film or show.

## Use the pictures in your own widget

Every picture has a fixed address:

```
https://raw.githubusercontent.com/aksheyw/water-widget/main/v2/<design>-<cut><count>.jpg
```

- `<design>` is `core`, `hp` (Three lives) or `warp`.
- `<cut>` is the shape: `s`, `m`, `w` or `x`.
- `<count>` is `0` to `3`.

For example, [`core-w2.jpg`](https://raw.githubusercontent.com/aksheyw/water-widget/main/v2/core-w2.jpg) is the wide Core scene after two bottles.

<details>
<summary><b>🔍 Which cut to use, and why there are four</b></summary>

<br>

Phones let you stretch a widget to almost any shape, and one picture can't fit them all without cutting off the words. Divide the widget's width by its height, then pick:

| Width ÷ height | Cut | Size in pixels |
|---|---|---|
| Under 0.97 | `s` | 640 × 1143 |
| 0.97 to 1.5 | `m` | 900 × 928 |
| 1.5 to 2 | `w` | 1122 × 708 |
| 2 and over | `x` | 1440 × 480 |

Center the picture and let it fill the widget. The wall and floor run past the edges, so they get cropped and the words don't. This holds for shapes from about twice as tall as wide to three times as wide as tall.

<img src="docs/four-cuts.jpg" width="100%"
     alt="The Healing scene from Three lives in its four cuts, from tall to extra wide. The words and the hearts are whole in each one.">

</details>

<details>
<summary><b>🔧 How the scenes were made</b></summary>

<br>

- Each scene is a 3D model built by a Python script and rendered in [Blender](https://www.blender.org) with Cycles, its ray-tracing renderer. The glow is added afterwards with OpenCV.
- `s` and `w` are separate renders with their own layout. `m` and `x` are the wide render with its walls and floor extended.
- I chose the ideas and turned down the ones that didn't work. Claude, Anthropic's AI assistant, wrote the scripts.
- The lettering is [Archivo](https://github.com/Omnibus-Type/Archivo) and Press Start 2P.

</details>

<details>
<summary><b>📦 What's in this repo</b></summary>

<br>

| Folder | What it is |
|---|---|
| `v2/` | The 48 current pictures: 3 designs × 4 counts × 4 cuts |
| `v1/` | The first 24 pictures. Kept so that any widget still pointing at them keeps working. |
| `docs/` | The pictures on this page |

What changed between them is in [CHANGELOG.md](CHANGELOG.md).

</details>

## Author

Akshey Walia · [LinkedIn](https://www.linkedin.com/in/aksheywalia/) · [aksheywalia.com](https://www.aksheywalia.com)

## License

MIT. See [LICENSE](LICENSE).

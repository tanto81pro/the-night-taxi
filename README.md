# The Night Taxi

A realistic first-person horror game that runs in your browser. You drive a taxi through a rainy city at night. Look at every passenger before you open the door: not everyone waiting in the rain is human. You have two bullets a night.

**Play:** https://tanto81pro.github.io/the-night-taxi/

- Five nights, an ending, and an endless mode
- Turkish and English, with voices
- Thirteen destinations, from a lighthouse to an amusement park, with intersections, red lights and U-turns on the way
- W/S gas and brake, Shift speed up, A/D steer and pick a turn, Z U-turn, mouse look, F flashlight, 6 look closer, G gun, Tab rules
- On a phone or tablet: turn it sideways, slide the left pad to steer, use the pedals on the right, drag anywhere to look around
- Play together: up to three people share one taxi with a six-character code. One drives, the others question passengers, hold the flashlight and shoot
- Install it as an app from the menu (phone or computer); once installed it also opens without internet
- Best with headphones. Contains sudden scares, loud sounds and flickering lights.

## Türkçe

Tarayıcıda oynanan gerçekçi bir korku oyunu. Gece taksicisisin. Kapıyı açmadan önce yolcuya iyice bak, çünkü yağmurda bekleyen herkes insan değil. Her gece sadece iki mermin var.

## Credits

- Idea, design and testing: tanto81pro. Code: written with Claude.
- People: MakeHuman and Ara 3D (CC0). Motion: mocap.cs.cmu.edu (created with funding from NSF EIA-0196217).
- Engine: [three.js](https://threejs.org) (MIT). Voices are AI generated with Supertonic 3.

## Playing together

The driver's device runs the game. `sunucu/` holds the small room server (Cloudflare Workers, Durable Objects): it stamps every seat, drops unknown messages, limits rates and closes a room when it sees impossible speed, money or bullets. Local test: `node sunucu/yerel.mjs`.

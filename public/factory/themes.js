/* The looks a visitor can switch between. Each has a name, two dots of colour for its button, and the values the 3D
   room is painted and lit with. The matching screen colours are in index.html under [data-theme=...].
   Every look starts from "festive" and lists only what it changes. In all of them yellow bins still mean "needs you". */
(function () {
  "use strict";
  var festive = {
    // building: upper wall and lower wall surface and colour, steel frame, floor
    wallPic: "sheet", wall: "#6e1a24", dadoPic: "plaster", dado: "#4b1a1e", frame: "#2b2326", grey: "#7d7a78", floor: "#a39c97", floorK: 1, aisle: "92,20,28", line: "226,170,44",
    // paint: machines and truck (red), beams and guards (gold), trims (pale), rack posts, and how metallic the paint looks
    red: "#a3121f", gold: "#dca32c", pale: "#d9cdb9", post: "#8d1420", postHi: "#c03a40", metal: .15,
    bin: "#b0141f", low: "#ffc21a", empty: "#4b3a3c", signBg: "#1a0a0c", signFg: "#ffd257", signEdge: "#8c6a24", act: "#b3131f", plate: "#7a0f19", plateFg: "#ffcf4a", cloth: "#6d141d", cloth2: "#7b1a22", vest: "#c4141f", band: "#e8b52e", hat: "#e8a91c", lampTint: "#ffb8a4",
    // outside
    sky: "#0d0507", night: "#060203", yard: "#4a3d3e", yardGlow: .55, pools: ["255,165,62", "230,24,40", "120,20,34"], cover: "#ffffff", coverK: 0, turf: 0, view: ["#5b3423", "#d99a58", "#ffe0a6"], blot: "40,16,10", window: "#ffd08a", windowK: 1,
    // light: tubes, bulbs, sun (key), sky (hemi), lamps (fill), reflections (env), glow and grade
    neonA: "#ff1c22", neonAK: 3.6, neonB: "#ffc05a", neonBK: 2.6, strip: 1, bulbs: ["#ffc85e", "#ff2a2a", "#ffe7b4"], key: "#fff6ea", keyK: 2.7, hemiA: "#fff0e2", hemiB: "#3a1a1c", hemi: .6, rim: .8, fill: 4.6, env: .68, envTint: "#fff3e6", bloom: .38, shade: "#4a0c1a", light: "#fff5e2", vig: .34, lampK: 7
  };
  window.THEMES = {
    pro: { name: "Professional", dots: ["#ffffff", "#1f5fc0"], bar: "#eef4fb", look: {
      wall: "#dce4ec", dado: "#3b6cab", frame: "#3d4855", grey: "#9aa4ae", floor: "#d3d8dd", floorK: 1.75, aisle: "44,92,160", line: "240,198,30", red: "#1c57ab", gold: "#e4eaf0", pale: "#eef1f4", post: "#1c4f9c", postHi: "#4b82cf",
      bin: "#1f5fc0", empty: "#94a1ae", signBg: "#0f2f5f", signFg: "#ffffff", signEdge: "#8fb4e6", act: "#1a56b0", plate: "#0f3a7a", plateFg: "#ffffff", cloth: "#1d3f73", cloth2: "#2d5a99", vest: "#d8e01c", band: "#1d4f9e", hat: "#f3f5f7", lampTint: "#dfe8f2",
      sky: "#c3dbf5", night: "#8fa9cb", yard: "#c9ced4", yardGlow: 0, cover: "#cfd6dd", coverK: .7, view: ["#6fa8e6", "#b9d8f6", "#eef6fd"], blot: "255,255,255", window: "#e6f2ff", windowK: 1.15,
      neonA: "#5aa2ff", neonAK: 1.5, neonB: "#cfe4ff", neonBK: 1.3, strip: .35, bulbs: null, key: "#fffdf8", keyK: 2.9, hemiA: "#f2f7ff", hemiB: "#8b97a5", hemi: 1.25, rim: .35, fill: 1.1, env: .8, envTint: "#ffffff", bloom: .1, shade: "#1a2c48", light: "#ffffff", vig: .06, lampK: 4 } },
    winter: { name: "Winter", dots: ["#eaf5ff", "#2f86c9"], bar: "#0a1626", extra: "winter", look: {
      wall: "#5f86ab", dado: "#2b4a6b", frame: "#24323f", grey: "#7f8e9b", floor: "#a9b6c2", floorK: 1.6, aisle: "30,74,116", line: "228,238,246", red: "#2873ae", gold: "#dbe6ef", pale: "#dfe8ef", post: "#1f5f95", postHi: "#5fa3d8",
      bin: "#2a7fc0", empty: "#5a6d7f", signBg: "#0a1c2e", signFg: "#e6f5ff", signEdge: "#5f9ccb", act: "#1f6fae", plate: "#123f66", plateFg: "#e6f5ff", cloth: "#1c4467", cloth2: "#2c628f", vest: "#c21f2e", band: "#e8eef2", hat: "#eef3f6", lampTint: "#c9dcec",
      sky: "#223a56", night: "#0c1829", yard: "#56687c", yardGlow: .5, pools: ["255,206,140", "70,150,230", "40,80,130"], cover: "#dbe8f5", coverK: .94, view: ["#16304d", "#4a7ba9", "#b9d6ec"], blot: "230,242,255", window: "#bfe0fa", windowK: .9,
      neonA: "#4fbcff", neonAK: 2.6, neonB: "#ffe0b0", neonBK: 2, strip: .8, bulbs: ["#fff1d0", "#8fd3ff", "#ffffff"], key: "#d6e8ff", keyK: 2.3, hemiA: "#dcecff", hemiB: "#33475c", hemi: 1.05, rim: .7, fill: 7, env: .82, envTint: "#e2efff", bloom: .3, shade: "#0c2340", light: "#f1f8ff", vig: .24 } },
    green: { name: "Greenery", dots: ["#e9f3dc", "#2f7a45"], bar: "#eef5e6", extra: "green", look: {
      wallPic: "plaster", wall: "#ece6d3", dado: "#5d8763", frame: "#2f4a39", grey: "#8c9488", floor: "#cfcabb", floorK: 1.5, aisle: "58,104,70", line: "238,200,44", red: "#2b6b41", gold: "#e6e2cf", pale: "#efeadb", post: "#24603a", postHi: "#5a9a6d",
      bin: "#2f7f4b", empty: "#98a292", signBg: "#17382a", signFg: "#f2f7df", signEdge: "#7fae82", act: "#1f6a41", plate: "#1c4a30", plateFg: "#f2f7df", cloth: "#2b5a3b", cloth2: "#7a5a34", vest: "#d6dd2a", band: "#2b6b41", hat: "#f1efe4", lampTint: "#d8e4cf",
      sky: "#bfdff0", night: "#7fa3a6", yard: "#8a8578", yardGlow: 0, cover: "#b4cf6e", coverK: 1, turf: 1, view: ["#8fb98a", "#cfe3c0", "#f3f8ee"], blot: "70,112,62", window: "#f6faee", windowK: 1,
      neonA: "#f2f4e6", neonAK: .85, neonB: "#fff3cf", neonBK: 1.2, strip: .25, bulbs: null, key: "#fff4d8", keyK: 3.4, hemiA: "#eaf6ff", hemiB: "#6f7f52", hemi: 1.05, rim: .3, fill: 1.2, env: .74, envTint: "#fbfff2", bloom: .12, shade: "#1c3322", light: "#fffbe8", vig: .1, lampK: 4 } },
    steel: { name: "Steel and brick", dots: ["#b9c2ca", "#8c3a2c"], bar: "#17181a", look: {
      wallPic: "brick", wall: "#c0a09b", dadoPic: "brick", dado: "#98807c", frame: "#666d73", grey: "#a0a6ab", floor: "#b4b5b5", floorK: 1.3, aisle: "70,74,78", line: "232,190,40", red: "#a3acb4", gold: "#d2d8dd", pale: "#dcdfe0", post: "#7f8890", postHi: "#b3bbc2", metal: .55,
      bin: "#7a8a98", empty: "#54585c", signBg: "#1b1d1f", signFg: "#f3efe6", signEdge: "#8f979d", act: "#7e2d22", plate: "#33383c", plateFg: "#f3efe6", cloth: "#4a2f28", cloth2: "#6a4336", vest: "#d8c21c", band: "#d9dcde", hat: "#eceae4", lampTint: "#9aa1a6",
      sky: "#2a2d31", night: "#0c0d0e", yard: "#5a5a5b", yardGlow: .5, pools: ["255,196,120", "150,160,170", "70,72,78"], view: ["#6b7a88", "#b3bec7", "#e8ebec"], blot: "60,66,72", window: "#e3e9ee", windowK: .95,
      neonA: "#ffe3b8", neonAK: 1.9, neonB: "#ffd9a0", neonBK: 1.7, strip: .6, bulbs: ["#ffcf7d", "#ffd998", "#ffc66e"], key: "#fff7ec", keyK: 3.2, hemiA: "#f3f3f2", hemiB: "#4a4643", hemi: .95, rim: .5, fill: 4.2, env: .85, envTint: "#f7f7f7", bloom: .3, shade: "#1c1a1a", light: "#fff6e8", vig: .28 } },
    festive: { name: "Festive", dots: ["#ffcb2e", "#c4141f"], bar: "#120609", look: festive }
  };
})();

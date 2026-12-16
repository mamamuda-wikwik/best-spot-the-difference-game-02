// Level definitions: three pasar malam scenes, each with 9 differences
// planted by design. A difference is a circle (x, y, r in the 600x450 scene
// space) plus the id scenes.js checks when painting the right-hand twin.
// The label is shown in the toast when a player finds it.

import { paintSateRow, paintFerris, paintHarbor } from './scenes.js';

export const LEVELS = [
  {
    id: 'sate-row',
    name: 'Gerobak Sate Row',
    short: 'Sate Row',
    blurb: 'Satay smoke, iced tea and one very smug cat.',
    time: 150,
    paint: paintSateRow,
    diffs: [
      { id: 'star',    x: 92,  y: 54,  r: 27, label: 'The bright star went out' },
      { id: 'bulb',    x: 300, y: 101, r: 26, label: 'A string bulb changed colour' },
      { id: 'price',   x: 314, y: 240, r: 36, label: 'Satay price crept up: 10K → 15K' },
      { id: 'lantern', x: 396, y: 234, r: 30, label: 'The amber lantern turned violet' },
      { id: 'skewer',  x: 368, y: 260, r: 26, label: 'One skewer left the grill' },
      { id: 'awning',  x: 492, y: 202, r: 40, label: 'Bakso awning swapped teal for pink' },
      { id: 'balloon', x: 560, y: 148, r: 34, label: 'The red balloon floated away' },
      { id: 'cat',     x: 434, y: 254, r: 30, label: 'The counter cat slipped off' },
      { id: 'hat',     x: 438, y: 390, r: 32, label: 'Someone lost their hat' },
    ],
  },
  {
    id: 'ferris',
    name: 'Ferris Wheel Fairground',
    short: 'Ferris Wheel',
    blurb: 'Cabins, balloons and a duck-shoot stall.',
    time: 165,
    paint: paintFerris,
    diffs: [
      { id: 'moon',       x: 64,  y: 64,  r: 36, label: 'The crescent moon filled in' },
      { id: 'cabin',      x: 232, y: 80,  r: 38, label: 'Top cabin repainted cyan' },
      { id: 'bulb2',      x: 103, y: 140, r: 26, label: 'A fairground bulb burned out' },
      { id: 'flag',       x: 488, y: 206, r: 30, label: 'Booth flag changed colour' },
      { id: 'balloons',   x: 522, y: 178, r: 34, label: 'One balloon escaped the bunch' },
      { id: 'ticket',     x: 470, y: 266, r: 36, label: 'Ticket price rose: 5K → 8K' },
      { id: 'cabinlight', x: 380, y: 236, r: 30, label: 'A cabin window went dark' },
      { id: 'candy',      x: 38,  y: 256, r: 34, label: 'Cotton candy turned blue' },
      { id: 'ducks',      x: 132, y: 370, r: 28, label: 'A prize duck ducked out' },
    ],
  },
  {
    id: 'harbor',
    name: 'Harbor Night Market',
    short: 'Harbor',
    blurb: 'Fishing boats, grilled fish and lighthouse light.',
    time: 180,
    paint: paintHarbor,
    diffs: [
      { id: 'gull',        x: 262, y: 72,  r: 26, label: 'One seagull flew home' },
      { id: 'sign',        x: 121, y: 240, r: 44, label: 'Grilled fish became grilled prawns' },
      { id: 'docklantern', x: 222, y: 226, r: 28, label: 'Warung lantern turned green' },
      { id: 'sail',        x: 274, y: 316, r: 38, label: 'The sail gained pink stripes' },
      { id: 'boatlantern', x: 414, y: 292, r: 28, label: 'Boat lantern changed colour' },
      { id: 'lighthouse',  x: 520, y: 257, r: 32, label: 'A lighthouse stripe turned teal' },
      { id: 'crate',       x: 330, y: 289, r: 28, label: 'Top crate was carried off' },
      { id: 'reflection',  x: 96,  y: 398, r: 30, label: 'Moonlight broke on the water' },
      { id: 'crab',        x: 58,  y: 424, r: 28, label: 'The harbour crab scuttled away' },
    ],
  },
];

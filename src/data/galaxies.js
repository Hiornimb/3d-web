export const GALAXIES = [
  {
    id: 'milky-way',
    name: 'Milky Way',
    type: 'Barred spiral',
    description:
      'Our home galaxy: a barred spiral of several hundred billion stars, with the Sun tucked into the Orion Arm about 26,000 light-years from the core.',
    stats: [
      { label: 'Diameter', value: 100000, unit: 'ly' },
      { label: 'Stars', value: 250, unit: 'billion' },
      { label: 'Distance', value: 0, unit: 'ly — home' },
    ],
    detail:
      'At its center lies Sagittarius A*, a supermassive black hole four million times the mass of the Sun. The Sun takes about 230 million years to orbit the galactic core once.',
    params: { arms: 4, spin: 1.1, radius: 5, randomness: 0.32, bar: 1.1, bulge: 0.9, thickness: 0.12, inside: '#ffd9a8', outside: '#4f7dff', seed: 11 },
  },
  {
    id: 'andromeda',
    name: 'Andromeda',
    type: 'Spiral · M31',
    description:
      'The nearest large galaxy and the most distant object visible to the naked eye, racing toward the Milky Way at 110 km/s.',
    stats: [
      { label: 'Diameter', value: 220000, unit: 'ly' },
      { label: 'Stars', value: 1, unit: 'trillion' },
      { label: 'Distance', value: 2.5, unit: 'million ly' },
    ],
    detail:
      'In roughly 4.5 billion years Andromeda and the Milky Way will merge into a single giant elliptical galaxy sometimes nicknamed “Milkomeda”.',
    params: { arms: 2, spin: 1.6, radius: 5, randomness: 0.42, bar: 0, bulge: 1.2, thickness: 0.1, inside: '#ffe3b8', outside: '#8f8bff', seed: 23 },
  },
  {
    id: 'whirlpool',
    name: 'Whirlpool Galaxy',
    type: 'Grand-design spiral · M51',
    description:
      'A textbook grand-design spiral whose sweeping arms are being stirred by a close encounter with its small companion, NGC 5195.',
    stats: [
      { label: 'Diameter', value: 76000, unit: 'ly' },
      { label: 'Stars', value: 160, unit: 'billion' },
      { label: 'Distance', value: 23, unit: 'million ly' },
    ],
    detail:
      'The gravitational tug of its neighbor compresses gas along the arms, igniting bright pink star-forming regions that trace the spiral.',
    params: { arms: 2, spin: 2.3, radius: 5, randomness: 0.24, bar: 0, bulge: 0.7, thickness: 0.08, inside: '#fff1d0', outside: '#ff6fd0', seed: 37, companion: true },
  },
  {
    id: 'sombrero',
    name: 'Sombrero Galaxy',
    type: 'Lenticular spiral · M104',
    description:
      'Seen nearly edge-on, a brilliant central bulge rises above a dark lane of dust, giving it the shape of a wide-brimmed hat.',
    stats: [
      { label: 'Diameter', value: 50000, unit: 'ly' },
      { label: 'Stars', value: 100, unit: 'billion' },
      { label: 'Distance', value: 29, unit: 'million ly' },
    ],
    detail:
      'Its bulge hosts around 2,000 globular clusters and a black hole of about a billion solar masses — one of the largest in nearby galaxies.',
    params: { arms: 1, spin: 0.2, radius: 5, randomness: 0.18, bar: 0, bulge: 2.4, thickness: 0.05, inside: '#ffe8c2', outside: '#c2a8ff', seed: 41, ring: true, tilt: 1.42 },
  },
  {
    id: 'triangulum',
    name: 'Triangulum Galaxy',
    type: 'Spiral · M33',
    description:
      'The third-largest member of our Local Group: a loose, flocculent spiral glowing with vast nurseries of newborn stars.',
    stats: [
      { label: 'Diameter', value: 60000, unit: 'ly' },
      { label: 'Stars', value: 40, unit: 'billion' },
      { label: 'Distance', value: 2.73, unit: 'million ly' },
    ],
    detail:
      'NGC 604, one of its star-forming regions, is about 1,500 light-years across — over 40 times the size of the Orion Nebula.',
    params: { arms: 3, spin: 1.2, radius: 5, randomness: 0.55, bar: 0, bulge: 0.5, thickness: 0.12, inside: '#d8f0ff', outside: '#38c8ff', seed: 53 },
  },
]

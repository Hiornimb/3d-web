export const MISSIONS = [
  {
    id: 'apollo-11',
    name: 'Apollo 11',
    agency: 'NASA',
    year: 1969,
    destination: 'The Moon',
    status: 'Completed',
    summary:
      'The first crewed lunar landing. Neil Armstrong and Buzz Aldrin walked on the Sea of Tranquility while Michael Collins orbited above.',
    telemetry: [
      { label: 'Distance', value: 384400, unit: 'km' },
      { label: 'Duration', value: 8.1, unit: 'days', decimals: 1 },
      { label: 'Crew', value: 3, unit: 'astronauts' },
    ],
  },
  {
    id: 'voyager-1',
    name: 'Voyager 1',
    agency: 'NASA / JPL',
    year: 1977,
    destination: 'Interstellar space',
    status: 'Active',
    summary:
      'After flying past Jupiter and Saturn, Voyager 1 crossed the heliopause in 2012, becoming the first human-made object in interstellar space.',
    telemetry: [
      { label: 'Distance', value: 24.9, unit: 'billion km', decimals: 1 },
      { label: 'Speed', value: 61200, unit: 'km/h' },
      { label: 'Light delay', value: 23, unit: 'hours' },
    ],
  },
  {
    id: 'hubble',
    name: 'Hubble',
    agency: 'NASA / ESA',
    year: 1990,
    destination: 'Low Earth orbit',
    status: 'Active',
    summary:
      'A telescope above the atmosphere that refined the age of the universe and revealed galaxies more than 13 billion light-years away.',
    telemetry: [
      { label: 'Altitude', value: 540, unit: 'km' },
      { label: 'Orbit', value: 95, unit: 'minutes' },
      { label: 'Observations', value: 1.6, unit: 'million+', decimals: 1 },
    ],
  },
  {
    id: 'cassini',
    name: 'Cassini–Huygens',
    agency: 'NASA / ESA / ASI',
    year: 1997,
    destination: 'Saturn',
    status: 'Completed 2017',
    summary:
      'Thirteen years orbiting Saturn, threading its rings and dropping the Huygens probe onto Titan — the most distant landing ever made.',
    telemetry: [
      { label: 'Orbits', value: 294, unit: 'of Saturn' },
      { label: 'Images', value: 453000, unit: 'returned' },
      { label: 'Mission', value: 20, unit: 'years' },
    ],
  },
  {
    id: 'perseverance',
    name: 'Perseverance',
    agency: 'NASA / JPL',
    year: 2020,
    destination: 'Mars · Jezero Crater',
    status: 'Active',
    summary:
      'A rover searching an ancient river delta for signs of past microbial life and caching rock samples for a future return to Earth.',
    telemetry: [
      { label: 'Travel', value: 471, unit: 'million km' },
      { label: 'Mass', value: 1025, unit: 'kg' },
      { label: 'Helicopter flights', value: 72, unit: 'Ingenuity' },
    ],
  },
  {
    id: 'jwst',
    name: 'James Webb',
    agency: 'NASA / ESA / CSA',
    year: 2021,
    destination: 'Sun–Earth L2',
    status: 'Active',
    summary:
      'The largest space telescope ever launched, peering through cosmic dust in infrared to see the first galaxies forming after the Big Bang.',
    telemetry: [
      { label: 'Distance', value: 1.5, unit: 'million km', decimals: 1 },
      { label: 'Mirror', value: 6.5, unit: 'm wide', decimals: 1 },
      { label: 'Operating temp', value: -233, unit: '°C' },
    ],
  },
  {
    id: 'artemis-1',
    name: 'Artemis I',
    agency: 'NASA',
    year: 2022,
    destination: 'Lunar orbit',
    status: 'Completed',
    summary:
      'An uncrewed test flight of the Orion capsule that travelled farther than any spacecraft built for humans, paving the way back to the Moon.',
    telemetry: [
      { label: 'Max distance', value: 432210, unit: 'km from Earth' },
      { label: 'Duration', value: 25.5, unit: 'days', decimals: 1 },
      { label: 'Re-entry', value: 40000, unit: 'km/h' },
    ],
  },
]

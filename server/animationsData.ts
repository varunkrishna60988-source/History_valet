import type { AnimationMetadata } from '../src/types/history.js';

export const ANIMATIONS_CATALOG: AnimationMetadata[] = [
  {
    id: 'bermuda-triangle',
    title: 'Bermuda Triangle: Geography, Currents & Documented Incidents',
    subtitle: 'Western North Atlantic Cartographic & Meteorological Reconstruction',
    articleSlug: 'bermuda-triangle',
    durationLabel: '01:28',
    reconstructionNotice: 'Visual Reconstruction · Educational Documentary Animation (Not Original Footage)',
    summary:
      'Explores the geographic boundaries between Miami, Bermuda, and San Juan, visualizes Gulf Stream drift speeds, plots the 1918 USS Cyclops and 1945 Flight 19 incidents, and compares myth against NOAA statistical evidence.',
    chapters: [
      {
        id: 'bt-1',
        title: '1. The Triangle Boundaries',
        timestampLabel: '00:00 – 00:22',
        durationSeconds: 22,
        subtitle:
          'Coined in 1964, the Bermuda Triangle spans roughly 1.3 million square kilometers between Miami, Bermuda, and San Juan, Puerto Rico.',
        narration:
          'Coined by writer Vincent Gaddis in 1964, the Bermuda Triangle links Miami, Bermuda, and San Juan across roughly one point three million square kilometers of busy Atlantic sea lanes.',
        factTag: 'GEOGRAPHY · NO OFFICIAL BOUNDARY',
      },
      {
        id: 'bt-2',
        title: '2. Gulf Stream & Trench Depth',
        timestampLabel: '00:22 – 00:44',
        durationSeconds: 22,
        subtitle:
          'The Gulf Stream surges northward at up to 2.5 meters per second, rapidly dispersing debris over trenches reaching 8,376 meters deep.',
        narration:
          'Here, the fast-moving Gulf Stream sweeps debris miles away within hours, while the seafloor drops into the Puerto Rico Trench—over eight thousand meters beneath the waves.',
        factTag: 'OCEANOGRAPHY · GULF STREAM',
      },
      {
        id: 'bt-3',
        title: '3. Flight 19 & USS Cyclops',
        timestampLabel: '00:44 – 01:06',
        durationSeconds: 22,
        subtitle:
          'In December 1945, Flight 19 flew eastward after compass disorientation over the Bahamas, running out of fuel—not pulled by supernatural forces.',
        narration:
          'Navy radio logs from December fifth, nineteen forty-five reveal Flight Nineteen became lost over the Bahamas and flew east into open ocean until fuel ran dry—while a rescue seaplane exploded mid-air from fuel vapor.',
        factTag: 'ARCHIVAL RECORD · DEC 5, 1945',
      },
      {
        id: 'bt-4',
        title: '4. Statistical & Weather Reality',
        timestampLabel: '01:06 – 01:28',
        durationSeconds: 22,
        subtitle:
          'NOAA and Lloyd’s of London confirm vessel loss rates here match other heavily trafficked oceans—storms, reefs, and human error explain the record.',
        narration:
          'Both NOAA and Lloyd’s of London confirm ships do not disappear here at unusual rates. Tropical squalls, rogue waves, and navigational errors explain the documented history.',
        factTag: 'SCIENTIFIC CONSENSUS · NOAA',
      },
    ],
  },
  {
    id: 'titanic',
    title: 'RMS Titanic: Architecture, Collision & Abyssal Resting Place',
    subtitle: 'Engineering Cross-Section & North Atlantic Sinking Reconstruction',
    articleSlug: 'how-titanic-sank',
    durationLabel: '01:36',
    reconstructionNotice: 'Visual Reconstruction · Naval Engineering Simulation (Not Original Footage)',
    summary:
      'Animated structural breakdown of Titanic’s 16 watertight compartments, her April 1912 North Atlantic track, the 23:40 iceberg hull scrape, progressive over-bulkhead flooding, breakup at 02:18, and 1985 discovery.',
    chapters: [
      {
        id: 'ti-1',
        title: '1. Harland & Wolff Hull Design',
        timestampLabel: '00:00 – 00:24',
        durationSeconds: 24,
        subtitle:
          'Built with 15 transverse bulkheads forming 16 compartments—engineered to float with any two flooded, or up to the first four forward.',
        narration:
          'Measuring two hundred sixty-nine meters, Titanic’s steel hull contained sixteen compartments. Yet the watertight walls stopped at E-Deck without sealed ceilings above.',
        factTag: 'ENGINEERING · 16 COMPARTMENTS',
      },
      {
        id: 'ti-2',
        title: '2. Maiden Voyage & Ice Strike (23:40)',
        timestampLabel: '00:24 – 00:48',
        durationSeconds: 24,
        subtitle:
          'At 23:40 on April 14, 1912, Titanic turns hard-a-starboard; underwater ice spurs pop riveted seams across six forward compartments.',
        narration:
          'At eleven-forty PM on April fourteenth, nineteen twelve, lookouts sighted an iceberg dead ahead. Glancing ice buckled riveted seams across the first six compartments.',
        factTag: 'TIMELINE · APRIL 14, 23:40',
      },
      {
        id: 'ti-3',
        title: '3. Progressive Flooding & Breakup (02:18)',
        timestampLabel: '00:48 – 01:12',
        durationSeconds: 24,
        subtitle:
          'As the bow tilts down, water spills sequentially over E-Deck bulkheads. Near 02:18, hull stress fractures the ship between Funnels 3 and 4.',
        narration:
          'As the bow sank, Atlantic water spilled over the tops of each bulkhead. At two-eighteen AM, bending stress snapped the hull in two, plunging Titanic at two-twenty.',
        factTag: 'PHYSICS · PROGRESSIVE SPILLOVER',
      },
      {
        id: 'ti-4',
        title: '4. 1985 Wreck Discovery (3,800m)',
        timestampLabel: '01:12 – 01:36',
        durationSeconds: 24,
        subtitle:
          'In 1985, Ballard and Michel found the bow and shattered stern resting 600 meters apart at 3,800 meters depth, spurring SOLAS maritime reforms.',
        narration:
          'Found in nineteen eighty-five by Robert Ballard and Jean-Louis Michel nearly four kilometers down, the split wreck proved eyewitness accounts right and forever reformed global sea safety.',
        factTag: 'DISCOVERY · SEPT 1, 1985',
      },
    ],
  },
  {
    id: 'pompeii',
    title: 'Pompeii 79 CE: The Eruption of Mount Vesuvius',
    subtitle: 'Volcanological Cross-Section & Pyroclastic Surge Reconstruction',
    articleSlug: 'ancient-city-of-pompeii',
    durationLabel: '01:28',
    reconstructionNotice: 'Visual Reconstruction · Volcanological Animation (Not Original Footage)',
    summary:
      'Illustrates the Bay of Naples geography, the 33-kilometer Plinian ash column, hours of roof-crushing pumice fallout, lethal pyroclastic surges sweeping Pompeii, and archaeological plaster casting.',
    chapters: [
      {
        id: 'po-1',
        title: '1. Bay of Naples Before the Blast',
        timestampLabel: '00:00 – 00:22',
        durationSeconds: 22,
        subtitle:
          'In 79 CE, roughly 12,000–15,000 citizens lived in Pompeii—unaware green, vine-covered Mount Vesuvius was an active stratovolcano.',
        narration:
          'In seventy-nine CE, Pompeii thrived along the Bay of Naples. Residents knew earthquakes had shaken the city, yet few imagined verdant Vesuvius held a chamber of pressurized magma.',
        factTag: 'CONTEXT · 79 CE CAMPANIA',
      },
      {
        id: 'po-2',
        title: '2. Plinian Column & Pumice Rain',
        timestampLabel: '00:22 – 00:44',
        durationSeconds: 22,
        subtitle:
          'Around 13:00, a 33-km eruption column blasts skyward. Southeast winds bury Pompeii beneath meters of pumice lapilli, collapsing roofs.',
        narration:
          'Around one PM, Vesuvius blasted a thirty-three-kilometer column of gas and pumice into the stratosphere. For twelve hours, stone lapilli rained onto Pompeii, collapsing roofs under heavy ash.',
        factTag: 'PHASE 1 · PUMICE FALLOUT',
      },
      {
        id: 'po-3',
        title: '3. Pyroclastic Surges (300°C)',
        timestampLabel: '00:44 – 01:06',
        durationSeconds: 22,
        subtitle:
          'Overnight, the towering column collapses, sending superheated avalanches of gas and ash racing at over 100 km/h across Herculaneum and Pompeii.',
        narration:
          'After midnight, the eruption column collapsed. Superheated pyroclastic surges raced down the slopes at over one hundred kilometers an hour, sealing Pompeii in lethal volcanic dust.',
        factTag: 'PHASE 2 · PYROCLASTIC CURRENTS',
      },
      {
        id: 'po-4',
        title: '4. Ash Voids & Regio IX Discoveries',
        timestampLabel: '01:06 – 01:28',
        durationSeconds: 22,
        subtitle:
          'Hardened ash preserved cavities later cast in plaster by Giuseppe Fiorelli in 1863—while 2024–2025 excavations continue uncovering intact frescoes.',
        narration:
          'Volcanic ash hardened like concrete around organic voids, allowing Giuseppe Fiorelli to cast haunting impressions in eighteen sixty-three—while modern Regio Nine digs still reveal vibrant Roman frescoes today.',
        factTag: 'ARCHAEOLOGY · PRESERVATION',
      },
    ],
  },
  {
    id: 'mh370',
    title: 'Flight MH370: Radar Turnback, 7th Arc & Indian Ocean Search',
    subtitle: 'Flight Telemetry, Inmarsat Doppler Arc & Deep-Sea Sonar Reconstruction',
    articleSlug: 'flight-mh370-disappearance',
    durationLabel: '01:36',
    reconstructionNotice: 'Visual Reconstruction · Geospatial Telemetry Animation (Not Original Footage)',
    summary:
      'Maps MH370’s departure from Kuala Lumpur, transponder silence at IGARI, military radar turnback over Penang, Inmarsat BTO/BFO 7th Arc geometry, Réunion debris drift, and 2014–2026 seabed searches.',
    chapters: [
      {
        id: 'mh-1',
        title: '1. Departure & IGARI Silence (01:21)',
        timestampLabel: '00:00 – 00:24',
        durationSeconds: 24,
        subtitle:
          'Departing Kuala Lumpur at 00:41 MYT on March 8, 2014, MH370’s transponder abruptly goes dark at 01:21 near the IGARI waypoint.',
        narration:
          'At twelve forty-one AM on March eighth, twenty-fourteen, Flight MH370 departed Kuala Lumpur for Beijing. Forty minutes later, near waypoint IGARI, its transponder went silent.',
        factTag: 'TIMELINE · 01:21 MYT',
      },
      {
        id: 'mh-2',
        title: '2. Military Radar Turnback',
        timestampLabel: '00:24 – 00:48',
        durationSeconds: 24,
        subtitle:
          'Primary military radar tracks the Boeing 777 turning sharply southwest across the Malay Peninsula and flying northwest through the Strait of Malacca.',
        narration:
          'Primary military radar revealed the aircraft made a manual turn southwest across the Malay Peninsula, flying past Penang into the Strait of Malacca before leaving radar range.',
        factTag: 'RADAR · MALACCA STRAIT',
      },
      {
        id: 'mh-3',
        title: '3. Inmarsat 7th Arc Geometry',
        timestampLabel: '00:48 – 01:12',
        durationSeconds: 24,
        subtitle:
          'Hourly SATCOM handshakes with Inmarsat-3 F1 prove the jet flew south for nearly six hours, ending along the mathematical 7th Arc at 08:19 MYT.',
        narration:
          'Though radar lost sight, hourly satellite handshakes with Inmarsat-Three-F1 traced a six-hour flight south into the remote Indian Ocean, ending along the seventh arc.',
        factTag: 'SATELLITE · BTO/BFO ARCS',
      },
      {
        id: 'mh-4',
        title: '4. Debris Drift & 2014–2026 Searches',
        timestampLabel: '01:12 – 01:36',
        durationSeconds: 24,
        subtitle:
          'Over 20 pieces of wreckage reached Réunion and East Africa; after 230,000+ km² scanned, Ocean Infinity resumed searches under a 2025–2027 mandate.',
        narration:
          'Confirmed wing debris washed ashore on Réunion Island and East Africa. After scanning over two hundred thirty thousand square kilometers, renewed Ocean Infinity expeditions continue searching the seventh arc.',
        factTag: 'SEARCH · 2014–2026',
      },
    ],
  },
];

import * as T from 'three'
import { Parts, dark } from './models.ts'

export type Culture = { people: string; wall: number; roof: number; trim: number; hint: string }
type Style = 'garden' | 'solar' | 'terrace' | 'bloom' | 'spire' | 'orbit'
type City = Culture & {
  name: string
  x: number
  z: number
  layout: 'court' | 'avenue'
  style: Style
  specialty: { job: number; title: string; task: string }
}

// The workbenches and tools still match the local trade (1 plants, 2 machinery, 5 geology).
function city(
  name: string,
  x: number,
  z: number,
  layout: City['layout'],
  style: Style,
  colors: [number, number, number],
  people: string,
  job: number,
  title: string,
  task: string,
  hint: string,
): City {
  const [wall, roof, trim] = colors
  return { name, x, z, layout, style, wall, roof, trim, people, specialty: { job, title, task }, hint }
}
export const newCities = [
  [
    city(
      'Kronenau',
      -150,
      200,
      'court',
      'garden',
      [0xf1c797, 0x874337, 0xc3ff86],
      'Kronengärtner',
      1,
      'Baumwartin',
      'Obstbäume veredeln',
      'Unsere ersten Apfelbäume standen unten im Tal. Seit dem Hochwasser pflanzen wir sie auf den Dächern.',
    ),
    city(
      'Sonnenwerft',
      170,
      -190,
      'avenue',
      'solar',
      [0xd7e7ec, 0x244883, 0xffca55],
      'Segelbauer',
      2,
      'Segelmacher',
      'Solarzellen verlöten',
      'Wir testen jedes Sonnensegel auf einem Dach, bevor es an Bord einer Fähre geht.',
    ),
  ],
  [
    city(
      'Tazir',
      -410,
      90,
      'court',
      'terrace',
      [0xe9bc81, 0xa34b32, 0xffec9b],
      'Salzgilde',
      5,
      'Salzprüferin',
      'Salzkristalle wiegen',
      'Auf den Stufen trocknen wir Salz. Ein einziger Sandsturm kann uns die ganze Ernte verderben.',
    ),
    city(
      'Miraj',
      400,
      -340,
      'avenue',
      'orbit',
      [0x3a586c, 0xc88a42, 0x76fffa],
      'Sternleser',
      2,
      'Optiker',
      'Sternwarten justieren',
      'Wenn der Sand die Wege verschluckt, richten sich die Karawanen nach unseren Leuchtringen.',
    ),
  ],
  [
    city(
      'Kelua',
      -310,
      -160,
      'court',
      'bloom',
      [0x65377b, 0xff8965, 0xffef85],
      'Kelui',
      1,
      'Sporenzüchterin',
      'Leuchtsporen ziehen',
      'Die Blüten über unseren Häusern locken Nachtsegler an. Sie tragen die Sporen bis nach Luma.',
    ),
    city(
      'Sirren',
      420,
      -160,
      'avenue',
      'garden',
      [0x14535e, 0x629b79, 0xff91dd],
      'Nebelfänger',
      1,
      'Moosfarmerin',
      'Nebelmoos ernten',
      'Das Moos in unseren Dachgärten fängt genug Nebel für die ganze Stadt auf.',
    ),
  ],
  [
    city(
      'Frostholm',
      130,
      -330,
      'court',
      'solar',
      [0x9db0cd, 0xa13336, 0xffcf71],
      'Polarfunker',
      2,
      'Funker',
      'Funkzellen enteisen',
      'Wenn der Fjord im Schneetreiben verschwindet, funken wir den Eiswanderern den Heimweg.',
    ),
    city(
      'Iskrone',
      400,
      340,
      'avenue',
      'spire',
      [0xd0f7ff, 0x366179, 0x93fffc],
      'Firnhüter',
      5,
      'Glaziologin',
      'Eiskerne auslesen',
      'Jede Schicht im Eis erzählt von einem Winter. Die ältesten Kerne lagern wir in den Türmen.',
    ),
  ],
  [
    city(
      'Aschenwall',
      -440,
      180,
      'court',
      'spire',
      [0x494147, 0x773533, 0xff8035],
      'Obsidianbund',
      5,
      'Glasschleiferin',
      'Obsidian polieren',
      'Die schwarzen Spitzen bestehen aus erkalteter Lava. Frisches Gestein holen wir erst nach einem Ausbruch.',
    ),
    city(
      'Kupfergrat',
      200,
      140,
      'avenue',
      'terrace',
      [0x844633, 0x254450, 0xf7e172],
      'Erzgiesser',
      2,
      'Giesser',
      'Kupferformen giessen',
      'Unter der Stadt ist es so heiss, dass wir für unsere Schmelzöfen kaum Brennstoff brauchen.',
    ),
  ],
  [
    city(
      'Parallaxe',
      -430,
      -130,
      'court',
      'orbit',
      [0x2b3153, 0x7753a9, 0xff9bca],
      'Archivare',
      2,
      'Archivar',
      'Speicherringe abgleichen',
      'Jeder Ring bewahrt die Stimmen einer Generation. Der älteste enthält nur ein leises Rauschen.',
    ),
    city(
      'Helix',
      120,
      -340,
      'avenue',
      'bloom',
      [0x294365, 0x348fba, 0x65ffde],
      'Lichtweber',
      1,
      'Lichtzüchterin',
      'Leuchtfasern züchten',
      'Die Lichtfasern für unsere Dächer wachsen in den Laboren. Ihre Samen kamen mit einem Frachter von Nyxis.',
    ),
  ],
]

// Names follow the household order, including the trader. A given name belongs to one resident only.
const rosters = [
  {
    capital:
      'Nilo Mira Ravi Tess Kian Lina Noa Lev Yara Oren Ina Timo Ria Ari Sami Enna Ivo Uma Raul Elin Kim Jori Nika Vale'.split(
        ' ',
      ),
    court: 'Tavi Alma Dan Jara Len Melia Silas Ruben Eva Anik Tara Kai Ronja Fia'.split(' '),
    avenue: 'Leif Evi Malik Nele Olin Sina Teo Lars Liv Jaro Dalia Jan Alva Rami Luan Zora Beni Esra'.split(
      ' ',
    ),
  },
  {
    capital:
      'Nadir Azra Tahir Leila Halim Hana Talal Yusuf Amal Karim Jasmin Zayd Nour Issam Amir Amira Samir Naima Tariq Farah Sabri Idris Rima Hala'.split(
        ' ',
      ),
    court: 'Rafi Inaya Aziz Nahla Basim Maryam Zaki Harun Nawal Nasir Safiya Fares Aya Malika'.split(' '),
    avenue:
      'Faris Zaina Hamid Hiba Karam Malak Riad Omar Lamia Azim Iman Nasim Salma Isar Kamil Laila Rayan Samira'.split(
        ' ',
      ),
  },
  {
    capital:
      'Lio Lumi Tuvi Kaia Ruin Elyo Veo Ilan Olya Rilo Fenna Tei Olia Rho Sola Aliya Tan Leora Iyi Nysa Vani Rem Vela Umi'.split(
        ' ',
      ),
    court: 'Ziu Amea Ruu Mayu Keo Irae Yvo Eon Yuna Ovi Minu Solu Ena Kiri'.split(' '),
    avenue: 'Alo Azia Io Eila Neme Laya Meo Vico Yela Fynn Aila Yari Miri Ven Ariu Elya Tiu Ayla'.split(' '),
  },
  {
    capital:
      'Björn Freya Knut Saga Sten Astrid Einar Gunnar Thyra Ulf Signe Arne Inga Jon Ragnar Eira Loke Hedda Matti Hilde Nils Olav Runa Solveig'.split(
        ' ',
      ),
    court: 'Birk Asta Finn Ida Anders Embla Roald Bo Sigrid Albin Frida Oskar Linnea Helga'.split(' '),
    avenue:
      'Tor Ylva Erik Annika Sven Siv Eskil Viggo Maja Magnus Elna Ivar Selma Brand Tom Rune Asger Greta'.split(
        ' ',
      ),
  },
  {
    capital:
      'Bran Vesta Korr Suri Jax Asha Torin Rurik Irma Kato Zia Alrik Kira Borg Vito Dara Rogan Isa Miro Freja Onyx Doran Una Mara'.split(
        ' ',
      ),
    court: 'Drake Ruby Kole Rona Soren Ada Tycho Remo Vita Dax Orla Bas Rika Zola'.split(' '),
    avenue:
      'Flint Kaya Axel Sia Tarek Vera Nero Falk Nova Bruno Lia Garin Lira Vigo Zeno Jessa Thorin Alba'.split(
        ' ',
      ),
  },
  {
    capital:
      'Axon Cira Vektor Xena Laszlo Nera Rhoen Orbis Ara Dione Vega Neon Cleo Zed Quill Lyra Altair Elara Atlas Maya Ikar Daro Xara Eos'.split(
        ' ',
      ),
    court: 'Pix Iona Venn Ioana Cosmo Cyra Rax Oriel Cora Amis Nyra Mako Seren Astra'.split(' '),
    avenue:
      'Talon Ariane Xeno Juno Ilya Rhea Vox Orion Kyra Zero Eris Lin Zena Rion Neroz Elia Lex Mirae'.split(
        ' ',
      ),
  },
]
export function residentName(p: number, town: { culture: Culture; city?: City }, i: number, trade: string) {
  const name = rosters[p][town.city?.layout ?? 'capital'][i]
  return name + ' · ' + town.culture.people + ' · ' + trade
}

export function cityRoof(m: Parts, city: City, x: number, y: number, z: number) {
  const { style, roof, wall, trim } = city
  if (style === 'garden') {
    m.box(roof, x, y, z, 7.7, 0.55, 7.7)
    m.box(0x513b32, x, y + 0.31, z, 6.95, 0.16, 6.95)
    for (const s of [-1, 1]) {
      const px = x + 1.58 * s,
        pz = z + s * 1.15
      m.tube(0x513b32, px, y + 1.45, pz, 0.24, 2.35)
      m.put(
        new T.IcosahedronGeometry(1.95, 1).scale(1, 1.22, 1),
        s === 1 ? 0x558245 : 0x9db64b,
        px,
        y + 3.4,
        pz,
      )
      for (let j = 0; j < 5; j++)
        m.ball(
          trim,
          px + 1.56 * Math.sin(j * 2.4),
          y + 2.5 + j * 0.29,
          pz + 1.56 * Math.cos(j * 2.4),
          0.19,
          0.19,
          0.19,
          true,
        )
    }
  } else if (style === 'solar') {
    for (const s of [-1, 1]) {
      m.beam(dark, [x, y, z], [x + 3 * s, y + 1.8, z], 0.2)
      for (let j = -2; j <= 2; j++) {
        m.box(roof, x + 2 * s, y + 1.6, z + j * 1.6, 4.4, 0.23, 1.5, 0, 0, s * 0.51)
        m.glow(trim, x + s * 3.93, y + 2.69, z + j * 1.6, 0.1, 0.17, 1.47)
      }
    }
  } else if (style === 'terrace') {
    for (let i = 0; i < 4; i++) {
      const w = 8 - i * 1.78
      m.box(i % 2 ? wall : roof, x, y + i * 0.94, z, w, 1, w)
      m.glow(trim, x, y + i * 0.94 + 0.45, z, w + 0.12, 0.09, w + 0.12)
    }
  } else if (style === 'bloom') {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      m.put(
        new T.IcosahedronGeometry(1, 1).scale(1.12, 0.43, 2.5),
        i % 2 ? wall : roof,
        x + 2 * Math.sin(a),
        y + 1.04,
        z + 2 * Math.cos(a),
        -0.42,
        a,
      )
    }
    m.tube(roof, x, y + 1, z, 1.24, 2.4, 0, 0, 0.5)
    m.ball(trim, x, y + 2.48, z, 0.89, 1.45, 0.89, true)
  } else if (style === 'spire') {
    for (let j = -2; j <= 2; j++) {
      const h = 7 - 1.8 * Math.abs(j)
      m.tube(j % 2 ? wall : roof, x + j * 1.4, y + h / 2 - 0.32, z, 1.54, h, 0, -j * 0.12, 0.05, 5)
      m.beam(trim, [x + j * 1.4, y, z + 1.5], [x + j * 1.4 + j * h * 0.12, y + h - 0.28, z], 0.065, true)
    }
  } else {
    m.tube(roof, x, y + 0.23, z, 3.72, 1, 0, 0, 2.55)
    m.ball(dark, x, y + 1.3, z, 2.55, 2.5, 2.55)
    m.ring(trim, x, y + 1.5, z, 3.24, 0.14, 1.17, true)
    m.ring(roof, x, y + 1.5, z, 3.63, 0.22, 2.01)
  }
}

// Each civic monument fits on the existing plinth, clear of pedestrian routes.
export function monument(m: Parts, city: City) {
  const { style, wall, roof, trim } = city
  m.tube(wall, 0, 2.8, 0, 0.79, 3, 0, 0, 0.52)
  if (style === 'orbit') {
    for (let j = 0; j < 3; j++)
      m.ring(j === 1 ? roof : trim, 0, 7, 0, 3.1 + j * 0.35, 0.14, 0.83 * j, j !== 1)
    m.ball(trim, 0, 7, 0, 1.43, 1.43, 1.43, true)
  } else if (style === 'garden' || style === 'bloom') {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      m.put(
        new T.IcosahedronGeometry(1, 1).scale(0.87, 0.44, 2.98),
        i % 2 ? roof : wall,
        2.21 * Math.sin(a),
        5 + (i % 2),
        2.21 * Math.cos(a),
        i % 2 ? -0.84 : -0.44,
        a,
      )
      m.beam(trim, [0, 4, 0], [Math.sin(a) * 1.6, 8 + (i % 3), Math.cos(a) * 1.6], 0.058, true)
    }
    m.ball(trim, 0, 6.2, 0, 1.65, 2, 1.65, true)
  } else if (style === 'solar') {
    m.ring(roof, 0, 7.5, 0, 3.5, 0.56)
    m.ring(trim, 0, 7.5, 0, 2.95, 0.14, 0, true)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      m.box(wall, 4.17 * Math.sin(a), 7.5 + 4.17 * Math.cos(a), 0, 0.92, 1.69, 0.72, 0, 0, -a)
    }
  } else {
    for (let i = -2; i <= 2; i++) {
      const h = 9 - 2 * Math.abs(i)
      m.put(
        new T.OctahedronGeometry(1).scale(0.92, h / 2, 0.96),
        i % 2 ? roof : trim,
        i * 1.16,
        3.4 + h / 2,
        0,
        0,
        0,
        -i * 0.23,
        i % 2 === 0,
      )
    }
    m.ring(wall, 0, 6.2, 0, 3.92, 0.19, Math.PI / 2)
  }
}

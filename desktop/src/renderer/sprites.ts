// Pixel-art sprites. Each letter is a palette color, '.' is transparent. 'E' marks fox eyes (they blink).
export const PALETTE: Record<string, string> = {
  K: '#3b2d3f', O: '#f28b50', W: '#fff8f0', P: '#ff9fb8', p: '#f47fa6', E: '#3b2d3f', Y: '#f5c842', y: '#e0a922',
  G: '#5cc28a', g: '#2f8f5b', B: '#6c8fe0', b: '#a9c1f2', N: '#9b6b4a', n: '#d9b48a', L: '#ffffff', S: '#1f1b2e',
  R: '#e5484d', V: '#8b7cf6', v: '#c9bdf5', A: '#9b98a8', a: '#d7d4e0'
}

const mirror = (rows: string[]) => rows.map(r => r + [...r].reverse().join(''))

const FOX_HALF = ['.K.....', '.KK....', '.KOK...', '.KOOKKK', 'KOOOOOO', 'KOOOOOO', 'KOEEOOO', 'KOEEOOO', 'KPWWWWW', '.KWWWWK', '..KWWWW', '...KKKK', '..KOOWW', '.KOOOWW', '.KOOOWW', '.KKKKKK']
const fox = mirror(FOX_HALF)
const foxCool = mirror(FOX_HALF.map((r, i) => (i === 6 ? 'KSSSSSS' : i === 7 ? 'KOSSSOS' : r)))
const foxSleep = mirror(FOX_HALF.map((r, i) => (i === 6 ? 'KOOOOOO' : i === 7 ? 'KOKKOOO' : r)))
const COIN = ['..YYYY..', '.YyyyyY.', 'YyYYYYyY', 'YyYyyYyY', 'YyYyyYyY', 'YyYYYYyY', '.YyyyyY.', '..YYYY..']
const foxCoin = fox.slice(0, 12).map((r, i) => r + (i >= 4 ? COIN[i - 4] : '........'))

export const SPRITES = {
  fox: { grid: fox, scale: 4 },
  foxCool: { grid: foxCool, scale: 4 },
  foxSleep: { grid: foxSleep, scale: 4 },
  foxCoin: { grid: foxCoin, scale: 2.6 },
  star: { grid: ['...YY...', '...YY...', 'YYYYYYYY', '.YYYYYY.', '..YYYY..', '.YY..YY.', 'YY....YY'], scale: 2.5 },
  sparkle: { grid: ['..Y..', '..Y..', 'YYYYY', '..Y..', '..Y..'], scale: 2.5 },
  heart: { grid: ['........', '.PP..PP.', 'PPPPPPPP', 'PPPPPPPP', '.PPPPPP.', '..PPPP..', '...PP...'], scale: 2 },
  coin: { grid: COIN, scale: 3 },
  pig: { grid: ['..P..P...', '..PPPPPP.', '.PPPPPPPP', 'PPKPPPPPP', 'PPPPPpppP', 'PPPPPpKpK', '.PPPPPPPP', '..P..P...'], scale: 3 },
  trophy: { grid: ['YYYYYYYY', 'YyYYYYyY', '.YYYYYY.', '.YYYYYY.', '..YYYY..', '...YY...', '...YY...', '..yyyy..', '.yyyyyy.'], scale: 3.2 },
  medal: { grid: ['...YYYY...', '..YYYYYY..', '.YYyyyyYY.', 'YYyYYYYyYY', 'YYyYYYYyYY', 'YYyYYYYyYY', 'YYyYYYYyYY', '.YYyyyyYY.', '..YYYYYY..', '...YYYY...', '...R..R...', '..RR..RR..'], scale: 3.2 },
  chest: { grid: ['..NNNNNN..', '.NnnnnnnN.', 'NnnnnnnnnN', 'NNNNNNNNNN', 'NYYYyyYYYN', 'NnnnYYnnnN', 'NnnnnnnnnN', 'NNNNNNNNNN'], scale: 4 },
  chestOpen: { grid: ['NNNNNNNNNN', 'NnnnnnnnnN', '.Y..Y..Y..', 'NYYYYYYYYN', 'NNNNNNNNNN', 'NnnnYYnnnN', 'NnnnnnnnnN', 'NNNNNNNNNN'], scale: 4 },
  stamp: { grid: ['...YY...', '..YYYY..', 'YYYYYYYY', '.YYYYYY.', '..YYYY..', '.YY..YY.'], scale: 3 },
  fire: { grid: ['...R....', '..RR..R.', '..RYR.RR', '.RYYRRR.', 'RRYYYYRR', 'RYYYYYYR', '.RYYYYR.', '..RRRR..'], scale: 3 },
  clock: { grid: ['..KKKK..', '.KLLLLK.', 'KLLKLLLK', 'KLLKLLLK', 'KLLKKKLK', 'KLLLLLLK', '.KLLLLK.', '..KKKK..'], scale: 2.4 },
  pin: { grid: ['..RRRR..', '.RRRRRR.', '.RRLRRR.', '..RRRR..', '...KK...', '...KK...', '....K...'], scale: 2.2 },
  book: { grid: ['BBBBBBBB', 'BLLLLLLB', 'BLBBBBLB', 'BLLLLLLB', 'BLBBBLLB', 'BLLLLLLB', 'BBBBBBBB'], scale: 2.5 },
  flagDe: { grid: ['KKKKKKKK', 'KKKKKKKK', 'RRRRRRRR', 'RRRRRRRR', 'YYYYYYYY', 'YYYYYYYY'], scale: 2.5 },
  tree: { grid: ['...GG...', '..GGGG..', '.GGGGGG.', 'GGGGGGGG', '..GGGG..', '...NN...', '...NN...'], scale: 2.5 },
  bag: { grid: ['..NNNN..', '..N..N..', 'NNNNNNNN', 'NOOOOOON', 'NOONNOON', 'NOOOOOON', 'NNNNNNNN'], scale: 2.5 },
  rice: { grid: ['..WWWW..', '.WWWWWW.', 'WWWWWWWW', 'BBBBBBBB', '.BBBBBB.', '..BBBB..'], scale: 2.4 },
  bus: { grid: ['.BBBBBB.', 'BbbBBbbB', 'BbbBBbbB', 'BBBBBBBB', 'BBBBBBBB', '.K....K.'], scale: 2.4 },
  boba: { grid: ['....K...', '...K....', 'LLLLLLLL', '.bbbbbb.', '.bbbbbb.', '.bKbbKb.', '.KbKbbK.', '..bbbb..'], scale: 2.6 },
  cal: { grid: ['RK....KR', 'RRRRRRRR', 'LLLLLLLL', 'LKLLKLLK', 'LLLLLLLL', 'LKLLKLLK', 'LLLLLLLL', 'LLLLLLLL'], scale: 2.6 },
  music: { grid: ['...KKKKK', '...K...K', '...K...K', '...K...K', '.KKK.KKK', 'KKKK.KKK', '.KK...K.'], scale: 2.5 },
  code: { grid: ['..B....B..', '.B......B.', 'B...VV...B', '.B......B.', '..B....B..'], scale: 2.5 },
  run: { grid: ['...BB...', '...BBB..', '..BBBBB.', 'BBBBBBBB', 'KKKKKKKK'], scale: 2.6 },
  camera: { grid: ['..KK....', 'KKKKKKKK', 'KAAKKAAK', 'KAKLLKAK', 'KAKLLKAK', 'KAAKKAAK', 'KKKKKKKK'], scale: 2.4 },
  paint: { grid: ['..nnnn..', '.nRnnBn.', 'nnnnnnnn', 'nYnn.nGn', 'nnnn..nn', '.nnnnnn.'], scale: 2.6 },
  plane: { grid: ['...B....', '...BB...', 'BBBBBBB.', '.BBBBBBB', '...BB...', '...B....'], scale: 2.6 },
  moon: { grid: ['..YYY...', '.YY.....', 'YY......', 'YY......', 'YY.....Y', '.YY..YY.', '..YYYY..'], scale: 2.5 },
  brain: { grid: ['.PPPPPP.', 'PPpPPpPP', 'PpPPpPPP', 'PPPpPPpP', 'PpPPPpPP', '.PPPPPP.', '...PP...'], scale: 2.5 },
  dot: { grid: ['.AA.', 'AAAA', 'AAAA', '.AA.'], scale: 2 }
} satisfies Record<string, { grid: string[]; scale: number }>

export type SpriteName = keyof typeof SPRITES

export const PLAN_ICONS: SpriteName[] = ['book', 'flagDe', 'tree', 'bag', 'music', 'code', 'run', 'camera', 'paint', 'plane', 'moon', 'brain', 'heart', 'star']
export const POT_ICONS: SpriteName[] = ['rice', 'bus', 'bag', 'boba', 'pig', 'coin', 'book', 'heart', 'plane', 'music']

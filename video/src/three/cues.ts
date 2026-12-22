import { cue } from "../stepwell/cues";
/** every on-screen beat is tied to the narrator's word; exported so scripts/sw_beats.mjs can check the pacing */
const c = cue;
export const CUES = {
  1: { rain: c(1, "monsoon"), soar: c(1, "temperatures"), heat: c(1, "forty"), build: c(1, "build"), inst: c(1, "Instead"), known: c(1, "Known"), frac: c(1, "fractal"), seis: c(1, "seismic"), prec: c(1, "precision"), extra: c(1, "extraordinary") },
  2: { rhythm: c(2, "rhythm"), nine: c(2, "nine"), guj: c(2, "Gujarat"), dry: c(2, "bone"), june: c(2, "June"), tor: c(2, "torrential"), dump: c(2, "dump"), table: c(2, "causing"), twenty: c(2, "twenty") },
  3: { ord: 0.3, hund: c(3, "hundreds"), buck: c(3, "buckets"), pond: c(3, "surface"), evap: c(3, "evaporated"), years: c(3, "fifteen"), flip: c(3, "flipped"), up: c(3, "towers"), exc: c(3, "excavated"), seven: c(3, "seven"), aq: c(3, "aquifer") },
  4: { sec: 0.4, cross: c(4, "crisscrossing"), dec: c(4, "decorative"), drop: c(4, "drops"), vill: c(4, "villagers"), edge: c(4, "edge"), doz: c(4, "dozens"), draw: c(4, "draw"), sim: c(4, "simultaneously"), lvl: c(4, "level") },
  5: { cav: c(5, "caving"), thirty: c(5, "thirty"), inw: c(5, "inward"), mon: c(5, "monsoon"), solid: c(5, "heavy"), crack: c(5, "crack"), latt: c(5, "lattice"), pil: c(5, "pillars"), butt: c(5, "buttresses"), out: c(5, "outward"), seis: c(5, "seismic") },
  6: { chand: c(6, "Chand"), built: c(6, "eighth"), plunge: c(6, "thirty"), foot: c(6, "one"), stor: c(6, "thirteen"), walls: c(6, "walls"), steps: c(6, "thousand"), dbl: c(6, "double"), hyp: c(6, "hypnotic"), res: c(6, "reservoir"), math: c(6, "mathematical") },
  7: { patan: c(7, "Patan"), cent: c(7, "eleventh"), queen: c(7, "Queen's"), un: c(7, "UNESCO"), com: c(7, "Commissioned"), husb: c(7, "husband"), seven: c(7, "seven"), terr: c(7, "terrace"), axis: c(7, "east"), five: c(7, "five"), frz: c(7, "friezes"), load: c(7, "load") },
  8: { peak: c(8, "peak"), drop: c(8, "drop"), dense: c(8, "dense"), gw: c(8, "groundwater"), hot: c(8, "hot"), cools: c(8, "cools"), micro: c(8, "microclimate"), five: c(8, "five"), above: c(8, "scorching") },
  9: { mach: c(9, "sophisticated"), cat: c(9, "catchment"), chan: c(9, "channels"), silt: c(9, "silt"), filt: c(9, "filtered"), shaft: c(9, "shaft"), clean: c(9, "clean"), perc: c(9, "percolate"), rech: c(9, "recharge"), vill: c(9, "village") },
  10: { aband: c(10, "abandoned"), col: c(10, "colonial"), uns: c(10, "unsanitary"), seal: c(10, "sealed"), elec: c(10, "electric"), piped: c(10, "piped"), clay: c(10, "clay"), thou: c(10, "thousands"), garb: c(10, "garbage") },
  11: { dep: c(11, "depletion"), rev: c(11, "revival"), arch: c(11, "Architects"), desilt: c(11, "desilting"), jod: c(11, "Jodhpur"), del: c(11, "Delhi"), jai: c(11, "Jaipur"), ahm: c(11, "Ahmedabad"), rec: c(11, "reconnecting"), mil: c(11, "millions"), rep: c(11, "replenish") },
  12: { arch: 0.3, adapt: c(12, "geometry"), city: c(12, "cities"), terr: c(12, "terraced"), flood: c(12, "flood"), burst: c(12, "cloudbursts"), cool: c(12, "microclimates"), thou: c(12, "Thousands"), smart: c(12, "smartest"), conq: c(12, "conquer") },
} as const;

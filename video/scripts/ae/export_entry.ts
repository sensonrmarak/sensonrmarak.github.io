import { BOARDS } from "../../src/wb/boards";
import { NAR, BW, BH } from "../../src/wb/engine";
import { writeFileSync } from "fs";
writeFileSync(process.argv[2], JSON.stringify({ boards: BOARDS, nar: NAR, BW, BH }));

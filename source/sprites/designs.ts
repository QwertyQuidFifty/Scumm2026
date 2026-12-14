/**
 * Character designs: part grids, limb sizes and palettes for the player and
 * each NPC type. See compositor.ts for how they are assembled.
 *
 * Grid legend: '.' transparent, 'K' outline/dark detail. Other keys are
 * per-design palette entries; ramps run highlight -> base -> shade.
 * Boots always use the B/b ramp (the far boot is drawn in b).
 */
import type { ArmStyle, CharacterDesign } from "./compositor.ts";

// ---------------------------------------------------------------------------
// Player: orange hair, brown leather coat with neon trim
// ---------------------------------------------------------------------------

const PLAYER_SLEEVE: ArmStyle = { base: "J", shade: "j", hand: ["SS", "ss"] };

export const PLAYER_DESIGN: CharacterDesign = {
  palette: {
    K: 0x1a1020, // outline / eyes / belt
    e: 0x1a1020, // eyes (blink frames close them)
    L: 0xffb067, // hair highlight
    H: 0xe8692e, // hair
    h: 0xa53d22, // hair shade
    S: 0xf5c6a0, // skin
    s: 0xd08f6c, // skin shade
    r: 0x9c4a3c, // mouth
    G: 0xc08a55, // coat highlight
    J: 0x7a4b2c, // coat
    j: 0x4e2e1d, // coat shade
    N: 0x45e6e6, // neon trim
    T: 0xe04e8a, // shirt
    t: 0x9e2f62, // shirt shade
    Y: 0xf2c84b, // belt buckle
    P: 0x3f3a58, // trousers
    p: 0x29243d, // trousers shade
    B: 0x6a5f78, // boots
    b: 0x3e3648, // boots shade / sole
  },
  head: {
    y: 4,
    sideX: 9,
    front: [
      "...LLHHHH...",
      ".LLHHHHHHHh.",
      "LHHHHHHHHHhh",
      "HHHHHHHHHhhh",
      "HHhSSHSSSShh",
      "HhSSSSSSSSSh",
      ".SSeSSSSeSs.",
      ".SSeSSSSeSs.",
      ".sSSSSsSSSs.",
      "..SSSrrSSs..",
      "...sSSSSs...",
      "....ssss....",
      "....ssss....",
    ],
    back: [
      "...LLHHHH...",
      ".LLLHHHHHHh.",
      "LLHHHHHHHHhh",
      "LHHHHHHHHhhh",
      "HHHHHHHHHhhh",
      "HHHHHHHHhhhh",
      "sHHHHHHHHhhs",
      "sHHHHHHHhhhs",
      ".hHHHHHHhhh.",
      "..hhHHHhhh..",
      "...hhhhhh...",
      "....ssss....",
      "....ssss....",
    ],
    side: [
      "..LLHHHH....",
      ".LHHHHHHHH..",
      "LHHHHHHHHHh.",
      "HHHHhHHHHHhh",
      "HHHhHHHhSSHh",
      "HhHHHHSSSSSs",
      "hHHsSSSSeSS.",
      "hHHssSSSeSSS",
      ".hHsSSSSSSs.",
      ".hhSSSSSrrS.",
      "..hsSSSSSs..",
      "...ssSSSs...",
      "....sss.....",
    ],
  },
  torso: {
    y: 17,
    sideX: 11,
    front: [
      "..GJNttttNjj..",
      ".GGJNTTTtNJjj.",
      "GGJJNTTTtNJJjj",
      "GJJJNTTTtNJJjj",
      "GJJJNTTTtNJJjj",
      "GJJJNTTTtNJJjj",
      "GJJJNTTTtNJJjj",
      "GJJJNKYYKNJJjj",
      "GJJJNPPPPNJJjj",
      "GJJJNPPPPNJjjj",
      "GJJjN....NjJjj",
      "GJjj......jjjj",
    ],
    back: [
      "..GNNNNNNNNj..",
      ".GGJJJJJJJJjj.",
      "GGJJJJJJJJJJjj",
      "GJJJJJJJJJJJjj",
      "GJJJJNNNNJJJjj",
      "GJJJJNJJNJJJjj",
      "GJJJJNNNNJJJjj",
      "GJJJJJJJJJJJjj",
      "GJJJJJJJJJJJjj",
      "GJJJJJjJJJJJjj",
      "GJJJJjjjJJJjjj",
      "GJJjjj..jjjjjj",
    ],
    side: [
      "...GJJJNt.",
      "..GJJJJNTt",
      ".GJJJJJNTT",
      "GJJJJJJNTT",
      "GJJJJJJNTt",
      "GJJJJJJNTT",
      "GJJJJJJNTT",
      "GJJJJJJNKY",
      "GJJJJJJjNP",
      "GJJJJJjjNP",
      "GJJJJjjjjN",
      "GJJjjjjjj.",
    ],
  },
  arms: {
    width: 3,
    shoulderY: 19,
    wristY: 26,
    frontX: 10,
    sideX: 15,
    right: PLAYER_SLEEVE,
    left: PLAYER_SLEEVE,
  },
  legs: {
    width: 3,
    hipY: 27,
    frontX: 13,
    sideX: 15,
    base: "P",
    shade: "p",
    bootFront: [".BBb.", ".BBb.", "BBBbb", "bbbbb"],
    bootSide: ["BBb..", "BBBBb", "bbbbb"],
  },
};

// ---------------------------------------------------------------------------
// Jake the bartender: heavy build, buzz cut and beard, cyber eye with a
// temple plate, chrome cyber arm (his left), sleeveless vest.
// ---------------------------------------------------------------------------

export const BARTENDER_DESIGN: CharacterDesign = {
  palette: {
    K: 0x14121a,
    e: 0x14121a, // eyes (blink frames close them)
    L: 0x6a5446, // stubble highlight
    H: 0x3e2c24, // buzz cut / beard
    h: 0x261a15,
    S: 0xc68a64, // skin
    s: 0x8f5a3e,
    r: 0x5a2a22, // mouth
    R: 0xff3030, // cyber eye glow
    M: 0xd2dbe8, // chrome
    m: 0x7a8496, // chrome shade
    G: 0x6e6a8a, // vest highlight
    J: 0x45405e, // vest
    j: 0x2a263c, // vest shade
    N: 0xff3b6b, // neon trim
    T: 0x4a4a55, // tank top
    t: 0x33333c,
    Y: 0xc0c0c8, // buckle
    P: 0x2e2e38, // trousers
    p: 0x1e1e26,
    B: 0x4e4a56, // boots
    b: 0x2c2a32,
  },
  head: {
    y: 4,
    sideX: 10,
    front: [
      "..LLHHHHhh..",
      ".LHHHHHHHMm.",
      ".SSSSSSSSMm.",
      "SSKKSSSKKMmS",
      "SSSeSSSSRMSs",
      "SSSSSSSSSSSs",
      ".SSSSssSSSs.",
      ".HSHHHHHHSh.",
      ".HHHrrrrHHh.",
      ".HHHHHHHHHh.",
      "..hHHHHHHh..",
      "...hhhhhh...",
      "...ssssss...",
    ],
    back: [
      "..LLHHHHhh..",
      ".MmHHHHHHHh.",
      ".MmHHHHHHHh.",
      "sMmHHHHHHHhs",
      "sHHHHHHHHHhs",
      "sHHHHHHHHHhs",
      ".HHHHHHHHHh.",
      ".hHHHHHHHhh.",
      ".hHHHHHHHhh.",
      ".sSSSSSSSSs.",
      "..sSSSSSSs..",
      "...ssssss...",
      "...ssssss...",
    ],
    // His left side (seen when he faces left): temple plate and glowing eye.
    side: [
      "..LLHHHHh...",
      ".LHHHHHMmh..",
      "LHHHHHMMmSS.",
      "HHHHHHMmKKSS",
      "HHHHsSMmSRSS",
      "hHHsSSSSSSSS",
      "hHHsSSSSSSs.",
      ".hHsSSSHHHH.",
      ".hHHHHHHrrH.",
      ".hHHHHHHHHh.",
      "..hHHHHHHh..",
      "...hhhhhh...",
      "...ssssss...",
    ],
    sideRight: [
      "..LLHHHHh...",
      ".LHHHHHHHh..",
      "LHHHHHHHHSS.",
      "HHHHHHHHKKSS",
      "HHHHsSSSSeSS",
      "hHHsSSSSSSSS",
      "hHHsSSSSSSs.",
      ".hHsSSSHHHH.",
      ".hHHHHHHrrH.",
      ".hHHHHHHHHh.",
      "..hHHHHHHh..",
      "...hhhhhh...",
      "...ssssss...",
    ],
  },
  torso: {
    y: 16,
    sideX: 10,
    front: [
      "..GGJJNTTTTNJJjj..",
      ".GGJJJNTTTTNJJJjj.",
      "GGJJJJNTTTTNJJJJjj",
      "GJJJJJNTTTtNJJJJjj",
      "GJJJJJNTTTtNJJJJjj",
      "GJJJJJNTTTtNJJJJjj",
      "GJJJJJNTTTtNJJJJjj",
      ".GJJJJNTTTtNJJJjj.",
      ".GJJJJNTTTtNJJJjj.",
      ".KKKKKKKYYKKKKKKK.",
      "..PPPPPPPPPPPPpp..",
      "..PPPPPPPPPPPPpp..",
    ],
    back: [
      "..GGJJJJJJJJJJjj..",
      ".GGJJJJJJJJJJJJjj.",
      "GGJJJJJJJJJJJJJJjj",
      "GJJJJJJJJJJJJJJJjj",
      "GJJJNNNNNNNNNNJJjj",
      "GJJJJJJJJJJJJJJJjj",
      "GJJJJJJJJJJJJJJJjj",
      ".GJJJJJJJJJJJJJjj.",
      ".GJJJJJJJJJJJJJjj.",
      ".KKKKKKKKKKKKKKKK.",
      "..PPPPPPPPPPPPpp..",
      "..PPPPPPPPPPPPpp..",
    ],
    side: [
      "..GJJJJJNT...",
      ".GJJJJJJNTT..",
      "GJJJJJJJNTTT.",
      "GJJJJJJJNTTT.",
      "GJJJJJJJNTTTt",
      "GJJJJJJJNTTTt",
      "GJJJJJJJNTTTt",
      ".GJJJJJJNTTt.",
      ".GJJJJJJNTTt.",
      ".KKKKKKKKKKY.",
      ".PPPPPPPPPPp.",
      ".PPPPPPPPPpp.",
    ],
  },
  arms: {
    width: 4,
    shoulderY: 19,
    wristY: 26,
    frontX: 8,
    sideX: 15,
    right: { base: "S", shade: "s", hand: ["SSS", "sss"] },
    left: { base: "M", shade: "m", hand: ["MMM", "mmm"] },
  },
  legs: {
    width: 4,
    hipY: 27,
    frontX: 13,
    sideX: 15,
    base: "P",
    shade: "p",
    bootFront: [".BBBb.", "BBBBbb", "bbbbbb"],
    bootSide: ["BBBb..", "BBBBBb", "bbbbbb"],
  },
};

// ---------------------------------------------------------------------------
// Maya the street vendor: slight build, neon bob with an undercut on her
// left, wraparound visor, cropped bomber jacket, cargo pants, platform boots.
// ---------------------------------------------------------------------------

export const VENDOR_DESIGN: CharacterDesign = {
  // Her eyes are behind the visor, so it dims when she blinks.
  blinkSwap: { V: "v" },
  palette: {
    K: 0x160f20,
    e: 0x160f20, // eyes (blink frames close them)
    L: 0xff9ad8, // hair highlight
    H: 0xff4fb0, // hair
    h: 0xa8237a,
    U: 0x5a3a5e, // undercut stubble
    S: 0xe9b99a, // skin
    s: 0xb98066,
    r: 0xc04060, // lipstick
    V: 0x6ff7ff, // visor glow
    v: 0x1fa8c0, // visor rim / strap
    G: 0xa07aff, // jacket highlight
    J: 0x6a3ad0, // jacket
    j: 0x42228a,
    N: 0xfff05a, // neon trim
    T: 0x24242e, // crop top
    t: 0x15151c,
    Y: 0xfff05a, // glowing belt pouch
    P: 0x4f5e4a, // cargo pants
    p: 0x343f31,
    B: 0x33333f, // platform boots
    b: 0x1c1c24,
  },
  head: {
    y: 7,
    sideX: 10,
    front: [
      "...LLHHHH...",
      ".LLHHHHHHHU.",
      "LHHHHHHHHHUU",
      "HHHHHHHHSSUU",
      "HHHHHSSSSSSU",
      "HHVVVVVVVVvU",
      "HHSSSSsSSSs.",
      "HhSSSrrSSs..",
      "Hh.sSSSSs...",
      "hh..sSSs....",
      "h...ssss....",
    ],
    back: [
      "...LLHHHH...",
      ".ULHHHHHHHh.",
      "UULHHHHHHHHh",
      "UUUHHHHHHHHh",
      "UUUHHHHHHHHh",
      "vvvvvvvvvvvv",
      "sUUHHHHHHHHh",
      ".UUhHHHHHHhh",
      ".sssHHHHHhhh",
      "....sSSshhh.",
      "....ssss..hh",
    ],
    // Her left side (seen when she faces left): shaved undercut, visor wrapping round.
    side: [
      "...LLHHHH...",
      "..LHHHHHHHH.",
      ".UUHHHHHHHHH",
      "UUUUUUUHHHHS",
      "UUUUUSSSSSHS",
      "UUvvvvvvVVVV",
      "UUUsSSSSSSSS",
      ".UUsSSSSSrS.",
      "..UUsSSSSs..",
      "....sSSs....",
      "....ssss....",
    ],
    sideRight: [
      "...LLHHHH...",
      "..LHHHHHHHH.",
      ".LHHHHHHHHHH",
      "HHHHHHHHHHHS",
      "HHHHHSSSSSHS",
      "HHvvvvvvVVVV",
      "HHHsSSSSSSSS",
      "HHHsSSSSSrS.",
      "HhhhsSSSSs..",
      "hhh.sSSs....",
      "hh..ssss....",
    ],
  },
  torso: {
    y: 18,
    sideX: 11,
    front: [
      "..GJJttJJj..",
      ".GGJJTTJJjj.",
      "GGJJJTTJJJjj",
      "GJJJJTTJJJjj",
      "GJJJJTtJJJjj",
      "NNNNNTtNNNNN",
      "..SSSSSSss..",
      "..KKKYKKKK..",
      "..PPPPPPPp..",
      "..PPPPPPpp..",
    ],
    back: [
      "..GNNNNNNj..",
      ".GGJJJJJJjj.",
      "GGJJJJJJJJjj",
      "GJJJNNNNJJjj",
      "GJJJJNNJJJjj",
      "NNNNNNNNNNNN",
      "..SSSSSSss..",
      "..KKKKKKKK..",
      "..PPPPPPPp..",
      "..PPPPPPpp..",
    ],
    side: [
      "..GJJJt..",
      ".GJJJJTT.",
      "GJJJJJTT.",
      "GJJJJJJTT",
      "GJJJJJJTt",
      "NNNNNNNNt",
      "..SSSSSs.",
      "..KKKKKY.",
      "..PPPPPPp",
      "..PPPPPPp",
    ],
  },
  arms: {
    width: 3,
    shoulderY: 20,
    wristY: 26,
    frontX: 11,
    sideX: 15,
    right: { base: "J", shade: "j", hand: ["SS", "ss"] },
    left: { base: "J", shade: "j", hand: ["SS", "ss"] },
  },
  legs: {
    width: 3,
    hipY: 27,
    frontX: 13,
    sideX: 15,
    base: "P",
    shade: "p",
    bootFront: [".BBb.", ".BBb.", "BBBbb", "bbbbb", "bbbbb"],
    bootSide: ["BBb..", "BBBBb", "bbbbb", "bbbbb"],
  },
};

// ---------------------------------------------------------------------------
// Mechanic: stocky, neon mohawk, welding goggles, respirator mask, hazard
// orange jumpsuit with reflective stripes, tool belt, heavy gloves.
// ---------------------------------------------------------------------------

const MECHANIC_SLEEVE: ArmStyle = {
  base: "J",
  shade: "j",
  hand: ["WWW", "www"],
};

export const MECHANIC_DESIGN: CharacterDesign = {
  // His mouth is covered, so the respirator vents glow amber when he talks.
  talkSwap: { q: "V" },
  palette: {
    K: 0x16121a,
    e: 0x16121a, // eyes (blink frames close them)
    L: 0xb0ffc0, // mohawk highlight
    H: 0x5aff7a, // mohawk
    h: 0x20a040,
    S: 0xc98b62, // skin
    s: 0x9a6343,
    M: 0x9aa4b4, // goggle frame
    m: 0x5a6270,
    V: 0xffb020, // amber lenses
    Q: 0x4a4f5a, // respirator
    q: 0x2e323a,
    G: 0xffa040, // jumpsuit highlight
    J: 0xe06a10, // jumpsuit
    j: 0x9a4208,
    N: 0xe8f0ff, // reflective stripe
    T: 0x3a3a44, // undershirt
    t: 0x26262e,
    Y: 0xc0c8d0, // zip / tools
    W: 0x44444e, // gloves
    w: 0x2a2a32,
    P: 0xe06a10, // jumpsuit legs
    p: 0x9a4208,
    B: 0x5a4a3a, // work boots
    b: 0x3a2e24,
  },
  head: {
    y: 4,
    sideX: 10,
    front: [
      ".....LH.....",
      "....LHHh....",
      "...SLHHhS...",
      "..SSSHHhSs..",
      ".MMMMMMMMMm.",
      ".MVVmMMmVVm.",
      ".SSSSSSSSSs.",
      ".SSeSSSSeSs.",
      ".QQQQQQQQQq.",
      ".QqQqQQqQqq.",
      "..QQQQQQQq..",
      "....ssss....",
      "....ssss....",
    ],
    back: [
      ".....LH.....",
      "....LHHh....",
      "...SLHHhS...",
      "..SSSHHhSs..",
      ".MMMMMMMMMm.",
      ".SSSSHHhSSs.",
      ".SSSSHHhSSs.",
      ".sSSSSHhSss.",
      ".qqqqqqqqqq.",
      "..sSSSSSSs..",
      "..ssSSSSss..",
      "....ssss....",
      "....ssss....",
    ],
    side: [
      "...LHH......",
      "..LHHHHh....",
      ".SSSHHHHhS..",
      "SSSSSSSSSSS.",
      "MMMMMMMMVVm.",
      "SSssSSSSSSSS",
      "SSssSSSSeSSS",
      "SSSSSSSSSSSS",
      ".SSSSQQQQQQq",
      ".sSSSQqQqQq.",
      "..sSSQQQQq..",
      "...ssss.....",
      "...ssss.....",
    ],
  },
  torso: {
    y: 16,
    sideX: 11,
    front: [
      "...GJJJttJJjj...",
      ".GGJJJJTTJJJJjj.",
      "GGJJJJJYYJJJJJjj",
      "NNNNNNNYYNNNNNNN",
      "GJJJJJJYYJJJJJjj",
      "GJJJJJJYYJJJJJjj",
      "NNNNNNNYYNNNNNNN",
      "GJJJJJJYYJJJJJjj",
      "KKYYKKKKKKKKYYKK",
      ".GJJJJJJJJJJJjj.",
      ".GJJJJJJJJJJjjj.",
    ],
    back: [
      "...GJJJJJJJjj...",
      ".GGJJJJJJJJJJjj.",
      "GGJJJJJJJJJJJJjj",
      "NNNNNNNNNNNNNNNN",
      "GJJJJJJJJJJJJJjj",
      "GJJJJJJJJJJJJJjj",
      "NNNNNNNNNNNNNNNN",
      "GJJJJJJJJJJJJJjj",
      "KKYYKKKKKKKKYYKK",
      ".GJJJJJJJJJJJjj.",
      ".GJJJJJJJJJJjjj.",
    ],
    side: [
      "..GJJJJtt..",
      ".GJJJJJJTT.",
      "GJJJJJJJJYJ",
      "NNNNNNNNNYN",
      "GJJJJJJJJYJ",
      "GJJJJJJJJYJ",
      "NNNNNNNNNYN",
      "GJJJJJJJJYJ",
      "KKKYYKKKKKK",
      ".GJJJJJJJjj",
      ".GJJJJJJjjj",
    ],
  },
  arms: {
    width: 4,
    shoulderY: 18,
    wristY: 25,
    frontX: 9,
    sideX: 15,
    right: MECHANIC_SLEEVE,
    left: MECHANIC_SLEEVE,
  },
  legs: {
    width: 4,
    hipY: 26,
    frontX: 13,
    sideX: 15,
    base: "P",
    shade: "p",
    bootFront: [".BBBb.", "BBBBbb", "bbbbbb"],
    bootSide: ["BBBb..", "BBBBBb", "bbbbbb"],
  },
};

// ---------------------------------------------------------------------------
// Shopkeeper android: white plastic shell over a chrome frame, a glowing
// cyan visor for eyes, an LED mouth grille that lights up when it talks,
// an antenna, an amber status light on the chest and segmented joints.
// ---------------------------------------------------------------------------

const ANDROID_LIMB: ArmStyle = { base: "M", shade: "m", hand: ["MM", "mm"] };

export const ANDROID_DESIGN: CharacterDesign = {
  // Its "eyes" are the visor (dims to blink); the grille glows when talking.
  blinkSwap: { V: "v" },
  talkSwap: { r: "R" },
  palette: {
    K: 0x10121a, // outline
    e: 0x10121a, // eyes (unused: the visor blinks instead)
    W: 0xc6cdd8, // shell (pale grey so it sits in the dim shop)
    w: 0xe4e9f0, // shell highlight
    g: 0x737d92, // shell shade
    M: 0xa4aec0, // chrome joints / limbs
    m: 0x5a6476, // chrome shade
    V: 0x40f0ff, // visor glow
    v: 0x1a7f99, // visor dimmed
    r: 0x1f5566, // mouth grille (idle)
    R: 0x8ffcff, // mouth grille lit (talking)
    N: 0xff3b6b, // antenna tip
    T: 0x2a3040, // chest panel
    t: 0x1a1f2c, // chest panel shade
    Y: 0xffb020, // amber status light
    P: 0xa4aec0, // legs
    p: 0x5a6476,
    B: 0x4a5262, // feet
    b: 0x2c3240,
  },
  head: {
    y: 4,
    sideX: 10,
    front: [
      ".....NN.....",
      ".....mm.....",
      "..wWWWWWWg..",
      ".wWWWWWWWWg.",
      "wWWWWWWWWWgg",
      "wVVVVVVVVVVg",
      "wvVVVVVVVVvg",
      "wWWWWWWWWWgg",
      ".wWWrrrrWWg.",
      ".wWWrrrrWWg.",
      "..gwWWWWwgg.",
      "....mMMm....",
      "....mMMm....",
    ],
    back: [
      ".....NN.....",
      ".....mm.....",
      "..wWWWWWWg..",
      ".wWWWWWWWWg.",
      "wWWWWWWWWWgg",
      "wWWgggggWWgg",
      "wWWWWWWWWWgg",
      "wWWWWWWWWWgg",
      ".wWWWWWWWWg.",
      ".wWmmmmmWWg.",
      "..gwWWWWwgg.",
      "....mMMm....",
      "....mMMm....",
    ],
    side: [
      "....NN......",
      "....mm......",
      "..wWWWWWg...",
      ".wWWWWWWWW..",
      "wWWWWWWWWWg.",
      "wWWWmWWVVVVV",
      "wWWmMmWvVVVV",
      "wWWWmWWWWWWg",
      ".wWWWWWWrrW.",
      ".wWWWWWWrrg.",
      "..gwWWWWWg..",
      "....mMMm....",
      "....mMMm....",
    ],
  },
  torso: {
    y: 17,
    sideX: 11,
    front: [
      "...wWWWWWWg...",
      ".wWWWWWWWWWWg.",
      "wWWWWWWWWWWWgg",
      "wWWTTTTTTTTWgg",
      "wWWTttttttTWgg",
      "wWWTtYYYYtTWgg",
      "wWWTttttttTWgg",
      "wWWTTTTTTTTWgg",
      "wWWWWWWWWWWWgg",
      "mmmmmmmmmmmmmm",
      ".wWWWWWWWWWWg.",
      ".wWWWWWWWWWgg.",
    ],
    back: [
      "...wWWWWWWg...",
      ".wWWWWWWWWWWg.",
      "wWWWWWWWWWWWgg",
      "wWWWgmmmmgWWgg",
      "wWWWWmmmmWWWgg",
      "wWWWgmmmmgWWgg",
      "wWWWWWWWWWWWgg",
      "wWWWWWWWWWWWgg",
      "wWWWWWWWWWWWgg",
      "mmmmmmmmmmmmmm",
      ".wWWWWWWWWWWg.",
      ".wWWWWWWWWWgg.",
    ],
    side: [
      "...wWWWg..",
      "..wWWWWWg.",
      ".wWWWWWWWg",
      "wWWWWWWTTg",
      "wWWWWWWtYg",
      "wWWWWWWttg",
      "wWWWWWWTTg",
      "wWWWWWWWWg",
      "wWWWWWWWgg",
      "mmmmmmmmmm",
      ".wWWWWWWg.",
      ".wWWWWWgg.",
    ],
  },
  arms: {
    width: 3,
    shoulderY: 19,
    wristY: 26,
    frontX: 10,
    sideX: 15,
    right: ANDROID_LIMB,
    left: ANDROID_LIMB,
  },
  legs: {
    width: 3,
    hipY: 27,
    frontX: 13,
    sideX: 15,
    base: "P",
    shade: "p",
    bootFront: [".BBb.", "BBBbb", "bbbbb"],
    bootSide: ["BBb..", "BBBBb", "bbbbb"],
  },
};

// ---------------------------------------------------------------------------
// The bouncer on the bar door: huge build, shaved head, wraparound mirrored
// shades, an earpiece, and a long dark coat with a high collar over a black
// shirt and a gold security badge.
// ---------------------------------------------------------------------------

const BOUNCER_SLEEVE: ArmStyle = {
  base: "J",
  shade: "j",
  hand: ["SSS", "sss"],
};

export const BOUNCER_DESIGN: CharacterDesign = {
  palette: {
    K: 0x0e0c12,
    L: 0xb88566, // scalp shine
    S: 0x8a5a44, // skin
    s: 0x5e3a2a,
    r: 0x3e2018, // mouth
    V: 0x9ae8ff, // mirrored shades, catching the light
    v: 0x3a3a6a, // mirrored shades
    E: 0x40ff80, // earpiece light
    C: 0x30303c, // coat collar
    G: 0x5a5a72, // coat highlight
    J: 0x363645, // coat
    j: 0x22222c, // coat shade
    N: 0xb0203a, // red band across the back
    T: 0x121216, // shirt
    t: 0x08080b,
    Y: 0xd8b640, // security badge
    P: 0x1c1c24, // trousers
    p: 0x111117,
    B: 0x2c2c33, // boots
    b: 0x17171b,
  },
  // Behind the shades a blink is a glint passing over the lenses.
  blinkSwap: { V: "v" },
  head: {
    y: 4,
    sideX: 10,
    front: [
      "...LLSSSs...",
      "..LSSSSSSSs.",
      ".LSSSSSSSSSs",
      ".SSSSSSSSSSs",
      "SKVVVKKVVvKs",
      "SKvvvKKvvvKE",
      ".SSSSssSSSSE",
      ".SSSSSSSSSs.",
      ".SSKrrrrKSs.",
      ".SSSSSSSSSs.",
      "..sSSSSSSs..",
      "..CsssssCC..",
      "..CCCCCCCC..",
    ],
    back: [
      "...LLSSSs...",
      "..LSSSSSSSs.",
      ".LSSSSSSSSSs",
      ".SSSSSSSSSSs",
      "sSSSSSSSSSSs",
      "KKKKKKKKKKKK",
      "sSSSSSSSSSSs",
      ".SSSSSSSSSs.",
      ".sSSSSSSSSs.",
      ".sSSSSSSSSs.",
      "..sSSSSSSs..",
      "..CCCCCCCC..",
      "..CCCCCCCC..",
    ],
    // His left side (seen when he faces left): the earpiece.
    side: [
      "...LLSSS....",
      "..LSSSSSSs..",
      ".LSSSSSSSSS.",
      ".SSSSSSSSSSS",
      "SSSESSKVVVVK",
      "SSSESSKvvvvK",
      "sSSSSSSSSSSS",
      ".sSSSSSSSSs.",
      ".sSSSSSSKrr.",
      ".sSSSSSSSSs.",
      "..sSSSSSSs..",
      "..CsssssCC..",
      "..CCCCCCCC..",
    ],
    sideRight: [
      "...LLSSS....",
      "..LSSSSSSs..",
      ".LSSSSSSSSS.",
      ".SSSSSSSSSSS",
      "SSSSSSKVVVVK",
      "SSSSSSKvvvvK",
      "sSSSSSSSSSSS",
      ".sSSSSSSSSs.",
      ".sSSSSSSKrr.",
      ".sSSSSSSSSs.",
      "..sSSSSSSs..",
      "..CsssssCC..",
      "..CCCCCCCC..",
    ],
  },
  torso: {
    y: 16,
    sideX: 10,
    front: [
      "..GGJJJCTTCJJJjj..",
      ".GGJJJJCTTCJJJJjj.",
      "GGJJJJJCTTCJJJJJjj",
      "GJJJJJJJTTJJJJJJjj",
      "GJJYJJJJTTJJJJJJjj",
      "GJJJJJJJTtJJJJJJjj",
      "GJJJJJJJTtJJJJJJjj",
      ".GJJJJJJTtJJJJJjj.",
      ".GJJJJJJTtJJJJJjj.",
      ".KKKKKKKKKKKKKKKK.",
      "..PPPPPPPPPPPPpp..",
      "..PPPPPPPPPPPPpp..",
    ],
    back: [
      "..GGJJJJJJJJJJjj..",
      ".GGJJJJJJJJJJJJjj.",
      "GGJJJJJJJJJJJJJJjj",
      "GJJJJJJJJJJJJJJJjj",
      "GJJJNNNNNNNNNNJJjj",
      "GJJJJJJJJJJJJJJJjj",
      "GJJJJJJJJJJJJJJJjj",
      ".GJJJJJJJJJJJJJjj.",
      ".GJJJJJJJJJJJJJjj.",
      ".KKKKKKKKKKKKKKKK.",
      "..PPPPPPPPPPPPpp..",
      "..PPPPPPPPPPPPpp..",
    ],
    side: [
      "..GJJJJJJCT..",
      ".GJJJJJJJCTT.",
      "GJJJJJJJJJTTJ",
      "GJJJJJJJJJTTJ",
      "GJJJJJJJJJTtJ",
      "GJJJJJJJJJTtJ",
      "GJJJJJJJJJTtJ",
      ".GJJJJJJJJTtJ",
      ".GJJJJJJJJTtJ",
      ".KKKKKKKKKKK.",
      ".PPPPPPPPPPp.",
      ".PPPPPPPPPpp.",
    ],
  },
  arms: {
    width: 4,
    shoulderY: 19,
    wristY: 26,
    frontX: 8,
    sideX: 15,
    right: BOUNCER_SLEEVE,
    left: BOUNCER_SLEEVE,
  },
  legs: {
    width: 4,
    hipY: 27,
    frontX: 13,
    sideX: 15,
    base: "P",
    shade: "p",
    bootFront: [".BBBb.", "BBBBbb", "bbbbbb"],
    bootSide: ["BBBb..", "BBBBBb", "bbbbbb"],
  },
};

// ---------------------------------------------------------------------------
// The heavy: a full combat suit. Sealed helmet with a red visor slit and a
// breather, big shoulder plates, a power pack on the back and hoses.
// ---------------------------------------------------------------------------

const HEAVY_ARM: ArmStyle = {
  base: "G",
  shade: "g",
  hand: ["ddd", "dkd"],
};

export const HEAVY_DESIGN: CharacterDesign = {
  // The visor dims to blink; the breather lights up when talking.
  blinkSwap: { V: "v" },
  talkSwap: { r: "R" },
  palette: {
    K: 0x0b0d10, // outline
    e: 0x0b0d10, // eyes (unused: the visor blinks instead)
    W: 0x98a888, // plate highlight
    G: 0x66765c, // plate: worn military green
    g: 0x3c4a3a, // plate shade
    d: 0x2a2e34, // dark undersuit
    k: 0x16181c,
    V: 0xff3048, // visor
    v: 0x781828, // visor dimmed
    r: 0x4a4e58, // breather
    R: 0xffb040, // breather lit (talking)
    H: 0xb8bcc4, // hoses
    Y: 0xf0c030, // hazard yellow
    y: 0x8c6c14,
    N: 0xff5a30, // power pack glow
    P: 0x56644e, // leg plates
    p: 0x323e30,
    B: 0x3e444c, // boots
    b: 0x1e2226,
  },
  head: {
    y: 3,
    sideX: 9,
    front: [
      "...WWGGGGgg...",
      "..WGGGYYGGgg..",
      ".WGGGGYYGGGgg.",
      ".WGGGGGGGGGgg.",
      ".GddddddddddG.",
      "HGdVVVVVVVVdgH",
      "HGdddVVVVdddgH",
      ".GGGddddddGgg.",
      "..GGdrrrrdgg..",
      ".HGddrkkrddgH.",
      ".HHGdrrrrdgHH.",
      "..HHddddddHH..",
      "...dddddddd...",
    ],
    back: [
      "...WWGGGGgg...",
      "..WGGGYYGGgg..",
      ".WGGGGYYGGGgg.",
      ".WGGGGYYGGGgg.",
      ".GGGGGGGGGGgg.",
      "HGGGddddddGggH",
      "HGGGdkkkkdGggH",
      ".GGGddddddGgg.",
      "..GGGGGGGGgg..",
      ".HGGGGGGGGggH.",
      ".HHgggggggGHH.",
      "..HHddddddHH..",
      "...dddddddd...",
    ],
    side: [
      "...WWGGGGg....",
      "..WGGGYYGGg...",
      ".WGGGGYYGGGg..",
      ".WGGGGGGGGGg..",
      ".GGGGdddddddd.",
      ".GGddGdVVVVVd.",
      ".GGdkdGddVVVd.",
      ".GGddGGGddddg.",
      "..GGGGGHrrrd..",
      "..gGGGHHrkrr..",
      "...ggHHdrrrd..",
      "...dHHdddd....",
      "...dddddd.....",
    ],
  },
  torso: {
    y: 16,
    sideX: 8,
    front: [
      ".WWGG.GGGG.GGgg.",
      "WGGGGGGGGGGGGGgg",
      "WGGGGGGYYGGGGGgg",
      "GGGGdGGYYGGdGGgg",
      "GGGdHdGGGGdHdGgg",
      ".GGdHdddddddHgg.",
      ".GGdHGGGGGGdHgg.",
      "..GddGddddGddg..",
      "..dddGGGGGGddd..",
      "..YyYyYyYyYyYy..",
      "..dGGGdddGGGgd..",
      "..dGGgdddGGggd..",
    ],
    back: [
      ".WWGddddddddGgg.",
      "WGGddWGGGGgddGgg",
      "WGGdWGGGGGGgdGgg",
      "GGGdGGdNNdGgdGgg",
      "GGGdGGdNNdGgdGgg",
      ".GGdGGddddGgdgg.",
      ".GGdGGdNNdGgdgg.",
      "..GdGGGGGGggdg..",
      "..dddggggggddd..",
      "..YyYyYyYyYyYy..",
      "..dGGGdddGGGgd..",
      "..dGGgdddGGggd..",
    ],
    side: [
      "dddd.WGGGg....",
      "dWGgdWGGGGGg..",
      "dGGgdGGGGGGGg.",
      "dGNgdGGGGGGYg.",
      "dGNgdGGGGGGYg.",
      "dGGgdGGGGGGGg.",
      "dGNgddGGGGGdg.",
      "dgggddGGGGddg.",
      ".ddddddddddd..",
      "...YyYyYyYy...",
      "...GGGGddGg...",
      "...GGGgddgg...",
    ],
  },
  arms: {
    width: 5,
    shoulderY: 18,
    wristY: 26,
    frontX: 8,
    sideX: 15,
    right: HEAVY_ARM,
    left: HEAVY_ARM,
  },
  legs: {
    width: 5,
    hipY: 27,
    frontX: 12,
    sideX: 15,
    base: "P",
    shade: "p",
    bootFront: ["BBBBb", "BBBBBb", "bbbbbb"],
    bootSide: ["BBBBb..", "BBBBBBb", "bbbbbbb"],
  },
};

// ---------------------------------------------------------------------------
// Passers-by on the street (see navigation/passersby.ts). They walk towards
// and away from us, so their fronts and backs carry the detail.
// ---------------------------------------------------------------------------

const COURIER_SLEEVE: ArmStyle = { base: "J", shade: "j", hand: ["kk", "kk"] };

/** Full-visor helmet, orange riding suit and a big glowing pack. */
export const COURIER_DESIGN: CharacterDesign = {
  ...PLAYER_DESIGN,
  blinkSwap: { V: "v" },
  talkSwap: { r: "R" },
  palette: {
    ...PLAYER_DESIGN.palette,
    W: 0xf2efe6, // helmet
    w: 0xa9a59c,
    V: 0x35e0ff, // visor
    v: 0x1b7d94,
    r: 0x22262e, // chin vent
    R: 0x35e0ff,
    G: 0xffa04a, // suit
    J: 0xd9662a,
    j: 0x8c3c1a,
    N: 0xf2efe6, // piping
    T: 0x2c303a,
    t: 0x1c2028,
    Y: 0x35e0ff,
    P: 0x2c303a,
    p: 0x1c2028,
    B: 0xd9662a,
    b: 0x5e2c16,
    k: 0x22262e, // gloves
    Q: 0x3a4456, // pack
    q: 0x252c3a,
    E: 0x9cff5a, // pack lights
  },
  head: {
    y: 4,
    sideX: 9,
    front: [
      "...WWWWWw...",
      "..WWJJWWWw..",
      ".WWWJJWWWWw.",
      ".WWWJJWWWWw.",
      ".wkkkkkkkkw.",
      ".kVVVVVVVVk.",
      ".kVVVVVVVvk.",
      ".kVVVVVVvvk.",
      ".wkkkkkkkkw.",
      ".WWkrrrrkWw.",
      "..WWrrrrww..",
      "...wwwwww...",
      "....kkkk....",
    ],
    back: [
      "...WWWWWw...",
      "..WWJJWWWw..",
      ".WWWJJWWWWw.",
      ".WWWJJWWWWw.",
      ".WWWJJWWWww.",
      ".WWWJJWWWww.",
      ".WWWJJWWwww.",
      ".WWWWWWWwww.",
      ".wWkkkkkWww.",
      "..wWWWWwww..",
      "..wwwwwwww..",
      "...wwwwww...",
      "....kkkk....",
    ],
    side: [
      "...WWWWWw...",
      "..WWJJJWWw..",
      ".WWJJWWWWWw.",
      ".WWWWWkkkkk.",
      ".WWWWkVVVVV.",
      ".WWWWkVVVVV.",
      ".WwWWkVVVVv.",
      ".WwWWWkkkkk.",
      ".wWWWWWWrr..",
      "..wWWWWWrr..",
      "...wwwwww...",
      "....kkkk....",
      "....kkkk....",
    ],
  },
  torso: {
    ...PLAYER_DESIGN.torso,
    sideX: 5,
    back: [
      ".QQQQQQQQQQQQq.",
      "QQQQQQQQQQQQQqq",
      "QQEEEEQQQEEEQqq",
      "QQQQQQQQQQQQQqq",
      "QQqqqqqqqqqqQqq",
      "QQqQQQEEQQQqQqq",
      "QQqQQQEEQQQqQqq",
      "QQqqqqqqqqqqQqq",
      "QQQQQQQQQQQQQqq",
      "QQEQEQEQEQEQQqq",
      "QQQQQQQQQQQQqqq",
      ".qqqqqqqqqqqqq.",
    ],
    side: [
      ".QQQQ....GJJJNt.",
      "QQQQQQ..GJJJJNTt",
      "QEQQQQqGJJJJJNTT",
      "QQQQQQqJJJJJJNTT",
      "QEQQQQqJJJJJJNTt",
      "QQQQQQqJJJJJJNTT",
      "QEQQQQqJJJJJJNTT",
      "QQQQQQqJJJJJJNKY",
      "QQQQQQqJJJJJjjNP",
      ".qqqqqqJJJJJjjNP",
      "......GJJJJjjjjN",
      "......GJJjjjjjj.",
    ],
  },
  arms: { ...PLAYER_DESIGN.arms, right: COURIER_SLEEVE, left: COURIER_SLEEVE },
};

/**
 * The courier's avatar in the virtual restroom: his helmet, suit and pack
 * as the metaverse's free starter skin, all pastel, with a pink visor.
 */
export const COURIER_AVATAR_DESIGN: CharacterDesign = {
  ...COURIER_DESIGN,
  palette: {
    ...COURIER_DESIGN.palette,
    K: 0x8a7cc0, // soft lilac outline
    e: 0x8a7cc0,
    W: 0xffffff, // helmet
    w: 0xd8d0f0,
    V: 0xff8ad0, // visor
    v: 0xd860a8,
    R: 0xff8ad0,
    r: 0xb8a8e0,
    G: 0xffd2a8, // suit
    J: 0xffb488,
    j: 0xe89070,
    N: 0xffffff,
    T: 0xc8b8f0,
    t: 0xa898d8,
    Y: 0xff8ad0,
    P: 0xc8b8f0,
    p: 0xa898d8,
    B: 0xffb488,
    b: 0xc87860,
    k: 0xb8a8e0, // gloves
    Q: 0xb8e6ff, // pack
    q: 0x90c8ec,
    E: 0xfff6a8, // pack lights
  },
};

const GUARD_ARM: ArmStyle = { base: "G", shade: "j", hand: ["TTT", "TTT"] };

/** White corporate armour with a blank black faceplate. */
export const GUARD_DESIGN: CharacterDesign = {
  ...BOUNCER_DESIGN,
  blinkSwap: { V: "v" },
  talkSwap: { r: "R" },
  palette: {
    ...BOUNCER_DESIGN.palette,
    W: 0xffffff, // helmet shine
    G: 0xe8edf4, // armour
    J: 0xcbd3de,
    j: 0x8490a2,
    C: 0x3a4250, // collar
    T: 0x20252e, // undersuit
    t: 0x14181e,
    V: 0x4a6cff, // the one light on the faceplate
    v: 0x22306e,
    r: 0x20252e,
    R: 0x4a6cff,
    N: 0x4a6cff, // company stripe
    Y: 0x4a6cff,
    P: 0xcbd3de,
    p: 0x8490a2,
    B: 0x3a4250,
    b: 0x20252e,
  },
  head: {
    y: 4,
    sideX: 10,
    front: [
      "....WGGJ....",
      "..WWGGGGJj..",
      ".WGGGGGGGJj.",
      ".GGGGGGGGJj.",
      ".GTTTTTTTTj.",
      ".TTTTTTTTTT.",
      ".TTTTVVTTTT.",
      ".TTTTTTTTTT.",
      ".GTTTTTTTTj.",
      ".GJTrrrrTjj.",
      "..GJTTTTjj..",
      "..CCCCCCCC..",
      "..CCCCCCCC..",
    ],
    back: [
      "....WGGJ....",
      "..WWGGGGJj..",
      ".WGGGGGGGJj.",
      ".GGGGNNGGJj.",
      ".GGGGNNGGJj.",
      ".GGGGNNGGJj.",
      ".GGGGNNGGJj.",
      ".GGGGGGGJJj.",
      ".GGTTTTTTJj.",
      ".jJJJJJJJjj.",
      "..jjjjjjjj..",
      "..CCCCCCCC..",
      "..CCCCCCCC..",
    ],
    side: [
      "....WGGJ....",
      "..WWGGGGJ...",
      ".WGGGGGGGG..",
      ".GGGGGGGTTT.",
      ".GGGNGGTTTT.",
      ".GGNNGGTTTV.",
      ".GGGNGGTTTV.",
      ".GGGGGGTTTT.",
      ".jGGGGGGTTT.",
      ".jJGGGGGrrT.",
      "..jjJJJJjj..",
      "..CCCCCCCC..",
      "..CCCCCCCC..",
    ],
  },
  arms: { ...BOUNCER_DESIGN.arms, right: GUARD_ARM, left: GUARD_ARM },
};

/** Mohawk, welded jaw, rags and one enormous mechanical arm. */
export const SCRAPPER_DESIGN: CharacterDesign = {
  ...PLAYER_DESIGN,
  palette: {
    ...PLAYER_DESIGN.palette,
    L: 0xb8ff5a, // mohawk
    H: 0x6fd02c,
    h: 0x3a7a1a,
    S: 0xc88e68,
    s: 0x8c5a40,
    M: 0xa8b0bc, // metal
    m: 0x5a6270,
    r: 0x3a3f4a, // jaw grille
    O: 0xe06a20, // rust
    o: 0x8c3c14,
    G: 0x6c5a4c, // rags
    J: 0x4a3c34,
    j: 0x2e2622,
    T: 0xa83a30, // vest
    t: 0x6c221e,
    N: 0x8a8f98, // chains
    P: 0x3c4038,
    p: 0x272a24,
    B: 0x55504c,
    b: 0x2c2a28,
  },
  head: {
    y: 2,
    sideX: 9,
    front: [
      ".....LHh....",
      ".....LHh....",
      ".....LHh....",
      "..SSSLHhSs..",
      ".SSSSLHhSSs.",
      ".SSSSSSSSSs.",
      ".SMMSSSSSSs.",
      ".SMeSSSeSSs.",
      ".sMeSSSeSss.",
      ".SMMSssSSSs.",
      ".MMMMMMMMMm.",
      ".MMMrrrrMmm.",
      "..MMrrrrmm..",
      "...MMMMmm...",
      "....ssss....",
    ],
    back: [
      ".....LHh....",
      ".....LHh....",
      ".....LHh....",
      "..SSSLHhSs..",
      ".SSSSLHhSSs.",
      ".SSSSLHhSSs.",
      ".SSSSLHhSSs.",
      ".SSSSLHhSSs.",
      ".sSSSLHhSss.",
      ".sSSSLHhSss.",
      ".MMSSSSSSmm.",
      ".MMMsssssmm.",
      "..MMsssssm..",
      "....ssss....",
      "....ssss....",
    ],
    side: [
      "...LLHHHh...",
      "..LHHHHHHh..",
      "..LHHHHHHh..",
      "..hHHHHHSs..",
      ".SSSSSSSSSs.",
      ".SSSSSSSSSS.",
      ".SSSSSSSSSS.",
      ".SSsSSSSeSS.",
      ".sSsSSSSeSSs",
      ".sSSSSSSSSS.",
      "..sSMMMMMMM.",
      "..sMMMMMrrM.",
      "...MMMMMrr..",
      "....mmmmm...",
      "....ssss....",
    ],
  },
  arms: {
    ...PLAYER_DESIGN.arms,
    width: 4,
    frontX: 9,
    right: { base: "S", shade: "s", hand: ["SSS", "sss"] },
    left: { base: "M", shade: "O", hand: ["MMMM", "MOOm", "M..m"] },
  },
};

const GOWN_ARM: ArmStyle = { base: "G", shade: "j", hand: ["SS", "ss"] };

/** Fresh from the reboot labs: shaved head, paper gown, bare feet. */
export const REBOOT_DESIGN: CharacterDesign = {
  ...PLAYER_DESIGN,
  palette: {
    ...PLAYER_DESIGN.palette,
    S: 0xffdcc4, // brand-new skin
    s: 0xe0a88c,
    h: 0xc8987c, // stubble
    N: 0x52f0d8, // lab tag
    G: 0xe6f4ee, // gown
    J: 0xc4ded4,
    j: 0x90b4a8,
    T: 0xc4ded4,
    t: 0x90b4a8,
    Y: 0x52f0d8,
    P: 0xc4ded4,
    p: 0x90b4a8,
    B: 0xffdcc4, // bare feet
    b: 0xe0a88c,
  },
  head: {
    y: 4,
    sideX: 9,
    front: [
      "............",
      "............",
      "...hhhhhh...",
      "..hSSSSSSh..",
      ".hSSSSSSSSh.",
      ".SSSSSSSSSs.",
      ".SSeSSSSeSs.",
      ".SSeSSSSeSs.",
      ".sSSSSsSSSs.",
      "..SSSrrSSs..",
      "...sSSSSs...",
      "....ssss....",
      "....ssss....",
    ],
    back: [
      "............",
      "............",
      "...hhhhhh...",
      "..hSSSSSSh..",
      ".hSSSSSSSSh.",
      ".SSSSSSSSSs.",
      ".SSSSSSSSSs.",
      ".SSShhhhSSs.",
      ".sSSNhhNSSs.",
      "..SShhhhSs..",
      "...sssssss..",
      "....ssss....",
      "....ssss....",
    ],
    side: [
      "............",
      "............",
      "...hhhhhh...",
      "..hSSSSSSh..",
      ".hSSSSSSSSh.",
      ".SSSSSSSSSs.",
      ".SSsSSSSeSS.",
      ".NSssSSSeSSS",
      ".sSSSSSSSSs.",
      "..SSSSSrrS..",
      "..hsSSSSSs..",
      "...ssSSs....",
      "....sss.....",
    ],
  },
  torso: {
    ...PLAYER_DESIGN.torso,
    front: [
      "..GGGGssGGjj..",
      ".GGGGGGGGGJjj.",
      "GGGGGGGGGGJJjj",
      "GGGGGGNNGGJJjj",
      "GGGGGGNNGGJJjj",
      "GGGGGGGGGGJJjj",
      "GGGGGGGGGGJJjj",
      "GJGGGGGGGJJJjj",
      "GJGGGGGGGJJJjj",
      "GJGGGGJGGJJjjj",
      "GJJGGGJGJJJjjj",
      "GJJGGJJGJJjjjj",
      ".GJGGJGGJJjjj.",
      ".GJGGJGGJJjjj.",
      ".GJGJJGGJJjjj.",
      ".GJGJJGJJJjjj.",
      ".jjjjjjjjjjjj.",
    ],
    back: [
      "..GGGGSSGGjj..",
      ".GGGGJSSJGJjj.",
      "GGGGGJNNJGJJjj",
      "GGGGGJSSJGJJjj",
      "GGGGGJSSJGJJjj",
      "GGGGGJNNJGJJjj",
      "GGGGGJJJJGJJjj",
      "GJGGGGJGGJJJjj",
      "GJGGGGJGGJJJjj",
      "GJGGGGJGGJJjjj",
      "GJJGGGJGJJJjjj",
      "GJJGGJJGJJjjjj",
      ".GJGGGJGJJjjj.",
      ".GJGGGJGJJjjj.",
      ".GJGGJJGJJjjj.",
      ".GJGGJJGJJjjj.",
      ".jjjjjjjjjjjj.",
    ],
    side: [
      "...GGGGGG.",
      "..GGGGGGGJ",
      ".GGGGGGGGJ",
      "GGGGGGGGNJ",
      "GGGGGGGGGJ",
      "GGGGGGGGGJ",
      "GGGGGGGGGJ",
      "GJGGGGGGJJ",
      "GJGGGGGJJj",
      "GJJGGGGJJj",
      "GJJGGGJJjj",
      "GJJGGJJjjj",
      "GJJGGJJjjj",
      "GJJGGJJjjj",
      "GJJGJJJjjj",
      "GJJGJJJjjj",
      ".jjjjjjjj.",
    ],
  },
  arms: { ...PLAYER_DESIGN.arms, right: GOWN_ARM, left: GOWN_ARM },
  legs: {
    ...PLAYER_DESIGN.legs,
    base: "S",
    shade: "s",
    bootFront: ["BBb..", "BBBb."],
    bootSide: ["BBb..", "BBBBb"],
  },
};

// ---------------------------------------------------------------------------
// The Haven gate: the newbie at Intake, and people who have been waiting.
// ---------------------------------------------------------------------------

/** Sleeves a size too long: they cover half his hands. */
const NEWBIE_SLEEVE: ArmStyle = { base: "J", shade: "j", hand: ["JJ", "Ss"] };

/**
 * The newbie intake guard: young, keen, clean-shaven, in a crisp white
 * Haven uniform a size too big and a peaked cap two sizes too big.
 */
export const NEWBIE_DESIGN: CharacterDesign = {
  ...PLAYER_DESIGN,
  palette: {
    ...PLAYER_DESIGN.palette,
    C: 0xf4f8fa, // cap
    c: 0xb8c4d0,
    Q: 0x2cc8c0, // Haven teal band and piping
    k: 0x1c2630, // peak
    H: 0x8a5a34, // short brown hair
    h: 0x5e3a20,
    S: 0xf6d2b4, // young, unweathered skin
    s: 0xd8a888,
    G: 0xffffff, // uniform
    J: 0xdde4ec,
    j: 0x9aa8b8,
    N: 0x2cc8c0,
    T: 0xeef2f6,
    t: 0xc0cad6,
    Y: 0x2cc8c0,
    P: 0x2e3e52,
    p: 0x1e2a3a,
    B: 0x202428,
    b: 0x101214,
  },
  head: {
    y: 2,
    sideX: 9,
    front: [
      "....CCCC....",
      "..CCCCCCCC..",
      ".CCCCCCCCCc.",
      "CCCCCQQCCCcc",
      "QQQQQQQQQQQQ",
      "kkkkkkkkkkkk",
      ".HHSSSSSSHH.",
      ".SSSSSSSSSs.",
      ".SSeSSSSeSs.",
      "SSSeSSSSeSsS",
      ".sSSSSsSSSs.",
      "..SSSrrSSs..",
      "...sSSSSs...",
      "....ssss....",
      "....ssss....",
    ],
    back: [
      "....CCCC....",
      "..CCCCCCCC..",
      ".CCCCCCCCCc.",
      "CCCCCCCCCCcc",
      "QQQQQQQQQQQQ",
      ".cccccccccc.",
      ".HHHHHHHHHh.",
      ".HHHHHHHHHh.",
      "SHHHHHHHHHhS",
      ".hHHHHHHHhh.",
      "..hHHHHHhh..",
      "...sSSSSs...",
      "....ssss....",
      "....ssss....",
      "....ssss....",
    ],
    side: [
      "...CCCC.....",
      ".CCCCCCCC...",
      ".CCCCCCCCC..",
      "CCCCCCCCCQC.",
      "QQQQQQQQQQQQ",
      "ccckkkkkkkkk",
      ".HHHSSSSSS..",
      ".HHSSSSSSSS.",
      ".HSSSSSSeSS.",
      ".SSsSSSSeSSS",
      ".sSSSSSSSSs.",
      "..sSSSSSrrS.",
      "...sSSSSSs..",
      "....ssss....",
      "....sss.....",
    ],
  },
  arms: { ...PLAYER_DESIGN.arms, right: NEWBIE_SLEEVE, left: NEWBIE_SLEEVE },
};

/** Processing since March: grey fringe, beard, a blanket round his shoulders. */
export const LIFER_DESIGN: CharacterDesign = {
  ...PLAYER_DESIGN,
  palette: {
    ...PLAYER_DESIGN.palette,
    L: 0xb8b8c0, // grey fringe
    h: 0x8a8a92, // beard
    S: 0xd9a888,
    s: 0xa87458,
    r: 0x6a3a34,
    G: 0x8a7a68, // blanket
    J: 0x6a5c4e,
    j: 0x4a4038,
    N: 0xb04a3a, // its red stripe
    T: 0x5a6a5a, // shirt
    t: 0x3e4a3e,
    Y: 0x5a6a5a,
    P: 0x4a4a52,
    p: 0x32323a,
    B: 0x4a3a2e,
    b: 0x2e241c,
  },
  head: {
    y: 4,
    sideX: 9,
    front: [
      "....SSSS....",
      "..SSSSSSSs..",
      ".LSSSSSSSsL.",
      ".LLSSSSSSLL.",
      ".LSSSSSSSsL.",
      ".SSSSSSSSSs.",
      ".SSeSSSSeSs.",
      ".SSeSSSSeSs.",
      ".shhSsShhss.",
      ".hhhhrrhhhh.",
      "..hhhhhhhh..",
      "...hhhhhh...",
      "....ssss....",
    ],
    back: [
      "....SSSS....",
      "..SSSSSSSs..",
      ".LSSSSSSSsL.",
      ".LLLLLLLLLL.",
      ".LLLLLLLLLL.",
      ".LLLLLLLLLh.",
      ".sLLLLLLLLs.",
      ".sSLLLLLLSs.",
      ".shhhhhhhhs.",
      "..hhhhhhhh..",
      "...hhhhhh...",
      "....ssss....",
      "....ssss....",
    ],
    side: [
      "...SSSS.....",
      "..SSSSSSS...",
      ".LSSSSSSSS..",
      ".LLLSSSSSSs.",
      ".LLLSSSSSSS.",
      ".LLsSSSSSSS.",
      ".LLssSSSeSS.",
      ".LLsSSSSeSSS",
      ".hhSSSShhSs.",
      ".hhhhhhhhrh.",
      "..hhhhhhhh..",
      "...hhhhh....",
      "....sss.....",
    ],
  },
};

/** Her whole life in a suitcase: headscarf, long travelling coat. */
export const TRAVELLER_DESIGN: CharacterDesign = {
  ...PLAYER_DESIGN,
  palette: {
    ...PLAYER_DESIGN.palette,
    W: 0x8a3a6a, // headscarf
    w: 0x5a2244,
    S: 0xc88a64,
    s: 0x94603e,
    r: 0x8a3a3a,
    G: 0x5a8a8a, // coat
    J: 0x3e6a6c,
    j: 0x284a4c,
    N: 0xd8b860, // brass buttons
    T: 0xd8d0c0,
    t: 0xa8a090,
    Y: 0xd8b860,
    P: 0x4a3a4a,
    p: 0x32263a,
  },
  head: {
    y: 4,
    sideX: 9,
    front: [
      "...WWWWWW...",
      ".WWWWWWWWWw.",
      "WWWWWWWWWWww",
      "WWWSSSSSSWww",
      "WWSSSSSSSSWw",
      "WWSSSSSSSSWw",
      "WWSeSSSSeSWw",
      "WWSeSSSSeSWw",
      "WwsSSSsSSsww",
      "WwSSSrrSSSww",
      ".wwsSSSSsww.",
      "..wwwsswww..",
      "....ssss....",
    ],
    back: [
      "...WWWWWW...",
      ".WWWWWWWWWw.",
      "WWWWWWWWWWww",
      "WWWWWWWWWWww",
      "WWWWWWWWWWww",
      "WWWWWWWWWWww",
      "WWWWWWWWWwww",
      "WWWWWWWWWwww",
      "WwWWWWWWWwww",
      ".wwwwWWwwww.",
      ".wwwwWWwwww.",
      "..wwwwwwww..",
      "....ssss....",
    ],
    side: [
      "..WWWWWW....",
      ".WWWWWWWWW..",
      "WWWWWWWWWWW.",
      "WWWWWWWSSSS.",
      "WWWWWWSSSSSS",
      "WWWWWWSSSSSs",
      "WWWWWWSSeSS.",
      "WWWWWWSSeSSS",
      "wWWWWWSSSSs.",
      "wwWWWWSSSrS.",
      ".wwWWWwsSs..",
      "..wwwwwww...",
      "....sss.....",
    ],
  },
};

/** Holding up a permit that glows, for now. */
const TRADER_RIGHT: ArmStyle = { base: "T", shade: "t", hand: ["SS", "ss"] };
const TRADER_LEFT: ArmStyle = { base: "T", shade: "t", hand: ["QQ", "qq"] };

/**
 * The supply truck's driver: wide-brimmed hat, moustache, waistcoat, and
 * a permit in his hand that keeps expiring while he waits.
 */
export const TRADER_DESIGN: CharacterDesign = {
  ...PLAYER_DESIGN,
  palette: {
    ...PLAYER_DESIGN.palette,
    A: 0x5a4632, // hat
    a: 0xd04a2a, // hatband
    H: 0x2a2020, // dark hair, moustache
    h: 0x1a1414,
    S: 0xb07a52,
    s: 0x7e5236,
    G: 0x8a6a3a, // waistcoat
    J: 0x6a4e2a,
    j: 0x46321c,
    N: 0xc8a040,
    T: 0xe0d8c8, // shirtsleeves
    t: 0xb0a898,
    Y: 0xc8a040,
    Q: 0x7affc8, // the permit
    q: 0x3aa880,
    P: 0x3e4a5a,
    p: 0x28303e,
  },
  head: {
    y: 2,
    sideX: 9,
    front: [
      "...AAAAAA...",
      "...AAAAAA...",
      "...aaaaaa...",
      "AAAAAAAAAAAA",
      ".HHSSSSSSHH.",
      ".HSSSSSSSSH.",
      ".SSSSSSSSSs.",
      ".SSeSSSSeSs.",
      ".SSeSSSSeSs.",
      ".sSHHHHHHSs.",
      "..SSSrrSSs..",
      "...sSSSSs...",
      "....ssss....",
      "....ssss....",
      "....ssss....",
    ],
    back: [
      "...AAAAAA...",
      "...AAAAAA...",
      "...aaaaaa...",
      "AAAAAAAAAAAA",
      ".HHHHHHHHHH.",
      ".HHHHHHHHHh.",
      ".HHHHHHHHHh.",
      ".HHHHHHHHhh.",
      ".hHHHHHHHhh.",
      "..hHHHHHhh..",
      "...sSSSSs...",
      "....ssss....",
      "....ssss....",
      "....ssss....",
      "....ssss....",
    ],
    side: [
      "...AAAAA....",
      "...AAAAA....",
      "...aaaaa....",
      "AAAAAAAAAAA.",
      "..HHHSSSSS..",
      ".HHHSSSSSSS.",
      ".HHsSSSSSSS.",
      ".HHsSSSSeSS.",
      ".HHsSSSSeSSS",
      ".hHsSSSHHHS.",
      "..hsSSSSrS..",
      "...ssSSSs...",
      "....sss.....",
      "....sss.....",
      "....sss.....",
    ],
  },
  arms: { ...PLAYER_DESIGN.arms, right: TRADER_RIGHT, left: TRADER_LEFT },
};

/**
 * A preacher of the Noobs: the propeller beanie of the eternal beginner
 * and a plain green starter robe.
 */
export const PREACHER_DESIGN: CharacterDesign = {
  ...PLAYER_DESIGN,
  palette: {
    ...PLAYER_DESIGN.palette,
    Q: 0x5ad0ff, // propeller blades
    C: 0xd83a3a, // beanie panels
    c: 0xf0c838,
    A: 0x3a6ad8,
    k: 0x2a2a3a, // beanie band
    H: 0x6a4a30, // mousy hair
    h: 0x4a3220,
    S: 0xf0caa8,
    s: 0xc89a7a,
    G: 0x8ab86a, // starter robe
    J: 0x5a8a3e,
    j: 0x3a5e28,
    N: 0xf0c838, // its yellow trim
    T: 0xe8e0c8,
    t: 0xb8b098,
    Y: 0xf0c838,
    P: 0x5a8a3e,
    p: 0x3a5e28,
    B: 0x6a4a30,
    b: 0x4a3220,
  },
  head: {
    y: 1,
    sideX: 9,
    front: [
      ".QQQQKKQQQQ.",
      ".....KK.....",
      "....CCCC....",
      "..CCccAACC..",
      ".CCccAAAACC.",
      ".kkkkkkkkkk.",
      ".HSSSSSSSSH.",
      ".SSSSSSSSSs.",
      ".SSeSSSSeSs.",
      ".SSeSSSSeSs.",
      ".sSSSSsSSSs.",
      "..SSSrrSSs..",
      "...sSSSSs...",
      "....ssss....",
      "....ssss....",
      "....ssss....",
    ],
    back: [
      ".QQQQKKQQQQ.",
      ".....KK.....",
      "....CCCC....",
      "..CCccAACC..",
      ".CCccAAAACC.",
      ".kkkkkkkkkk.",
      ".HHHHHHHHHh.",
      ".HHHHHHHHHh.",
      ".HHHHHHHHhh.",
      ".hHHHHHHHhh.",
      "..hHHHHHhh..",
      "...sSSSSs...",
      "....ssss....",
      "....ssss....",
      "....ssss....",
      "....ssss....",
    ],
    side: [
      "...QQQKQQQ..",
      "......K.....",
      "....CCCC....",
      "..CCccAACC..",
      ".CCccAAAACC.",
      ".kkkkkkkkkk.",
      "..HHHSSSSS..",
      ".HHHSSSSSSS.",
      ".HHsSSSSeSS.",
      ".HHsSSSSeSSS",
      ".hHsSSSSSSS.",
      "..hsSSSSrS..",
      "...ssSSSs...",
      "....sss.....",
      "....sss.....",
      "....sss.....",
    ],
  },
};

// ---------------------------------------------------------------------------
// The scrapyard siege: a corporation's troops, in slate blue with the
// siege gear's cyan, and their commander, in a beret.
// ---------------------------------------------------------------------------

/** The heavy's sealed suit in company colours. */
export const SIEGE_TROOPER_DESIGN: CharacterDesign = {
  ...HEAVY_DESIGN,
  palette: {
    ...HEAVY_DESIGN.palette,
    W: 0xa4b4c8, // plate highlight
    G: 0x64748c, // plate
    g: 0x3a465a,
    d: 0x262c38,
    k: 0x141820,
    V: 0x48e0f0, // visor
    v: 0x1c5a68,
    R: 0x48e0f0,
    H: 0x8c98a8,
    Y: 0x48e0f0, // company stripe
    y: 0x22707c,
    N: 0x48e0f0, // pack glow
    P: 0x505e74,
    p: 0x2e384a,
  },
};

/** The same suit with hazard markings, scorched from standing by the mortar. */
export const SIEGE_GUNNER_DESIGN: CharacterDesign = {
  ...SIEGE_TROOPER_DESIGN,
  palette: {
    ...SIEGE_TROOPER_DESIGN.palette,
    W: 0x9a948c,
    G: 0x6a645e,
    g: 0x403c3a,
    Y: 0xffa030,
    y: 0x8c5014,
    V: 0xffa030,
    v: 0x6e3c10,
    R: 0xffd070,
    N: 0xffa030,
    P: 0x5a544e,
    p: 0x35312e,
  },
};

const commanderHead = (rows: string[], beret: string[]): string[] => [
  ...beret,
  ...rows.slice(beret.length),
];

export const SIEGE_COMMANDER_DESIGN: CharacterDesign = {
  ...BOUNCER_DESIGN,
  palette: {
    ...BOUNCER_DESIGN.palette,
    L: 0xe0b898,
    S: 0xc89878,
    s: 0x946650,
    r: 0x6a3a30,
    V: 0x48e0f0, // targeting shades
    v: 0x1c5a68,
    E: 0x48e0f0,
    C: 0x3a465a,
    G: 0x7688a4, // long coat
    J: 0x4c5c78,
    j: 0x303c52,
    N: 0x48e0f0,
    T: 0xd8dce4, // shirt
    t: 0xa0a8b8,
    Y: 0xffd050, // medals, or one medal
    P: 0x343e52,
    p: 0x222a3a,
    H: 0x2aa6b8, // beret
    h: 0x17626e,
    B: 0x2c3038,
    b: 0x181a20,
  },
  head: {
    ...BOUNCER_DESIGN.head,
    front: commanderHead(BOUNCER_DESIGN.head.front, [
      "..HHHHHHhh..",
      ".HHHYHHHHhhh",
      "hHHHHHHHhhhh",
      ".hhhhhhhhhh.",
    ]),
    back: commanderHead(BOUNCER_DESIGN.head.back, [
      "..HHHHHHhh..",
      "HHHHHHHHHhh.",
      "HHHHHHHHhhhh",
      ".hhhhhhhhhh.",
    ]),
    side: commanderHead(BOUNCER_DESIGN.head.side, [
      "..HHHHHHh...",
      "HHHHHHHYHh..",
      "hHHHHHHHHhh.",
      ".hhhhhhhhhh.",
    ]),
    sideRight: commanderHead(BOUNCER_DESIGN.head.sideRight!, [
      "..HHHHHHh...",
      "HHHHHHHHHh..",
      "hHHHHHHHHhh.",
      ".hhhhhhhhhh.",
    ]),
  },
};

/** Designs by NPC sprite type. "basic" NPCs share the player's look. */
export const CHARACTER_DESIGNS: Record<string, CharacterDesign> = {
  basic: PLAYER_DESIGN,
  bartender: BARTENDER_DESIGN,
  customer: VENDOR_DESIGN,
  mechanic: MECHANIC_DESIGN,
  android: ANDROID_DESIGN,
  bouncer: BOUNCER_DESIGN,
  heavy: HEAVY_DESIGN,
  courier: COURIER_DESIGN,
  courierAvatar: COURIER_AVATAR_DESIGN,
  guard: GUARD_DESIGN,
  scrapper: SCRAPPER_DESIGN,
  reboot: REBOOT_DESIGN,
  havenNewbie: NEWBIE_DESIGN,
  lifer: LIFER_DESIGN,
  traveller: TRAVELLER_DESIGN,
  trader: TRADER_DESIGN,
  preacher: PREACHER_DESIGN,
  siegeTrooper: SIEGE_TROOPER_DESIGN,
  siegeGunner: SIEGE_GUNNER_DESIGN,
  siegeCommander: SIEGE_COMMANDER_DESIGN,
};

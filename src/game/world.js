// Cohesive Sodden Green + Bateson World — Unified 4-Sided 3D Extrusion, Zero Placeholders
import { getTintedVehicleSprite } from './traffic.js';

// The eastern branch ends at the south bank of the River Scam.
export const EAST_TERRACES = [
  { x: 748, y: 92, w: 66, h: 456, count: 4 },
  { x: 748, y: 728, w: 136, h: 720, count: 6 },
];

export const FUEL_CANOPY_Y = 990;
const fuelPumps = [10, 120].flatMap(offset =>
  [174, 286].map(x => ({ x, y: FUEL_CANOPY_Y + offset, w: 38, h: 14, kind: 'petrol-pump' }))
);
const forecourtCars = [
  { x: 166, y: 1238, angle: -Math.PI / 2, sprite: 'carSaloon', paint: 'silver', w: 38, h: 17 },
  { x: 274, y: 1238, angle: Math.PI / 2, sprite: 'carHatchBlue', paint: 'red', w: 34, h: 17 },
];

export class World {
  constructor(textures) {
    this.t = textures;
    this.minX = -964;
    this.maxX = 876;
    this.minY = -88;
    this.maxY = 1432;
    this.width = this.maxX;
    this.height = this.maxY;
    this.roadPattern = null;
    this.slabPattern = null;
    this.grassPattern = null;
    this.pathPattern = null;
    this.waterPattern = null;
    this.estateConcretePattern = null;
    this.estatePathPattern = null;
    this.forecourtPattern = null;
    this.carparkPattern = null;

    // Solid collision rectangles { x, y, w, h, kind }
    this.colliders = [
      // === SODDEN GREEN ===
      // North High Street buildings (x: -464..840, y: -60..64)
      { x: -464, y: -60, w: 1304, h: 124, kind: 'north-row' },
      // Bateson West of North Spur (extended across Western Ring Rd corner)
      { x: -980, y: -60, w: 406, h: 124, kind: 'north-west-row' },
      // Bateson North Spur outer walls & roadworks barrier
      { x: -660, y: -180, w: 86, h: 244, kind: 'spur-west' },
      { x: -464, y: -180, w: 86, h: 244, kind: 'spur-east' },
      { x: -574, y: -120, w: 110, h: 42, kind: 'barrier-north' },

      ...EAST_TERRACES.map(row => ({ ...row, kind: 'east-row' })),
      { x: 748, y: 64, w: 66, h: 28, kind: 'east-row' },
      // Sodden Green South perimeter terrace (between West Bridge & East Bridge)
      { x: 120, y: 458, w: 520, h: 86, kind: 'south-row' },

      // Sodden Green Central Blocks
      { x: 122, y: 214, w: 222, h: 136, kind: 'block-west' },
      { x: 416, y: 214, w: 222, h: 136, kind: 'block-east' },

      // === BATESON ===
      // Western residential strip separating Western Ring Rd (x=-936..-844) from Bateson Park West Rd (x=-692)
      { x: -826, y: 204, w: 100, h: 344, kind: 'bateson-west-outer' },
      // Outer far-west boundary behind Western Ring Road
      { x: -1040, y: 64, w: 90, h: 1390, kind: 'west-ring-outer' },
      // Transition residential block between Bateson East Park Rd & Sodden Green West Lane
      { x: -234, y: 214, w: 244, h: 112, kind: 'bateson-mid-block' },
      // Prominent Brick Lock-Up Garage (Safe House) on north side of Bateson Cul-de-Sac
      { x: -184, y: 344, w: 130, h: 76, kind: 'bateson-lockup' },
      // 3D brick boundary wall between Bateson Cul-de-Sac & Sodden Green West Lane (connects flush to houses)
      { x: -7, y: 322, w: 14, h: 226, kind: 'culdesac-divider' },
      // South perimeter houses below Bateson Park & Cul-de-Sac (north of River)
      { x: -826, y: 492, w: 838, h: 62, kind: 'bateson-south-outer' },

      // Bateson Park Iron Railings (leaving 4 wide 36px OPEN GATES you can ride through!)
      { x: -596, y: 208, w: 108, h: 5, kind: 'park-fence' },
      { x: -452, y: 208, w: 108, h: 5, kind: 'park-fence' },
      { x: -596, y: 391, w: 108, h: 5, kind: 'park-fence' },
      { x: -452, y: 391, w: 108, h: 5, kind: 'park-fence' },
      { x: -596, y: 208, w: 5, h: 76, kind: 'park-fence' },
      { x: -596, y: 320, w: 5, h: 76, kind: 'park-fence' },
      { x: -349, y: 208, w: 5, h: 76, kind: 'park-fence' },
      { x: -349, y: 320, w: 5, h: 76, kind: 'park-fence' },
      // Central stone fountain inside Bateson Park
      { x: -480, y: 292, w: 20, h: 20, kind: 'park-fountain' },

      // === THE RIVER & BRIDGE PARAPETS (3 clean full-width crossings + outer stone footpaths!) ===
      { x: -1046, y: 550, w: 100, h: 172, kind: 'river-west-edge' },
      { x: -834, y: 550, w: 848, h: 172, kind: 'river-mid-west' },
      { x: 118, y: 550, w: 524, h: 172, kind: 'river-mid-east' },
      { x: 746, y: 550, w: 250, h: 172, kind: 'river-east-join' },
      { x: 786, y: -120, w: 220, h: 678, kind: 'river-east-channel' },

      // === MOORFIELDS ESTATE (Council Flats — South-West District) ===
      { x: -796, y: 856, w: 322, h: 136, kind: 'estate-block' }, // Block A (NW)
      { x: -346, y: 856, w: 322, h: 136, kind: 'estate-block' }, // Block B (NE)
      { x: -796, y: 1126, w: 322, h: 136, kind: 'estate-block' }, // Block C (SW)
      { x: -346, y: 1126, w: 322, h: 136, kind: 'estate-block' }, // Block D (SE — Slopsburys!)
      // Estate parked cars (solid props in parking bays)
      { x: -764, y: 1012, w: 34, h: 18, kind: 'parked-car' },
      { x: -694, y: 1012, w: 34, h: 18, kind: 'parked-car' },
      { x: -242, y: 1012, w: 34, h: 18, kind: 'parked-car' },
      { x: -122, y: 1012, w: 34, h: 18, kind: 'parked-car' },

      // === SOUTH WHARF — BOSSMAN FUELS 24H PETROL STATION & CAR PARK (South-East District) ===
      // Petrol Kiosk building (north side of forecourt)
      { x: 158, y: 846, w: 178, h: 92, kind: 'petrol-kiosk' },
      // 4 Fuel Pump Islands (wide rideable lanes between them right under the canopy!)
      ...fuelPumps,
      ...forecourtCars.map(({ x, y, w, h }) => ({
        x: x - h / 2, y: y - w / 2, w: h, h: w, kind: 'parked-car',
      })),
      // Roadside glowing petrol price totem
      { x: 346, y: 1252, w: 18, h: 18, kind: 'petrol-totem' },
      // 3D brick divider wall between Petrol Forecourt & Car Park (with wide drive-through gaps top & bottom!)
      { x: 374, y: 956, w: 10, h: 256, kind: 'wharf-divider' },
      // Crystal Kebab — Ground wheel/chassis footprint so rider can naturally ride behind the elevated roof!
      { x: 544, y: 876, w: 90, h: 28, kind: 'kebab-van' },
      // Parked cars inside South Wharf Car Park
      { x: 416, y: 862, w: 18, h: 34, kind: 'parked-car' },
      { x: 446, y: 862, w: 18, h: 34, kind: 'parked-car' },
      { x: 416, y: 1044, w: 34, h: 18, kind: 'parked-car' },
      { x: 416, y: 1076, w: 34, h: 18, kind: 'parked-car' },
      { x: 556, y: 1044, w: 38, h: 20, kind: 'parked-car' },
      { x: 486, y: 1244, w: 18, h: 34, kind: 'parked-car' },
      { x: 560, y: 1244, w: 18, h: 34, kind: 'parked-car' },

      // Outer South Perimeter below South Ring Road
      { x: -1020, y: 1412, w: 1900, h: 80, kind: 'south-ring-outer' },
    ];

    // Static parked cars showcasing all 6 UK vehicle models & 7 London paint colours!
    this.parkedCars = [
      ...forecourtCars,
      // Moorfields Estate parking bays
      { x: -747, y: 1021, angle: 0, sprite: 'carSaloon', paint: 'silver', w: 38, h: 17 },
      { x: -677, y: 1021, angle: Math.PI, sprite: 'carCompact', paint: 'mustard', w: 30, h: 16 },
      { x: -225, y: 1021, angle: 0, sprite: 'carSuv', paint: 'charcoal', w: 38, h: 19 },
      { x: -105, y: 1021, angle: Math.PI, sprite: 'carHatchBlue', paint: 'red', w: 34, h: 17 },
      // South Wharf Car Park bays
      { x: 425, y: 879, angle: Math.PI / 2, sprite: 'carCompact', paint: 'green', w: 30, h: 16 },
      { x: 455, y: 879, angle: Math.PI / 2, sprite: 'carSaloon', paint: 'blue', w: 38, h: 17 },
      { x: 433, y: 1053, angle: 0, sprite: 'carCab', paint: null, w: 36, h: 18 },
      { x: 433, y: 1085, angle: 0, sprite: 'carSuv', paint: 'white', w: 38, h: 19 },
      { x: 575, y: 1054, angle: Math.PI, sprite: 'carVanRed', paint: 'white', w: 40, h: 19 },
      { x: 495, y: 1261, angle: -Math.PI / 2, sprite: 'carVanRed', paint: 'blue', w: 40, h: 19 },
      { x: 569, y: 1261, angle: -Math.PI / 2, sprite: 'carHatchBlue', paint: 'silver', w: 34, h: 17 },
    ];

    // Unified 4-sided textured 3D buildings across Sodden Green, Bateson, Moorfields Estate & South Wharf
    this.buildings = [
      // === SODDEN GREEN — North High Street ===
      { x: 68, y: -48, w: 120, h: 112, roof: 'roof', wall: 'side', southWall: 'front', height: 34, facadeLift: 22 },
      { x: 188, y: -48, w: 44, h: 112, roof: 'roofTar', wall: 'side', southWall: 'side', height: 32, facadeLift: 16 },
      { x: 232, y: -48, w: 264, h: 112, roof: 'wingSlate', wall: 'side', southWall: 'stationWallOpen', height: 36, facadeLift: 20, isStation: true },
      { x: 496, y: -48, w: 130, h: 112, roof: 'roofPitched', wall: 'side', southWall: 'shopPub', height: 34, facadeLift: 22 },
      { x: 626, y: -48, w: 130, h: 112, roof: 'roofTar', wall: 'side', southWall: 'shopBooks', height: 34, facadeLift: 22 },

      // === SODDEN GREEN — Central Blocks ===
      { x: 122, y: 214, w: 111, h: 136, roof: 'roofPitched', wall: 'side', southWall: 'shopBarber', height: 32, facadeLift: 16 },
      { x: 233, y: 214, w: 111, h: 136, roof: 'roofTar', wall: 'side', southWall: 'shopPlop', height: 32, facadeLift: 16, isOnePlop: true },
      { x: 416, y: 214, w: 111, h: 136, roof: 'roofTar', wall: 'side', southWall: 'shopLaunderette', height: 32, facadeLift: 16 },
      { x: 527, y: 214, w: 111, h: 136, roof: 'roofPitched', wall: 'side', southWall: 'shopCafe', height: 32, facadeLift: 16 },

      // === SODDEN GREEN — South & East Riverside Terraces ===
      { x: 120, y: 458, w: 130, h: 86, roof: 'roof', wall: 'side', height: 28 },
      { x: 250, y: 458, w: 130, h: 86, roof: 'roofPitched', wall: 'side', height: 28 },
      { x: 380, y: 458, w: 130, h: 86, roof: 'roofTar', wall: 'side', height: 28 },
      { x: 510, y: 458, w: 130, h: 86, roof: 'roofPitched', wall: 'side', height: 28 },

      ...EAST_TERRACES.flatMap(row => Array.from({ length: row.count }, (_, i) => ({
        x: row.x, y: row.y + i * row.h / row.count, w: row.w, h: row.h / row.count,
        roof: i % 3 === 0 ? 'roofTar' : 'roofPitched', wall: 'side',
        westWall: 'houseSemi', height: 28, mirrorDoors: i % 2 === 1,
      }))),

      // === BATESON — North Side of Bateson Road (extended west to Western Ring Rd!) ===
      { x: -948, y: -48, w: 114, h: 112, roof: 'roofTar', wall: 'side', southWall: 'houseSemi', height: 32, facadeLift: 20 },
      { x: -834, y: -48, w: 114, h: 112, roof: 'roofPitched', wall: 'side', southWall: 'houseSemi', height: 32, facadeLift: 20 },
      { x: -720, y: -48, w: 146, h: 112, roof: 'roofPitched', wall: 'side', southWall: 'houseSemi', height: 32, facadeLift: 20 },
      { x: -464, y: -48, w: 134, h: 112, roof: 'roofPitched', wall: 'side', southWall: 'leroyHouse', height: 32, facadeLift: 20, isLeroyHouse: true },
      { x: -330, y: -48, w: 134, h: 112, roof: 'roofTar', wall: 'side', southWall: 'houseSemi', height: 32, facadeLift: 20 },
      { x: -196, y: -48, w: 132, h: 112, roof: 'roofPitched', wall: 'side', southWall: 'houseSemi', height: 32, facadeLift: 20 },
      { x: -64, y: -48, w: 132, h: 112, roof: 'roofPitched', wall: 'side', southWall: 'houseSemi', height: 32, facadeLift: 20 },

      // === BATESON — North Residential Spur Houses ===
      { x: -664, y: -156, w: 90, h: 108, roof: 'roofPitched', wall: 'side', southWall: 'side', height: 28 },
      { x: -464, y: -156, w: 90, h: 108, roof: 'roofPitched', wall: 'side', southWall: 'side', height: 28 },

      // === BATESON — Transition Residential Block ===
      { x: -234, y: 214, w: 122, h: 112, roof: 'roofPitched', wall: 'side', southWall: 'houseSemi', height: 30, facadeLift: 10 },
      { x: -112, y: 214, w: 122, h: 112, roof: 'roofPitched', wall: 'side', southWall: 'houseSemi', height: 30, facadeLift: 10 },

      // === BATESON — Cul-de-Sac Lock-Up Garage & Boundary Wall ===
      { x: -184, y: 344, w: 130, h: 76, roof: 'roofTar', wall: 'side', southWall: 'garageLockup', height: 26, facadeLift: 16, isGarage: true },
      { x: -6, y: 322, w: 12, h: 172, roof: 'roofTar', wall: 'side', southWall: 'side', height: 15, isBoundaryWall: true },

      // === BATESON — West Residential Strip & South Riverfront Terraces ===
      { x: -822, y: 206, w: 94, h: 114, roof: 'roofPitched', wall: 'side', height: 28 },
      { x: -822, y: 320, w: 94, h: 114, roof: 'roofTar', wall: 'side', height: 28 },
      { x: -822, y: 434, w: 94, h: 112, roof: 'roofPitched', wall: 'side', height: 28 },

      { x: -728, y: 492, w: 146, h: 56, roof: 'roofPitched', wall: 'side', height: 26 },
      { x: -582, y: 492, w: 146, h: 56, roof: 'roofTar', wall: 'side', height: 26 },
      { x: -436, y: 492, w: 146, h: 56, roof: 'roofPitched', wall: 'side', height: 26 },
      { x: -290, y: 492, w: 146, h: 56, roof: 'roofPitched', wall: 'side', height: 26 },
      { x: -144, y: 492, w: 146, h: 56, roof: 'roofTar', wall: 'side', height: 26 },

      // === MOORFIELDS ESTATE — 4 1970s Red-Brick Council Flat Blocks (Block D has SLOPSBURYS!) ===
      { x: -796, y: 856, w: 322, h: 136, roof: 'flatsRoof', wall: 'side', southWall: 'flatsFacade', height: 38, facadeLift: 24 },
      { x: -346, y: 856, w: 322, h: 136, roof: 'flatsRoof', wall: 'side', southWall: 'flatsFacade', height: 38, facadeLift: 24 },
      { x: -796, y: 1126, w: 322, h: 136, roof: 'flatsRoof', wall: 'side', southWall: 'flatsFacade', height: 38, facadeLift: 24 },
      { x: -346, y: 1126, w: 322, h: 136, roof: 'flatsRoof', wall: 'side', southWall: 'shopSlopsburys', height: 38, facadeLift: 26, isSlopsburys: true },

      // === SOUTH WHARF — BOSSMAN FUELS 24H PETROL KIOSK & 3D BRICK DIVIDER WALL ===
      { x: 158, y: 846, w: 178, h: 92, roof: 'roofTar', wall: 'side', southWall: 'petrolKiosk', height: 28, facadeLift: 18 },
      { x: 374, y: 956, w: 10, h: 256, roof: 'roofTar', wall: 'side', southWall: 'side', height: 15, isBoundaryWall: true },
    ];

    // Warm Victorian streetlamps & glowing shop/house/bridge/forecourt light pools
    this.lights = [
      // Sodden Green
      { x: 128, y: 74, r: 78, color: '255, 198, 92', alpha: 0.24 },
      { x: 344, y: 72, r: 66, color: '255, 206, 118', alpha: 0.2 },
      { x: 560, y: 76, r: 76, color: '255, 186, 84', alpha: 0.23 },
      { x: 688, y: 76, r: 64, color: '255, 198, 110', alpha: 0.18 },
      { x: 380, y: 278, r: 64, color: '255, 196, 108', alpha: 0.2 },
      { x: 178, y: 364, r: 60, color: '255, 194, 102', alpha: 0.16 },
      { x: 286, y: 364, r: 72, color: '115, 215, 255', alpha: 0.24 },
      { x: 582, y: 364, r: 72, color: '255, 186, 84', alpha: 0.2 },
      { x: 380, y: 444, r: 54, color: '255, 194, 102', alpha: 0.15 },

      // Bateson
      { x: -64, y: 82, r: 62, color: '255, 196, 108', alpha: 0.17 },
      { x: -264, y: 82, r: 64, color: '255, 196, 108', alpha: 0.17 },
      { x: -397, y: 74, r: 72, color: '255, 202, 112', alpha: 0.25 },
      { x: -470, y: 196, r: 70, color: '255, 204, 118', alpha: 0.2 },
      { x: -470, y: 302, r: 56, color: '255, 206, 128', alpha: 0.15 },
      { x: -608, y: 302, r: 58, color: '255, 194, 102', alpha: 0.16 },
      { x: -336, y: 302, r: 58, color: '255, 194, 102', alpha: 0.16 },
      { x: -470, y: 408, r: 62, color: '255, 194, 102', alpha: 0.16 },
      { x: -118, y: 432, r: 76, color: '255, 196, 92', alpha: 0.24 },
      { x: -518, y: -12, r: 56, color: '255, 194, 102', alpha: 0.15 },

      // River Bridges & Western Ring Road
      { x: -890, y: 320, r: 68, color: '255, 196, 108', alpha: 0.18 },
      { x: -890, y: 636, r: 84, color: '255, 204, 118', alpha: 0.24 }, // West Link Bridge
      { x: 66, y: 636, r: 84, color: '255, 204, 118', alpha: 0.24 },   // West Bridge
      { x: 694, y: 636, r: 84, color: '255, 204, 118', alpha: 0.24 },  // East Bridge

      // Moorfields Estate (Council Flats + Slopsburys!)
      { x: -410, y: 780, r: 78, color: '255, 198, 108', alpha: 0.19 }, // South Embankment
      { x: -410, y: 1068, r: 84, color: '255, 202, 116', alpha: 0.2 }, // Estate Courtyard
      { x: -718, y: 1004, r: 62, color: '255, 196, 96', alpha: 0.2 },  // Block A door
      { x: -268, y: 1004, r: 62, color: '255, 196, 96', alpha: 0.2 },  // Block B door
      { x: -718, y: 1272, r: 62, color: '255, 196, 96', alpha: 0.2 },  // Block C door
      { x: -185, y: 1276, r: 96, color: '255, 152, 64', alpha: 0.28 }, // SLOPSBURYS orange shopfront glow!
      { x: -185, y: 1276, r: 62, color: '255, 212, 130', alpha: 0.22 }, // SLOPSBURYS warm doorway spill

      // South Wharf — Bossman Fuels 24H & Kebab Van!
      { x: 247, y: 950, r: 90, color: '165, 255, 185', alpha: 0.26 },   // Petrol Kiosk fluorescent glow
      { x: 247, y: FUEL_CANOPY_Y + 68, r: 124, color: '140, 255, 170', alpha: 0.28 }, // Bossman Fuels canopy pool!
      { x: 355, y: 1260, r: 58, color: '120, 245, 140', alpha: 0.22 },  // Price totem glow
      { x: 580, y: 912, r: 92, color: '255, 202, 92', alpha: 0.30 },    // Late-Night Kebab Van golden glow!
      { x: 486, y: 1120, r: 74, color: '255, 204, 120', alpha: 0.16 },  // Car Park lamp
    ];

    // Park & Estate oak trees (drawn over ground/rider for leafy canopy depth)
    this.parkTrees = [
      { x: -560, y: 242, r: 22 },
      { x: -380, y: 242, r: 24 },
      { x: -558, y: 358, r: 23 },
      { x: -382, y: 358, r: 21 },
      // Moorfields Estate Courtyard trees (positioned cleanly on open lawn clear of the 4-storey flat walls!)
      { x: -454, y: 1016, r: 17 },
      { x: -458, y: 1112, r: 17 },
    ];

    // Story NPCs (cast.png roles: 0 = Counter Bloke, 1 = Leroy, 2 = Bloke in dressing gown)
    this.npcs = [
      { role: 0, x: 130, y: 72, heading: Math.PI / 2, stride: 0, walking: false },
      { role: 1, x: 526, y: 400, heading: -Math.PI / 2, stride: 0, walking: false, hidden: true },
      { role: 2, x: 468, y: 78, heading: 0, stride: 0, walking: true, minX: 410, maxX: 610, dir: 1 },
    ];

    // Dynamic atmospheric particles
    this.rain = Array.from({ length: 75 }, () => ({
      x: Math.random() * 520,
      y: Math.random() * 300,
      len: 7 + Math.random() * 7,
      speed: 220 + Math.random() * 90,
    }));

    this.ripples = Array.from({ length: 48 }, () => this._newRipple());
    this.spray = [];
    this.skids = [];
  }

  _newRipple() {
    return {
      x: -930 + Math.random() * 1700,
      y: 96 + Math.random() * 1300,
      age: Math.random() * 1.1,
      maxAge: 0.7 + Math.random() * 0.6,
    };
  }

  getZoneName(x, y) {
    // River Bridges (y: 548..726)
    if (y >= 548 && y <= 726) {
      if (x < -750) return 'WEST LINK BRIDGE';
      if (x < 300) return 'WEST BRIDGE';
      return 'EAST BRIDGE';
    }
    // South of the River (Moorfields Estate & South Wharf!)
    if (y > 726) {
      if (x < -836) return 'WESTERN RING RD';
      if (y < 824) return x < 108 ? 'SOUTH EMBANKMENT' : 'RIVERSIDE WAY';
      if (y > 1314) return 'SOUTH RING RD';
      if (x < 24) {
        if (x > -340 && y > 1230) return 'MOORFIELDS · SLOPSBURYS';
        return 'MOORFIELDS ESTATE';
      }
      if (x <= 112) return 'ESTATE SPINE RD';
      if (x < 378) return 'BOSSMAN FUELS 24H';
      if (x <= 646) {
        if (x >= 510 && y <= 968) return 'CRYSTAL KEBAB';
        return 'SOUTH WHARF CAR PARK';
      }
      return 'EAST WHARF RD';
    }
    // Western Ring Road north of river
    if (x < -836) return 'WESTERN RING RD';
    // Bateson (west of Sodden Green West Lane)
    if (x < 18) {
      if (x >= -598 && x <= -342 && y >= 206 && y <= 398) return 'BATESON PARK';
      if (x >= -246 && x <= -12 && y >= 412) return 'BATESON · LOCK-UP';
      return 'BATESON';
    }
    // Sodden Green
    if (y < 196 && x > 60 && x < 680) {
      if (x < 210) return 'CLUCK OFF · HIGH ST';
      if (x < 480) return 'SODDEN GREEN STATION';
      return 'SODDEN GREEN HIGH ST';
    }
    if (x >= 354 && x <= 406 && y >= 196 && y <= 368) return 'STATION CUT-THROUGH';
    if (y >= 368 && y <= 460) return 'MEWS BACKSTREET';
    if (x < 120) return 'WEST LANE';
    if (x > 640) return 'EAST LANE';
    return 'SODDEN GREEN';
  }

  isPavement(x, y) {
    // Inside Bateson Park
    if (x >= -596 && x <= -344 && y >= 208 && y <= 396) return true;
    // Bateson Road (extended west) / High St main carriageway
    if (x >= -936 && x <= 736 && y >= 92 && y <= 196) return false;
    // Western Ring Road + West Link Bridge
    if (x >= -936 && x <= -844 && y >= 92 && y <= 1404) return false;
    // Bateson North Spur road
    if (x >= -560 && x <= -476 && y >= -78 && y <= 92) return false;
    // Bateson Park road loop (West, East, South) & Cul-de-Sac courtyard
    if (x >= -692 && x <= -608 && y >= 196 && y <= 480) return false;
    if (x >= -332 && x <= -248 && y >= 196 && y <= 480) return false;
    if (x >= -692 && x <= -248 && y >= 408 && y <= 480) return false;
    if (x >= -248 && x <= -18 && y >= 426 && y <= 488) return false;
    // Sodden Green West Lane + West Bridge + Estate Spine Rd
    if (x >= 24 && x <= 108 && y >= 92 && y <= 1404) return false;
    // Sodden Green East Lane + East Bridge + East Wharf Rd
    if (x >= 652 && x <= 736 && y >= 92 && y <= 1404) return false;
    // Sodden Green Mews Backstreet
    if (x >= 24 && x <= 736 && y >= 368 && y <= 444) return false;
    // South Embankment Rd / Riverside Way & South Ring Rd
    if (x >= -936 && x <= 736 && y >= 726 && y <= 818) return false;
    if (x >= -936 && x <= 736 && y >= 1320 && y <= 1404) return false;
    // Bossman Fuels forecourt & South Wharf Car Park tarmac
    if (x >= 120 && x <= 644 && y >= 826 && y <= 1314) return false;
    return true;
  }

  resolveCircle(cx, cy, r) {
    let x = Math.max(this.minX + 12 + r, Math.min(this.maxX - 12 - r, cx));
    let y = Math.max(this.minY + 12 + r, Math.min(this.maxY - 12 - r, cy));
    let collided = false;
    let nx = 0;
    let ny = 0;

    for (const box of this.colliders) {
      const closestX = Math.max(box.x, Math.min(x, box.x + box.w));
      const closestY = Math.max(box.y, Math.min(y, box.y + box.h));
      const dx = x - closestX;
      const dy = y - closestY;
      const distSq = dx * dx + dy * dy;

      if (distSq < r * r) {
        collided = true;
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const push = r - dist;
          const ux = dx / dist;
          const uy = dy / dist;
          x += ux * push;
          y += uy * push;
          nx += ux;
          ny += uy;
        } else {
          const dl = Math.abs(x - box.x);
          const dr = Math.abs(box.x + box.w - x);
          const dt = Math.abs(y - box.y);
          const db = Math.abs(box.y + box.h - y);
          const m = Math.min(dl, dr, dt, db);
          if (m === dl) { x = box.x - r; nx -= 1; }
          else if (m === dr) { x = box.x + box.w + r; nx += 1; }
          else if (m === dt) { y = box.y - r; ny -= 1; }
          else { y = box.y + box.h + r; ny += 1; }
        }
      }
    }

    const nLen = Math.hypot(nx, ny);
    if (nLen > 0) {
      nx /= nLen;
      ny /= nLen;
    }
    return { x, y, collided, nx, ny };
  }

  spawnTyreEffects(bike, dt) {
    if (bike.speed < 28) return;

    const rearX = bike.x - Math.cos(bike.angle) * 10;
    const rearY = bike.y - Math.sin(bike.angle) * 10;

    if (bike.drifting || bike.boosting) {
      this.skids.push({
        x: rearX,
        y: rearY,
        angle: bike.angle,
        alpha: bike.drifting ? 0.42 : 0.24,
        life: 2.2,
      });
      if (this.skids.length > 140) this.skids.shift();
    }

    const rate = bike.drifting ? 34 : bike.boosting ? 24 : 10;
    if (Math.random() < rate * dt) {
      const spread = (Math.random() - 0.5) * (bike.drifting ? 1.5 : 0.8);
      const backAng = bike.angle + Math.PI + spread;
      const spd = 16 + Math.random() * 28;
      this.spray.push({
        x: rearX + (Math.random() - 0.5) * 3,
        y: rearY + (Math.random() - 0.5) * 3,
        vx: Math.cos(backAng) * spd + bike.vx * 0.2,
        vy: Math.sin(backAng) * spd + bike.vy * 0.2,
        life: 0.22 + Math.random() * 0.18,
        maxLife: 0.4,
        bright: bike.boosting && Math.random() > 0.55,
      });
    }
  }

  hasLineOfSight(x1, y1, x2, y2) {
    const blocks = this.colliders.filter(
      (c) =>
        c.kind === 'block-west' ||
        c.kind === 'block-east' ||
        c.kind === 'bateson-mid-block' ||
        c.kind === 'bateson-lockup' ||
        c.kind === 'bateson-west-outer' ||
        c.kind === 'culdesac-divider' ||
        c.kind === 'south-row' ||
        c.kind === 'east-row' ||
        c.kind === 'estate-block' ||
        c.kind === 'petrol-kiosk'
    );
    const dx = x2 - x1;
    const dy = y2 - y1;
    for (const b of blocks) {
      let tmin = 0;
      let tmax = 1;
      if (Math.abs(dx) < 1e-6) {
        if (x1 < b.x || x1 > b.x + b.w) continue;
      } else {
        let t1 = (b.x - x1) / dx;
        let t2 = (b.x + b.w - x1) / dx;
        if (t1 > t2) [t1, t2] = [t2, t1];
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) continue;
      }
      if (Math.abs(dy) < 1e-6) {
        if (y1 < b.y || y1 > b.y + b.h) continue;
      } else {
        let t1 = (b.y - y1) / dy;
        let t2 = (b.y + b.h - y1) / dy;
        if (t1 > t2) [t1, t2] = [t2, t1];
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) continue;
      }
      return false;
    }
    return true;
  }

  update(dt, bike) {
    for (const rp of this.ripples) {
      rp.age += dt;
      if (rp.age >= rp.maxAge) {
        Object.assign(rp, this._newRipple(), { age: 0 });
      }
    }

    this.spawnTyreEffects(bike, dt);
    for (let i = this.spray.length - 1; i >= 0; i--) {
      const p = this.spray[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.exp(-5 * dt);
      p.vy *= Math.exp(-5 * dt);
      p.life -= dt;
      if (p.life <= 0) this.spray.splice(i, 1);
    }

    for (let i = this.skids.length - 1; i >= 0; i--) {
      this.skids[i].life -= dt;
      if (this.skids[i].life <= 0) this.skids.splice(i, 1);
    }
  }

  drawGround(ctx, view) {
    if (!this.roadPattern) this.roadPattern = ctx.createPattern(this.t.road, 'repeat');
    if (!this.slabPattern) this.slabPattern = ctx.createPattern(this.t.slabs, 'repeat');

    const pad = 40;
    const left = Math.floor(view.x - ctx.canvas.width / 2) - pad;
    const top = Math.floor(view.y - ctx.canvas.height / 2) - pad;
    const w = ctx.canvas.width + pad * 2;
    const h = ctx.canvas.height + pad * 2;

    // 1. Base mossy London paving everywhere
    ctx.fillStyle = this.slabPattern;
    ctx.fillRect(left, top, w, h);

    // 2. Wet London asphalt roads (Sodden Green + Bateson + Western Ring Rd + South Embankment + South Ring Rd)
    ctx.fillStyle = this.roadPattern;
    // Continuous East-West Bateson Road (extended west!) + Sodden Green High Street
    ctx.fillRect(-936, 92, 1672, 104);
    // Western Ring Road (links Bateson Rd West straight south over West Link Bridge to South Ring Rd!)
    ctx.fillRect(-936, 92, 92, 1312);
    // Bateson North residential spur road
    ctx.fillRect(-560, -88, 84, 180);
    // Bateson Park Loop (West, East, South)
    ctx.fillRect(-692, 196, 84, 284);
    ctx.fillRect(-332, 196, 84, 284);
    ctx.fillRect(-692, 408, 444, 72);
    // Bateson Diagonal Southeast Cul-de-Sac Courtyard
    ctx.fillRect(-256, 424, 240, 64);
    ctx.beginPath();
    ctx.moveTo(-252, 408);
    ctx.lineTo(-206, 424);
    ctx.lineTo(-206, 488);
    ctx.lineTo(-266, 480);
    ctx.closePath();
    ctx.fill();

    // Sodden Green West Lane & East Lane extending south across both River Bridges to South Ring Rd!
    ctx.fillRect(24, 92, 84, 1312);
    ctx.fillRect(652, 92, 84, 1312);
    // Sodden Green Mews Backstreet
    ctx.fillRect(24, 368, 712, 76);

    // South Embankment Rd / Riverside Way (south bank of River) & South Ring Rd (bottom perimeter)
    ctx.fillRect(-936, 726, 1672, 92);
    ctx.fillRect(-936, 1320, 1672, 84);

    // Subtle dark wet-tarmac tint over all roads
    ctx.fillStyle = 'rgba(14, 20, 28, 0.22)';
    ctx.fillRect(-936, 92, 1672, 104);
    ctx.fillRect(-936, 196, 92, 1208);
    ctx.fillRect(-560, -88, 84, 180);
    ctx.fillRect(-692, 196, 84, 284);
    ctx.fillRect(-332, 196, 84, 284);
    ctx.fillRect(-692, 408, 444, 72);
    ctx.fillRect(-256, 424, 240, 64);
    ctx.fillRect(24, 196, 84, 1208);
    ctx.fillRect(652, 196, 84, 1208);
    ctx.fillRect(24, 368, 712, 76);
    ctx.fillRect(-936, 726, 1672, 92);
    ctx.fillRect(-936, 1320, 1672, 84);

    // 3. Stone kerbs along road edges
    this._drawKerbLineH(ctx, -936, -560, 90);
    this._drawKerbLineH(ctx, -476, 736, 90);
    this._drawKerbLineH(ctx, -844, -692, 195);
    this._drawKerbLineH(ctx, -608, -332, 195);
    this._drawKerbLineH(ctx, -608, -332, 406);
    this._drawKerbLineH(ctx, -692, -16, 480);
    this._drawKerbLineH(ctx, -248, 24, 195);
    this._drawKerbLineH(ctx, -248, -16, 422);
    this._drawKerbLineH(ctx, 108, 356, 195);
    this._drawKerbLineH(ctx, 404, 652, 195);
    this._drawKerbLineH(ctx, 108, 356, 366);
    this._drawKerbLineH(ctx, 404, 652, 366);
    this._drawKerbLineH(ctx, 108, 652, 444);

    // South Expansion horizontal kerbs
    this._drawKerbLineH(ctx, -844, 24, 818);
    this._drawKerbLineH(ctx, 108, 174, 818);
    this._drawKerbLineH(ctx, 316, 466, 818);
    this._drawKerbLineH(ctx, 566, 652, 818);
    this._drawKerbLineH(ctx, -844, 24, 1318);
    this._drawKerbLineH(ctx, 108, 174, 1318);
    this._drawKerbLineH(ctx, 316, 466, 1318);
    this._drawKerbLineH(ctx, 566, 652, 1318);
    this._drawKerbLineH(ctx, -936, 736, 1404);

    // Vertical kerbs
    this._drawKerbLineV(ctx, -938, 92, 550);
    this._drawKerbLineV(ctx, -938, 726, 1404);
    this._drawKerbLineV(ctx, -845, 196, 550);
    this._drawKerbLineV(ctx, -845, 818, 1320);
    this._drawKerbLineV(ctx, -562, -88, 92);
    this._drawKerbLineV(ctx, -475, -88, 92);
    this._drawKerbLineV(ctx, -694, 196, 480);
    this._drawKerbLineV(ctx, -607, 196, 408);
    this._drawKerbLineV(ctx, -334, 196, 408);
    this._drawKerbLineV(ctx, -247, 196, 424);
    this._drawKerbLineV(ctx, -17, 422, 482);
    this._drawKerbLineV(ctx, 22, 196, 550);
    this._drawKerbLineV(ctx, 22, 818, 1320);
    this._drawKerbLineV(ctx, 107, 196, 368);
    this._drawKerbLineV(ctx, 107, 444, 550);
    this._drawKerbLineV(ctx, 107, 818, 940);
    this._drawKerbLineV(ctx, 107, 1210, 1320);
    this._drawKerbLineV(ctx, 650, 196, 368);
    this._drawKerbLineV(ctx, 650, 444, 550);
    this._drawKerbLineV(ctx, 650, 818, 940);
    this._drawKerbLineV(ctx, 650, 1210, 1320);
    this._drawKerbLineV(ctx, 735, 92, 550);
    this._drawKerbLineV(ctx, 735, 726, 1404);

    // 4. River (South + East channels), Mossy Stone Embankments & 3 Road Bridges!
    this._drawRiverAndBridges(ctx, view);

    // 5. Bateson Park (lush damp British village green, gravel paths, benches, fountain, 4 open gates!)
    this._drawBatesonPark(ctx);

    // 6. Moorfields Estate Courtyard & South Wharf (Bossman Fuels 24H + Retail Car Park & Kebab Van!)
    this._drawMoorfieldsEstate(ctx, view);
    this._drawSouthWharf(ctx, view);

    // 7. Cut-through alley detail (Sodden Green)
    ctx.fillStyle = 'rgba(16, 22, 30, 0.24)';
    ctx.fillRect(356, 196, 48, 172);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    for (let ay = 204; ay < 364; ay += 14) {
      ctx.fillRect(358, ay, 44, 1);
    }

    // 8. Subtle ground shadow footprint under the 3D Bateson Cul-de-Sac brick boundary wall
    ctx.fillStyle = 'rgba(8, 12, 18, 0.34)';
    ctx.fillRect(-4, 324, 14, 170);

    // 9. Crisp UK road markings & roadworks barrier on North Spur
    this._drawRoadMarkings(ctx);
    this._drawRoadworksBarriers(ctx);

    // 10. Subtle animated raindrop ripples on the wet road
    ctx.strokeStyle = 'rgba(170, 200, 228, 0.22)';
    ctx.lineWidth = 1;
    for (const rp of this.ripples) {
      if (this.isPavement(rp.x, rp.y)) continue;
      const t = rp.age / rp.maxAge;
      const rad = 1 + t * 5.5;
      ctx.globalAlpha = (1 - t) * 0.38;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 11. Wet tyre tracks
    for (const s of this.skids) {
      const a = Math.min(1, s.life / 1.4) * s.alpha;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.fillStyle = `rgba(12, 16, 22, ${a.toFixed(3)})`;
      ctx.fillRect(-3, -1.5, 6, 3);
      ctx.restore();
    }

    // 12. Ground AO shadows & entrance mats
    this._drawGroundAccents(ctx);

    // 13. Street furniture & static parked cars
    this._drawStreetFurniture(ctx);
    this._drawParkedCars(ctx, view);
  }

  _drawBatesonPark(ctx) {
    if (!this.grassPattern && this.t.parkGrass) {
      this.grassPattern = ctx.createPattern(this.t.parkGrass, 'repeat');
    }
    if (!this.pathPattern && this.t.parkPath) {
      this.pathPattern = ctx.createPattern(this.t.parkPath, 'repeat');
    }

    const px = -596;
    const py = 208;
    const pw = 252;
    const ph = 188;
    const cx = -470;
    const cy = 302;

    // 1. Rich pixel-art damp British park grass tile
    ctx.fillStyle = this.grassPattern || '#3d5738';
    ctx.fillRect(px, py, pw, ph);

    // Subtle rain-darkened inner border shadow along the iron railings
    ctx.strokeStyle = 'rgba(10, 16, 12, 0.38)';
    ctx.lineWidth = 6;
    ctx.strokeRect(px + 3, py + 3, pw - 6, ph - 6);

    // 2. Textured Yorkstone & damp gravel footpaths connecting all 4 OPEN GATES
    // Dark mossy stone edging underneath paths
    ctx.strokeStyle = 'rgba(20, 26, 20, 0.65)';
    ctx.lineWidth = 24;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(cx, py);
    ctx.lineTo(cx, py + ph);
    ctx.moveTo(px, cy);
    ctx.lineTo(px + pw, cy);
    ctx.stroke();

    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(px + 26, py + 24);
    ctx.lineTo(px + pw - 26, py + ph - 24);
    ctx.moveTo(px + pw - 26, py + 24);
    ctx.lineTo(px + 26, py + ph - 24);
    ctx.stroke();

    // Actual pixel-art gravel/Yorkstone texture on cross & diagonal paths
    ctx.strokeStyle = this.pathPattern || '#8b8373';
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(cx, py);
    ctx.lineTo(cx, py + ph);
    ctx.moveTo(px, cy);
    ctx.lineTo(px + pw, cy);
    ctx.stroke();

    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(px + 26, py + 24);
    ctx.lineTo(px + pw - 26, py + ph - 24);
    ctx.moveTo(px + pw - 26, py + 24);
    ctx.lineTo(px + 26, py + ph - 24);
    ctx.stroke();

    // 3. Central circular stone plaza + weathered Victorian stone fountain
    ctx.fillStyle = 'rgba(18, 24, 20, 0.65)';
    ctx.beginPath();
    ctx.arc(cx, cy, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = this.pathPattern || '#9b9587';
    ctx.beginPath();
    ctx.arc(cx, cy, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(210, 204, 188, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.stroke();

    // Fountain cast shadow + mossy stone basin
    ctx.fillStyle = 'rgba(8, 12, 18, 0.45)';
    ctx.beginPath();
    ctx.arc(cx + 2, cy + 2, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#252b30';
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8e887b';
    ctx.beginPath();
    ctx.arc(cx, cy, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b4ad9d';
    ctx.beginPath();
    ctx.arc(cx - 0.5, cy - 0.5, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#305466';
    ctx.beginPath();
    ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4e7e94';
    ctx.beginPath();
    ctx.arc(cx - 0.5, cy - 0.5, 5.5, 0, Math.PI * 2);
    ctx.fill();
    // Stone centre finial & water shimmer
    ctx.fillStyle = '#9fcad9';
    ctx.fillRect(cx - 3, cy - 3, 2, 2);
    ctx.fillStyle = '#7c766b';
    ctx.beginPath();
    ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c8c2b4';
    ctx.fillRect(cx - 1, cy - 1, 1, 1);

    // 4. Detailed dark-teak & cast-iron park benches tucked neatly on the grass borders (100% clear of all paths!)
    const benches = [
      { x: cx - 74, y: cy - 21, rot: 0 },        // West lawn facing south onto West path
      { x: cx + 74, y: cy - 21, rot: 0 },        // East lawn facing south onto East path
      { x: cx - 74, y: cy + 21, rot: Math.PI },  // West-south lawn facing north onto West path
      { x: cx + 74, y: cy + 21, rot: Math.PI },  // East-south lawn facing north onto East path
    ];
    for (const b of benches) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      // Soft ground contact shadow on damp grass
      ctx.fillStyle = 'rgba(8, 12, 16, 0.42)';
      ctx.fillRect(-10, -4, 21, 10);
      if (this.t.parkBench) {
        ctx.drawImage(this.t.parkBench, -10, -5, 20, 10);
      } else {
        ctx.fillStyle = '#6e4a30';
        ctx.fillRect(-9, -4, 18, 8);
      }
      ctx.restore();
    }

    // 5. Black Victorian iron railings around the perimeter (with 4 OPEN GATES!)
    const drawFenceH = (x1, x2, y) => {
      ctx.fillStyle = 'rgba(8, 12, 16, 0.45)';
      ctx.fillRect(x1, y + 3, x2 - x1, 3);
      ctx.fillStyle = '#141920';
      ctx.fillRect(x1, y, x2 - x1, 4);
      ctx.fillStyle = '#4a5562';
      for (let x = x1 + 2; x < x2 - 2; x += 6) ctx.fillRect(x, y, 2, 2);
    };
    const drawFenceV = (x, y1, y2) => {
      ctx.fillStyle = 'rgba(8, 12, 16, 0.45)';
      ctx.fillRect(x + 3, y1, 3, y2 - y1);
      ctx.fillStyle = '#141920';
      ctx.fillRect(x, y1, 4, y2 - y1);
      ctx.fillStyle = '#4a5562';
      for (let y = y1 + 2; y < y2 - 2; y += 6) ctx.fillRect(x, y, 2, 2);
    };

    drawFenceH(-596, -488, 208);
    drawFenceH(-452, -344, 208);
    drawFenceH(-596, -488, 392);
    drawFenceH(-452, -344, 392);
    drawFenceV(-596, 208, 284);
    drawFenceV(-596, 320, 396);
    drawFenceV(-348, 208, 284);
    drawFenceV(-348, 320, 396);

    // Stone gate pillars framing all 4 OPEN GATES so shortcuts are super clear
    const pillars = [
      [-491, 206], [-453, 206],
      [-491, 390], [-453, 390],
      [-598, 281], [-598, 319],
      [-350, 281], [-350, 319],
    ];
    for (const [gx, gy] of pillars) {
      ctx.fillStyle = 'rgba(8, 12, 16, 0.45)';
      ctx.fillRect(gx + 1, gy + 2, 7, 7);
      ctx.fillStyle = '#161b22';
      ctx.fillRect(gx, gy, 7, 7);
      ctx.fillStyle = '#a39a88';
      ctx.fillRect(gx + 1, gy + 1, 5, 5);
      ctx.fillStyle = '#cbc2af';
      ctx.fillRect(gx + 1, gy + 1, 3, 2);
    }
  }

  _drawRiverAndBridges(ctx, view) {
    const minX = view.x - ctx.canvas.width / 2 - 120;
    const maxX = view.x + ctx.canvas.width / 2 + 120;
    const minY = view.y - ctx.canvas.height / 2 - 120;
    const maxY = view.y + ctx.canvas.height / 2 + 120;

    if (!this.waterPattern && this.t.riverWater) {
      this.waterPattern = ctx.createPattern(this.t.riverWater, 'repeat');
    }

    const t = performance.now() / 1000;
    const drift = (t * 8) % 128;

    // 1. South River channel (y: 556..716) & East River channel (x: 800..990)
    const drawWaterRect = (rx, ry, rw, rh) => {
      if (rx + rw < minX || rx > maxX || ry + rh < minY || ry > maxY) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(rx, ry, rw, rh);
      ctx.clip();
      if (this.waterPattern) {
        ctx.translate(drift, 0);
        ctx.fillStyle = this.waterPattern;
        ctx.fillRect(rx - drift - 128, ry, rw + 256, rh);
      } else {
        ctx.fillStyle = '#152b3b';
        ctx.fillRect(rx, ry, rw, rh);
      }
      ctx.restore();
    };
    drawWaterRect(-1020, 558, 2020, 158);
    drawWaterRect(800, -130, 200, 688);

    // 2. Weathered mossy Victorian stone embankment walls along north, south & east riverbanks
    if (this.t.riverWall) {
      // North riverbank (coping along north land, mossy masonry down into river)
      if (544 <= maxY && 576 >= minY) {
        for (let x = -1024; x < 788; x += 128) {
          if (x + 128 < minX || x > maxX) continue;
          const segW = Math.min(128, 790 - x);
          ctx.drawImage(this.t.riverWall, 0, 0, segW, this.t.riverWall.height, x, 544, segW, 26);
        }
      }
      // South riverbank (flipped vertically so stone coping sits flush against South Embankment Rd)
      if (704 <= maxY && 734 >= minY) {
        ctx.save();
        ctx.translate(0, 728);
        ctx.scale(1, -1);
        for (let x = -1024; x < 1000; x += 128) {
          if (x + 128 < minX || x > maxX) continue;
          const segW = Math.min(128, 1000 - x);
          ctx.drawImage(this.t.riverWall, 0, 0, segW, this.t.riverWall.height, x, 0, segW, 22);
        }
        ctx.restore();
      }
      // East riverbank mossy Victorian stone wall (rotated -90° so coping faces land and masonry drops into East River; leaves South/East river junction open!)
      if (782 <= maxX && 812 >= minX) {
        const drawEastWallSegment = (yStart, yEnd) => {
          if (yEnd < minY || yStart > maxY) return;
          ctx.save();
          ctx.beginPath();
          ctx.rect(784, yStart, 26, yEnd - yStart);
          ctx.clip();
          for (let y = yStart; y < yEnd; y += 128) {
            if (y + 128 < minY || y > maxY) continue;
            ctx.save();
            ctx.translate(786, y + 128);
            ctx.rotate(-Math.PI / 2);
            ctx.drawImage(this.t.riverWall, 0, 0, 128, 22);
            ctx.restore();
          }
          ctx.restore();
        };
        drawEastWallSegment(-128, 558);
      }
    }

    // 3. Three Seamless Full-Width Road Bridges crossing over the South River!
    // Exact road widths: West Link (-936, w=92), West Bridge (24, w=84), East Bridge (652, w=84)
    const bridges = [
      { x: -936, w: 92 },
      { x: 24, w: 84 },
      { x: 652, w: 84 },
    ];
    for (const br of bridges) {
      if (br.x + br.w + 20 < minX || br.x - 20 > maxX || 734 < minY || 540 > maxY) continue;

      // Cast bridge shadow onto river water below
      ctx.fillStyle = 'rgba(6, 12, 18, 0.48)';
      ctx.fillRect(br.x - 16, 560, br.w + 36, 156);

      // Raised outer Yorkstone bridge footpaths flanking the full-width road (11px outside each kerb!)
      ctx.fillStyle = this.slabPattern || '#6c6a64';
      ctx.fillRect(br.x - 11, 546, 11, 182);
      ctx.fillRect(br.x + br.w, 546, 11, 182);
      // Subtle footpath wet-stone shading
      ctx.fillStyle = 'rgba(18, 22, 28, 0.16)';
      ctx.fillRect(br.x - 11, 546, 11, 182);
      ctx.fillRect(br.x + br.w, 546, 11, 182);

      // Seamless full-width wet tarmac road deck matching the adjoining street 1:1
      ctx.fillStyle = this.roadPattern || '#2b323c';
      ctx.fillRect(br.x, 546, br.w, 182);
      ctx.fillStyle = 'rgba(14, 20, 28, 0.22)';
      ctx.fillRect(br.x, 546, br.w, 182);

      // Subtle steel bridge expansion joints at north & south approaches
      for (const jy of [550, 724]) {
        ctx.fillStyle = 'rgba(12, 16, 22, 0.72)';
        ctx.fillRect(br.x, jy, br.w, 2);
        ctx.fillStyle = 'rgba(176, 184, 192, 0.24)';
        ctx.fillRect(br.x, jy + 2, br.w, 1);
      }

      // Continuous vertical stone kerbs framing the carriageway seamlessly
      this._drawKerbLineV(ctx, br.x - 2, 546, 728);
      this._drawKerbLineV(ctx, br.x + br.w - 1, 546, 728);

      // Weathered brick & limestone Victorian bridge parapet walls along both outer edges
      const parapetXs = [br.x - 15, br.x + br.w + 10];
      for (const px of parapetXs) {
        ctx.fillStyle = '#141920';
        ctx.fillRect(px, 544, 5, 186);
        ctx.fillStyle = '#756f64';
        ctx.fillRect(px + 1, 545, 3, 184);
        ctx.fillStyle = '#aba393';
        ctx.fillRect(px + 1, 545, 1.5, 184);
        // Stone coping mortar joints
        ctx.fillStyle = 'rgba(20, 24, 28, 0.55)';
        for (let my = 556; my < 724; my += 14) {
          ctx.fillRect(px + 1, my, 3, 1);
        }
        // Corner & mid stone buttress piers + warm glowing brass bridge lamps
        for (const ly of [548, 634, 720]) {
          ctx.fillStyle = '#141920';
          ctx.fillRect(px - 1, ly - 2, 7, 7);
          ctx.fillStyle = '#9e9788';
          ctx.fillRect(px, ly - 1, 5, 5);
          ctx.fillStyle = 'rgba(255, 206, 110, 0.36)';
          ctx.beginPath();
          ctx.arc(px + 2.5, ly + 1.5, 6.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffd978';
          ctx.fillRect(px + 1, ly, 3, 3);
        }
      }
    }
  }

  _drawMoorfieldsEstate(ctx, view) {
    const minX = view.x - ctx.canvas.width / 2 - 80;
    const maxX = view.x + ctx.canvas.width / 2 + 80;
    const minY = view.y - ctx.canvas.height / 2 - 80;
    const maxY = view.y + ctx.canvas.height / 2 + 80;
    if (24 < minX || -844 > maxX || 1320 < minY || 818 > maxY) return;

    // Weathered pixel-art concrete courtyard slab across Moorfields Estate
    if (!this.estateConcretePattern && this.t.estateConcrete) {
      this.estateConcretePattern = ctx.createPattern(this.t.estateConcrete, 'repeat');
    }
    ctx.fillStyle = this.estateConcretePattern || '#363d46';
    ctx.fillRect(-842, 820, 864, 498);
    ctx.fillStyle = 'rgba(12, 16, 22, 0.14)';
    ctx.fillRect(-842, 820, 864, 498);

    // Central communal estate green (x: -512..-308, y: 974..1164)
    if (!this.grassPattern && this.t.parkGrass) {
      this.grassPattern = ctx.createPattern(this.t.parkGrass, 'repeat');
    }
    ctx.fillStyle = this.grassPattern || '#2d5438';
    ctx.fillRect(-512, 974, 204, 190);
    ctx.strokeStyle = '#6f777c';
    ctx.lineWidth = 2;
    ctx.strokeRect(-512, 974, 204, 190);

    // Wide cool-grey paved E-Bike Courtyard Cross Walkways (bike-only shortcuts, seamlessly matched to estate concrete!)
    if (!this.estatePathPattern && this.t.estatePath) {
      this.estatePathPattern = ctx.createPattern(this.t.estatePath, 'repeat');
    }
    ctx.fillStyle = this.estatePathPattern || '#6c747e';
    ctx.fillRect(-842, 1048, 864, 40);
    ctx.fillRect(-430, 820, 40, 498);
    // Subtle dark slate kerb borders framing the grey walkway crisply against the estate concrete & lawn
    ctx.fillStyle = 'rgba(42, 48, 56, 0.72)';
    ctx.fillRect(-842, 1048, 412, 1);
    ctx.fillRect(-390, 1048, 412, 1);
    ctx.fillRect(-842, 1087, 412, 1);
    ctx.fillRect(-390, 1087, 412, 1);
    ctx.fillRect(-430, 820, 1, 228);
    ctx.fillRect(-391, 820, 1, 228);
    ctx.fillRect(-430, 1088, 1, 230);
    ctx.fillRect(-391, 1088, 1, 230);

    // Textured London cast-iron street bollards at the 4 courtyard mouths (cars blocked, bikes zip straight through!)
    const mouthBollards = [
      [-835, 1054], [-835, 1082],
      [13, 1054], [13, 1082],
      [-424, 826], [-396, 826],
      [-424, 1310], [-396, 1310],
    ];
    for (const [bx, by] of mouthBollards) {
      if (this.t.estateBollard) {
        ctx.drawImage(this.t.estateBollard, bx - 5, by - 6, 10, 11);
      } else {
        ctx.fillStyle = '#181e26';
        ctx.fillRect(bx - 2, by - 2, 4, 5);
      }
    }

    // Painted estate resident parking bay lines
    ctx.strokeStyle = 'rgba(220, 226, 232, 0.36)';
    ctx.lineWidth = 1;
    for (const bx of [-774, -734, -694, -654, -252, -212, -172, -132, -92]) {
      ctx.strokeRect(bx, 1006, 40, 28);
    }

    // Two Estate Courtyard benches & weathered galvanised playground swing set on the open NE grass patch!
    if (this.t.parkBench) {
      ctx.drawImage(this.t.parkBench, -498, 1024, 30, 15);
      ctx.drawImage(this.t.parkBench, -376, 1098, 30, 15);
    }
    if (this.t.swingSet) {
      ctx.drawImage(this.t.swingSet, -384, 998, 58, 36);
    }

    // Glowing welcome mat outside SLOPSBURYS on Block D (x: -185, y: 1262)
    ctx.fillStyle = 'rgba(245, 132, 36, 0.28)';
    ctx.fillRect(-204, 1262, 38, 10);
    ctx.fillStyle = '#e86b18';
    ctx.fillRect(-196, 1263, 22, 5);

    // Subtle ground AO shadows under all 4 Council Flat blocks
    ctx.fillStyle = 'rgba(8, 12, 18, 0.38)';
    ctx.fillRect(-796, 992, 322, 8);
    ctx.fillRect(-346, 992, 322, 8);
    ctx.fillRect(-796, 1262, 322, 8);
    ctx.fillRect(-346, 1262, 322, 8);
  }

  _drawSouthWharf(ctx, view) {
    const minX = view.x - ctx.canvas.width / 2 - 80;
    const maxX = view.x + ctx.canvas.width / 2 + 80;
    const minY = view.y - ctx.canvas.height / 2 - 80;
    const maxY = view.y + ctx.canvas.height / 2 + 80;
    if (652 < minX || 108 > maxX || 1320 < minY || 818 > maxY) return;

    // 1. Bossman Fuels 24H Brushed Concrete Forecourt (x: 112..374, y: 822..1316)
    if (!this.forecourtPattern && this.t.forecourtConcrete) {
      this.forecourtPattern = ctx.createPattern(this.t.forecourtConcrete, 'repeat');
    }
    ctx.fillStyle = this.forecourtPattern || '#4e545b';
    ctx.fillRect(112, 822, 262, 494);
    ctx.fillStyle = 'rgba(14, 18, 24, 0.14)';
    ctx.fillRect(112, 822, 262, 494);

    // Subtle bright green fluorescent wash across the pump lanes under the canopy!
    const glowY = FUEL_CANOPY_Y + 68;
    const foreGlow = ctx.createRadialGradient(247, glowY, 16, 247, glowY, 115);
    foreGlow.addColorStop(0, 'rgba(130, 255, 165, 0.22)');
    foreGlow.addColorStop(1, 'rgba(130, 255, 165, 0)');
    ctx.fillStyle = foreGlow;
    ctx.fillRect(126, glowY - 116, 240, 232);

    // Five north-facing customer bays with an open approach from the pumps.
    ctx.fillStyle = 'rgba(246,241,215,0.72)';
    ctx.fillRect(147, 1263, 182, 2);
    for (let i = 0; i <= 5; i++) ctx.fillRect(147 + i * 36, 1211, 2, 54);
    for (let i = 0; i < 5; i++) {
      const x = 156 + i * 36;
      ctx.fillStyle = '#4b4941';
      ctx.fillRect(x, 1259, 20, 4);
      ctx.fillStyle = '#d8ac45';
      ctx.fillRect(x, 1259, 20, 2);
    }

    for (const { x: px, y: py } of fuelPumps) {
      // Concrete island kerb
      ctx.fillStyle = 'rgba(8, 12, 18, 0.45)';
      ctx.fillRect(px + 2, py + 3, 38, 14);
      ctx.fillStyle = '#8b929a';
      ctx.fillRect(px, py, 38, 14);
      ctx.fillStyle = '#30363e';
      ctx.fillRect(px + 2, py + 2, 34, 10);
      // Twin green & yellow fuel dispenser units + yellow safety hoops + steel canopy stanchion
      ctx.fillStyle = '#f6c445';
      ctx.fillRect(px + 2, py + 4, 3, 6);
      ctx.fillRect(px + 33, py + 4, 3, 6);
      ctx.fillStyle = '#1e8c48';
      ctx.fillRect(px + 8, py + 2, 9, 10);
      ctx.fillRect(px + 21, py + 2, 9, 10);
      ctx.fillStyle = '#f8e16c';
      ctx.fillRect(px + 10, py + 4, 5, 3);
      ctx.fillRect(px + 23, py + 4, 5, 3);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(px + 18, py + 4, 2, 6);
    }

    // Roadside Glowing Petrol Price Totem (x: 346, y: 1252)
    ctx.fillStyle = 'rgba(8, 12, 18, 0.5)';
    ctx.fillRect(348, 1255, 18, 18);
    ctx.fillStyle = '#166534';
    ctx.fillRect(346, 1252, 18, 18);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(346.5, 1252.5, 17, 17);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(349, 1255, 12, 4);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(349, 1261, 12, 2);
    ctx.fillRect(349, 1265, 12, 2);

    // 2. South Wharf Retail Car Park Tarmac (x: 374..648, y: 822..1316)
    if (!this.carparkPattern && this.t.carparkTarmac) {
      this.carparkPattern = ctx.createPattern(this.t.carparkTarmac, 'repeat');
    }
    ctx.fillStyle = this.carparkPattern || '#2d343e';
    ctx.fillRect(374, 822, 274, 494);
    ctx.fillStyle = 'rgba(10, 14, 20, 0.14)';
    ctx.fillRect(374, 822, 274, 494);

    // Subtle ground shadow footprint under the 3D brick divider wall (rendered in drawBuildings!)
    ctx.fillStyle = 'rgba(8, 12, 18, 0.36)';
    ctx.fillRect(376, 958, 12, 254);

    // Crisp painted white parking bay lines
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.44)';
    ctx.lineWidth = 1.2;
    // Top row bays (left of Crystal Kebab)
    for (let bx = 410; bx <= 500; bx += 30) {
      ctx.strokeRect(bx, 856, 30, 44);
    }
    // Middle double row bays
    for (let by = 1038; by <= 1134; by += 32) {
      ctx.strokeRect(410, by, 48, 32);
      ctx.strokeRect(550, by, 48, 32);
    }
    // Bottom row bays
    for (let bx = 420; bx <= 570; bx += 30) {
      ctx.strokeRect(bx, 1238, 30, 44);
    }
    // Painted directional arrows in car park lanes
    ctx.fillStyle = 'rgba(226, 232, 240, 0.28)';
    ctx.fillRect(496, 976, 26, 4);
    ctx.fillRect(496, 1188, 26, 4);

    // 3. CRYSTAL KEBAB — Warm golden & icy-blue serving-hatch spill light on the wet tarmac (van body drawn in drawOverhangs for proper depth!)
    const kvGlow = ctx.createRadialGradient(586, 908, 4, 586, 912, 48);
    kvGlow.addColorStop(0, 'rgba(255, 204, 92, 0.48)');
    kvGlow.addColorStop(0.55, 'rgba(120, 210, 255, 0.16)');
    kvGlow.addColorStop(1, 'rgba(255, 204, 92, 0)');
    ctx.fillStyle = kvGlow;
    ctx.fillRect(530, 868, 112, 88);
  }

  _drawParkedCars(ctx, view) {
    const minX = view.x - ctx.canvas.width / 2 - 60;
    const maxX = view.x + ctx.canvas.width / 2 + 60;
    const minY = view.y - ctx.canvas.height / 2 - 60;
    const maxY = view.y + ctx.canvas.height / 2 + 60;

    for (const c of this.parkedCars) {
      if (c.x < minX || c.x > maxX || c.y < minY || c.y > maxY) continue;
      const img = getTintedVehicleSprite(this.t, c.sprite, c.paint);
      ctx.save();
      ctx.translate(Math.round(c.x), Math.round(c.y));
      ctx.rotate(c.angle);
      ctx.fillStyle = 'rgba(8, 12, 18, 0.45)';
      ctx.fillRect(-c.w / 2 + 2, -c.h / 2 + 2, c.w, c.h);
      if (img) {
        ctx.drawImage(img, -c.w / 2, -c.h / 2, c.w, c.h);
      } else {
        ctx.fillStyle = '#475569';
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      }
      ctx.restore();
    }
  }

  _drawRoadworksBarriers(ctx) {
    const drawBarrier = (x, y, w, horizontal = true) => {
      ctx.save();
      if (horizontal) {
        ctx.fillStyle = 'rgba(8, 12, 18, 0.45)';
        ctx.fillRect(x + 1, y + 3, w, 7);
        ctx.fillStyle = '#1c222a';
        ctx.fillRect(x, y, w, 6);
        for (let sx = x + 1; sx < x + w - 4; sx += 10) {
          ctx.fillStyle = (Math.floor((sx - x) / 10) % 2 === 0) ? '#e8682c' : '#ece8dc';
          ctx.fillRect(sx, y + 1, 6, 4);
        }
        for (const cx of [x + 6, x + w - 10]) {
          ctx.fillStyle = '#e8682c';
          ctx.fillRect(cx, y - 5, 4, 4);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(cx + 1, y - 4, 2, 1);
        }
      } else {
        ctx.fillStyle = 'rgba(8, 12, 18, 0.45)';
        ctx.fillRect(x + 2, y + 1, 7, w);
        ctx.fillStyle = '#1c222a';
        ctx.fillRect(x, y, 6, w);
        for (let sy = y + 1; sy < y + w - 4; sy += 10) {
          ctx.fillStyle = (Math.floor((sy - y) / 10) % 2 === 0) ? '#e8682c' : '#ece8dc';
          ctx.fillRect(x + 1, sy, 4, 6);
        }
      }
      ctx.restore();
    };

    // Only the North Bateson Spur remains a future WIP roadworks barrier!
    drawBarrier(-556, -78, 76, true);
  }

  _drawKerbLineH(ctx, x1, x2, y) {
    const tex = this.t.wetKerb;
    for (let x = x1; x < x2; x += 32) {
      const segW = Math.min(32, x2 - x);
      ctx.drawImage(tex, 0, 0, segW, 4, x, y, segW, 4);
    }
  }

  _drawKerbLineV(ctx, x, y1, y2) {
    ctx.fillStyle = '#9b968a';
    ctx.fillRect(x, y1, 3, y2 - y1);
    ctx.fillStyle = '#4c4e50';
    ctx.fillRect(x + 3, y1, 1, y2 - y1);
    ctx.fillStyle = '#6c6a63';
    for (let y = y1; y < y2; y += 10) {
      ctx.fillRect(x, y, 3, 1);
    }
  }

  _drawRoadMarkings(ctx) {
    // Double yellow lines along High St & Bateson Road corners
    ctx.fillStyle = 'rgba(222, 178, 66, 0.72)';
    ctx.fillRect(-924, 97, 356, 1);
    ctx.fillRect(-924, 100, 356, 1);
    ctx.fillRect(-468, 97, 1192, 1);
    ctx.fillRect(-468, 100, 1192, 1);
    ctx.fillRect(-600, 189, 260, 1);
    ctx.fillRect(-600, 192, 260, 1);
    ctx.fillRect(-240, 189, 256, 1);
    ctx.fillRect(-240, 192, 256, 1);
    ctx.fillRect(112, 189, 240, 1);
    ctx.fillRect(112, 192, 240, 1);
    ctx.fillRect(408, 189, 240, 1);
    ctx.fillRect(408, 192, 240, 1);
    // South Embankment double yellows
    ctx.fillRect(-836, 731, 852, 1);
    ctx.fillRect(-836, 734, 852, 1);
    ctx.fillRect(116, 731, 528, 1);
    ctx.fillRect(116, 734, 528, 1);

    // Dashed white centre lines
    ctx.fillStyle = 'rgba(220, 224, 218, 0.55)';
    // Continuous Bateson Road + High Street centre
    for (let x = -896; x < 640; x += 30) {
      ctx.fillRect(x, 143, 14, 2);
    }
    // Bateson North Spur centre
    for (let y = -68; y < 86; y += 26) {
      ctx.fillRect(-519, y, 2, 12);
    }
    // Bateson Park Loop centre lines
    for (let y = 204; y < 440; y += 28) {
      ctx.fillRect(-651, y, 2, 12);
      ctx.fillRect(-291, y, 2, 12);
    }
    for (let x = -636; x < -296; x += 30) {
      ctx.fillRect(x, 443, 13, 2);
    }
    // Sodden Green Mews & North-South Lanes (continuous south across bridges!)
    for (let x = 112; x < 640; x += 30) {
      ctx.fillRect(x, 405, 13, 2);
    }
    for (let y = 172; y < 1350; y += 28) {
      ctx.fillRect(65, y, 2, 12);
      ctx.fillRect(693, y, 2, 12);
    }
    // Western Ring Road centre dashes (continuous across West Link Bridge!)
    for (let y = 180; y < 1350; y += 28) {
      ctx.fillRect(-891, y, 2, 12);
    }
    // South Embankment Rd & South Ring Rd centre dashes
    for (let x = -872; x < 680; x += 30) {
      ctx.fillRect(x, 771, 14, 2);
      ctx.fillRect(x, 1361, 14, 2);
    }

    // Zebra crossings (Sodden Green High St + Bateson Park + Estate South Embankment!)
    ctx.fillStyle = 'rgba(226, 228, 222, 0.58)';
    for (let y = 104; y <= 182; y += 10) {
      ctx.fillRect(194, y, 16, 5);
      ctx.fillRect(548, y, 16, 5);
      ctx.fillRect(-478, y, 16, 5);
    }
    for (let y = 736; y <= 808; y += 10) {
      ctx.fillRect(-418, y, 16, 5); // Crossing into Moorfields Estate Walkway!
    }
  }

  _drawGroundAccents(ctx) {
    // Ground-level ambient occlusion shadow along the north building line
    ctx.fillStyle = 'rgba(10, 14, 20, 0.42)';
    ctx.fillRect(-720, 64, 152, 7);
    ctx.fillRect(-464, 64, 1224, 7);

    // Sodden Green Station interior stone concourse floor (drawn BELOW the rider & BELOW the open brick archway!)
    const sx = 330;
    const sy = 20;
    const sw = 68;
    const sh = 46;
    ctx.fillStyle = '#383633';
    ctx.fillRect(sx, sy, sw, sh);
    // Concourse stone tile grid
    ctx.fillStyle = '#47433e';
    for (let ty = sy + 2; ty < sy + sh; ty += 8) {
      for (let tx = sx + 2; tx < sx + sw - 2; tx += 10) {
        ctx.fillRect(tx, ty, 8, 6);
      }
    }
    // Warm golden station concourse lamp glow pooling across the archway floor
    const archGlow = ctx.createRadialGradient(364, 44, 4, 364, 52, 34);
    archGlow.addColorStop(0, 'rgba(255, 204, 108, 0.46)');
    archGlow.addColorStop(0.6, 'rgba(220, 168, 86, 0.18)');
    archGlow.addColorStop(1, 'rgba(16, 18, 22, 0.55)');
    ctx.fillStyle = archGlow;
    ctx.fillRect(sx, sy, sw, sh);

    // Subtle glowing entrance mat outside Cluck Off (x: 158..178, y: 64..71)
    ctx.fillStyle = 'rgba(246, 196, 69, 0.25)';
    ctx.fillRect(157, 64, 22, 7);
    ctx.fillStyle = '#d4a84c';
    ctx.fillRect(160, 65, 16, 4);

    // Subtle glowing entrance mat outside One Plop on Mews Backstreet (x: 315..336, y: 350..358)
    ctx.fillStyle = 'rgba(77, 224, 184, 0.28)';
    ctx.fillRect(314, 350, 22, 8);
    ctx.fillStyle = '#d4a84c';
    ctx.fillRect(317, 351, 16, 5);
    ctx.fillStyle = '#3a2c18';
    ctx.fillRect(319, 353, 12, 1);

    // Concrete apron & subtle oil stain outside the Bateson Lock-Up Garage
    ctx.fillStyle = 'rgba(20, 24, 30, 0.35)';
    ctx.fillRect(-156, 420, 74, 10);

    // Subtle glowing entrance mat outside Leroy's House (No. 28 Bateson Rd: x: -407..-387, y: 64..71)
    ctx.fillStyle = 'rgba(192, 132, 252, 0.24)';
    ctx.fillRect(-408, 64, 22, 8);
    ctx.fillStyle = '#c89b44';
    ctx.fillRect(-405, 65, 16, 4);
  }

  _drawStreetFurniture(ctx) {
    // Cast-iron storm drains along the kerbs
    const drains = [
      [152, 94], [380, 94], [610, 94],
      [164, 369], [590, 369], [360, 440],
      [-140, 94], [-370, 94], [-630, 94],
      [-410, 410], [-530, 410],
    ];
    for (const [dx, dy] of drains) {
      ctx.fillStyle = '#242a30';
      ctx.fillRect(dx, dy, 10, 4);
      ctx.fillStyle = '#535c66';
      for (let i = 1; i < 9; i += 2) ctx.fillRect(dx + i, dy + 1, 1, 2);
    }

    // Cast-iron bollards along Sodden Green High Street
    const bollards = [86, 174, 246, 482, 622];
    for (const bx of bollards) {
      ctx.fillStyle = 'rgba(10, 14, 20, 0.45)';
      ctx.fillRect(bx - 1, 88, 5, 3);
      ctx.fillStyle = '#222830';
      ctx.fillRect(bx, 84, 3, 6);
      ctx.fillStyle = '#8b959e';
      ctx.fillRect(bx, 84, 2, 1);
    }

    // Classic British green & black wheelie bins on Bateson Road pavements (kept clear of Leroy's front door)
    const bins = [-622, -456, -257, -127];
    for (const bx of bins) {
      ctx.fillStyle = 'rgba(8, 12, 18, 0.42)';
      ctx.fillRect(bx + 1, 70, 18, 10);
      if (this.t.wheelieBins) {
        ctx.drawImage(this.t.wheelieBins, bx, 64, 19, 12);
      } else {
        ctx.fillStyle = '#2f6b3c';
        ctx.fillRect(bx + 1, 68, 5, 6);
        ctx.fillStyle = '#3b424c';
        ctx.fillRect(bx + 8, 68, 5, 6);
      }
    }
  }

  drawNPCs(ctx) {
    // Richly shaded Story NPC styles: 0 = Cluck Off Counter Bloke (now indoors), 1 = Leroy, 2 = Bloke in Dressing Gown
    const NPC_STYLES = [
      {
        // Counter Bloke: crisp takeaway apron over dark shirt
        coatDark: '#9fa8b0', coatMid: '#d5dde4', coatHi: '#f0f4f8',
        sleeve: '#343c47', sleeveHi: '#4f5a68', hand: '#d8a982',
        hair: '#2b221c', hairHi: '#4a3a2f', shoe: '#232830', shoeTip: '#444c57',
        collar: '#232830',
      },
      {
        // Leroy: dark teal puffer jacket + iconic amber beanie
        coatDark: '#17383b', coatMid: '#235357', coatHi: '#39787d',
        sleeve: '#1d464a', sleeveHi: '#30696e', hand: '#7a543e',
        hair: '#c88c28', hairHi: '#f0b84a', hatRim: '#8c5e16',
        shoe: '#262d36', shoeTip: '#cfd6df', collar: '#122a2c',
      },
      {
        // Bloke in Dressing Gown: plush burgundy robe, cream shawl collar & cozy slippers!
        coatDark: '#63222b', coatMid: '#8f3340', coatHi: '#b54a58',
        sleeve: '#7d2b37', sleeveHi: '#a3404e', hand: '#e0b38d',
        hair: '#3a2c24', hairHi: '#5c473b', shoe: '#b89f78', shoeTip: '#dfd0b4',
        collar: '#dfd2b8', isRobe: true,
      },
    ];

    for (const n of this.npcs) {
      if (n.role === 0 || n.hidden) continue; // Counter Bloke works indoors; Leroy moves to his Bateson house after Mission 1
      if (n.role === 1 && this.t.leroyStanding) {
        ctx.save();
        ctx.fillStyle = 'rgba(10, 14, 20, 0.48)';
        ctx.beginPath();
        ctx.ellipse(n.x + 1, n.y + 3, 8.5, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.translate(Math.round(n.x), Math.round(n.y));
        ctx.rotate(n.heading);
        ctx.drawImage(this.t.leroyStanding, -12, -12, 24, 24);
        ctx.restore();
        continue;
      }
      const style = NPC_STYLES[n.role] || NPC_STYLES[1];
      const sprinting = n.mode === 'chase';
      drawPerson(ctx, n.x, n.y, n.heading, n.stride, n.walking, style, sprinting ? 1.25 : 1);
    }
  }

  drawLeroyCharacter(ctx, x, y, heading = Math.PI / 2) {
    const leroyStyle = {
      coatDark: '#17383b', coatMid: '#235357', coatHi: '#39787d',
      sleeve: '#1d464a', sleeveHi: '#30696e', hand: '#7a543e',
      hair: '#c88c28', hairHi: '#f0b84a', hatRim: '#8c5e16',
      shoe: '#262d36', shoeTip: '#cfd6df', collar: '#122a2c',
    };
    drawPerson(ctx, x, y, heading, 0, false, leroyStyle, 1);
  }

  drawSpray(ctx) {
    for (const p of this.spray) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.bright
        ? `rgba(110, 240, 210, ${(a * 0.85).toFixed(2)})`
        : `rgba(195, 218, 238, ${(a * 0.72).toFixed(2)})`;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
    }
  }

  // Unified 4-sided textured 2.5D top-down building extrusion + Petrol Canopy + Park Oak Tree canopies
  drawOverhangs(ctx, view, bike = null) {
    const visible = [];
    for (const b of this.buildings) {
      if (
        b.x > view.x + ctx.canvas.width / 2 + 90 ||
        b.x + b.w < view.x - ctx.canvas.width / 2 - 90 ||
        b.y > view.y + ctx.canvas.height / 2 + 90 ||
        b.y + b.h < view.y - ctx.canvas.height / 2 - 90
      ) {
        continue;
      }
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      const hScale = b.height / 26;
      // Keep doors readable while projecting every roof relative to the camera.
      const ox = (b.westWall ? 14 : 0) + Math.max(-22, Math.min(22, (cx - view.x) * 0.11 * hScale));
      const baseOy = Math.max(-26, Math.min(18, (cy - view.y) * 0.11 * hScale)) - b.height * 0.34;
      const oy = baseOy - (b.facadeLift || 0);
      const distSq = (cx - view.x) * (cx - view.x) + (cy - view.y) * (cy - view.y);
      visible.push({ b, ox, oy, rx: b.x + ox, ry: b.y + oy, distSq });
    }

    // Pass 1: Soft directional ground drop shadows
    for (const { b } of visible) {
      const sh = Math.round(b.height * 0.24);
      ctx.fillStyle = 'rgba(8, 12, 18, 0.34)';
      ctx.fillRect(b.x + sh, b.y + sh + 2, b.w, b.h);
    }

    // Pass 1B: Park & Estate oak tree canopies (drawn ABOVE riders/cars so you ride underneath,
    // and BEFORE 3D building walls & rooftops so no tree can ever clip above a building roof!)
    const treeAngles = [0, 1.4, 2.7, 4.1];
    for (let i = 0; i < this.parkTrees.length; i++) {
      const tr = this.parkTrees[i];
      if (
        tr.x > view.x + ctx.canvas.width / 2 + 56 ||
        tr.x < view.x - ctx.canvas.width / 2 - 56 ||
        tr.y > view.y + ctx.canvas.height / 2 + 56 ||
        tr.y < view.y - ctx.canvas.height / 2 - 56
      ) {
        continue;
      }
      const tox = (tr.x - view.x) * 0.06;
      const toy = (tr.y - view.y) * 0.06 - 7;

      // Ground shadow
      ctx.fillStyle = 'rgba(8, 12, 16, 0.42)';
      ctx.beginPath();
      ctx.arc(tr.x + 5, tr.y + 6, tr.r * 0.96, 0, Math.PI * 2);
      ctx.fill();

      // Trunk peeking under canopy
      ctx.fillStyle = '#3b291f';
      ctx.fillRect(tr.x - 3, tr.y - 3, 6, 6);

      // Rich pixel-art oak tree canopy sprite
      const tx = Math.round(tr.x + tox);
      const ty = Math.round(tr.y + toy);
      const size = Math.round(tr.r * 2.5);
      if (this.t.parkTree) {
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(treeAngles[i % treeAngles.length]);
        ctx.drawImage(this.t.parkTree, -size / 2, -size / 2, size, size);
        ctx.restore();
      } else {
        ctx.fillStyle = '#2f4c2b';
        ctx.beginPath();
        ctx.arc(tx, ty, tr.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    let stationOffset = null;

    // Pass 2A: ALL Extruded 3D Walls FIRST (farthest-to-nearest from camera)
    // Drawing all walls before all roofs guarantees NO wall can ever cut across another building's roof!
    const wallOrder = [...visible].sort((a, b) => b.distSq - a.distSq);
    for (const { b, ox, oy, rx, ry } of wallOrder) {
      if (b.isStation) {
        stationOffset = { ox, oy };
      }

      const sideTex = this.t[b.wall];
      const southTex = this.t[b.southWall || b.wall];

      // 1. NORTH WALL
      if (ry > b.y + 0.5) {
        const wallH = ry - b.y;
        ctx.save();
        ctx.transform(1, 0, (b.x - rx) / wallH, -1, rx, ry);
        const srcH = Math.min(sideTex.height - 44, Math.max(16, Math.round(wallH * 1.8)));
        ctx.drawImage(sideTex, 0, 44, sideTex.width, srcH, 0, 0, b.w, wallH);
        const ao = ctx.createLinearGradient(0, 0, 0, wallH);
        ao.addColorStop(0, 'rgba(10, 14, 22, 0.32)');
        ao.addColorStop(1, 'rgba(8, 12, 18, 0.58)');
        ctx.fillStyle = ao;
        ctx.fillRect(0, 0, b.w, wallH);
        ctx.restore();
      }

      // 2. SOUTH WALL
      if (ry < b.y - 0.5) {
        const wallH = b.y - ry;
        ctx.save();
        ctx.transform(1, 0, (b.x - rx) / wallH, 1, rx, ry + b.h);
        if (b.southWall && b.southWall !== 'side') {
          ctx.drawImage(southTex, 0, 0, southTex.width, southTex.height, 0, 0, b.w, wallH);
        } else {
          const srcH = Math.min(sideTex.height - 44, Math.max(16, Math.round(wallH * 1.7)));
          ctx.drawImage(sideTex, 0, 44, sideTex.width, srcH, 0, 0, b.w, wallH);
        }
        if (!b.isStation) {
          const ao = ctx.createLinearGradient(0, 0, 0, wallH);
          ao.addColorStop(0, 'rgba(12, 16, 24, 0.08)');
          ao.addColorStop(1, 'rgba(8, 12, 18, 0.32)');
          ctx.fillStyle = ao;
          ctx.fillRect(0, 0, b.w, wallH);
        }
        ctx.restore();
      }

      // 3. WEST WALL
      if (rx > b.x + 0.5) {
        const wallW = rx - b.x;
        ctx.save();
        if (b.westWall) {
          // Rotate the frontage so the door thresholds meet the western pavement.
          ctx.transform(0, 1, -1, (b.y - ry) / wallW, rx, ry);
          if (b.mirrorDoors) {
            ctx.translate(b.h, 0);
            ctx.scale(-1, 1);
          }
          ctx.drawImage(this.t[b.westWall], 0, 0, b.h, wallW);
          const shade = ctx.createLinearGradient(0, 0, 0, wallW);
          shade.addColorStop(0, 'rgba(12,16,24,0.32)');
          shade.addColorStop(1, 'rgba(12,16,24,0.04)');
          ctx.fillStyle = shade;
          ctx.fillRect(0, 0, b.h, wallW);
          ctx.restore();
        } else {
          ctx.transform(-1, (b.y - ry) / wallW, 0, 1, rx, ry);
          const srcW = Math.min(sideTex.width, Math.max(18, Math.round(wallW * 2.2)));
          ctx.drawImage(sideTex, 0, 0, srcW, sideTex.height, 0, 0, wallW, b.h);
          const ao = ctx.createLinearGradient(0, 0, wallW, 0);
          ao.addColorStop(0, 'rgba(14, 18, 26, 0.22)');
          ao.addColorStop(1, 'rgba(8, 12, 18, 0.52)');
          ctx.fillStyle = ao;
          ctx.fillRect(0, 0, wallW, b.h);
          ctx.restore();
        }
      }

      // 4. EAST WALL
      if (rx < b.x - 0.5) {
        const wallW = b.x - rx;
        ctx.save();
        ctx.transform(1, (b.y - ry) / wallW, 0, 1, rx + b.w, ry);
        const srcW = Math.min(sideTex.width, Math.max(18, Math.round(wallW * 2.2)));
        ctx.drawImage(sideTex, sideTex.width - srcW, 0, srcW, sideTex.height, 0, 0, wallW, b.h);
        const ao = ctx.createLinearGradient(0, 0, wallW, 0);
        ao.addColorStop(0, 'rgba(10, 14, 22, 0.34)');
        ao.addColorStop(1, 'rgba(6, 10, 16, 0.62)');
        ctx.fillStyle = ao;
        ctx.fillRect(0, 0, wallW, b.h);
        ctx.restore();
      }
    }

    // Pass 2B: ALL Rooftops & 3D Wall Coping Caps (sorted by height ascending, then back-to-front)
    const roofOrder = [...visible].sort((a, b) => (a.b.height - b.b.height) || (b.distSq - a.distSq));
    for (const { b, rx, ry } of roofOrder) {
      const rxR = Math.round(rx);
      const ryR = Math.round(ry);

      if (b.isBoundaryWall) {
        // Textured mossy Victorian stone coping capping the slim 3D brick boundary wall
        ctx.save();
        ctx.beginPath();
        ctx.rect(rxR, ryR, b.w, b.h);
        ctx.clip();
        ctx.fillStyle = this.slabPattern || '#7e796e';
        ctx.fillRect(rxR, ryR, b.w, b.h);
        // Warm weathered limestone tint & subtle red-brick outer edges
        ctx.fillStyle = 'rgba(122, 108, 92, 0.28)';
        ctx.fillRect(rxR, ryR, b.w, b.h);
        ctx.fillStyle = 'rgba(84, 48, 38, 0.55)';
        ctx.fillRect(rxR, ryR, 2, b.h);
        ctx.fillRect(rxR + b.w - 2, ryR, 2, b.h);
        // Coping slab mortar seams & mossy highlights
        for (let sy = ryR + 10; sy < ryR + b.h - 2; sy += 14) {
          ctx.fillStyle = 'rgba(20, 24, 28, 0.65)';
          ctx.fillRect(rxR + 1, sy, b.w - 2, 1);
          ctx.fillStyle = 'rgba(218, 212, 196, 0.34)';
          ctx.fillRect(rxR + 2, sy + 1, b.w - 4, 1);
        }
        ctx.restore();

        // Crisp dark wall outline & top bevel
        ctx.strokeStyle = 'rgba(220, 214, 198, 0.32)';
        ctx.lineWidth = 1;
        ctx.strokeRect(rxR + 1.5, ryR + 1.5, b.w - 3, b.h - 3);
        ctx.strokeStyle = 'rgba(12, 16, 22, 0.82)';
        ctx.strokeRect(rxR + 0.5, ryR + 0.5, b.w - 1, b.h - 1);

        // Square Victorian stone-capped brick piers at intervals for natural London wall detail
        const pierYs = [ryR + 2, ryR + Math.round(b.h * 0.36), ryR + Math.round(b.h * 0.7), ryR + b.h - 14];
        for (const py of pierYs) {
          ctx.fillStyle = '#141920';
          ctx.fillRect(rxR - 1, py, b.w + 2, 12);
          ctx.fillStyle = '#8b8577';
          ctx.fillRect(rxR, py + 1, b.w, 10);
          ctx.fillStyle = '#b4ad9d';
          ctx.fillRect(rxR + 1, py + 2, b.w - 2, 3);
          ctx.fillStyle = '#5c584e';
          ctx.fillRect(rxR + 2, py + 7, b.w - 4, 2);
        }
        continue;
      }

      const roofTex = this.t[b.roof];
      this._drawCover(ctx, roofTex, rxR, ryR, b.w, b.h);

      ctx.strokeStyle = 'rgba(218, 206, 182, 0.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(rxR + 1.5, ryR + 1.5, b.w - 3, b.h - 3);
      ctx.strokeStyle = 'rgba(12, 16, 22, 0.72)';
      ctx.strokeRect(rxR + 0.5, ryR + 0.5, b.w - 1, b.h - 1);
    }

    // Sodden Green Station glass canopy synced with 3D station extrusion
    if (stationOffset) {
      const cx = Math.round(294 + stationOffset.ox * 0.75);
      const cy = Math.round(14 + stationOffset.oy * 0.65);
      ctx.drawImage(this.t.glassCanopy, cx, cy, 140, 56);
    }

    // Pass 3: CRYSTAL KEBAB Food Truck (drawn in overhangs so riding along the back edge ducks BEHIND the roof & chimney!)
    if (
      532 <= view.x + ctx.canvas.width / 2 + 40 &&
      640 >= view.x - ctx.canvas.width / 2 - 40 &&
      842 <= view.y + ctx.canvas.height / 2 + 40 &&
      912 >= view.y - ctx.canvas.height / 2 - 40
    ) {
      if (this.t.kebabVan) {
        ctx.drawImage(this.t.kebabVan, 532, 842, 108, 70);
      } else {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(544, 862, 84, 42);
      }
    }

    // Pass 4: Elevated Bossman Fuels 24H Petrol Forecourt Canopy (fades softly when you ride right underneath!)
    const capX = 134;
    const capY = FUEL_CANOPY_Y;
    const capW = 228;
    const capH = 136;
    if (
      capX <= view.x + ctx.canvas.width / 2 + 80 &&
      capX + capW >= view.x - ctx.canvas.width / 2 - 80 &&
      capY <= view.y + ctx.canvas.height / 2 + 80 &&
      capY + capH >= view.y - ctx.canvas.height / 2 - 80
    ) {
      const ox = Math.max(-14, Math.min(14, (capX + capW / 2 - view.x) * 0.08));
      const oy = Math.max(-14, Math.min(10, (capY + capH / 2 - view.y) * 0.08)) - 14;
      const bikeUnder =
        bike &&
        bike.x >= capX - 10 &&
        bike.x <= capX + capW + 10 &&
        bike.y >= capY - 10 &&
        bike.y <= capY + capH + 10;

      ctx.save();
      // Subtle elevated canopy shadow on the forecourt concrete
      ctx.fillStyle = 'rgba(6, 12, 16, 0.24)';
      ctx.fillRect(capX + 10, capY + 12, capW, capH);

      ctx.globalAlpha = bikeUnder ? 0.44 : 0.94;
      const rx = Math.round(capX + ox);
      const ry = Math.round(capY + oy);
      if (this.t.petrolCanopy) {
        ctx.drawImage(this.t.petrolCanopy, rx, ry, capW, capH);
      } else {
        ctx.fillStyle = '#1e8c48';
        ctx.fillRect(rx, ry, capW, capH);
      }
      ctx.restore();
    }
  }

  _drawCover(ctx, img, dx, dy, dw, dh) {
    if (!img) return;
    const srcRatio = img.width / img.height;
    const dstRatio = dw / dh;
    let sx = 0, sy = 0, sw = img.width, sh = img.height;
    if (srcRatio > dstRatio) {
      sw = Math.round(img.height * dstRatio);
      sx = Math.round((img.width - sw) / 2);
    } else if (srcRatio < dstRatio) {
      sh = Math.round(img.width / dstRatio);
      sy = Math.round((img.height - sh) / 2);
    }
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  }

  drawObjectiveMarker(ctx, target, t, bike) {
    if (!target) return;
    const color = target.color || '#f6c445';
    const pulse = 1 + Math.sin(t * 5) * 0.12;
    const r = 13 * pulse;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.lineDashOffset = -Math.floor(t * 14);
    ctx.beginPath();
    ctx.arc(target.x, target.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const bob = Math.sin(t * 6) * 2.5;
    ctx.fillStyle = '#141920';
    ctx.beginPath();
    ctx.moveTo(target.x, target.y - 16 + bob);
    ctx.lineTo(target.x - 5, target.y - 23 + bob);
    ctx.lineTo(target.x + 5, target.y - 23 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(target.x, target.y - 17 + bob);
    ctx.lineTo(target.x - 3.5, target.y - 22 + bob);
    ctx.lineTo(target.x + 3.5, target.y - 22 + bob);
    ctx.closePath();
    ctx.fill();

    const dist = Math.hypot(target.x - bike.x, target.y - bike.y);
    if (dist > 34) {
      const ang = Math.atan2(target.y - bike.y, target.x - bike.x);
      ctx.translate(Math.round(bike.x), Math.round(bike.y));
      ctx.rotate(ang);
      ctx.fillStyle = '#141920';
      ctx.beginPath();
      ctx.moveTo(28, 0);
      ctx.lineTo(21, -5);
      ctx.lineTo(23, 0);
      ctx.lineTo(21, 5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(26.5, 0);
      ctx.lineTo(21.5, -3.5);
      ctx.lineTo(23, 0);
      ctx.lineTo(21.5, 3.5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawSpeechBubble(ctx, x, y, text) {
    ctx.save();
    ctx.font = 'bold 7px monospace';
    const tw = Math.ceil(ctx.measureText(text).width);
    const padX = 5;
    const bw = tw + padX * 2;
    const bh = 13;
    const bx = Math.round(x - bw / 2);
    const by = Math.round(y - bh);

    ctx.fillStyle = '#141920';
    ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    ctx.fillStyle = '#f8ecd0';
    ctx.fillRect(bx, by, bw, bh);

    ctx.fillStyle = '#141920';
    ctx.fillRect(Math.round(x) - 2, by + bh + 1, 4, 2);
    ctx.fillStyle = '#f8ecd0';
    ctx.fillRect(Math.round(x) - 1, by + bh, 2, 2);

    ctx.fillStyle = '#141920';
    ctx.textBaseline = 'top';
    ctx.fillText(text, bx + padX, by + 3);
    ctx.restore();
  }

  drawEntranceBeacon(ctx, x, y, t, active, hex = '#4de0b8', rgb = '77, 224, 184') {
    const pulse = 0.5 + 0.5 * Math.sin(t * 4.5);
    const r = (active ? 10 : 8) + pulse * 1.4;

    ctx.save();
    const grad = ctx.createRadialGradient(x, y, 1, x, y, r + 5);
    grad.addColorStop(0, `rgba(${rgb}, ${active ? 0.48 : 0.3})`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r + 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(${rgb}, ${active ? 0.95 : 0.72})`;
    ctx.lineWidth = active ? 1.5 : 1.1;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.74, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = hex;
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fill();

    const bob = Math.sin(t * 5) * 2.0;
    const ay = Math.round(y - r - 6 + bob);
    ctx.fillStyle = '#10151c';
    ctx.beginPath();
    ctx.moveTo(x, ay + 5);
    ctx.lineTo(x - 5, ay - 1);
    ctx.lineTo(x + 5, ay - 1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = active ? '#ffffff' : hex;
    ctx.beginPath();
    ctx.moveTo(x, ay + 3.6);
    ctx.lineTo(x - 3.6, ay);
    ctx.lineTo(x + 3.6, ay);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Smooth 8-beat top-down pixel-art walking animation (supports Wardrobe tracksuit recolouring!)
  drawRiderOnFoot(ctx, x, y, heading, stride, walking) {
    const px = Math.round(x);
    const py = Math.round(y);
    const walkSprite = this.styledWalk || this.t.riderWalk;

    if (walkSprite) {
      // 5-frame strip (Idle, Half-R, Full-R, Half-L, Full-L) played as a silky 8-beat symmetrical cycle
      const frameCount = Math.max(1, Math.round(walkSprite.width / 28));
      const cycle = frameCount >= 5 ? [0, 1, 2, 1, 0, 3, 4, 3] : [0, 1, 0, 2];
      const stepRate = frameCount >= 5 ? 0.28 : 0.16;
      const frame = walking ? cycle[Math.floor(stride * stepRate) % cycle.length] : 0;
      const cell = 28;
      const drawSize = 23;

      ctx.save();
      ctx.translate(px, py);

      // Soft ground contact shadow
      ctx.fillStyle = 'rgba(8, 12, 18, 0.46)';
      ctx.beginPath();
      ctx.ellipse(1.5, 2.5, 7.5, 8.8, heading, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(heading);
      ctx.drawImage(
        walkSprite,
        frame * cell,
        0,
        cell,
        cell,
        -drawSize / 2,
        -drawSize / 2,
        drawSize,
        drawSize
      );
      ctx.restore();
      return;
    }

    const phase = walking ? Math.sin(stride * 0.28) : 0;
    const step = phase * 3.8;
    const armSwing = -phase * 3.2;
    const torsoTwist = phase * 0.09;

    ctx.save();
    ctx.translate(px, py);

    ctx.fillStyle = 'rgba(10, 14, 20, 0.45)';
    ctx.beginPath();
    ctx.ellipse(1, 3, 8, 9, heading, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(heading + torsoTwist);

    if (walking) {
      ctx.fillStyle = '#0f131a';
      ctx.fillRect(Math.round(step) - 3, -6, 6, 4);
      ctx.fillStyle = '#3c434d';
      ctx.fillRect(Math.round(step) - 2, -5, 4, 2);
      ctx.fillStyle = '#d4dbe4';
      ctx.fillRect(Math.round(step) + 1, -5, 1, 2);

      ctx.fillStyle = '#0f131a';
      ctx.fillRect(Math.round(-step) - 3, 2, 6, 4);
      ctx.fillStyle = '#3c434d';
      ctx.fillRect(Math.round(-step) - 2, 3, 4, 2);
      ctx.fillStyle = '#d4dbe4';
      ctx.fillRect(Math.round(-step) + 1, 3, 1, 2);
    }

    const drawArm = (sideY, swingX) => {
      const ax = Math.round(swingX);
      ctx.fillStyle = '#0f131a';
      ctx.fillRect(ax - 3, sideY - 2, 7, 5);
      ctx.fillStyle = '#2353cf';
      ctx.fillRect(ax - 2, sideY - 1, 5, 3);
      ctx.fillStyle = '#477bf7';
      ctx.fillRect(ax - 1, sideY - 1, 3, 1);
      ctx.fillStyle = '#0f131a';
      ctx.fillRect(ax + 2, sideY - 1, 4, 3);
      ctx.fillStyle = '#2a303a';
      ctx.fillRect(ax + 3, sideY, 2, 1);
    };
    drawArm(-8, armSwing);
    drawArm(6, -armSwing);

    ctx.fillStyle = '#0f131a';
    ctx.fillRect(-6, -8, 12, 16);
    ctx.fillStyle = '#1b40a6';
    ctx.fillRect(-5, -7, 10, 14);
    ctx.fillStyle = '#2b61e8';
    ctx.fillRect(-4, -6, 8, 12);
    ctx.fillStyle = '#5386ff';
    ctx.fillRect(-2, -6, 4, 3);
    ctx.fillRect(-2, 3, 4, 3);
    ctx.fillStyle = '#162742';
    ctx.fillRect(-5, -4, 4, 8);

    ctx.fillStyle = '#0f131a';
    ctx.beginPath();
    ctx.arc(1, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e242e';
    ctx.beginPath();
    ctx.arc(1, 0, 4.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#333c4a';
    ctx.fillRect(-1, -2, 3, 3);
    ctx.fillStyle = '#d9a47c';
    ctx.fillRect(4, -2, 1.5, 4);

    ctx.restore();
  }

  // Dedicated 3/4 top-down RPG walking sprite for all 4 building interiors (silky 8-frame loop, zero jitter!)
  drawRiderIndoors(ctx, x, y, heading, stride, walking, scale = 1) {
    const sheet = this.styledIndoorWalk || this.t.riderIndoorWalk;
    if (!sheet) {
      this.drawRiderOnFoot(ctx, x, y, heading, stride, walking);
      return;
    }

    const px = Math.round(x);
    const py = Math.round(y);
    const cosA = Math.cos(heading);
    const sinA = Math.sin(heading);
    // Row 0 = Down, Row 1 = Up, Row 2 = Right, Row 3 = Left
    let row = 0;
    if (Math.abs(cosA) >= Math.abs(sinA)) {
      row = cosA >= 0 ? 2 : 3;
    } else {
      row = sinA >= 0 ? 0 : 1;
    }

    const frames = 8;
    const cell = 48;
    const frame = walking ? Math.floor(stride * 0.24) % frames : 0;
    // Scale cleanly per room zoom (1.0x One Plop/Lock-Up, 1.18x Cluck Off, 1.28x Leroy's House)
    const drawSize = Math.round(42 * scale);
    const footOffset = Math.round(37 * scale);

    ctx.save();
    // Grounded soft floor shadow right beneath trainers
    ctx.fillStyle = 'rgba(8, 10, 14, 0.44)';
    ctx.beginPath();
    ctx.ellipse(px, py + Math.round(3 * scale), 7.5 * scale, 3.4 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Anchor trainers cleanly at player floor coordinate (px, py)
    ctx.drawImage(
      sheet,
      frame * cell,
      row * cell,
      cell,
      cell,
      Math.round(px - drawSize / 2),
      Math.round(py - footOffset),
      drawSize,
      drawSize
    );
    ctx.restore();
  }

  drawAnimatedNPC(ctx, x, y, heading, stride, walking, style, scale = 1) {
    drawPerson(ctx, x, y, heading, stride, walking, style, scale);
  }

  drawAtmosphere(ctx, view, dt, bike) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const l of this.lights) {
      if (
        l.x + l.r < view.x - ctx.canvas.width / 2 - 20 ||
        l.x - l.r > view.x + ctx.canvas.width / 2 + 20 ||
        l.y + l.r < view.y - ctx.canvas.height / 2 - 20 ||
        l.y - l.r > view.y + ctx.canvas.height / 2 + 20
      ) {
        continue;
      }
      const g = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, l.r);
      g.addColorStop(0, `rgba(${l.color}, ${l.alpha})`);
      g.addColorStop(0.55, `rgba(${l.color}, ${(l.alpha * 0.35).toFixed(3)})`);
      g.addColorStop(1, `rgba(${l.color}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bike headlight cone on the wet London road
    ctx.save();
    ctx.translate(bike.x, bike.y);
    ctx.rotate(bike.angle);
    const beamLen = bike.boosting ? 78 : 58;
    const beam = ctx.createRadialGradient(8, 0, 2, 26, 0, beamLen);
    beam.addColorStop(0, 'rgba(255, 245, 205, 0.34)');
    beam.addColorStop(0.5, 'rgba(230, 240, 255, 0.12)');
    beam.addColorStop(1, 'rgba(230, 240, 255, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(6, -3);
    ctx.lineTo(beamLen, -24);
    ctx.lineTo(beamLen, 24);
    ctx.lineTo(6, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.restore();

    // Subtle slanted London rain streaks in screen space
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const cw = ctx.canvas.width;
    const ch = ctx.canvas.height;
    ctx.strokeStyle = 'rgba(186, 212, 238, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const r of this.rain) {
      r.x -= r.speed * 0.24 * dt;
      r.y += r.speed * dt;
      if (r.y > ch + 10) {
        r.y = -10;
        r.x = Math.random() * (cw + 40);
      }
      if (r.x < -10) r.x += cw + 20;
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x - r.len * 0.24, r.y + r.len);
    }
    ctx.stroke();

    const vig = ctx.createRadialGradient(cw / 2, ch / 2, ch * 0.35, cw / 2, ch / 2, cw * 0.72);
    vig.addColorStop(0, 'rgba(10, 15, 22, 0)');
    vig.addColorStop(1, 'rgba(10, 15, 22, 0.32)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, cw, ch);
    ctx.restore();
  }
}

// Unified high-craft top-down animated walking character renderer (Story NPCs & Strolling London Locals)
export function drawPerson(ctx, x, y, heading, stride, walking, style, speedScale = 1) {
  const px = Math.round(x);
  const py = Math.round(y);
  const phase = walking ? Math.sin(stride * 0.34) : 0;
  const step = phase * 3.6 * speedScale;
  const armSwing = -phase * 3.1 * speedScale;
  const torsoTwist = phase * 0.095;

  ctx.save();
  ctx.translate(px, py);

  // Soft ground contact shadow
  ctx.fillStyle = 'rgba(8, 12, 18, 0.46)';
  ctx.beginPath();
  ctx.ellipse(1.5, 2.5, 6.5, 8.2, heading, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(heading + torsoTwist);

  // 1. Stepping shoes / trainers / slippers (alternating stride!)
  if (walking) {
    // Left foot
    ctx.fillStyle = '#0e1218';
    ctx.fillRect(Math.round(step) - 3, -5, 6, 3.5);
    ctx.fillStyle = style.shoe || '#2a303a';
    ctx.fillRect(Math.round(step) - 2, -4.5, 4, 2.5);
    ctx.fillStyle = style.shoeTip || '#c8d0da';
    ctx.fillRect(Math.round(step) + 1, -4.5, 1.5, 2.5);

    // Right foot
    ctx.fillStyle = '#0e1218';
    ctx.fillRect(Math.round(-step) - 3, 1.5, 6, 3.5);
    ctx.fillStyle = style.shoe || '#2a303a';
    ctx.fillRect(Math.round(-step) - 2, 2, 4, 2.5);
    ctx.fillStyle = style.shoeTip || '#c8d0da';
    ctx.fillRect(Math.round(-step) + 1, 2, 1.5, 2.5);
  }

  // 2. Swinging arms & hands
  const drawArm = (sideY, swingX) => {
    const ax = Math.round(swingX);
    ctx.fillStyle = '#0e1218';
    ctx.fillRect(ax - 2.5, sideY - 1.5, 6, 4);
    ctx.fillStyle = style.sleeve || style.coatMid;
    ctx.fillRect(ax - 1.5, sideY - 0.8, 4.5, 2.6);
    ctx.fillStyle = style.sleeveHi || style.coatHi;
    ctx.fillRect(ax - 1, sideY - 0.8, 3, 1);
    // Hand
    ctx.fillStyle = '#0e1218';
    ctx.fillRect(ax + 2.2, sideY - 1, 3, 2.8);
    ctx.fillStyle = style.hand || '#d8a982';
    ctx.fillRect(ax + 2.6, sideY - 0.5, 2, 1.8);
  };
  drawArm(-6.5, armSwing);
  drawArm(5.2, -armSwing);

  // 3. Shaded coat / jacket / dressing-gown shoulders & torso
  ctx.fillStyle = '#0e1218';
  ctx.beginPath();
  ctx.roundRect(-5, -7, 10, 14, 3);
  ctx.fill();

  ctx.fillStyle = style.coatDark;
  ctx.beginPath();
  ctx.roundRect(-4.2, -6.2, 8.4, 12.4, 2.4);
  ctx.fill();

  ctx.fillStyle = style.coatMid;
  ctx.beginPath();
  ctx.roundRect(-3.4, -5.4, 6.8, 10.8, 2);
  ctx.fill();

  // Rain-lit shoulder highlights
  ctx.fillStyle = style.coatHi;
  ctx.fillRect(-1.5, -5.2, 3.2, 2.2);
  ctx.fillRect(-1.5, 3.0, 3.2, 2.2);

  // Collar / hood / scarf / robe lapel detail
  if (style.collar) {
    ctx.fillStyle = style.collar;
    ctx.fillRect(-4, -3.5, 3.2, 7);
    if (style.isRobe) {
      // Cream sash & plush shawl lapel peeking forward
      ctx.fillRect(1.5, -3.5, 2.5, 7);
    }
  }

  // 4. Shaded head & hair / beanie / cap
  ctx.fillStyle = '#0e1218';
  ctx.beginPath();
  ctx.arc(0.8, 0, 4.6, 0, Math.PI * 2);
  ctx.fill();

  if (style.hatRim) {
    ctx.fillStyle = style.hatRim;
    ctx.beginPath();
    ctx.arc(0.8, 0, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = style.hair;
  ctx.beginPath();
  ctx.arc(0.8, 0, style.hatRim ? 3.2 : 3.7, 0, Math.PI * 2);
  ctx.fill();

  // Hair / hat crown highlight
  ctx.fillStyle = style.hairHi || '#504238';
  ctx.beginPath();
  ctx.arc(-0.2, -1.1, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Optional baseball cap peak facing forward
  if (style.capPeak) {
    ctx.fillStyle = '#0e1218';
    ctx.fillRect(3.2, -2.6, 2.6, 5.2);
    ctx.fillStyle = style.hair;
    ctx.fillRect(3.2, -2.0, 2.0, 4.0);
  }

  ctx.restore();
}


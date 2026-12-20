#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const srcDir = path.join(rootDir, 'src');
const distDir = path.join(rootDir, 'dist');
const texturesDir = path.join(rootDir, 'game-source', 'textures');
const artDir = path.join(rootDir, 'game-source', 'art');

const writeAndroid = process.argv.includes('--android');

// Only embed the cohesive, high-craft pixel-art assets
const TEXTURE_FILES = [
  ...fs.readdirSync(texturesDir).filter(f=>/^bw.*[.]png$/.test(f)).sort(),
  'rider.png',
  'riderBike.png',
  'parkedBike.png',
  'riderWalk.png',
  'riderIndoorWalk.png',
  'riderSide.png',
  'cast.png',
  'front.png',
  'shopPub.png',
  'shopBooks.png',
  'shopPlop.png',
  'shopBarber.png',
  'shopLaunderette.png',
  'shopCafe.png',
  'houseSemi.png',
  'leroyHouse.png',
  'garageLockup.png',
  'flatsFacade.png',
  'shopSlopsburys.png',
  'flatsRoof.png',
  'petrolKiosk.png',
  'petrolCanopy.png',
  'fuelPump.png',
  'riverWall.png',
  'riverWater.png',
  'bridgeDeck.png',
  'kebabVan.png',
  'estateConcrete.png',
  'estatePath.png',
  'estateBollard.png',
  'swingSet.png',
  'forecourtConcrete.png',
  'carparkTarmac.png',
  'plopInterior.png',
  'bossmanInterior.png',
  'lockupInterior.png',
  'cluckOffInterior.png',
  'leroyInterior.png',
  'leroyStanding.png',
  'stationWall.png',
  'stationWallOpen.png',
  'glassCanopy.png',
  'corner.png',
  'side.png',
  'roof.png',
  'roofPitched.png',
  'roofTar.png',
  'wingSlate.png',
  'road.png',
  'slabs.png',
  'wetKerb.png',
  'wetSlab0.png',
  'wetSlab1.png',
  'wetSlab2.png',
  'wetSlab3.png',
  'parkGrass.png',
  'parkPath.png',
  'parkTree.png',
  'parkBench.png',
  'itemSlush.png',
  'itemCigs.png',
  'itemBeers.png',
  'itemMeal.png',
  'carCab.png',
  'carVanRed.png',
  'carVanWhite.png',
  'carHatchBlue.png',
  'carHatchGreen.png',
  'carSaloon.png',
  'carSuv.png',
  'carCompact.png',
  'policeCar.png',
  'policeVan.png',
  'wheelieBins.png',
];

function toDataUri(filePath, mime) {
  const buf = fs.readFileSync(filePath);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

function buildAssetMap() {
  const assets = {};
  for (const filename of TEXTURE_FILES) {
    const key = path.basename(filename, path.extname(filename));
    const full = path.join(texturesDir, filename);
    if (fs.existsSync(full)) {
      assets[key] = toDataUri(full, 'image/png');
    }
  }
  for (const name of ['workers', 'ashrafInterior', 'chickenInterior', 'salbo', 'strideCycles', 'white-suv', 'forecourt', 'leroyDesk']) assets[name] = toDataUri(path.join(artDir, name + '.webp'), 'image/webp');
  for (const name of ['places', 'missions']) assets[name] = toDataUri(path.join(artDir, name + '.png'), 'image/png');
  for (const file of fs.readdirSync(path.join(artDir,'nokoff'))) assets['nk'+file.slice(0,-5)] = toDataUri(path.join(artDir,'nokoff',file),'image/webp');
  assets.train = toDataUri(path.join(artDir, "train.webp"), "image/webp");
  assets.arrival = toDataUri(path.join(artDir, "arrival.mp3"), "audio/mpeg");
  const menuWebp = path.join(artDir, 'menu.webp');
  if (fs.existsSync(menuWebp)) {
    assets.menuBg = toDataUri(menuWebp, 'image/webp');
  }
  return assets;
}

// Concatenate modular ES files in dependency order into a single IIFE bundle
// so the output works 100% offline in Android WebView and standalone HTML files.
const JS_MODULES = [
  'src/engine/audio.js',
  'src/engine/input.js',
  'src/game/physics.js',
  'src/game/barrenwell.js',
  'src/game/city.js',
  'src/game/civilians.js',
  'src/game/world.js',
  'src/game/pursuit.js',
  'src/game/traffic.js',
  'src/game/police.js',
  'src/game/dialogue.js',
  'src/game/interior.js',
  'src/game/garage.js',
  'src/game/destinations.js',
  'src/game/cluckoff.js',
  'src/game/leroy.js',
  'src/game/minimap.js',
  'src/game/mission.js',
  'src/game/train.js',
  'src/game/salbo.js',
  'src/game/streets.js',
  'src/game/guide.js',
  'src/game/progress.js',
  'src/game/nokoff.js',
  'src/game/main.js',
];

function stripModuleSyntax(code) {
  return code
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^\s*export\s+(?=(?:async\s+)?(?:function|class|const|let|var)\b)/gm, '')
    .replace(/^\s*export\s*\{[^}]*\};?\s*$/gm, '');
}

function build() {
  const template = fs.readFileSync(path.join(srcDir, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(srcDir, 'styles.css'), 'utf8');
  const assets = buildAssetMap();

  const jsParts = JS_MODULES.map((relPath) => {
    const abs = path.join(rootDir, relPath);
    const raw = fs.readFileSync(abs, 'utf8');
    return `// === ${relPath} ===\n${stripModuleSyntax(raw)}`;
  });

  const bundledScript = `(() => {\n'use strict';\nconst EMBEDDED_ASSETS = ${JSON.stringify(assets)};\n\n${jsParts.join('\n\n')}\n})();`;

  const html = template
    .replace('/* __INLINE_CSS__ */', () => css)
    .replace('/* __INLINE_JS__ */', () => bundledScript);

  fs.mkdirSync(distDir, { recursive: true });
  const distOut = path.join(distDir, 'game.html');
  fs.writeFileSync(distOut, html, 'utf8');
  const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
  console.log(`Built ${path.relative(rootDir, distOut)} (${kb} KB)`);

  if (writeAndroid) {
    const androidOut = path.join(rootDir, 'app', 'src', 'main', 'assets', 'game.html');
    fs.writeFileSync(androidOut, html, 'utf8');
    console.log(`Synced ${path.relative(rootDir, androidOut)}`);
  }
}

build();

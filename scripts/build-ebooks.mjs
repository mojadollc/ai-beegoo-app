import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import {
  BRAND,
  BOOKS,
  CHAPTERS,
  FIVE_PARTS,
  TOOLKITS,
  VAULT_CATEGORIES,
  WORKFLOWS,
  TOTAL_PROMPTS,
} from './ebook-content.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const FONT_DIR = path.join(__dirname, 'fonts')
const TMP_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'hero-books-'))
const CHROME = process.env.CHROME_PATH || 'google-chrome'

const OUT_PRIVATE = path.join(ROOT, 'private', 'ebooks')
const OUT_BOOKS = path.join(ROOT, 'public', 'images', 'books')
const OUT_PREVIEW = path.join(ROOT, 'public', 'images', 'preview')
const OUT_DOWNLOADS = path.join(ROOT, 'public', 'downloads')
for (const dir of [OUT_PRIVATE, OUT_BOOKS, OUT_PREVIEW, OUT_DOWNLOADS]) {
  fs.mkdirSync(dir, { recursive: true })
}

const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')

const fontUrl = (name) => pathToFileURL(path.join(FONT_DIR, name)).href

const CSS = `
@font-face {
  font-family: 'Instrument Sans';
  src: url('${fontUrl('instrument-sans.woff2')}') format('woff2');
  font-weight: 400 700;
  font-style: normal;
  font-display: block;
}
@font-face {
  font-family: 'Instrument Sans';
  src: url('${fontUrl('instrument-sans-italic.woff2')}') format('woff2');
  font-weight: 400 700;
  font-style: italic;
  font-display: block;
}
@font-face {
  font-family: 'Instrument Serif';
  src: url('${fontUrl('instrument-serif.woff2')}') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: block;
}
@font-face {
  font-family: 'Instrument Serif';
  src: url('${fontUrl('instrument-serif-italic.woff2')}') format('woff2');
  font-weight: 400;
  font-style: italic;
  font-display: block;
}

@page { size: 210mm 297mm; margin: 0; }

:root {
  --paper: #F4F6F0;
  --ink: #10241D;
  --cobalt: #2447E0;
  --sage: #C4D8C5;
  --coral: #FF6B45;
  --white: #FBFCF8;
  --soft: #E6EDE4;
  --muted: #566960;
  --muted-dark: #AFC4B6;
  --line: #C9D7CC;
}

* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
html, body { margin: 0; padding: 0; background: var(--paper); }

.page {
  --u: calc(100cqw / 900);
  width: 210mm;
  height: 297mm;
  container-type: size;
  position: relative;
  overflow: hidden;
  background: var(--paper);
  color: var(--ink);
  font-family: 'Instrument Sans', sans-serif;
  font-size: calc(15.5 * var(--u));
  line-height: 1.5;
  page-break-after: always;
  break-after: page;
}
.page:last-child { page-break-after: auto; break-after: auto; }
.page.dark { background: var(--ink); color: var(--paper); }
.page.cobalt-bg { background: var(--cobalt); color: var(--paper); }
.page.sage-bg { background: var(--sage); color: var(--ink); }

@media screen {
  html.preview, html.preview body { width: 900px; height: 1273px; overflow: hidden; }
  html.preview .page { width: 900px !important; height: 1273px !important; page-break-after: auto; break-after: auto; }
  html.preview body { background: #DDE4DA; }
}

.serif { font-family: 'Instrument Serif', Georgia, serif; font-weight: 400; }
.italic { font-family: 'Instrument Serif', Georgia, serif; font-style: italic; font-weight: 400; }
.topbar {
  position: absolute;
  top: calc(42 * var(--u));
  left: calc(62 * var(--u));
  right: calc(62 * var(--u));
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: calc(20 * var(--u));
  font-size: calc(10.5 * var(--u));
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--muted);
  z-index: 6;
}
.dark .topbar, .cobalt-bg .topbar, .sage-bg .topbar { color: var(--ink); }
.dark .topbar, .cobalt-bg .topbar { color: var(--muted-dark); }
.page-foot {
  position: absolute;
  bottom: calc(36 * var(--u));
  left: calc(62 * var(--u));
  right: calc(62 * var(--u));
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  font-size: calc(10.5 * var(--u));
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--muted);
  z-index: 5;
}
.dark .page-foot, .cobalt-bg .page-foot { color: var(--muted-dark); }
.page-content {
  position: absolute;
  top: calc(108 * var(--u));
  left: calc(62 * var(--u));
  right: calc(62 * var(--u));
  bottom: calc(82 * var(--u));
  display: flex;
  flex-direction: column;
  z-index: 2;
}
.label {
  font-size: calc(11 * var(--u));
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-weight: 600;
  color: var(--cobalt);
}
.dark .label, .cobalt-bg .label { color: var(--sage); }
.page-title {
  font-family: 'Instrument Serif', Georgia, serif;
  font-weight: 400;
  font-size: calc(49 * var(--u));
  line-height: 0.98;
  letter-spacing: -0.015em;
  margin: calc(13 * var(--u)) 0 0;
  text-wrap: balance;
}
.lead {
  font-size: calc(16.3 * var(--u));
  line-height: 1.48;
  color: var(--muted);
  margin-top: calc(12 * var(--u));
  max-width: calc(690 * var(--u));
}
.body p { margin: 0 0 calc(12 * var(--u)); font-size: calc(15.3 * var(--u)); line-height: 1.6; }
.body p:last-child { margin-bottom: 0; }

.bars { display: flex; gap: calc(5 * var(--u)); width: calc(190 * var(--u)); height: calc(7 * var(--u)); flex: 0 0 auto; }
.bars i { display: block; height: 100%; border-radius: 99px; }
.bars i:nth-child(1) { flex: 1.1; background: var(--cobalt); }
.bars i:nth-child(2) { flex: 1.6; background: var(--ink); }
.bars i:nth-child(3) { flex: 1; background: var(--sage); }
.bars i:nth-child(4) { flex: 0.75; background: var(--coral); }
.bars i:nth-child(5) { flex: 1.25; background: var(--cobalt); }
.bars.on-dark i:nth-child(1) { background: var(--paper); }
.bars.on-dark i:nth-child(2) { background: var(--sage); }
.bars.on-dark i:nth-child(3) { background: var(--coral); }
.bars.on-dark i:nth-child(4) { background: var(--paper); opacity: 0.5; }
.bars.on-dark i:nth-child(5) { background: var(--paper); }

/* Covers */
.cover { padding: calc(58 * var(--u)) calc(64 * var(--u)); }
.cover .topbar { top: calc(58 * var(--u)); left: calc(64 * var(--u)); right: calc(64 * var(--u)); }
.cover-rule {
  position: absolute;
  inset: calc(27 * var(--u));
  border: calc(1 * var(--u)) solid rgba(244, 246, 240, 0.2);
  z-index: 0;
}
.cover-main { position: absolute; top: calc(174 * var(--u)); left: calc(64 * var(--u)); right: calc(64 * var(--u)); z-index: 2; }
.cover-title {
  font-family: 'Instrument Serif', Georgia, serif;
  font-weight: 400;
  font-size: calc(134 * var(--u));
  line-height: 0.86;
  letter-spacing: -0.025em;
  color: var(--paper);
  max-width: calc(690 * var(--u));
}
.cover-title em { font-style: italic; color: var(--sage); }
.cover-sub {
  margin-top: calc(32 * var(--u));
  font-size: calc(21 * var(--u));
  line-height: 1.34;
  color: var(--sage);
  max-width: calc(450 * var(--u));
}
.cover-quote {
  position: absolute;
  left: calc(64 * var(--u));
  bottom: calc(238 * var(--u));
  z-index: 2;
  font-family: 'Instrument Serif', Georgia, serif;
  font-style: italic;
  font-size: calc(31 * var(--u));
  line-height: 1.15;
  color: var(--sage);
  max-width: calc(430 * var(--u));
}
.cover-seal {
  position: absolute;
  top: calc(118 * var(--u));
  right: calc(62 * var(--u));
  width: calc(112 * var(--u));
  height: calc(112 * var(--u));
  border-radius: 50%;
  border: calc(1 * var(--u)) solid rgba(196, 216, 197, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-size: calc(9.5 * var(--u));
  letter-spacing: 0.13em;
  text-transform: uppercase;
  line-height: 1.3;
  color: var(--sage);
  transform: rotate(8deg);
  z-index: 3;
}
.cover-band {
  position: absolute;
  left: 0;
  right: 0;
  bottom: calc(112 * var(--u));
  background: var(--cobalt);
  color: var(--paper);
  padding: calc(27 * var(--u)) calc(64 * var(--u)) calc(31 * var(--u));
  z-index: 2;
}
.cover-band .k { font-size: calc(10.5 * var(--u)); letter-spacing: 0.15em; text-transform: uppercase; color: rgba(244, 246, 240, 0.74); }
.cover-parts {
  margin-top: calc(12 * var(--u));
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: calc(7 * var(--u)) calc(13 * var(--u));
  font-size: calc(25 * var(--u));
  line-height: 1.2;
  font-weight: 500;
  letter-spacing: -0.01em;
}
.cover-parts b { font-weight: 400; color: var(--sage); }
.cover-bottom {
  position: absolute;
  bottom: calc(56 * var(--u));
  left: calc(64 * var(--u));
  right: calc(64 * var(--u));
  display: flex;
  justify-content: space-between;
  gap: calc(20 * var(--u));
  font-size: calc(10.5 * var(--u));
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--sage);
  z-index: 2;
}
.cover-cobalt .cover-title { font-size: calc(122 * var(--u)); }
.cover-cobalt .cover-sub { color: var(--paper); opacity: 0.86; }
.cover-cobalt .cover-band { background: var(--ink); }
.cover-cobalt .cover-bottom { color: var(--paper); opacity: 0.82; }
.cover-cobalt .cover-seal { color: var(--paper); border-color: rgba(244, 246, 240, 0.55); }
.cover-cobalt .cover-rule { border-color: rgba(244, 246, 240, 0.28); }
.cover-cobalt .cover-band .k { color: var(--sage); }
.cover-sage .cover-title { color: var(--ink); font-size: calc(122 * var(--u)); }
.cover-sage .cover-title em { color: var(--cobalt); }
.cover-sage .cover-sub { color: var(--ink); }
.cover-sage .cover-band { background: var(--ink); color: var(--paper); }
.cover-sage .cover-band .k { color: var(--sage); }
.cover-sage .cover-bottom { color: var(--ink); }
.cover-sage .cover-seal { color: var(--paper); background: var(--cobalt); border-color: var(--cobalt); }
.cover-sage .cover-rule { border-color: rgba(16, 36, 29, 0.2); }
.cover-stats { display: flex; gap: calc(44 * var(--u)); align-items: flex-end; }
.cover-stat .n { font-family: 'Instrument Serif', Georgia, serif; font-size: calc(54 * var(--u)); line-height: 0.9; color: var(--paper); }
.cover-stat .t { margin-top: calc(5 * var(--u)); font-size: calc(10.5 * var(--u)); letter-spacing: 0.13em; text-transform: uppercase; color: var(--sage); }

/* Title page */
.title-page { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: calc(80 * var(--u)); }
.title-page .bars { width: calc(160 * var(--u)); margin-bottom: calc(22 * var(--u)); }
.title-page .brandline { font-size: calc(11 * var(--u)); letter-spacing: 0.18em; text-transform: uppercase; color: var(--muted); }
.title-page h1 { font-family: 'Instrument Serif', Georgia, serif; font-weight: 400; font-size: calc(72 * var(--u)); line-height: 0.94; letter-spacing: -0.02em; margin: calc(34 * var(--u)) 0 calc(18 * var(--u)); }
.title-page .subtitle { font-family: 'Instrument Serif', Georgia, serif; font-style: italic; font-size: calc(25 * var(--u)); color: var(--muted); max-width: calc(500 * var(--u)); line-height: 1.25; }
.title-page .edition { margin-top: calc(34 * var(--u)); font-size: calc(11 * var(--u)); letter-spacing: 0.16em; text-transform: uppercase; color: var(--cobalt); }
.title-meta { position: absolute; bottom: calc(62 * var(--u)); left: calc(80 * var(--u)); right: calc(80 * var(--u)); text-align: center; font-size: calc(10.5 * var(--u)); letter-spacing: 0.13em; text-transform: uppercase; color: var(--muted); line-height: 2; }

/* Editorial copy pages */
.welcome .label, .howto .label { margin-bottom: 0; }
.welcome h1 { font-family: 'Instrument Serif', Georgia, serif; font-weight: 400; font-size: calc(52 * var(--u)); line-height: 0.98; letter-spacing: -0.015em; margin: calc(18 * var(--u)) 0 calc(26 * var(--u)); max-width: calc(720 * var(--u)); text-wrap: balance; }
.welcome p { font-size: calc(17 * var(--u)); line-height: 1.6; max-width: calc(650 * var(--u)); margin: 0 0 calc(15 * var(--u)); }
.signature { margin-top: calc(16 * var(--u)); font-family: 'Instrument Serif', Georgia, serif; font-style: italic; font-size: calc(32 * var(--u)); color: var(--cobalt); }
.welcome .bars { margin-top: auto; }

.howto h1, .toolkit h1, .closing h1 { font-family: 'Instrument Serif', Georgia, serif; font-weight: 400; font-size: calc(50 * var(--u)); line-height: 0.98; letter-spacing: -0.015em; margin: calc(13 * var(--u)) 0 calc(10 * var(--u)); text-wrap: balance; }
.how-list { margin-top: calc(20 * var(--u)); }
.how-row { display: grid; grid-template-columns: calc(84 * var(--u)) 1fr; gap: calc(20 * var(--u)); padding: calc(20 * var(--u)) 0; border-top: calc(1 * var(--u)) solid var(--line); }
.how-row .n { font-family: 'Instrument Serif', Georgia, serif; font-style: italic; font-size: calc(46 * var(--u)); line-height: 0.9; color: var(--cobalt); }
.how-row h3 { font-family: 'Instrument Serif', Georgia, serif; font-weight: 400; font-size: calc(27 * var(--u)); line-height: 1.05; margin: 0 0 calc(6 * var(--u)); }
.how-row p { margin: 0; font-size: calc(15 * var(--u)); line-height: 1.52; color: var(--muted); max-width: calc(570 * var(--u)); }
.how-foot { margin-top: auto; background: var(--ink); color: var(--paper); border-radius: calc(14 * var(--u)); padding: calc(21 * var(--u)) calc(26 * var(--u)); display: flex; align-items: center; justify-content: space-between; gap: calc(20 * var(--u)); }
.how-foot .q { font-family: 'Instrument Serif', Georgia, serif; font-style: italic; font-size: calc(24 * var(--u)); line-height: 1.16; }

/* Contents */
.toc-list { margin-top: calc(20 * var(--u)); }
.toc-row { display: grid; grid-template-columns: calc(54 * var(--u)) 1fr calc(44 * var(--u)); gap: calc(16 * var(--u)); align-items: start; padding: calc(13 * var(--u)) 0; border-top: calc(1 * var(--u)) solid var(--line); }
.toc-num { font-family: 'Instrument Serif', Georgia, serif; font-style: italic; font-size: calc(25 * var(--u)); line-height: 1.05; color: var(--cobalt); }
.toc-title { font-family: 'Instrument Serif', Georgia, serif; font-size: calc(26 * var(--u)); line-height: 1.04; letter-spacing: -0.005em; }
.toc-desc { font-size: calc(12.8 * var(--u)); line-height: 1.44; color: var(--muted); margin-top: calc(4 * var(--u)); max-width: calc(560 * var(--u)); }
.toc-page { font-family: 'Instrument Serif', Georgia, serif; font-size: calc(23 * var(--u)); line-height: 1.1; text-align: right; }
.toc-subhead { margin-top: calc(16 * var(--u)); display: flex; justify-content: space-between; align-items: baseline; padding-bottom: calc(7 * var(--u)); }
.toc-subhead .label { color: var(--muted); }
.toc-compact-row { display: grid; grid-template-columns: 1fr auto; gap: calc(16 * var(--u)); align-items: baseline; padding: calc(7 * var(--u)) 0; border-top: calc(1 * var(--u)) solid var(--line); font-size: calc(14 * var(--u)); line-height: 1.38; }
.toc-compact-row span:last-child { font-family: 'Instrument Serif', Georgia, serif; font-size: calc(19 * var(--u)); }
.toc-note { margin-top: auto; background: var(--soft); border-radius: calc(14 * var(--u)); padding: calc(18 * var(--u)) calc(22 * var(--u)); font-size: calc(14.2 * var(--u)); line-height: 1.48; color: var(--muted); }
.toc-note strong { color: var(--ink); font-weight: 600; }

/* Chapter opener */
.opener { padding: calc(112 * var(--u)) calc(64 * var(--u)) calc(84 * var(--u)); }
.opener .ghost-number { position: absolute; right: calc(10 * var(--u)); bottom: calc(112 * var(--u)); font-family: 'Instrument Serif', Georgia, serif; font-size: calc(420 * var(--u)); line-height: 0.8; color: transparent; -webkit-text-stroke: calc(1 * var(--u)) rgba(196, 216, 197, 0.24); letter-spacing: -0.04em; z-index: 0; }
.opener-main { position: relative; z-index: 2; max-width: calc(700 * var(--u)); }
.opener-kicker { display: flex; align-items: center; gap: calc(11 * var(--u)); }
.opener-kicker i { display: block; width: calc(8 * var(--u)); height: calc(8 * var(--u)); border-radius: 50%; background: var(--coral); }
.opener-title { font-family: 'Instrument Serif', Georgia, serif; font-weight: 400; font-size: calc(81 * var(--u)); line-height: 0.92; letter-spacing: -0.025em; margin: calc(20 * var(--u)) 0 calc(25 * var(--u)); color: var(--paper); text-wrap: balance; max-width: calc(720 * var(--u)); }
.opener-intro { font-size: calc(18 * var(--u)); line-height: 1.52; color: var(--sage); max-width: calc(620 * var(--u)); }
.opener-thesis { position: absolute; left: calc(64 * var(--u)); right: calc(64 * var(--u)); bottom: calc(124 * var(--u)); z-index: 2; border-top: calc(1 * var(--u)) solid rgba(196, 216, 197, 0.32); padding-top: calc(20 * var(--u)); display: grid; grid-template-columns: calc(106 * var(--u)) 1fr; gap: calc(20 * var(--u)); align-items: start; }
.opener-thesis .k { color: var(--sage); font-size: calc(10.5 * var(--u)); letter-spacing: 0.15em; text-transform: uppercase; padding-top: calc(6 * var(--u)); }
.opener-thesis .q { font-family: 'Instrument Serif', Georgia, serif; font-style: italic; font-size: calc(29 * var(--u)); line-height: 1.18; color: var(--paper); }
.opener .bars { position: absolute; left: calc(64 * var(--u)); bottom: calc(64 * var(--u)); z-index: 2; }

/* Essay */
.big-title { font-family: 'Instrument Serif', Georgia, serif; font-size: calc(45 * var(--u)); line-height: 1.02; letter-spacing: -0.015em; margin: calc(13 * var(--u)) 0 calc(22 * var(--u)); max-width: calc(740 * var(--u)); text-wrap: balance; }
.field-notes { margin-top: auto; background: var(--soft); border-radius: calc(14 * var(--u)); padding: calc(20 * var(--u)) calc(25 * var(--u)) calc(14 * var(--u)); }
.field-notes-head { display: flex; justify-content: space-between; align-items: center; gap: calc(16 * var(--u)); margin-bottom: calc(8 * var(--u)); }
.note-row { display: grid; grid-template-columns: calc(24 * var(--u)) 1fr; gap: calc(10 * var(--u)); padding: calc(9 * var(--u)) 0; border-top: calc(1 * var(--u)) solid rgba(16, 36, 29, 0.1); font-size: calc(14.1 * var(--u)); line-height: 1.45; }
.note-row span:first-child { color: var(--cobalt); font-weight: 600; }

/* Framework */
.steps { margin-top: calc(21 * var(--u)); }
.page-content > .steps { flex: 1; display: flex; flex-direction: column; margin-bottom: calc(14 * var(--u)); }
.page-content > .steps .step-row { flex: 1; align-items: center; padding: calc(10 * var(--u)) 0; }
.step-row { display: grid; grid-template-columns: calc(128 * var(--u)) 1fr; gap: calc(16 * var(--u)); padding: calc(15 * var(--u)) 0; border-top: calc(1 * var(--u)) solid var(--line); }
.step-label { color: var(--cobalt); font-size: calc(10.8 * var(--u)); font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; padding-top: calc(5 * var(--u)); }
.step-title { font-family: 'Instrument Serif', Georgia, serif; font-size: calc(24 * var(--u)); line-height: 1.06; }
.step-copy { font-size: calc(14.1 * var(--u)); line-height: 1.48; color: var(--muted); margin-top: calc(4 * var(--u)); max-width: calc(590 * var(--u)); }
.takeaway { margin-top: auto; background: var(--ink); color: var(--paper); border-radius: calc(14 * var(--u)); padding: calc(20 * var(--u)) calc(26 * var(--u)); display: flex; gap: calc(18 * var(--u)); align-items: flex-start; }
.takeaway .k { color: var(--sage); flex: 0 0 auto; padding-top: calc(6 * var(--u)); }
.takeaway .q { font-family: 'Instrument Serif', Georgia, serif; font-style: italic; font-size: calc(23 * var(--u)); line-height: 1.22; }

/* Compare */
.compare-grid { display: grid; grid-template-columns: 1fr 1fr; gap: calc(16 * var(--u)); margin-top: calc(22 * var(--u)); flex: 1; min-height: calc(330 * var(--u)); }
.compare-card { border-radius: calc(14 * var(--u)); padding: calc(28 * var(--u)); display: flex; flex-direction: column; justify-content: flex-start; }
.compare-result { margin-top: auto; padding-top: calc(16 * var(--u)); border-top: calc(1 * var(--u)) solid var(--line); font-size: calc(14.2 * var(--u)); line-height: 1.45; color: var(--muted); }
.compare-result strong { display: block; font-size: calc(10.5 * var(--u)); letter-spacing: 0.13em; text-transform: uppercase; font-weight: 600; color: var(--ink); margin-bottom: calc(5 * var(--u)); }
.compare-card.hero .compare-result { border-top-color: rgba(196, 216, 197, 0.28); color: var(--sage); }
.compare-card.hero .compare-result strong { color: var(--paper); }
.compare-card.beginner { background: var(--white); border: calc(1 * var(--u)) solid var(--line); }
.compare-card.hero { background: var(--ink); color: var(--paper); }
.compare-tag { display: flex; align-items: center; gap: calc(8 * var(--u)); font-size: calc(10.5 * var(--u)); letter-spacing: 0.14em; text-transform: uppercase; font-weight: 600; margin-bottom: calc(14 * var(--u)); }
.compare-tag i { width: calc(8 * var(--u)); height: calc(8 * var(--u)); border-radius: 50%; background: var(--muted); }
.compare-card.hero .compare-tag { color: var(--sage); }
.compare-card.hero .compare-tag i { background: var(--coral); }
.compare-label { font-family: 'Instrument Serif', Georgia, serif; font-size: calc(25 * var(--u)); line-height: 1.08; margin-bottom: calc(11 * var(--u)); }
.compare-prompt { font-size: calc(15.4 * var(--u)); line-height: 1.52; }
.compare-card.beginner .compare-prompt { color: var(--ink); }
.compare-card.hero .compare-prompt { color: var(--paper); }
.compare-why { margin-top: calc(16 * var(--u)); background: var(--soft); border-radius: calc(14 * var(--u)); padding: calc(19 * var(--u)) calc(24 * var(--u)); display: grid; grid-template-columns: calc(152 * var(--u)) 1fr; gap: calc(20 * var(--u)); align-items: start; }
.why-list { display: flex; flex-direction: column; gap: calc(7 * var(--u)); }
.why-item { display: grid; grid-template-columns: calc(16 * var(--u)) 1fr; gap: calc(8 * var(--u)); font-size: calc(14.1 * var(--u)); line-height: 1.46; }
.why-item i { width: calc(7 * var(--u)); height: calc(7 * var(--u)); background: var(--coral); border-radius: 50%; margin-top: calc(8 * var(--u)); }

/* Prompt lab */
.lab-list { margin-top: calc(19 * var(--u)); flex: 1; min-height: 0; display: flex; flex-direction: column; gap: calc(12 * var(--u)); }
.lab-card { flex: 1; display: grid; grid-template-columns: calc(48 * var(--u)) 1fr; gap: calc(16 * var(--u)); align-items: center; background: var(--white); border: calc(1 * var(--u)) solid var(--line); border-radius: calc(14 * var(--u)); padding: calc(17 * var(--u)) calc(24 * var(--u)); }
.lab-num { font-family: 'Instrument Serif', Georgia, serif; font-style: italic; font-size: calc(26 * var(--u)); line-height: 1; color: var(--cobalt); }
.lab-head { display: flex; justify-content: space-between; gap: calc(12 * var(--u)); align-items: baseline; }
.lab-name { font-size: calc(16.8 * var(--u)); font-weight: 600; letter-spacing: -0.005em; }
.lab-copy { font-size: calc(9.8 * var(--u)); color: var(--muted); letter-spacing: 0.12em; text-transform: uppercase; flex: 0 0 auto; }
.lab-prompt { font-size: calc(14.4 * var(--u)); line-height: 1.5; margin-top: calc(5 * var(--u)); }

/* Practice */
.check-list { margin-top: calc(20 * var(--u)); background: var(--white); border: calc(1 * var(--u)) solid var(--line); border-radius: calc(14 * var(--u)); padding: calc(4 * var(--u)) calc(24 * var(--u)); }
.check-row { display: grid; grid-template-columns: calc(24 * var(--u)) 1fr; gap: calc(12 * var(--u)); align-items: start; padding: calc(12 * var(--u)) 0; border-bottom: calc(1 * var(--u)) solid var(--line); font-size: calc(15 * var(--u)); line-height: 1.44; }
.check-row:last-child { border-bottom: 0; }
.check-box { width: calc(16 * var(--u)); height: calc(16 * var(--u)); border: calc(1.5 * var(--u)) solid var(--cobalt); border-radius: calc(4 * var(--u)); margin-top: calc(3 * var(--u)); }
.stretch { margin-top: calc(14 * var(--u)); background: var(--soft); border-radius: calc(14 * var(--u)); padding: calc(17 * var(--u)) calc(22 * var(--u)); font-size: calc(14.4 * var(--u)); line-height: 1.48; display: grid; grid-template-columns: calc(84 * var(--u)) 1fr; gap: calc(14 * var(--u)); }
.remember { margin-top: auto; display: flex; align-items: baseline; gap: calc(14 * var(--u)); }
.remember .k { color: var(--cobalt); }
.remember .q { font-family: 'Instrument Serif', Georgia, serif; font-style: italic; font-size: calc(36 * var(--u)); line-height: 1; }

/* Toolkits */
.template-box { background: var(--ink); color: var(--paper); border-radius: calc(14 * var(--u)); padding: calc(22 * var(--u)) calc(26 * var(--u)); margin-top: calc(18 * var(--u)); }
.template-box .label { color: var(--sage); }
.template-box pre { margin: calc(10 * var(--u)) 0 0; font-family: 'Instrument Sans', sans-serif; font-size: calc(16.5 * var(--u)); line-height: 1.55; white-space: pre-wrap; letter-spacing: 0; }
.combo-table { margin-top: calc(16 * var(--u)); border-top: calc(1 * var(--u)) solid var(--line); }
.combo-row { display: grid; grid-template-columns: calc(190 * var(--u)) 1fr; gap: calc(18 * var(--u)); padding: calc(11 * var(--u)) 0; border-bottom: calc(1 * var(--u)) solid var(--line); font-size: calc(14.6 * var(--u)); line-height: 1.42; align-items: baseline; }
.combo-row strong { font-weight: 600; }
.combo-row span { color: var(--muted); }
.toolkit-tip { margin-top: auto; background: var(--soft); border-radius: calc(14 * var(--u)); padding: calc(17 * var(--u)) calc(22 * var(--u)); font-size: calc(15 * var(--u)); line-height: 1.45; display: flex; gap: calc(14 * var(--u)); align-items: baseline; }
.loop-step { display: grid; grid-template-columns: calc(52 * var(--u)) 1fr; gap: calc(16 * var(--u)); padding: calc(14 * var(--u)) 0; border-top: calc(1 * var(--u)) solid var(--line); }
.loop-step .n { font-family: 'Instrument Serif', Georgia, serif; font-style: italic; font-size: calc(30 * var(--u)); line-height: 1; color: var(--cobalt); }
.loop-head { display: flex; align-items: baseline; gap: calc(12 * var(--u)); }
.loop-name { font-family: 'Instrument Serif', Georgia, serif; font-size: calc(26 * var(--u)); line-height: 1.05; }
.loop-line { font-size: calc(14.2 * var(--u)); color: var(--muted); line-height: 1.42; margin-top: calc(3 * var(--u)); }
.loop-prompt { margin-top: calc(6 * var(--u)); background: var(--white); border: calc(1 * var(--u)) solid var(--line); border-radius: calc(9 * var(--u)); padding: calc(8 * var(--u)) calc(12 * var(--u)); font-size: calc(12.6 * var(--u)); line-height: 1.4; }
.plan-grid { display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr; gap: calc(13 * var(--u)); margin-top: calc(18 * var(--u)); flex: 1; min-height: 0; }
.week-card { background: var(--white); border: calc(1 * var(--u)) solid var(--line); border-radius: calc(14 * var(--u)); padding: calc(19 * var(--u)) calc(22 * var(--u)); display: flex; flex-direction: column; min-height: calc(350 * var(--u)); }
.week-card .wk { display: flex; justify-content: space-between; align-items: center; gap: calc(10 * var(--u)); }
.week-card h3 { font-family: 'Instrument Serif', Georgia, serif; font-weight: 400; font-size: calc(29 * var(--u)); line-height: 1; margin: calc(10 * var(--u)) 0 calc(4 * var(--u)); }
.week-focus { font-size: calc(13.2 * var(--u)); line-height: 1.4; color: var(--muted); margin-bottom: calc(9 * var(--u)); }
.week-days { margin: 0; padding: 0; list-style: none; border-top: calc(1 * var(--u)) solid var(--line); padding-top: calc(8 * var(--u)); display: flex; flex-direction: column; gap: calc(5 * var(--u)); }
.week-days li { display: grid; grid-template-columns: calc(18 * var(--u)) 1fr; gap: calc(7 * var(--u)); font-size: calc(12.2 * var(--u)); line-height: 1.36; }
.week-days li span:first-child { color: var(--cobalt); font-weight: 600; }
.ship-grid { display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr; gap: calc(12 * var(--u)); margin-top: calc(20 * var(--u)); flex: 1; min-height: 0; }
.ship-item { background: var(--white); border: calc(1 * var(--u)) solid var(--line); border-radius: calc(12 * var(--u)); padding: calc(15 * var(--u)) calc(19 * var(--u)); align-items: center; display: grid; grid-template-columns: calc(34 * var(--u)) 1fr; gap: calc(10 * var(--u)); font-size: calc(14 * var(--u)); line-height: 1.45; align-items: start; }
.ship-item .n { font-family: 'Instrument Serif', Georgia, serif; font-style: italic; font-size: calc(24 * var(--u)); line-height: 1; color: var(--coral); }
.ship-note { margin-top: auto; font-family: 'Instrument Serif', Georgia, serif; font-style: italic; font-size: calc(23 * var(--u)); line-height: 1.22; color: var(--muted); }

/* Vault */
.vault-head { display: flex; justify-content: space-between; align-items: flex-end; gap: calc(20 * var(--u)); border-bottom: calc(1 * var(--u)) solid var(--line); padding-bottom: calc(16 * var(--u)); }
.vault-head h1 { font-family: 'Instrument Serif', Georgia, serif; font-weight: 400; font-size: calc(42 * var(--u)); line-height: 0.98; letter-spacing: -0.015em; margin: calc(11 * var(--u)) 0 0; }
.vault-head .blurb { font-size: calc(13.8 * var(--u)); color: var(--muted); line-height: 1.4; margin-top: calc(7 * var(--u)); max-width: calc(560 * var(--u)); }
.vault-count { text-align: right; flex: 0 0 auto; padding-bottom: calc(3 * var(--u)); }
.vault-count .n { font-family: 'Instrument Serif', Georgia, serif; font-style: italic; font-size: calc(24 * var(--u)); color: var(--cobalt); line-height: 1; }
.vault-count .t { font-size: calc(9.5 * var(--u)); letter-spacing: 0.13em; text-transform: uppercase; color: var(--muted); margin-top: calc(4 * var(--u)); }
.vault-list { margin-top: calc(15 * var(--u)); flex: 1; min-height: 0; display: flex; flex-direction: column; gap: calc(10 * var(--u)); }
.vault-prompt { flex: 1; background: var(--white); border: calc(1 * var(--u)) solid var(--line); border-radius: calc(12 * var(--u)); padding: calc(13 * var(--u)) calc(21 * var(--u)); display: grid; grid-template-columns: calc(36 * var(--u)) 1fr; gap: calc(11 * var(--u)); align-items: center; }
.vault-prompt .n { font-family: 'Instrument Serif', Georgia, serif; font-style: italic; font-size: calc(23 * var(--u)); line-height: 1.05; color: var(--cobalt); }
.vault-prompt h3 { font-size: calc(17 * var(--u)); line-height: 1.2; font-weight: 600; margin: 0 0 calc(3 * var(--u)); }
.vault-prompt p { font-size: calc(14 * var(--u)); line-height: 1.48; margin: 0; color: var(--ink); }

/* Workflow deck */
.workflow-title { font-family: 'Instrument Serif', Georgia, serif; font-weight: 400; font-size: calc(46 * var(--u)); line-height: 0.98; letter-spacing: -0.015em; margin: calc(11 * var(--u)) 0 0; max-width: calc(720 * var(--u)); text-wrap: balance; }
.workflow-when { margin-top: calc(12 * var(--u)); font-size: calc(17.5 * var(--u)); line-height: 1.4; color: var(--muted); max-width: calc(650 * var(--u)); }
.workflow-grid { display: grid; grid-template-columns: 0.88fr 1.12fr; gap: calc(20 * var(--u)); margin-top: calc(20 * var(--u)); flex: 1; min-height: 0; }
.chain-wrap { display: flex; flex-direction: column; min-height: 0; }
.chain-wrap .chain-step { flex: 1; align-items: center; padding: calc(10 * var(--u)) 0; }
.chain-step { display: grid; grid-template-columns: calc(34 * var(--u)) 1fr; gap: calc(9 * var(--u)); padding: calc(14 * var(--u)) 0; border-top: calc(1 * var(--u)) solid var(--line); font-size: calc(15.4 * var(--u)); line-height: 1.44; }
.chain-step .n { font-family: 'Instrument Serif', Georgia, serif; font-style: italic; font-size: calc(25 * var(--u)); line-height: 1; color: var(--cobalt); }
.starter { background: var(--ink); color: var(--paper); border-radius: calc(14 * var(--u)); padding: calc(32 * var(--u)) calc(30 * var(--u)); display: flex; flex-direction: column; justify-content: flex-start; }
.starter .label { color: var(--sage); }
.starter p { font-size: calc(17.4 * var(--u)); line-height: 1.6; margin: calc(16 * var(--u)) 0 0; }
.starter-foot { margin-top: auto; display: flex; align-items: center; justify-content: space-between; gap: calc(12 * var(--u)); padding-top: calc(18 * var(--u)); border-top: calc(1 * var(--u)) solid rgba(196, 216, 197, 0.28); font-size: calc(10 * var(--u)); letter-spacing: 0.13em; text-transform: uppercase; color: var(--sage); white-space: nowrap; }
.starter-foot .bars { width: calc(112 * var(--u)); }
.hero-move { margin-top: auto; background: var(--sage); border-radius: calc(14 * var(--u)); padding: calc(17 * var(--u)) calc(22 * var(--u)); display: grid; grid-template-columns: calc(96 * var(--u)) 1fr; gap: calc(15 * var(--u)); align-items: start; font-size: calc(15 * var(--u)); line-height: 1.45; }
.hero-move .k { color: var(--ink); padding-top: calc(3 * var(--u)); }
.stat-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: calc(14 * var(--u)); margin-top: calc(24 * var(--u)); }
.stat-card { background: var(--white); border: calc(1 * var(--u)) solid var(--line); border-radius: calc(14 * var(--u)); padding: calc(20 * var(--u)); }
.stat-card .n { font-family: 'Instrument Serif', Georgia, serif; font-size: calc(48 * var(--u)); line-height: 0.9; color: var(--cobalt); }
.stat-card .t { margin-top: calc(8 * var(--u)); font-size: calc(11 * var(--u)); letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); line-height: 1.4; }

/* Closing pages */
.closing-center { display: flex; flex-direction: column; justify-content: center; height: 100%; padding-bottom: calc(40 * var(--u)); }
.closing-center h1 { font-size: calc(76 * var(--u)); line-height: 0.93; margin: calc(24 * var(--u)) 0 calc(24 * var(--u)); max-width: calc(720 * var(--u)); }
.closing-center h1 em { font-style: italic; color: var(--sage); }
.closing-center p { font-size: calc(18 * var(--u)); line-height: 1.52; color: var(--sage); max-width: calc(570 * var(--u)); margin: 0; }
.closing-center .bars { margin-top: calc(32 * var(--u)); }
.closing-list { margin-top: calc(20 * var(--u)); }
.closing-row { display: grid; grid-template-columns: calc(42 * var(--u)) 1fr; gap: calc(14 * var(--u)); padding: calc(13 * var(--u)) 0; border-top: calc(1 * var(--u)) solid var(--line); }
.closing-row .n { font-family: 'Instrument Serif', Georgia, serif; font-style: italic; font-size: calc(25 * var(--u)); line-height: 1.05; color: var(--cobalt); }
.closing-row h3 { font-family: 'Instrument Serif', Georgia, serif; font-weight: 400; font-size: calc(25 * var(--u)); line-height: 1.06; margin: 0 0 calc(4 * var(--u)); }
.closing-row p { margin: 0; font-size: calc(14.4 * var(--u)); line-height: 1.48; color: var(--muted); max-width: calc(590 * var(--u)); }
.closing-sign { margin-top: auto; display: flex; justify-content: space-between; align-items: flex-end; gap: calc(20 * var(--u)); }
.closing-sign .brand { font-family: 'Instrument Serif', Georgia, serif; font-style: italic; font-size: calc(34 * var(--u)); color: var(--cobalt); }
.closing-sign .site { font-size: calc(11 * var(--u)); letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); }
.back-cover { display: flex; flex-direction: column; align-items: flex-start; justify-content: center; padding: calc(80 * var(--u)); }
.back-cover .big { font-family: 'Instrument Serif', Georgia, serif; font-weight: 400; font-size: calc(76 * var(--u)); line-height: 0.94; letter-spacing: -0.02em; max-width: calc(680 * var(--u)); }
.back-cover .big em { font-style: italic; color: var(--sage); }
.back-cover p { font-size: calc(18 * var(--u)); line-height: 1.52; color: var(--sage); max-width: calc(520 * var(--u)); margin-top: calc(24 * var(--u)); }
`

const bars = (dark = false) =>
  `<div class="bars${dark ? ' on-dark' : ''}"><i></i><i></i><i></i><i></i><i></i></div>`

const foot = (left, page) => `<div class="page-foot"><span>${esc(left)}</span><span>${String(page).padStart(2, '0')}</span></div>`

const topbar = (left, right) => `<div class="topbar"><span>${esc(left)}</span><span>${esc(right)}</span></div>`

const doc = (body, { preview = false } = {}) =>
  `<!doctype html><html${preview ? ' class="preview"' : ''}><head><meta charset="utf-8"><style>${CSS}</style></head><body>${body}</body></html>`

function coverPages(book, pageNo) {
  if (book === 'playbook') {
    return `<section class="page cover dark">
      <div class="cover-rule"></div>
      ${topbar('Beegoo AI', 'Field Notes · 01')}
      <div class="cover-seal">Beginner<br>→<br>Hero</div>
      <div class="cover-main">
        <div class="cover-title">The AI<br><em>Hero</em><br>Playbook</div>
        <div class="cover-sub">From first prompt to<br>finished work.</div>
      </div>
      <div class="cover-quote">“Clarity is the shortcut.”</div>
      <div class="cover-band">
        <div class="k">The five-part prompt</div>
        <div class="cover-parts"><span>Role</span><b>→</b><span>Context</span><b>→</b><span>Task</span><b>→</b><span>Format</span><b>→</b><span>Guardrails</span></div>
      </div>
      <div class="cover-bottom"><span>8 chapters · 32 prompt labs</span><span>${BRAND.year}</span></div>
    </section>`
  }
  if (book === 'vault') {
    return `<section class="page cover cobalt-bg cover-cobalt">
      <div class="cover-rule"></div>
      ${topbar('Beegoo AI', 'Field Notes · 02')}
      <div class="cover-seal">Keep<br>this<br>open</div>
      <div class="cover-main">
        <div class="cover-title">The<br><em>Prompt</em><br>Vault</div>
        <div class="cover-sub">120 ready-to-use prompts<br>for real work.</div>
      </div>
      <div class="cover-band">
        <div class="k">12 categories · 120 prompts</div>
        <div class="cover-stat-row cover-stats" style="margin-top: 14px">
          <div class="cover-stat"><div class="n">12</div><div class="t">Categories</div></div>
          <div class="cover-stat"><div class="n">120</div><div class="t">Prompts</div></div>
          <div class="cover-stat"><div class="n">0</div><div class="t">Blank boxes</div></div>
        </div>
      </div>
      <div class="cover-bottom"><span>Field Notes 02</span><span>${BRAND.year}</span></div>
    </section>`
  }
  return `<section class="page cover sage-bg cover-sage">
      <div class="cover-rule"></div>
      ${topbar('Beegoo AI', 'Field Notes · 03')}
      <div class="cover-seal">12<br>workflows</div>
      <div class="cover-main">
        <div class="cover-title">The Hero<br><em>Workflow</em><br>Deck</div>
        <div class="cover-sub">12 repeatable workflows<br>that do the heavy lifting.</div>
      </div>
      <div class="cover-band">
        <div class="k">Pick a workflow. Run it twice. Improve one step.</div>
        <div class="cover-parts" style="font-size: 22px"><span>Blank Page Killer</span><b>→</b><span>Decision Memo</span><b>→</b><span>Weekly Ops</span></div>
      </div>
      <div class="cover-bottom"><span>12 workflows · 12 starter prompts</span><span>${BRAND.year}</span></div>
    </section>`
}

function buildPlaybook() {
  const pages = []
  const add = (html, meta = {}) => pages.push({ html, ...meta })
  const book = BOOKS.playbook
  const title = book.title
  const pageNo = () => pages.length + 1

  // 1 Cover
  add(coverPages('playbook'), { key: 'cover' })

  // 2 Title
  add(`<section class="page title-page">
      ${topbar('', '')}
      ${bars()}
      <div class="brandline">Beegoo AI · Field Notes 01</div>
      <h1>The AI Hero<br>Playbook</h1>
      <div class="subtitle">From first prompt to finished work.</div>
      <div class="edition">First edition · ${BRAND.year}</div>
      <div class="title-meta">Written for people who would rather ship good work than sound clever.<br>Published by ${BRAND.name} · ${BRAND.site}</div>
    </section>`, { title: 'Title' })

  // 3 Welcome
  add(`<section class="page welcome">
      ${topbar(title, 'A note before you begin')}
      <div class="page-content">
        <div class="label">A note before you begin</div>
        <h1>You don’t need to be technical. You need to be clear.</h1>
        <div class="body">
          <p>There is a moment, usually about ten minutes into using AI, when the novelty wears off and the real question appears: <em>how do I make this useful for my actual work?</em></p>
          <p>This book is the answer we wish someone had handed us earlier. It skips the hype, the jargon, and the 4,000-word prompt templates that nobody remembers. It teaches the small set of thinking moves that make every tool more useful.</p>
          <p>Read it with a real task open in another tab. Try the prompts. Break them. Rewrite them in your own words. By the last page, you will have a system you can use whether you are writing an email, planning a project, or selling an idea.</p>
        </div>
        <div class="signature">— Beegoo AI</div>
        ${bars()}
      </div>
      ${foot(title, 3)}
    </section>`, { title: 'Welcome' })

  // 4 How to use
  add(`<section class="page howto">
      ${topbar(title, 'How to use this book')}
      <div class="page-content">
        <div class="label">How this works</div>
        <h1>Three ways to read<br>this book.</h1>
        <div class="how-list">
          <div class="how-row">
            <div class="n">01</div>
            <div><h3>Read the chapter</h3><p>Each chapter makes one argument about how to think with AI. It is short on purpose. You can finish one during a coffee break.</p></div>
          </div>
          <div class="how-row">
            <div class="n">02</div>
            <div><h3>Run the prompt lab</h3><p>Every chapter ends with four prompts you can use immediately. Replace the brackets with your own details and notice what changes.</p></div>
          </div>
          <div class="how-row">
            <div class="n">03</div>
            <div><h3>Do the practice</h3><p>One small checklist turns an idea into a habit. Do it with a real task from your week, not a hypothetical one.</p></div>
          </div>
        </div>
        <div class="how-foot">
          <div class="q">Tools will keep changing.<br>The thinking transfers.</div>
          ${bars(true)}
        </div>
      </div>
      ${foot(title, 4)}
    </section>`, { title: 'How to use this book' })

  // 5-6 Contents
  const chapterStart = (i) => 7 + i * 6
  const chapterRows = CHAPTERS.map((chapter, i) => `
    <div class="toc-row">
      <div class="toc-num">${chapter.number}</div>
      <div>
        <div class="toc-title">${esc(chapter.title)}</div>
        <div class="toc-desc">${esc(chapter.thesis)}</div>
      </div>
      <div class="toc-page">${String(chapterStart(i)).padStart(2, '0')}</div>
    </div>`).join('')

  add(`<section class="page contents">
      ${topbar(title, 'Contents · Part one')}
      <div class="page-content">
        <div class="label">Contents</div>
        <h1 class="page-title" style="font-size: calc(58 * var(--u)); margin-top: calc(12 * var(--u))">Part one: the method</h1>
        <div class="lead">Eight short chapters that take you from “what do I type?” to a repeatable way of working.</div>
        <div class="toc-list">${chapterRows.slice(0, 0)}${CHAPTERS.slice(0, 4).map((chapter, i) => `
          <div class="toc-row">
            <div class="toc-num">${chapter.number}</div>
            <div>
              <div class="toc-title">${esc(chapter.title)}</div>
              <div class="toc-desc">${esc(chapter.thesis)}</div>
            </div>
            <div class="toc-page">${String(chapterStart(i)).padStart(2, '0')}</div>
          </div>`).join('')}</div>
        <div class="toc-note"><strong>Start anywhere.</strong> If you only have ten minutes, read chapter 2 and run the five-part prompt on the task that is already open in another tab.</div>
      </div>
      ${foot(title, 5)}
    </section>`, { title: 'Contents' })

  const compactToolkits = [
    ['The Five-Part Prompt Card', 55],
    ['The Hero Loop', 56],
    ['The 30-Day Practice Plan', 57],
    ['Before You Ship', 58],
  ]
  add(`<section class="page contents">
      ${topbar(title, 'Contents · Part two')}
      <div class="page-content">
        <div class="label">Contents</div>
        <h1 class="page-title" style="font-size: calc(58 * var(--u)); margin-top: calc(12 * var(--u))">Part two: the practice</h1>
        <div class="toc-list">
          ${CHAPTERS.slice(4).map((chapter, offset) => {
            const i = offset + 4
            return `
            <div class="toc-row">
              <div class="toc-num">${chapter.number}</div>
              <div>
                <div class="toc-title">${esc(chapter.title)}</div>
                <div class="toc-desc">${esc(chapter.thesis)}</div>
              </div>
              <div class="toc-page">${String(chapterStart(i)).padStart(2, '0')}</div>
            </div>`
          }).join('')}
        </div>
        <div class="toc-subhead"><div class="label">Toolkits &amp; closing</div><div class="label">Page</div></div>
        ${compactToolkits.map(([name, n]) => `<div class="toc-compact-row"><span>${esc(name)}</span><span>${n}</span></div>`).join('')}
        <div class="toc-compact-row" style="border-bottom: calc(1 * var(--u)) solid var(--line)"><span>You’re not replaceable. You’re amplified.</span><span>59</span></div>
        <div class="toc-note" style="margin-top: calc(18 * var(--u))"><strong>Keep a notebook nearby.</strong> The prompts are starting points. The notes you write beside them are the real book.</div>
      </div>
      ${foot(title, 6)}
    </section>`, { title: 'Contents' })

  // Chapters (6 pages each)
  CHAPTERS.forEach((chapter, chapterIndex) => {
    const start = chapterStart(chapterIndex)
    const chapterPages = []
    const cadd = (html, key) => chapterPages.push({ html, key })
    const chapterFoot = (n) => foot(title, n)

    cadd(`<section class="page dark opener">
        ${topbar(`Chapter ${chapter.number}`, title)}
        <div class="ghost-number">${chapter.number}</div>
        <div class="opener-main">
          <div class="opener-kicker"><i></i><span class="label">${esc(chapter.kicker)}</span></div>
          <h1 class="opener-title">${esc(chapter.title)}</h1>
          <p class="opener-intro">${esc(chapter.intro)}</p>
        </div>
        <div class="opener-thesis"><div class="k">The thesis</div><div class="q">${esc(chapter.thesis)}</div></div>
        ${bars(true)}
        ${chapterFoot(start)}
      </section>`, 'opener')

    cadd(`<section class="page essay">
        ${topbar(title, `Chapter ${chapter.number} · ${chapter.title}`)}
        <div class="page-content">
          <div class="label">The big idea</div>
          <h1 class="big-title">${esc(chapter.bigIdea)}</h1>
          <div class="body">${chapter.essay.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
          <div class="field-notes">
            <div class="field-notes-head"><div class="label">Field notes</div>${bars()}</div>
            ${chapter.notes.map((note, i) => `<div class="note-row"><span>0${i + 1}</span><span>${esc(note)}</span></div>`).join('')}
          </div>
        </div>
        ${chapterFoot(start + 1)}
      </section>`, 'essay')

    cadd(`<section class="page framework">
        ${topbar(title, `Chapter ${chapter.number} · Framework`)}
        <div class="page-content">
          <div class="label">Framework</div>
          <h1 class="page-title">${esc(chapter.framework.title)}</h1>
          <p class="lead">${esc(chapter.framework.intro)}</p>
          <div class="steps">
            ${chapter.framework.steps.map((step) => `
              <div class="step-row">
                <div class="step-label">${esc(step.label)}</div>
                <div><div class="step-title">${esc(step.title)}</div><div class="step-copy">${esc(step.copy)}</div></div>
              </div>`).join('')}
          </div>
          <div class="takeaway"><div class="k label">Remember</div><div class="q">${esc(chapter.framework.takeaway)}</div></div>
        </div>
        ${chapterFoot(start + 2)}
      </section>`, 'framework')

    cadd(`<section class="page compare">
        ${topbar(title, `Chapter ${chapter.number} · Beginner vs. hero`)}
        <div class="page-content">
          <div class="label">Beginner vs. hero</div>
          <h1 class="page-title" style="font-size: calc(45 * var(--u))">Same job.<br>A very different brief.</h1>
          <div class="compare-grid">
            <div class="compare-card beginner">
              <div class="compare-tag"><i></i>Beginner prompt</div>
              <div class="compare-label">A wish.</div>
              <div class="compare-prompt">“${esc(chapter.beginner)}”</div>
              <div class="compare-result"><strong>What you get</strong>A plausible average. You still have to do the thinking — and most of the rewriting.</div>
            </div>
            <div class="compare-card hero">
              <div class="compare-tag"><i></i>Hero prompt</div>
              <div class="compare-label">A brief.</div>
              <div class="compare-prompt">${esc(chapter.hero)}</div>
              <div class="compare-result"><strong>What you get</strong>A usable first draft with a direction. You can edit it instead of starting over.</div>
            </div>
          </div>
          <div class="compare-why">
            <div class="label">What changed</div>
            <div class="why-list">${chapter.why.map((reason) => `<div class="why-item"><i></i><span>${esc(reason)}</span></div>`).join('')}</div>
          </div>
        </div>
        ${chapterFoot(start + 3)}
      </section>`, 'compare')

    cadd(`<section class="page lab">
        ${topbar(title, `Chapter ${chapter.number} · Prompt lab`)}
        <div class="page-content">
          <div class="label">Prompt lab ${chapter.number}</div>
          <h1 class="page-title">${chapterIndex % 2 === 0 ? 'Four prompts to try before lunch.' : 'Steal these. Then make them yours.'}</h1>
          <p class="lead">${esc(chapter.labIntro)}</p>
          <div class="lab-list">
            ${chapter.lab.map((item, i) => `
              <div class="lab-card">
                <div class="lab-num">0${i + 1}</div>
                <div>
                  <div class="lab-head"><div class="lab-name">${esc(item.title)}</div><div class="lab-copy">Copy → paste → adapt</div></div>
                  <div class="lab-prompt">${esc(item.prompt)}</div>
                </div>
              </div>`).join('')}
          </div>
        </div>
        ${chapterFoot(start + 4)}
      </section>`, 'lab')

    cadd(`<section class="page practice">
        ${topbar(title, `Chapter ${chapter.number} · Practice`)}
        <div class="page-content">
          <div class="label">Practice</div>
          <h1 class="page-title">${esc(chapter.practice.title)}</h1>
          <p class="lead">${esc(chapter.practice.intro)}</p>
          <div class="check-list">
            ${chapter.practice.checklist.map((item) => `<div class="check-row"><span class="check-box"></span><span>${esc(item)}</span></div>`).join('')}
          </div>
          <div class="stretch"><div class="label">Stretch</div><div>${esc(chapter.practice.stretch)}</div></div>
          <div class="remember"><div class="k label">Remember</div><div class="q">${esc(chapter.practice.remember)}</div></div>
        </div>
        ${chapterFoot(start + 5)}
      </section>`, 'practice')

    chapterPages.forEach((page, i) => add(page.html, { title: `${chapter.title} · ${page.key}`, key: `ch${chapter.number}-${page.key}` }))
  })

  // 55 Toolkit: prompt card
  add(`<section class="page toolkit">
      ${topbar(title, 'Toolkit 01')}
      <div class="page-content">
        <div class="label">${TOOLKITS.card.label}</div>
        <h1>${esc(TOOLKITS.card.title)}</h1>
        <p class="lead">${esc(TOOLKITS.card.intro)}</p>
        <div class="template-box">
          <div class="label">The template</div>
          <pre>${esc(TOOLKITS.card.template)}</pre>
        </div>
        <div class="combo-table">
          ${TOOLKITS.card.combos.map((combo) => `<div class="combo-row"><strong>${esc(combo.name)}</strong><span>${esc(combo.parts)}</span></div>`).join('')}
        </div>
        <div class="toolkit-tip"><div class="label">Tip</div><div>${esc(TOOLKITS.card.tip)}</div></div>
      </div>
      ${foot(title, 55)}
    </section>`, { title: 'The Five-Part Prompt Card' })

  // 56 Toolkit: hero loop
  add(`<section class="page toolkit">
      ${topbar(title, 'Toolkit 02')}
      <div class="page-content">
        <div class="label">${TOOLKITS.loop.label}</div>
        <h1>${esc(TOOLKITS.loop.title)}</h1>
        <p class="lead">${esc(TOOLKITS.loop.intro)}</p>
        <div style="margin-top: calc(14 * var(--u))">
          ${TOOLKITS.loop.steps.map((step, i) => `
            <div class="loop-step">
              <div class="n">0${i + 1}</div>
              <div>
                <div class="loop-head"><div class="loop-name">${esc(step.name)}</div><div class="loop-line" style="margin-top:0">${esc(step.line)}</div></div>
                <div class="loop-prompt">${esc(step.prompt)}</div>
              </div>
            </div>`).join('')}
        </div>
      </div>
      ${foot(title, 56)}
    </section>`, { title: 'The Hero Loop' })

  // 57 Toolkit: 30-day plan
  add(`<section class="page toolkit">
      ${topbar(title, 'Toolkit 03')}
      <div class="page-content">
        <div class="label">${TOOLKITS.plan.label}</div>
        <h1 style="margin-bottom: calc(4 * var(--u))">${esc(TOOLKITS.plan.title)}</h1>
        <p class="lead" style="margin-top: calc(5 * var(--u))">${esc(TOOLKITS.plan.intro)}</p>
        <div class="plan-grid">
          ${TOOLKITS.plan.weeks.map((week) => `
            <div class="week-card">
              <div class="wk"><div class="label">${esc(week.week)}</div><div class="bars" style="width: calc(86 * var(--u))"><i></i><i></i><i></i><i></i><i></i></div></div>
              <h3>${esc(week.title)}</h3>
              <div class="week-focus">${esc(week.focus)}</div>
              <ul class="week-days">
                ${week.days.map((day, i) => `<li><span>D${i + 1}</span><span>${esc(day)}</span></li>`).join('')}
              </ul>
            </div>`).join('')}
        </div>
      </div>
      ${foot(title, 57)}
    </section>`, { title: 'The 30-Day Practice Plan', key: 'toolkit-plan' })

  // 58 Toolkit: before you ship
  add(`<section class="page toolkit">
      ${topbar(title, 'Toolkit 04')}
      <div class="page-content">
        <div class="label">${TOOLKITS.checklist.label}</div>
        <h1>${esc(TOOLKITS.checklist.title)}</h1>
        <p class="lead">${esc(TOOLKITS.checklist.intro)}</p>
        <div class="ship-grid">
          ${TOOLKITS.checklist.items.map((item, i) => `<div class="ship-item"><div class="n">${String(i + 1).padStart(2, '0')}</div><div>${esc(item)}</div></div>`).join('')}
        </div>
        <div class="ship-note">“Would I be comfortable defending every line in public?” If not, you already know what to fix.</div>
      </div>
      ${foot(title, 58)}
    </section>`, { title: 'Before You Ship' })

  // 59 Closing dark
  add(`<section class="page closing dark">
      ${topbar(title, 'Closing')}
      <div class="page-content">
        <div class="closing-center">
          <div class="label">The last page is yours</div>
          <h1>You’re not replaceable.<br><em>You’re amplified.</em></h1>
          <p>AI does not make taste. It does not take responsibility. It does not know your reader, your client, or your name on the line. You bring all of that. The machine just helps you get there faster.</p>
          ${bars(true)}
        </div>
      </div>
      ${foot(title, 59)}
    </section>`, { title: 'Closing' })

  // 60 Keep going
  add(`<section class="page closing">
      ${topbar(title, 'Keep going')}
      <div class="page-content">
        <div class="label">Your next move</div>
        <h1>Keep going.</h1>
        <p class="lead">The book ends here. The practice does not. Here is the smallest useful next step.</p>
        <div class="closing-list">
          <div class="closing-row"><div class="n">01</div><div><h3>Pick one workflow.</h3><p>Choose the task you repeat most. Map it as trigger, inputs, steps, quality gate, handoff.</p></div></div>
          <div class="closing-row"><div class="n">02</div><div><h3>Run it twice.</h3><p>Do not improve it after the first run. Let it prove itself. Then fix the step that caused rework.</p></div></div>
          <div class="closing-row"><div class="n">03</div><div><h3>Teach it to one person.</h3><p>Explaining the workflow exposes the fuzzy parts. It also makes the habit stick.</p></div></div>
          <div class="closing-row"><div class="n">04</div><div><h3>Keep the judgment.</h3><p>Use the tools. Protect your voice. Sign your name only on work you would defend.</p></div></div>
        </div>
        <div class="closing-sign">
          <div class="brand">Beegoo AI</div>
          <div class="site">${BRAND.site}</div>
        </div>
      </div>
      ${foot(title, 60)}
    </section>`, { title: 'Keep going' })

  return pages
}

function buildVault() {
  const pages = []
  const add = (html, meta = {}) => pages.push({ html, ...meta })
  const book = BOOKS.vault
  const title = book.title
  const total = VAULT_CATEGORIES.reduce((sum, c) => sum + c.prompts.length, 0)

  // 1 cover
  add(coverPages('vault'), { title: 'Cover', key: 'cover' })

  // 2 intro
  add(`<section class="page">
      ${topbar(title, 'How to use this vault')}
      <div class="page-content">
        <div class="label">Before you copy anything</div>
        <h1 class="page-title">A prompt is a starting point,<br>not a spell.</h1>
        <p class="lead">This vault exists so you never stare at a blank box again. The prompts are grouped by the kind of work you are doing. Treat each one like a recipe you are allowed to change.</p>
        <div class="stat-row">
          <div class="stat-card"><div class="n">12</div><div class="t">Categories</div></div>
          <div class="stat-card"><div class="n">${total}</div><div class="t">Prompts</div></div>
          <div class="stat-card"><div class="n">0</div><div class="t">Blank boxes</div></div>
        </div>
        <div class="steps" style="margin-top: calc(8 * var(--u))">
          <div class="step-row"><div class="step-label">01 · Swap</div><div><div class="step-title">Replace every [bracket] with something real.</div><div class="step-copy">Specific names, numbers, audiences, and constraints are what turn a generic prompt into a useful one.</div></div></div>
          <div class="step-row"><div class="step-label">02 · Add</div><div><div class="step-title">Add two sentences of context.</div><div class="step-copy">What is the situation? Who will read this? What have you already tried? Context carries more weight than clever wording.</div></div></div>
          <div class="step-row"><div class="step-label">03 · Push</div><div><div class="step-title">Ask for a second pass.</div><div class="step-copy">“Make the opening sharper.” “Cut 20%.” “What is missing?” The second prompt is where the good version usually appears.</div></div></div>
          <div class="step-row"><div class="step-label">04 · Keep</div><div><div class="step-title">Save the version that works for you.</div><div class="step-copy">Edit the prompt in your own voice and keep it close. A small library of trusted prompts beats a thousand you never use.</div></div></div>
        </div>
      </div>
      ${foot(title, 2)}
    </section>`, { title: 'How to use this vault' })

  // 3 contents
  add(`<section class="page">
      ${topbar(title, 'Contents')}
      <div class="page-content">
        <div class="label">Contents</div>
        <h1 class="page-title">What’s in the vault.</h1>
        <p class="lead">Twelve categories, ten prompts each. Start with the category that matches your next task.</p>
        <div class="plan-grid" style="margin-top: calc(14 * var(--u))">
          ${VAULT_CATEGORIES.map((category, i) => `
            <div class="toc-compact-row" style="grid-template-columns: calc(30 * var(--u)) 1fr auto; gap: calc(10 * var(--u)); padding: calc(10 * var(--u)) 0">
              <span class="serif italic" style="color: var(--cobalt); font-size: calc(21 * var(--u))">${String(i + 1).padStart(2, '0')}</span>
              <span><strong style="font-weight:600">${esc(category.name)}</strong><br><span style="color:var(--muted); font-size: calc(12.2 * var(--u)); line-height:1.35">${esc(category.blurb)}</span></span>
              <span>${String(4 + i * 2).padStart(2, '0')}</span>
            </div>`).join('')}
        </div>
      </div>
      ${foot(title, 3)}
    </section>`, { title: 'Contents' })

  // 4-27 prompt pages
  VAULT_CATEGORIES.forEach((category, i) => {
    for (let pageIndex = 0; pageIndex < 2; pageIndex += 1) {
      const pageNumber = 4 + i * 2 + pageIndex
      const prompts = category.prompts.slice(pageIndex * 5, pageIndex * 5 + 5)
      add(`<section class="page">
          ${topbar(title, `${String(i + 1).padStart(2, '0')} · ${category.name}`)}
          <div class="page-content">
            <div class="vault-head">
              <div>
                <div class="label">Category ${String(i + 1).padStart(2, '0')}</div>
                <h1>${esc(category.name)}${pageIndex === 1 ? '<br><span class="italic" style="color:var(--muted); font-size:0.74em">continued</span>' : ''}</h1>
                <div class="blurb">${esc(category.blurb)}</div>
              </div>
              <div class="vault-count"><div class="n">${pageIndex === 0 ? '01' : '02'} / 02</div><div class="t">${String(pageIndex * 5 + 1).padStart(2, '0')}–${String(pageIndex * 5 + 5).padStart(2, '0')} of 10</div></div>
            </div>
            <div class="vault-list">
              ${prompts.map((prompt, idx) => `
                <div class="vault-prompt">
                  <div class="n">${String(pageIndex * 5 + idx + 1).padStart(2, '0')}</div>
                  <div><h3>${esc(prompt.title)}</h3><p>${esc(prompt.prompt)}</p></div>
                </div>`).join('')}
            </div>
          </div>
          ${foot(title, pageNumber)}
        </section>`, { title: `${category.name} · ${pageIndex + 1}`, key: `vault-${String(i + 1).padStart(2, '0')}-${pageIndex + 1}` })
    }
  })

  // 28 closing
  add(`<section class="page closing cobalt-bg">
      ${topbar(title, 'Closing')}
      <div class="page-content">
        <div class="closing-center">
          <div class="label">One last thing</div>
          <h1 style="font-size: calc(82 * var(--u))">Never stare at a<br>blank box<br><em style="color: var(--sage)">again.</em></h1>
          <p>Adapt boldly. Test twice. Keep what works. The best prompt in this vault is the one you rewrite in your own words.</p>
          ${bars(true)}
        </div>
      </div>
      ${foot(title, 28)}
    </section>`, { title: 'Closing' })

  return pages
}

function buildWorkflows() {
  const pages = []
  const add = (html, meta = {}) => pages.push({ html, ...meta })
  const book = BOOKS.workflows
  const title = book.title

  add(coverPages('workflows'), { title: 'Cover', key: 'cover' })

  // 2 intro
  add(`<section class="page">
      ${topbar(title, 'How to use this deck')}
      <div class="page-content">
        <div class="label">Before you run the first workflow</div>
        <h1 class="page-title">Systems beat inspiration.</h1>
        <p class="lead">A workflow is a checklist with a brain: a trigger, the inputs you gather, a few thinking steps, a quality gate, and a clean handoff. These twelve are the ones we use most.</p>
        <div class="stat-row">
          <div class="stat-card"><div class="n">12</div><div class="t">Repeatable workflows</div></div>
          <div class="stat-card"><div class="n">12</div><div class="t">Starter prompts</div></div>
          <div class="stat-card"><div class="n">1</div><div class="t">Human in charge</div></div>
        </div>
        <div class="steps" style="margin-top: calc(6 * var(--u))">
          <div class="step-row"><div class="step-label">01 · Pick</div><div><div class="step-title">Start with the workflow that matches your Monday.</div><div class="step-copy">Not the most exciting one. The one attached to a task you already repeat.</div></div></div>
          <div class="step-row"><div class="step-label">02 · Run</div><div><div class="step-title">Use it twice before you change it.</div><div class="step-copy">The first run teaches you the inputs. The second shows you the real bottleneck.</div></div></div>
          <div class="step-row"><div class="step-label">03 · Guard</div><div><div class="step-title">Keep a human at the gate.</div><div class="step-copy">AI drafts. You check facts, promises, private details, and tone before anything ships.</div></div></div>
        </div>
        <div class="takeaway" style="margin-top: calc(18 * var(--u))"><div class="k label">Rule of thumb</div><div class="q">If it works twice, write it down. If it works five times, improve it once.</div></div>
      </div>
      ${foot(title, 2)}
    </section>`, { title: 'How to use this deck' })

  // 3-14 workflows
  WORKFLOWS.forEach((workflow, i) => {
    const pageNumber = 3 + i
    add(`<section class="page workflow">
        ${topbar(title, `Workflow ${String(i + 1).padStart(2, '0')} / 12`)}
        <div class="page-content">
          <div class="label">Workflow ${String(i + 1).padStart(2, '0')}</div>
          <h1 class="workflow-title">${esc(workflow.title)}</h1>
          <div class="workflow-when"><span class="label" style="margin-right: calc(10 * var(--u))">When to use it</span>${esc(workflow.when)}</div>
          <div class="workflow-grid">
            <div class="chain-wrap">
              <div class="label" style="margin-bottom: calc(4 * var(--u))">The chain</div>
              ${workflow.steps.map((step, idx) => `<div class="chain-step"><div class="n">0${idx + 1}</div><div>${esc(step)}</div></div>`).join('')}
            </div>
            <div class="starter">
              <div class="label">Starter prompt</div>
              <p>${esc(workflow.starter)}</p>
              <div class="starter-foot"><span>Draft · Check · Send</span>${bars(true)}</div>
            </div>
          </div>
          <div class="hero-move"><div class="k label">Hero move</div><div>${esc(workflow.heroMove)}</div></div>
        </div>
        ${foot(title, pageNumber)}
      </section>`, { title: workflow.title, key: `workflow-${String(i + 1).padStart(2, '0')}` })
  })

  // 15 closing
  add(`<section class="page closing dark">
      ${topbar(title, 'Closing')}
      <div class="page-content">
        <div class="closing-center">
          <div class="label">Keep the loop going</div>
          <h1>The work is<br>the <em>point.</em></h1>
          <p>Pick one workflow. Run it twice. Improve one step. Then teach it to someone else. That is how a tool becomes a system, and a system becomes leverage.</p>
          ${bars(true)}
        </div>
      </div>
      ${foot(title, 15)}
    </section>`, { title: 'Closing' })

  // 16 back cover
  add(`<section class="page dark back-cover">
      ${bars(true)}
      <div class="big" style="margin-top: calc(26 * var(--u))">Less blank page.<br><em>More finished work.</em></div>
      <p>12 workflows for writing, thinking, selling, supporting, and shipping — with a starter prompt for every one.</p>
      <div class="page-foot"><span>Beegoo AI · ${BRAND.site}</span><span>16</span></div>
    </section>`, { title: 'Back cover' })

  return pages
}

function writeHtml(name, html) {
  const file = path.join(TMP_DIR, `${name}.html`)
  fs.writeFileSync(file, html)
  return file
}

let runCounter = 0
function chrome(args) {
  runCounter += 1
  const profile = path.join(TMP_DIR, `profile-${runCounter}`)
  const result = spawnSync(
    CHROME,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--hide-scrollbars',
      '--disable-extensions',
      '--no-first-run',
      '--disable-background-networking',
      `--user-data-dir=${profile}`,
      ...args,
    ],
    { encoding: 'utf8', timeout: 90_000 },
  )
  if (result.status !== 0) {
    throw new Error(`Chrome failed (${result.status}): ${result.stderr || result.stdout}`)
  }
}

const CHROME_WAIT = ['--run-all-compositor-stages-before-draw', '--virtual-time-budget=4000']

function renderPdf(pages, outPath, name) {
  const html = doc(pages.map((p) => p.html).join('\n'))
  const htmlPath = writeHtml(name, html)
  chrome([
    ...CHROME_WAIT,
    '--no-pdf-header-footer',
    `--print-to-pdf=${outPath}`,
    pathToFileURL(htmlPath).href,
  ])
  const stats = fs.statSync(outPath)
  console.log(`PDF  ${path.relative(ROOT, outPath)} (${pages.length} pages, ${Math.round(stats.size / 1024)} KB)`)
}

function renderShot(html, outPath, width, height, name) {
  const htmlPath = writeHtml(name, html)
  chrome([
    ...CHROME_WAIT,
    `--window-size=${width},${height}`,
    '--force-device-scale-factor=1',
    `--screenshot=${outPath}`,
    pathToFileURL(htmlPath).href,
  ])
  const stats = fs.statSync(outPath)
  console.log(`IMG  ${path.relative(ROOT, outPath)} (${width}×${height}, ${Math.round(stats.size / 1024)} KB)`)
}

function renderPageShot(page, outPath, name) {
  renderShot(doc(page.html, { preview: true }), outPath, 900, 1273, name)
}

function buildOg(coverPath, outPath) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    @font-face { font-family: 'Instrument Sans'; src: url('${fontUrl('instrument-sans.woff2')}') format('woff2'); font-weight: 400 700; }
    @font-face { font-family: 'Instrument Serif'; src: url('${fontUrl('instrument-serif.woff2')}') format('woff2'); font-weight: 400; }
    @font-face { font-family: 'Instrument Serif'; src: url('${fontUrl('instrument-serif-italic.woff2')}') format('woff2'); font-weight: 400; font-style: italic; }
    * { box-sizing: border-box; }
    html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: #10241D; color: #F4F6F0; font-family: 'Instrument Sans', sans-serif; }
    .wrap { position: relative; width: 100%; height: 100%; padding: 58px 64px; display: flex; align-items: center; justify-content: space-between; gap: 40px; }
    .rule { position: absolute; inset: 22px; border: 1px solid rgba(196,216,197,.22); border-radius: 18px; }
    .copy { position: relative; z-index: 2; width: 680px; }
    .brand { font-size: 14px; letter-spacing: .18em; text-transform: uppercase; color: #C4D8C5; }
    h1 { font-family: 'Instrument Serif', serif; font-weight: 400; font-size: 92px; line-height: .88; letter-spacing: -.025em; margin: 26px 0 22px; }
    h1 em { font-style: italic; color: #C4D8C5; }
    p { margin: 0; font-size: 23px; line-height: 1.35; color: #C4D8C5; max-width: 560px; }
    .meta { margin-top: 28px; display: flex; align-items: center; gap: 14px; }
    .pill { background: #2447E0; color: #F4F6F0; border-radius: 999px; padding: 10px 18px; font-size: 15px; font-weight: 600; letter-spacing: .04em; }
    .small { font-size: 13px; letter-spacing: .13em; text-transform: uppercase; color: #AFC4B6; }
    .stage { position: relative; width: 330px; height: 470px; flex: 0 0 auto; z-index: 2; margin-right: 24px; }
    .stage::before { content: ''; position: absolute; inset: 24px -18px -18px 28px; background: #2447E0; border-radius: 14px; transform: rotate(5deg); }
    .stage img { position: relative; width: 100%; height: 100%; object-fit: cover; border-radius: 10px; transform: rotate(-3deg); box-shadow: 0 30px 60px rgba(0,0,0,.4); }
    .bars { display: flex; gap: 5px; width: 190px; height: 7px; margin-bottom: 22px; }
    .bars i { display: block; height: 100%; border-radius: 99px; }
    .bars i:nth-child(1) { flex: 1.1; background: #F4F6F0; }
    .bars i:nth-child(2) { flex: 1.6; background: #C4D8C5; }
    .bars i:nth-child(3) { flex: 1; background: #FF6B45; }
    .bars i:nth-child(4) { flex: .75; background: #F4F6F0; opacity: .5; }
    .bars i:nth-child(5) { flex: 1.25; background: #F4F6F0; }
  </style></head><body>
    <div class="wrap">
      <div class="rule"></div>
      <div class="copy">
        <div class="bars"><i></i><i></i><i></i><i></i><i></i></div>
        <div class="brand">Beegoo AI · The AI Hero Kit</div>
        <h1>From beginner<br>to <em>AI hero.</em></h1>
        <p>A practical playbook, 160+ prompts, and 12 workflows for work worth signing.</p>
        <div class="meta"><div class="pill">3 PDFs · ₱499</div><div class="small">Instant download</div></div>
      </div>
      <div class="stage"><img src="${pathToFileURL(coverPath).href}" alt=""></div>
    </div>
  </body></html>`
  renderShot(html, outPath, 1200, 630, 'og-cover')
}

function main() {
  console.log(`Building e-books with Chrome: ${CHROME}`)
  const playbook = buildPlaybook()
  const vault = buildVault()
  const workflows = buildWorkflows()

  console.log(`Pages → playbook: ${playbook.length}, vault: ${vault.length}, workflows: ${workflows.length}`)
  if (playbook.length !== 60) throw new Error(`Playbook page count is ${playbook.length}, expected 60`)
  if (vault.length !== 28) throw new Error(`Vault page count is ${vault.length}, expected 28`)
  if (workflows.length !== 16) throw new Error(`Workflows page count is ${workflows.length}, expected 16`)

  renderPdf(playbook, path.join(OUT_PRIVATE, BOOKS.playbook.file), 'playbook-pdf')
  renderPdf(vault, path.join(OUT_PRIVATE, BOOKS.vault.file), 'vault-pdf')
  renderPdf(workflows, path.join(OUT_PRIVATE, BOOKS.workflows.file), 'workflows-pdf')
  renderPdf(playbook.slice(1, 11), path.join(OUT_DOWNLOADS, 'ai-hero-sample.pdf'), 'sample-pdf')

  const covers = [
    [playbook[0], 'playbook-cover.png'],
    [vault[0], 'vault-cover.png'],
    [workflows[0], 'workflows-cover.png'],
  ]
  for (const [page, file] of covers) {
    renderPageShot(page, path.join(OUT_BOOKS, file), file.replace('.png', ''))
  }

  const previewPages = [
    [playbook[0], '01-cover.png', 'Cover'],
    [playbook[6], '02-the-prompt-is-a-brief.png', 'Chapter 1 opener'],
    [playbook[14], '03-the-five-part-prompt.png', 'Chapter 2 framework'],
    [playbook[15], '04-beginner-vs-hero.png', 'Beginner vs. hero prompt'],
    [playbook[28], '05-prompt-lab.png', 'Prompt lab'],
    [vault[3], '06-prompt-vault.png', 'The Prompt Vault interior'],
    [workflows[3], '07-workflow-deck.png', 'The Hero Workflow Deck interior'],
    [playbook[56], '08-thirty-day-plan.png', 'The 30-Day Practice Plan'],
  ]
  for (const [page, file] of previewPages) {
    renderPageShot(page, path.join(OUT_PREVIEW, file), file.replace('.png', ''))
  }

  buildOg(path.join(OUT_BOOKS, 'playbook-cover.png'), path.join(ROOT, 'public', 'images', 'og-cover.png'))

  const meta = {
    pages: {
      playbook: playbook.length,
      vault: vault.length,
      workflows: workflows.length,
      total: playbook.length + vault.length + workflows.length,
    },
    prompts: TOTAL_PROMPTS,
    previews: previewPages.map(([, file, label], index) => ({
      src: `/images/preview/${file}`,
      label,
      index: index + 1,
    })),
  }
  fs.writeFileSync(path.join(__dirname, 'generated-meta.json'), JSON.stringify(meta, null, 2))
  console.log(`Done. ${meta.pages.total} pages, ${meta.prompts} prompts.`)
}

try {
  main()
} finally {
  fs.rmSync(TMP_DIR, { recursive: true, force: true })
}

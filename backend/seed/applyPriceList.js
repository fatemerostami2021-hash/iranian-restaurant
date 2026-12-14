// Applies the new printed-menu prices to the database.
//
//   node seed/applyPriceList.js            -> DRY RUN: only prints what would change (safe)
//   node seed/applyPriceList.js --apply    -> writes the changes
//
// For every dish whose price differs from priceList.json the OLD price is kept in `oldPrice`
// (the site shows it crossed out in red) and `price` becomes the new price.
// Before writing, the current prices are saved to backups/prices-before-<time>.json.
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import Dish from '../models/Dish.js';
import { diffPrices } from './priceListLogic.js';

dotenv.config();
const apply = process.argv.includes('--apply');
// --skip=0072,0031  -> leave these codes untouched
const skip = new Set((process.argv.find((a) => a.startsWith('--skip=')) || '').replace('--skip=', '').split(',').filter(Boolean));
const here = path.dirname(fileURLToPath(import.meta.url));
const list = JSON.parse(fs.readFileSync(path.join(here, 'priceList.json'), 'utf8')).filter((i) => !skip.has(String(i.code)));
if (skip.size) console.log('Skipping codes:', [...skip].join(', '));

await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/iranian-restaurant');
const dishes = await Dish.find({}).lean();
const { changes, same, missing, notInList } = diffPrices(dishes, list);

console.log(`\nDishes in database: ${dishes.length} | in price list: ${list.length}`);
console.log(`Same price: ${same.length} | WILL CHANGE: ${changes.length} | not found in database: ${missing.length} | in database but not in list: ${notInList.length}\n`);

if (changes.length) {
  console.log('Price changes (old -> new):');
  console.table(changes.map(({ code, name, from, to }) => ({ code, name, old: from, new: to, diff: to - from })));
}
if (missing.length) {
  console.log('In the list but NOT in the database (check the code):');
  console.table(missing.map(({ code, name, price }) => ({ code, name, price })));
}
if (notInList.length) {
  console.log('In the database but NOT in the list (left untouched):');
  console.table(notInList.map((d) => ({ code: d.code, name: d.name?.en, price: d.price })));
}

if (!apply) {
  console.log('\nDRY RUN - nothing was written. Run again with --apply to save.\n');
} else if (changes.length) {
  const dir = path.join(here, '..', 'backups');
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `prices-before-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  fs.writeFileSync(file, JSON.stringify(dishes.map((d) => ({ code: d.code, price: d.price, oldPrice: d.oldPrice ?? null })), null, 1));
  console.log(`\nBackup of current prices: ${file}`);
  for (const c of changes) {
    await Dish.updateOne(
      { _id: c.id },
      { $set: { price: c.to, oldPrice: c.from, priceChangedAt: new Date(), updatedAt: new Date() } },
    );
  }
  console.log(`DONE - ${changes.length} prices updated (old prices kept with a red line on the site).\n`);
}
await mongoose.disconnect();

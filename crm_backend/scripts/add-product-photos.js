#!/usr/bin/env node
/*
 * Gives the shop's products real photos, and hides the products that have none.
 *
 *   node scripts/add-product-photos.js                    Preview only. Changes nothing.
 *   node scripts/add-product-photos.js --apply            Uploads the photos to Cloudinary and links them.
 *   node scripts/add-product-photos.js --apply --hide-unphotographed
 *                                                         Also hides (not deletes) products that still have no photo.
 *
 * Safe to run again: a product that already has a photo is never touched, and nothing is ever deleted.
 * The photos are in data/photos. They come from Wikimedia Commons (free licences); their authors are in
 * data/product-photos.json and are shown on the store's "Photo credits" page.
 */
require('dotenv').config();
require('../src/env');
const db = require('../src/db/knex');
const fs = require('fs');
const path = require('path');
const images = require('../src/services/images');
const manifest = require('../data/product-photos.json');
const PHOTOS = path.join(__dirname, '..', 'data', 'photos');

const args = new Set(process.argv.slice(2));
const APPLY = args.has('--apply');
const HIDE = args.has('--hide-unphotographed');

const norm = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');

async function main() {
  console.log(APPLY ? '== APPLY: changing the database ==' : '== PREVIEW: nothing will be changed (add --apply) ==');
  if (APPLY && !images.isConfigured()) {
    throw new Error('Cloudinary is not set up (CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET).');
  }

  const products = await db('products').where('is_active', true).select('id', 'name', 'is_published');
  const withPhoto = new Set((await db('product_images').distinct('product_id')).map((r) => r.product_id));
  const byName = new Map(products.map((p) => [norm(p.name), p]));

  let added = 0;
  for (const entry of manifest) {
    const targets = entry.products.map((n) => byName.get(norm(n))).filter(Boolean);
    if (targets.length === 0) { console.log(`- (no such product) ${entry.products.join(' / ')}`); continue; }
    const todo = targets.filter((p) => !withPhoto.has(p.id));
    for (const p of targets.filter((x) => withPhoto.has(x.id))) console.log(`- ${p.name}: already has a photo, left alone`);
    if (todo.length === 0) continue;
    if (!APPLY) {
      for (const p of todo) { console.log(`+ ${p.name}: would get "${entry.file}" (${entry.license}, ${entry.author})`); withPhoto.add(p.id); }
      continue;
    }

    let buffer;
    try { buffer = fs.readFileSync(path.join(PHOTOS, entry.file)); } catch (e) { console.log(`! ${todo.map((p) => p.name).join(', ')}: photo file missing (${entry.file})`); continue; }
    for (const p of todo) {
      try {
        const { url, publicId } = await images.uploadImage(buffer); // one upload per product, so deleting one never breaks another
        await db('product_images').insert({ product_id: p.id, url, public_id: publicId, is_primary: true, sort_order: 0 });
        withPhoto.add(p.id);
        added++;
        console.log(`+ ${p.name}: photo added`);
      } catch (e) { console.log(`! ${p.name}: upload failed (${e.message})`); }
    }
  }

  const bare = products.filter((p) => !withPhoto.has(p.id) && p.is_published);
  console.log(APPLY ? `\n${added} photo(s) added.` : '\nPreview finished. Nothing was changed.');
  if (bare.length) {
    console.log(`${bare.length} published product(s) ${APPLY ? 'have' : 'would still have'} no photo:\n  ${bare.map((p) => p.name).join('\n  ')}`);
    if (HIDE && APPLY) {
      await db('products').whereIn('id', bare.map((p) => p.id)).update({ is_published: false });
      console.log('They are now hidden from the store (not deleted). Upload a photo in the app, then tick "Published" to show one again.');
    } else if (HIDE) console.log('(--hide-unphotographed would hide them.)');
  }
  await db.destroy();
}

main().catch(async (e) => { console.error('FAILED:', e.message); await db.destroy().catch(() => {}); process.exit(1); });

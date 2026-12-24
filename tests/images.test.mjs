import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {parseCatalog,filterCatalog,categories} from '../src/catalog.mjs';
import {images,assignProjectImages,imageForProject,imageFile} from '../src/images.mjs';
const all=parseCatalog(Array.from({length:7},(_,i)=>JSON.parse(fs.readFileSync(`src/data/projects-${i}.json`,'utf8'))).flat());
const digestByKey=new Map(Object.values(images).map(im=>[im.key,crypto.createHash('sha256').update(fs.readFileSync(`public/images/${imageFile(im)}`)).digest('hex')]));
function validatePages(list){for(let i=0;i<list.length;i+=12){const page=list.slice(i,i+12);const assigned=assignProjectImages(page);const keys=assigned.map(a=>a.im.key);assert.equal(new Set(keys).size,keys.length);assert.equal(new Set(keys.map(k=>digestByKey.get(k))).size,keys.length);assert.deepEqual(assignProjectImages(page).map(a=>a.im.key),keys);for(const {p,im} of assigned)assert.equal(imageForProject(p,im.key).key,im.key);}}
test('each local photo has source, credit, public-domain license and unique bytes',()=>{for(const im of Object.values(images)){assert.ok(im.source.startsWith('https://commons.wikimedia.org/wiki/File:'));assert.ok(im.credit);assert.match(im.license,/public domain|CC0/i);const b=fs.readFileSync(`public/images/${imageFile(im)}`);assert.ok(b.length>1000);assert.ok(b[0]===0xff&&b[1]===0xd8||b.subarray(0,8).toString('hex')==='89504e470d0a1a0a');}assert.equal(new Set(digestByKey.values()).size,digestByKey.size)});
test('all catalog results and category pages have no repeated photograph on the same page',()=>{validatePages(filterCatalog(all));for(const category of categories)validatePages(filterCatalog(all,{category}));});
test('India registered forest project result pages use distinct images and card image remains on detail',()=>{const list=filterCatalog(all,{category:'Forest & land',country:'India',status:'Registered'});assert.ok(list.length>=12);validatePages(list)});

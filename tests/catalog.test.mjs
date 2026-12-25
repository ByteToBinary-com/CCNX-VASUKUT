import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parseCatalog,filterCatalog,categories,illustrativePrice,formatPrice,illustrativeAvailableTonnes,titleOf} from '../src/catalog.mjs';
const rows=Array.from({length:7},(_,i)=>JSON.parse(fs.readFileSync(`src/data/projects-${i}.json`,'utf8'))).flat();
const catalogue=parseCatalog(rows);
test('all source project rows are mapped with unique IDs and 20 fields',()=>{assert.equal(catalogue.length,5430);assert.equal(new Set(catalogue.map(p=>p.id)).size,5430);assert.ok(rows.every(r=>r.length===20));assert.ok(catalogue.every(p=>categories.includes(p.category)));});
test('ID, project name, country, category and status search',()=>{assert.ok(filterCatalog(catalogue,{query:'VCS-1842'}).some(p=>p.id==='1842'));assert.ok(filterCatalog(catalogue,{query:'Bhadla'}).some(p=>p.id==='1842'));const result=filterCatalog(catalogue,{country:'India',status:'Registered',category:'Solar energy'});assert.ok(result.length>0);assert.ok(result.every(p=>p.country==='India'&&p.status==='Registered'&&p.category==='Solar energy'));});
test('sort descending and no result',()=>{const sorted=filterCatalog(catalogue,{sort:'annual-desc'});assert.ok(sorted.every((p,i)=>i===0||(sorted[i-1].annualNumber??-1)>=(p.annualNumber??-1)));assert.equal(filterCatalog(catalogue,{query:'not-a-real-project-zx123'}).length,0);});
test('source fields preserved, blank names and missing estimates supported',()=>{const p=catalogue.find(p=>p.id==='1842');assert.equal(p.annualNumber,176539);assert.equal(p.status,'Registered');assert.equal(catalogue.find(p=>p.id==='2240').name,'');assert.equal(parseCatalog([['VCS','0','Test']])[0].annualNumber,null);});
test('illustrative INR prices are deterministic, varied, and within the requested range',()=>{const prices=catalogue.map(p=>illustrativePrice(p.id));assert.ok(prices.every(x=>Number.isInteger(x)&&x>=10000&&x<=15000));assert.ok(new Set(prices).size>1000);assert.deepEqual(catalogue.map(p=>illustrativePrice(p.id)),prices);assert.match(formatPrice('1842'),/^₹\d{2},\d{3}$/)});

test("illustrative available tonnes are consistent and varied for all projects",()=>{const values=catalogue.map(p=>illustrativeAvailableTonnes(p.id));assert.ok(values.every(n=>Number.isInteger(n)&&n>=500&&n<=50000));assert.ok(new Set(values).size>4000);assert.deepEqual(catalogue.map(p=>illustrativeAvailableTonnes(p.id)),values);});
test('display titles omit identifiable location suffixes but retain source names and company names',()=>{
  const find=id=>catalogue.find(p=>p.id===id);
  assert.equal(titleOf(find('1842')),'100 MW SOLAR PROJECT');
  assert.equal(titleOf(find('4324')),'REFORESTATION AND PLANTATION');
  assert.equal(find('4324').name,'ARJUNA PROJECT - REFORESTATION AND SILK TREE PLANTATION, INDIA');
  assert.equal(find('1842').name,'100 MW SOLAR PROJECT IN BHADLA IN RAJASTHAN.');
  assert.equal(titleOf(find('531')),'1 MW Jiwa Small Hydel Project');
  assert.equal(titleOf(find('566')),'10 MW Wind Power Project by Deepak Fertilizers and Petrochemicals Corporation Limited');
  assert.equal(titleOf(find('3825')),'Adjusted Water Management in Rice Cultivation');
  assert.equal(titleOf(find('271')),find('271').name);
  assert.ok(filterCatalog(catalogue,{query:'Bhadla Rajasthan'}).some(p=>p.id==='1842'));
  assert.ok(catalogue.every(p=>titleOf(p).trim().length>0));
  const ordered=filterCatalog(catalogue,{sort:'name'});
  assert.ok(ordered.every((p,i)=>i===0||titleOf(ordered[i-1]).localeCompare(titleOf(p))<=0));
});

import { additionalImages } from './image-library.mjs';
const commons = (key, file, url, credit, license) => ({key,file,url:`https://upload.wikimedia.org/wikipedia/commons/${url}`,source:`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`,credit,license});
const baseImages = {
 forest: commons('forest','Aerial12_(38835921641).jpg','f/f8/Aerial12_(38835921641).jpg','USDA NRCS','Public Domain Mark (US government work)'),
 wind: commons('wind','Wind_Turbines_Energy_Farm_Indiana.jpg','8/83/Wind_Turbines_Energy_Farm_Indiana.jpg','Matt Hobbs','CC0'),
 solar: commons('solar','Photovoltaic_Panels_Reap_Solar_Energy_on_Farms_(20240809-USDA-RD-DCK-0329).jpg','5/5b/Photovoltaic_Panels_Reap_Solar_Energy_on_Farms_(20240809-USDA-RD-DCK-0329).jpg','USDA / David Kosling','Public Domain Mark (US government work)'),
 blue: commons('blue','Mangrove_forest_in_Loxahatchee,_Florida.jpg','5/5e/Mangrove_forest_in_Loxahatchee%2C_Florida.jpg','NOAA','Public domain (US government work)'),
 hydro: commons('hydro','Grand_Coulee_Dam_aerial.jpg','3/3d/Grand_Coulee_Dam_aerial.jpg','US Bureau of Reclamation','Public domain (US government work)'),
 waste: commons('waste','Compost.jpg','f/f5/Compost.jpg','USDA','Public domain (US government work)')
};
export const images = Object.freeze({...baseImages,...Object.fromEntries(additionalImages.map(im=>[im.key,im]))});
export const imageFor = category => images[({'Forest & land':'forest','Blue carbon':'blue','Solar energy':'solar','Wind energy':'wind','Hydropower':'hydro','Biochar':'waste','Waste & methane':'waste'})[category]||'forest'];

// Prefer a project-specific, deterministic photo, then choose an unused photo
// for another card on the same visible page. A selected card passes its photo
// key in the detail URL so the detail keeps the exact photograph shown.
const group = prefix => Object.values(images).filter(im => im.key===prefix||im.category===prefix);
const primaryPools = {
  'Forest & land':group('forest'), 'Blue carbon':group('blue'),
  'Solar energy':group('solar'), 'Wind energy':group('wind'),
  'Hydropower':group('hydro'), 'Waste & methane':group('waste'),
  'Biochar':group('biochar'), 'Energy efficiency':group('efficiency'),
  'Other':Object.values(images)
};
const families = {
  'Forest & land':['Blue carbon'], 'Blue carbon':['Forest & land'],
  'Solar energy':['Energy efficiency','Wind energy'], 'Wind energy':['Solar energy','Hydropower'],
  'Hydropower':['Wind energy','Solar energy'], 'Waste & methane':['Biochar'],
  'Biochar':['Waste & methane','Forest & land'], 'Energy efficiency':['Solar energy','Wind energy'],
  'Other':[]
};
function projectHash(id){let h=2166136261;for(const c of String(id)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
const rotate=(pool,seed)=>pool.length?Array.from({length:pool.length},(_,i)=>pool[(seed+i)%pool.length]):[];
function rankedImages(p){const seed=projectHash(p.id);const primary=primaryPools[p.category]||primaryPools.Other;const adjacent=(families[p.category]||[]).flatMap(c=>primaryPools[c]);return [...rotate(primary,seed),...rotate(adjacent,seed),...rotate(primaryPools.Other,seed)];}
export function imageForProject(p,selectedKey){return (typeof selectedKey==='string'&&Object.hasOwn(images,selectedKey)?images[selectedKey]:null)||rankedImages(p)[0]||baseImages.forest;}
export function assignProjectImages(projects,reserved=[]){const used=new Set(reserved);return projects.map(p=>{const ranked=rankedImages(p);const im=ranked.find(x=>!used.has(x.key))||ranked[0]||baseImages.forest;used.add(im.key);return {p,im}})}
export const imageFile = im => `${im.key}.${im.file.toLowerCase().endsWith('.png')?'png':'jpg'}`;

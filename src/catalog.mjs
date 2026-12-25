export const fields = ['program','id','name','proponent','representative','scope','afolu','methodology','annual','sdgs','validator','region','country','state','start','periodStart','periodEnd','term','registered','status'];
export const categories = ['Forest & land','Blue carbon','Solar energy','Wind energy','Hydropower','Biochar','Waste & methane','Energy efficiency','Other'];
export function categoryOf(p) {
  const name = `${p.name} ${p.afolu}`.toLowerCase(), scope = p.scope.toLowerCase();
  if (/mangrove|blue carbon|seagrass|tidal wetland/.test(name)) return 'Blue carbon';
  if (/biochar/.test(name)) return 'Biochar';
  if (/waste|methane|landfill|biogas|compost|manure/.test(scope+' '+name)) return 'Waste & methane';
  if (/solar|photovoltaic/.test(name)) return 'Solar energy';
  if (/wind/.test(name)) return 'Wind energy';
  if (/hydro|hydel/.test(name)) return 'Hydropower';
  if (/agriculture forestry|afforestation|reforestation|agroforestry/.test(scope+' '+name)) return 'Forest & land';
  if (/energy demand/.test(scope)) return 'Energy efficiency';
  return 'Other';
}
export function parseCatalog(rows) {
  return rows.map(row => { const p = Object.fromEntries(fields.map((f,i) => [f,row[i] ?? ''])); p.category = categoryOf(p); p.annualNumber = p.annual.trim() && Number.isFinite(Number(p.annual)) ? Number(p.annual) : null; return p; });
}
export function filterCatalog(projects, {query='',category='',country='',status='',sort='recommended'}={}) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const result = projects.filter(p => (!category || p.category===category) && (!country || p.country===country) && (!status || p.status.trim()===status) && terms.every(t=>[p.name,p.id,`VCS-${p.id}`,p.country,p.state,p.proponent,p.scope,p.category,p.methodology].join(' ').toLowerCase().includes(t)));
  if(sort==='annual-desc') result.sort((a,b)=>(b.annualNumber??-1)-(a.annualNumber??-1));
  else if(sort==='name') result.sort((a,b)=>titleOf(a).localeCompare(titleOf(b)));
  else result.sort((a,b)=> Number(b.status==='Registered')-Number(a.status==='Registered'));
  return result;
}
export const fmt = n => n===null || n===undefined ? 'Not reported' : new Intl.NumberFormat('en-US').format(n);
// Keep original registry names searchable; only remove identifiable geographic
// qualifiers from the title shown on cards, carousel and details.
const plainLocation=value=>String(value||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const locationAliases={'mainland china':['china','prc'],'viet nam':['vietnam'],'tanzania, united republic of':['tanzania'],'united states of america':['united states','usa'],'united kingdom':['uk','great britain'],'republic of korea':['south korea','korea'],'russian federation':['russia']};
const indianStates=['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Orissa','Punjab','Rajasthan','Sikkim','Tamil Nadu','Tamilnadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi','Jammu and Kashmir','Ladakh','Puducherry','Uttaranchal','Maharastra','UP','U.P.','MP','M.P.','CG','Chattisgarh'];
const locationLabels=/\b(?:state|province|region|district|county|city|village|municipality|town|prefecture|territory|island|taluk|tehsil)s?\b/i;
const nonLocation=/\b(?:project|programme|program|plant|station|farm|facility|power|energy|solar|wind|hydro|hydropower|biomass|methane|gas|cookstoves?|stoves?|forestry|agroforestry|reforestation|afforestation|forest|carbon|credits?|emissions?|rice|cultivation|management|conservation|generation|renewable|efficiency|waste|landfill|technology|company|companies|corporation|limited|ltd|pvt|inc|llc|corp|industries|products|enterprise|enterprises|group|trust|foundation|association|university|school|hospital|cement|mills?|manufacturing|mw|mwp|kw|kwh|phase|unit|initiative|scheme|system|installation|implementation|development|collection|distribution|replacement|recovery|capture|processing|activities|households?|communities|heating|cooling|cooking|boiler|fuel|water|lighting|improved|clean|bundled|by)\b/i;
function locationTerms(p){
  const country=String(p.country||'').trim();
  const state=String(p.state||'').split(/[,;&/]|\band\b|\b(?:state|province|district|region|county|city)\s*[:\-]\s*/i);
  const all=[country,...(locationAliases[country.toLowerCase()]||[]),...state,...(country.toLowerCase()==='india'?indianStates:[])];
  return new Set(all.map(x=>plainLocation(x.replace(locationLabels,' '))).filter(x=>x.length>=2&&!/^(?:na|n a|not applicable|unknown|various|multiple|other|all|none|national)$/.test(x)));
}
function isGeographicQualifier(value,terms){
  const core=value.trim().replace(/^[\s,–—-]+|[\s.,;:–—-]+$/g,'');
  const normalized=plainLocation(core);
  if(!normalized||normalized.split(' ').length>22||nonLocation.test(normalized)||/\b(?:restoration|regeneration|ecosystems?|mangroves?|farms?|irrigation|conversion|reductions?|removals?|avoidance|offsets?|biodiversity|stewardship|industrial|livestock|agricultural)\b/i.test(normalized))return false;
  const words=' '+normalized+' ';
  return [...terms].some(t=>words.includes(' '+t+' '))||locationLabels.test(core);
}
function stripGeographicQualifier(name,p){
  const terms=locationTerms(p);
  const trailingBy=name.match(/\s*,?\s+by\s+\S.+$/i);
  const base=trailingBy?name.slice(0,trailingBy.index):name;
  const attribution=trailingBy?trailingBy[0].replace(/^\s*,?\s*/,' '):'';
  const strip=input=>{
    // Preserve a trailing project acronym or identifier, not a geographic
    // parenthesis such as "(India)" or "(Khandwa, M.P.)".
    const suffix=input.match(/\s*\(([^()]*)\)\.?$/);
    if(suffix&&!isGeographicQualifier(suffix[1],terms)){
      const head=input.slice(0,suffix.index);
      const cleaned=strip(head);
      if(cleaned!==head)return cleaned+' '+suffix[0].trim();
    }
    // Match full location chains such as "in Bhadla in Rajasthan", without
    // cutting descriptive phrases such as "in Rice Cultivation".
    for(const match of input.matchAll(/\s*,?\s+\b(?:located\s+(?:in|at)|based\s+in|in|at|near)\s+|\s*[,;]\s*|\s+[–—-]\s*|\s*\(/gi)){
      const before=input.slice(0,match.index).trim();
      const after=input.slice(match.index+match[0].length);
      if(before.length<4||/\b(?:by|of|for|from|the|and)\s*$/i.test(before))continue;
      if(match[0].endsWith('(')&&!/\)\s*[.]?$/.test(after))continue;
      if(isGeographicQualifier(after,terms))return before.replace(/[\s,;:–—-]+$/,'');
    }
    return input;
  };
  return strip(strip(base)+attribution).trim()||name;
}
const titleOverrides={'4324':'REFORESTATION AND PLANTATION'};
export const titleOf = p => titleOverrides[p.id]||(p.name?.trim()?stripGeographicQualifier(p.name.trim(),p):`Project ${p.id}`);

// Demo-only INR price: stable pseudo-random integer for each registry project.
export function illustrativePrice(id){let hash=2166136261;for(const ch of `vasu-kut-price:${id}`){hash^=ch.charCodeAt(0);hash=Math.imul(hash,16777619)}return 10000+((hash>>>0)%5001);}
export const formatPrice = id => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(illustrativePrice(id));

// Demo-only available tonnes: independently seeded, stable illustrative inventory.
export function illustrativeAvailableTonnes(id){let hash=2166136261;for(const ch of `vasu-kut-availability:${id}`){hash^=ch.charCodeAt(0);hash=Math.imul(hash,16777619)}return 500+((hash>>>0)%49501);}

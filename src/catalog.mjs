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
  else if(sort==='name') result.sort((a,b)=>(a.name||'Unnamed project').localeCompare(b.name||'Unnamed project'));
  else result.sort((a,b)=> Number(b.status==='Registered')-Number(a.status==='Registered'));
  return result;
}
export const fmt = n => n===null || n===undefined ? 'Not reported' : new Intl.NumberFormat('en-US').format(n);
export const titleOf = p => p.name || `Project ${p.id}`;

// Demo-only INR price: stable pseudo-random integer for each registry project.
export function illustrativePrice(id){let hash=2166136261;for(const ch of `vasu-kut-price:${id}`){hash^=ch.charCodeAt(0);hash=Math.imul(hash,16777619)}return 10000+((hash>>>0)%5001);}
export const formatPrice = id => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(illustrativePrice(id));

// Demo-only available tonnes: independently seeded, stable illustrative inventory.
export function illustrativeAvailableTonnes(id){let hash=2166136261;for(const ch of `vasu-kut-availability:${id}`){hash^=ch.charCodeAt(0);hash=Math.imul(hash,16777619)}return 500+((hash>>>0)%49501);}

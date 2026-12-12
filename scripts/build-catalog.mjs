import fs from 'node:fs';

const token = fs.readFileSync('E:/OpenClaw Workspace/tmp/.apify_token', 'utf8').trim();
const schemaMap = JSON.parse(
  fs.readFileSync('E:/OpenClaw Workspace/tmp/schema_map.json', 'utf8').replace(/^\uFEFF/, ''),
);
const OUT = 'E:/OpenClaw Workspace/projects/apify-esg-mcp-hub/src/actors.json';

const res = await fetch('https://api.apify.com/v2/acts?limit=100&my=1', {
  headers: { Authorization: `Bearer ${token}` },
});
if (!res.ok) throw new Error('list failed ' + res.status);
const items = (await res.json()).data.items;

// The list endpoint omits isPublic (always false) -> fetch per-actor detail.
for (const a of items) {
  try {
    const d = await fetch(`https://api.apify.com/v2/acts/${a.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (d.ok) {
      const det = (await d.json()).data;
      a.isPublic = det.isPublic === true;
      if (det.title) a.title = det.title;
      if (det.description) a.description = det.description;
    }
  } catch {}
}

const CATEGORY = (n) => {
  if (/greenpulse|bimpulse|wellpulse|breeam|eurovent|coolroof|srcc|phius|spotpulse/.test(n)) return 'green-building';
  if (/ecodeclare|epeat|blueangel|greenseal|keymark/.test(n)) return 'product-certification';
  if (/gots|pefc/.test(n)) return 'supply-chain';
  if (/sgbc|geca|greentag|scsfloor|criglp/.test(n)) return 'regional-ecolabels';
  if (/tcocert|passivehouse|wraswater|redbookfire|wificert|gemsenergy/.test(n)) return 'product-certification';
  if (/echa|fedramp|csastar|smdrmed|aeroad|ukmcab|cactatrial/.test(n)) return 'compliance';
  if (/saferchoice|scilchem/.test(n)) return 'product-certification';
  if (/energystar/.test(n)) return 'green-building';
  if (/lorawan/.test(n)) return 'product-certification';
  if (/ghgscope/.test(n)) return 'green-building';
  if (/lbczero|bacnetbtl/.test(n)) return 'green-building';
  if (/isccbio/.test(n)) return 'supply-chain';
  return 'other';
};

const TEXT = ['query', 'searchQuery', 'keyword', 'keywords', 'searchKeyword', 'manufacturerQuery', 'brandKeyword', 'certificateHolder', 'producer', 'productQuery', 'facilityName', 'parentCompany', 'manufacturer'];
const COUNTRY = ['country', 'countryFilter'];
const MAX = ['maxItems', 'maxPages'];

const out = [];
for (const a of items) {
  const known = schemaMap[a.name] || null;
  const fields = known?.fields || [];
  const pick = (cands) => cands.find((c) => fields.includes(c)) || null;
  out.push({
    id: a.id,
    slug: a.name,
    title: a.title,
    url: `https://apify.com/clestigon/${a.name}`,
    description: (a.description || '').split('\n').filter(Boolean)[0]?.slice(0, 240) || '',
    category: CATEGORY(a.name),
    isPublic: !!a.isPublic,
    schemaKnown: !!known,
    inputFields: fields,
    map: {
      query: pick(TEXT),
      country: pick(COUNTRY),
      maxItems: pick(MAX),
    },
  });
}

fs.mkdirSync('E:/OpenClaw Workspace/projects/apify-esg-mcp-hub/src', { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 2), 'utf8');
console.log('WRITTEN', out.length, '| with schema:', out.filter((o) => o.schemaKnown).length);
for (const o of out) console.log(o.category.padEnd(22), o.slug, '| q=' + o.map.query, 'c=' + o.map.country);

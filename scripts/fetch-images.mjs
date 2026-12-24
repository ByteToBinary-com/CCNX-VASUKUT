import { mkdir, writeFile } from 'node:fs/promises';
import { images, imageFile } from '../src/images.mjs';
await mkdir('public/images',{recursive:true});
for (const image of Object.values(images)) {
  try {
    const response=await fetch(image.url,{headers:{'User-Agent':'VasuKutCarbonExchange/1.0 (static project catalogue; public domain image cache)'},signal:AbortSignal.timeout(30000)});
    if(!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw Error(`HTTP ${response.status}`);
    await writeFile(`public/images/${imageFile(image)}`,Buffer.from(await response.arrayBuffer()));
    console.log(`Cached ${image.key}`);
  } catch(e) { console.warn(`Could not cache ${image.key}; browser will use source image: ${e.message}`); }
}

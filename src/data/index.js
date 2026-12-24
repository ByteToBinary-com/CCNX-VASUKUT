import a from './projects-0.json';
import b from './projects-1.json';
import c from './projects-2.json';
import d from './projects-3.json';
import e from './projects-4.json';
import f from './projects-5.json';
import g from './projects-6.json';
import {parseCatalog} from '../catalog.mjs';
export const projects = parseCatalog([...a,...b,...c,...d,...e,...f,...g]);

// Compacta os cachorros exportados do Blender (meshopt). Uso: node tools/pack-dogs.mjs entrada.glb kids/dog_x.glb
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune, resample, meshopt, dedup, weld} from '@gltf-transform/functions';
import {MeshoptEncoder} from 'meshoptimizer';
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder});
const [src,out] = process.argv.slice(2);
const doc = await io.read(src);
await doc.transform(resample({tolerance:5e-4}),dedup(),prune({keepAttributes:true}),meshopt({encoder:MeshoptEncoder,level:'medium',quantizePosition:14}));
console.log(doc.getRoot().listAnimations().map(a=>a.getName()).join(','), doc.getRoot().listMaterials().map(m=>m.getName()).join(','));
await io.write(out,doc);

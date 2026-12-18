// Converte os pacotes Quaternius (CC0) em arquivos pequenos para o jogo: corpos, cabelos e animações.
// Uso: baixe os pacotes "Universal Base Characters" e "Universal Animation Library" (Standard, CC0) da Quaternius,
// copie os .gltf/.bin/.png dos corpos e cabelos para ../w/ e rode: node tools/pack-kids.mjs kids/
// (precisa de @gltf-transform/core, functions, extensions e meshoptimizer). As texturas foram reduzidas à parte (JPG).
import {NodeIO, Document} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune, resample, quantize, meshopt, dedup} from '@gltf-transform/functions';
import {MeshoptEncoder} from 'meshoptimizer';
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder});
const W = process.env.KIDS_SRC || '../w/', OUT = process.argv[2], ONLY = process.argv[3];
import {readFileSync} from 'fs';
const KEEP_ATTR = ['POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0'];

async function body(file,out,female){
  const doc = await io.read(W+file), root = doc.getRoot();
  for(const m of root.listMeshes()) for(const p of m.listPrimitives()){
    for(const s of p.listSemantics()) if(!KEEP_ATTR.includes(s)) p.setAttribute(s,null);
    if(female && /Superhero_Female/.test(m.getName())){
      // corpo de criança: achata o peito
      const a = p.getAttribute('POSITION'), v = [];
      for(let i=0;i<a.getCount();i++){
        a.getElement(i,v);
        const wy = Math.max(0,1-Math.abs(v[1]-1.32)/0.13), wx = Math.max(0,1-Math.abs(v[0])/0.2);
        const w = Math.min(1,wy*1.6)*Math.min(1,wx*1.6);
        if(v[2]>0.04 && w>0){v[2] = v[2]-(v[2]-0.04)*0.75*w; a.setElement(i,v)}
      }
    }
  }
  // piscada feita no Blender (tools/face-blink-blender.py): vira um morph target "blink" no corpo e nos cílios
  const blink = JSON.parse(readFileSync(new URL('face/'+file.replace('.gltf','_blink.json'),import.meta.url)));
  for(const n of root.listNodes()){
    const b = blink[n.getName()], mesh = n.getMesh();
    if(!b || !mesh || !Object.keys(b.delta).length) continue;
    const p = mesh.listPrimitives()[0], cnt = p.getAttribute('POSITION').getCount(), arr = new Float32Array(cnt*3);
    if(cnt!==b.count) throw new Error('vértices diferentes em '+n.getName());
    for(const [i,d] of Object.entries(b.delta)) arr.set(d,i*3);
    const acc = doc.createAccessor().setType('VEC3').setArray(arr).setBuffer(root.listBuffers()[0]);
    p.addTarget(doc.createPrimitiveTarget('blink').setAttribute('POSITION',acc));
    mesh.setWeights([0]).setExtras({...mesh.getExtras(),targetNames:['blink']});
  }
  for(const t of root.listTextures()) t.dispose();
  for(const m of root.listMaterials()) m.setNormalTexture(null);
  await finish(doc,out);
}
async function hair(file,out){
  const doc = await io.read(W+file), root = doc.getRoot();
  for(const m of root.listMeshes()) for(const p of m.listPrimitives()) for(const s of p.listSemantics()) if(!KEEP_ATTR.includes(s)) p.setAttribute(s,null);
  for(const t of root.listTextures()) t.dispose();
  await finish(doc,out);
}
const CLIPS = ['Idle_Loop','Walk_Loop','Jog_Fwd_Loop','Sprint_Loop','Jump_Start','Jump_Loop','Jump_Land','Crouch_Idle_Loop','Crouch_Fwd_Loop',
  'Fixing_Kneeling','Dance_Loop','Interact','Push_Loop','Hit_Chest','PickUp_Table','Idle_Talking_Loop','Sitting_Idle_Loop','Roll','Punch_Jab'];
async function anims(out){
  // documento novo só com o esqueleto e os clipes escolhidos
  const src = await io.read('../q/ual/Universal Animation Library[Standard]/Unreal-Godot/UAL1_Standard.glb');
  const doc = new Document(), buf = doc.createBuffer(), map = new Map(), scene = doc.createScene();
  const copyNode = (n,parent) => {
    const m = doc.createNode(n.getName()).setTranslation(n.getTranslation()).setRotation(n.getRotation()).setScale(n.getScale());
    map.set(n,m); parent ? parent.addChild(m) : scene.addChild(m);
    for(const c of n.listChildren()) copyNode(c,m);
  };
  for(const n of src.getRoot().getDefaultScene().listChildren()) if(!n.getMesh()) copyNode(n,null);
  for(const a of src.getRoot().listAnimations()){
    if(!CLIPS.includes(a.getName())) continue;
    const b = doc.createAnimation(a.getName());
    for(const c of a.listChannels()){
      const path = c.getTargetPath(), node = c.getTargetNode(), name = node.getName();
      if(path==='scale' || (path==='translation' && name!=='pelvis') || /^(index|middle|pinky|ring|thumb)_/.test(name)) continue;
      const sm = c.getSampler();
      const acc = x => doc.createAccessor().setType(x.getType()).setArray(x.getArray().slice()).setBuffer(buf);
      const ns = doc.createAnimationSampler().setInput(acc(sm.getInput())).setOutput(acc(sm.getOutput())).setInterpolation(sm.getInterpolation());
      b.addSampler(ns).addChannel(doc.createAnimationChannel().setTargetNode(map.get(node)).setTargetPath(path).setSampler(ns));
    }
  }
  await doc.transform(resample({tolerance:5e-4}),prune(),meshopt({encoder:MeshoptEncoder,level:'medium'}));
  await io.write(OUT+out,doc);
}
async function finish(doc,out,anim){
  await doc.transform(prune({keepAttributes:true}),dedup(),meshopt({encoder:MeshoptEncoder,level:'medium',quantizePosition:16}));
  await io.write(OUT+out,doc);
}
await body('Superhero_Male_FullBody.gltf','kid_m.glb',false);
await body('Superhero_Female_FullBody.gltf','kid_f.glb',true);
if(ONLY!=='bodies') for(const h of ['Hair_SimpleParted','Hair_Buzzed','Hair_Long','Hair_Buns','Hair_BuzzedFemale']) await hair(h+'.gltf',h.replace('Hair_','hair_').toLowerCase()+'.glb');
if(ONLY!=='bodies') await anims('anims.glb');

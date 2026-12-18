# Limpa os cachorros da Quaternius no Blender (bpy 5.3) usando as skills blender-asset-qa e blender-export-pipelines.
# Uso: baixe Husky.gltf e ShibaInu.gltf (Ultimate Animated Animal Pack, CC0) para ../dogsrc/ e rode com o python do bpy;
# depois: node tools/pack-dogs.mjs <saida>_raw.glb kids/dog_<nome>.glb
import bpy, sys, json
S='.claude/skills'
sys.path[:0]=[S+'/blender-asset-qa/scripts',S+'/blender-export-pipelines/scripts']
import qa_check, check_export
KEEP={'Idle','Idle_2_HeadLow','Walk','Gallop','Attack','Eating'}
HEIGHT={'Husky':0.72,'ShibaInu':0.56}
OUT='../bwork/'
for name in ['Husky','ShibaInu']:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=f'../dogsrc/{name}.gltf')
    for o in list(bpy.data.objects):
        if o.type=='MESH' and o.parent is None: bpy.data.objects.remove(o)   # esfera solta
    for a in list(bpy.data.actions):
        if a.name not in KEEP: bpy.data.actions.remove(a)
    arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
    me=[o for o in bpy.data.objects if o.type=='MESH'][0]
    s=HEIGHT[name]/me.dimensions.z
    arm.scale=(s,s,s)
    print(name,'mesh',me.name,'scale',round(s,4),'mats',[(m.name,tuple(round(c,2) for c in m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value)[:3],sum(1 for p in me.data.polygons if p.material_index==i)) for i,m in enumerate(me.data.materials)])
    r=qa_check.run(objects=[me.name], profile='game')
    print('QA',{k:r.get(k) for k in ('pass','errors','warnings')})
    for o in bpy.data.objects: o.select_set(True)
    f=OUT+name.lower()+'_raw.glb'
    bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', export_animations=True, export_animation_mode='ACTIONS',
        export_force_sampling=True, export_optimize_animation_size=True, export_def_bones=True, export_yup=True,
        export_texcoords=False, export_apply=False)
    c=check_export.run(file=f, require=['skin','animation'])
    print('CHECK',json.dumps({k:c.get(k) for k in ('ok','pass','errors','warnings','dimensions','actions','animations','tris')},default=str)[:900])

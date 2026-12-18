# Piscada: cria a forma "blink" (pálpebra de cima gira sobre o olho) no Blender e exporta só os deslocamentos.
# Uso (python do bpy 5.3): python tools/face-blink-blender.py -- Superhero_Male_FullBody <pasta dos .gltf da Quaternius>/
# Gera tools/face/<nome>_blink.json e imagens de conferência; tools/pack-kids.mjs injeta a forma no glb.
import bpy, math, sys, mathutils
from mathutils import Vector, Matrix
D=sys.argv[sys.argv.index('--')+2] if len(sys.argv)>sys.argv.index('--')+2 else '../w/'
f=sys.argv[sys.argv.index('--')+1]; OUT='tools/face/'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=D+f+'.gltf')
body=[o for o in bpy.data.objects if o.type=='MESH' and o.name.startswith('Super')][0]
eyes=bpy.data.objects['Eyes']
ev=[eyes.matrix_world@v.co for v in eyes.data.vertices]
inv=body.matrix_world.inverted()
def shape(name,fn,body):
    inv=body.matrix_world.inverted()
    if not body.data.shape_keys: body.shape_key_add(name='Basis',from_mix=False)
    k=body.shape_key_add(name=name,from_mix=False); n=0
    for side in (1,-1):
        pts=[v for v in ev if v.x*side>0]
        c=sum(pts,Vector())/len(pts); r=max((p-c).length for p in pts)
        for i,v in enumerate(body.data.vertices):
            w=body.matrix_world@v.co; p=fn(w,c,r)
            if p is not None: k.data[i].co=inv@p; n+=1
    print(name,'moved',n)
    return k
def blink(w,c,r):
    d=w-c; dist=d.length
    if dist>r*1.6 or dist<r*0.7: return None
    fy=-d.y   # frente = -y
    if fy<-0.1*r or abs(d.x)>r*1.2: return None
    th=math.atan2(d.z,max(fy,1e-4))       # ângulo acima da frente do olho
    if th<-0.1: # pálpebra de baixo: sobe um pouco
        wt=max(0,1-(dist-r)/(0.45*r))*min(1,(-th)/0.5)
        if wt<=0: return None
        rot=Matrix.Rotation(-0.22*wt,4,'X')
    else:
        rad=max(0,min(1,1-(dist-1.02*r)/(0.45*r)))
        ang=max(0,min(1,1-(th-0.85)/0.45))
        wt=rad*ang
        if wt<=0: return None
        rot=Matrix.Rotation(1.05*wt,4,'X')   # gira para baixo em torno do eixo x que passa pelo centro do olho
    p=c+(rot@d)
    q=p-c
    if q.length<r*1.04: p=c+q.normalized()*r*1.04
    return p
shape('blink',blink,body); brows=bpy.data.objects['Eyebrows']; shape('blink',(lambda w,c,r: None if (w-c).length>1.28*r else blink(w,c,r)) if 'Female' in f else (lambda w,c,r: None),brows)
bpy.ops.wm.save_as_mainfile(filepath=OUT+f+'_face.blend')
# render rápido: neutro e piscando
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=16; sc.cycles.device='CPU'
sc.render.resolution_x=sc.render.resolution_y=360
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam
cam.data.lens=85; hz=sum(ev,Vector()).z/len(ev)
cam.location=(0.12,-0.75,hz+0.02); cam.rotation_euler=(math.radians(90),0,math.radians(9))
for loc,e in [((1,-2,3),800),((-2,-1,2),300)]:
    L=bpy.data.objects.new('l',bpy.data.lights.new('l','POINT')); L.data.energy=e; L.location=loc; sc.collection.objects.link(L)
sc.world=bpy.data.worlds.new('w'); sc.world.color=(0.5,0.5,0.55)
kb=body.data.shape_keys.key_blocks
for val in (0,1):
    kb['blink'].value=val; brows.data.shape_keys.key_blocks['blink'].value=val; sc.render.filepath=OUT+f'{f}_blink{val}.png'; bpy.ops.render.render(write_still=True)
# exporta só os deslocamentos (eixos do glTF: x, z, -y) na ordem dos vértices, para injetar no glTF original
import json
res={}
for o in (body,brows):
    kk=o.data.shape_keys.key_blocks; basis=kk['Basis'].data; bk=kk['blink'].data
    out={'count':len(basis),'pos':[],'delta':{}}
    for i in range(len(basis)):
        a=basis[i].co; d=bk[i].co-a
        if d.length>1e-6: out['delta'][i]=[d.x,d.z,-d.y]
        if i<3: out['pos'].append([a.x,a.z,-a.y])
    res[o.name]=out; print(o.name,'deltas',len(out['delta']),'of',out['count'])
json.dump(res,open(OUT+f+'_blink.json','w'))

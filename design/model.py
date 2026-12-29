"""Original procedural pocket terminal, created for ashar.site.
Regenerate: blender -b -t 6 --python design/model.py
Outputs the studio poster and the same three assembly groups as a lightweight glTF.
"""
import bpy, math, random, os
from mathutils import Vector
from pathlib import Path
R=Path(__file__).resolve().parents[1]; OUT=R/'public/bench'; OUT.mkdir(exist_ok=True)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
random.seed(42)
def lin(x):
    x=x/255
    return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
def rgb(hex):
    return tuple(lin(int(hex[i:i+2],16)) for i in [0,2,4])+(1,)
def mat(name,h,rough,metal=0):
    m=bpy.data.materials.new(name); m.diffuse_color=rgb(h); m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF"); p.inputs['Base Color'].default_value=rgb(h); p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal
    return m
orange=mat('tangerine · printed nylon','ef5623',.37)
dark=mat('charcoal · elastomer','282923',.49)
case=mat('stone · ceramic polymer','ddd8c6',.40)
shell=mat('graphite · housing','3b3c34',.39)
paper=mat('paper · e-ink','b2bd95',.40)
plate=mat('olive · solder mask','3c6251',.43,.1)
gold=mat('brass · pads','cb9d4e',.34,.63)
trace=mat('etched copper','739275',.47,.23)
metal=mat('brushed alloy','a8aba6',.28,.72)
black=mat('graphite','171b18',.54)
white=mat('silk','e3e2ce',.54)
ink=mat('ink · LCD','30392c',.66)
tan=mat('ceramic · SMD','b3a486',.52)
ruby=mat('red · LED','d94a29',.36)
parts={'Housing':[],'Board':[],'Top':[]}
group='Housing'
def add(o,m,n):
    o.name=n; o.data.materials.append(m); parts[group].append(o);return o
def obj_mesh(name,verts,faces,material):
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj);return add(obj,material,name)
def rr(w,h,d,x,y,z,r,m,name,b=.012):
    # Rounded rectangular extrusion. A fine bevel only on the top and bottom edges.
    r=min(r,w/2-.0001,h/2-.0001); pts=[]
    for cx,cy,theta in [(w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)]:
        for i in range(9):
            a=math.radians(theta+i*90/8); pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    N=len(pts); vertices=[(x+a,y+c,z+dz) for dz in (-d/2,d/2) for a,c in pts]
    faces=[tuple(range(N-1,-1,-1)),tuple(range(N,2*N))]+[(i,(i+1)%N,N+(i+1)%N,N+i) for i in range(N)]
    o=obj_mesh(name,vertices,faces,m)
    if b:
        mod=o.modifiers.new('edge breaks','BEVEL');mod.width=min(d/3,b);mod.segments=3;mod.limit_method='ANGLE';mod.angle_limit=.54
        o.modifiers.new('studio normals','WEIGHTED_NORMAL')
    return o
def box(w,h,d,x,y,z,m,name,b=0):
    return rr(w,h,d,x,y,z,min(.06,w/6,h/6),m,name,b)
def cyl(rad,height,x,y,z,m,name,n=48,bevel=.008):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=rad,depth=height,location=(x,y,z));o=bpy.context.object;add(o,m,name)
    if bevel:
        mod=o.modifiers.new('rim','BEVEL');mod.width=min(height/4,rad/5,bevel);mod.segments=2
        o.modifiers.new('weighted normals','WEIGHTED_NORMAL')
    return o
def txt(s,x,y,z,size,m,name,center=False):
    cu=bpy.data.curves.new(name,'FONT');cu.body=s;cu.size=size;cu.align_x='CENTER' if center else 'LEFT';cu.extrude=.0003;cu.resolution_u=3
    obj=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(obj);obj.location=(x,y,z);return add(obj,m,name)
def tracepath(points,width,z,matl,name):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=width;cu.bevel_resolution=0;cu.resolution_u=1
    s=cu.splines.new('POLY');s.points.add(len(points)-1)
    for p,(x,y) in zip(s.points,points):p.co=(x,y,z,1)
    obj=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(obj);return add(obj,matl,name)
def screw(x,y,z,rad=.061):
    cyl(rad,.024,x,y,z,metal,'captive screw',24)
    a=box(rad*1.3,rad*.25,.006,x,y,z+.013,black,'screw cut')
    b=box(rad*.25,rad*1.3,.006,x,y,z+.0135,black,'screw cut')
def smd(x,y,z,w=.15,rot=False):
    h=w*.51
    rr(w,h,.048,x,y,z,.008,tan,'ceramic capacitor',.003)
    for a in (-1,1):box(w*.19,h+.003,.049,x+a*w*.4,y,z,metal,'termination')
def chip(x,y,z,w,h,name):
    rr(w,h,.105,x,y,z,.07,black,name,.013)
    for a in [-1,1]:
        for i in range(9):box(.097,.027,.017,x+a*(w/2+.021),y-h*.4+i*h*.1,z-.042,metal,'contact')
        for i in range(9):box(.027,.096,.017,x-w*.4+i*w*.1,y+a*(h/2+.022),z-.042,metal,'contact')
    cyl(.021,.003,x-w*.35,y+h*.31,z+.054,white,'pin one',15,0)
# Flame-orange printed case, distinct stacked fabrication lines and soft feet
rr(4,2.84,.32,0,0,.0,.34,orange,'main nylon shell',.05)
for z in (-.14,-.1,-.06,-.02,.02,.06,.10,.14):rr(4.005,2.845,.008,0,0,z,.34,orange,'print strata',0)
rr(3.78,2.62,.07,0,0,.173,.25,dark,'interior gasket',.012)
rr(3.52,2.38,.055,0,0,.21,.19,shell,'inner tray',.008)
for x in [-1.62,1.62]:
    for y in [-1.04,1.04]:
        cyl(.105,.16,x,y,.31,gold,'threaded insert')
        cyl(.045,.01,x,y,.393,dark,'threaded well',24,0)
        cyl(.19,.09,x,y,-.18,dark,'rubber foot')
for i in range(14):
    x=-1.16+i*.18;rr(.09,.5,.036,x,.38,.245,.04,dark,'internal ribs',.004)
for i in range(8):rr(.06,.13,.16,-1.49+i*.13,-1.4,.02,.02,dark,'front relief',.002)
# Circuit board, etched routing & soldered parts
group='Board'; B=.985
rr(3.84,2.64,.067,0,0,B,.23,plate,'printed circuit board',.012)
for x in [-1.62,1.62]:
    for y in [-1.03,1.03]:
        cyl(.097,.012,x,y,B+.039,gold,'mounting pad',32,0)
        cyl(.045,.013,x,y,B+.047,black,'hole',24,0)
for i in range(13):
    o=i*.047
    tracepath([(-1.48,-.83+o),(-.84,-.83+o),(-.57,-.56+o),(.04,-.56+o),(.22,-.38+o),(.56,-.38+o)],.007,B+.041,trace,'bus')
for i in range(8):
    o=i*.055
    tracepath([(-1.46+o,.78),(-1.46+o,.55),(-1.13+o,.22),(-.5+o,.22)],.007,B+.041,trace,'signal')
for i in range(22):cyl(.028,.009,-1.45+i*.14,-1.17,B+.04,gold,'test pad',12,0)
chip(-.46,.27,B+.11,.8,.73,'processor');txt('ARM',-.69,.27,B+.168,.14,white,'package'); txt('Field / 01',-.69,.10,B+.168,.083,white,'package')
chip(.68,-.42,B+.11,.61,.43,'power manager')
rr(.85,.60,.13,.8,.56,B+.115,.06,metal,'RF shield',.017)
txt('Radio',.57,.55,B+.184,.12,dark,'can mark')
for i in range(8):smd(-1.43+i*.2,-.76,B+.074,.11)
for i in range(4):smd(1.48,-.7+i*.23,B+.075,.14)
for y in [-.1,.2,.5]:smd(-1.38,y,B+.075,.19)
rr(.63,.37,.19,.70,-1.23,B+.14,.06,metal,'USB connector',.014);rr(.42,.029,.088,.70,-1.420,B+.14,.01,dark,'USB-C socket',.006)
for i in range(6):
    for j in range(2):
        cyl(.036,.11,-.60+i*.15,.93+j*.13,B+.095,gold,'header',12,0)
txt('ashar.site',-.02,-1.1,B+.04,.095,white,'board silk');txt('Rev. A',1.2,.93,B+.04,.105,white,'board revision')
# Enclosure, display window, handwheel and tactile controls.
group='Top'; T=1.90
rr(4.03,2.87,.17,0,0,T,.34,case,'sand panel',.031)
rr(3.91,2.73,.036,0,0,T-.091,.3,dark,'lower lip',.009)
rr(2.56,1.67,.11,-.47,.14,T+.133,.14,black,'display bezel',.018)
rr(2.36,1.46,.021,-.47,.14,T+.199,.087,paper,'paper LCD',.005)
txt('arm.',-1.46,.11,T+.214,.52,ink,'display logotype')
txt('Pocket terminal',-1.44,-.145,T+.215,.145,ink,'display title')
for i in range(11):box(.054,.036*(1+((i*3+((i//2)*2))%7)),.004,.05+i*.044,.28,T+.216,ink,'display graph')
for i in range(3):box(.07,.07,.004,-1.42+i*.10,.70,T+.215,ink,'pixel')
box(.56,.012,.003,-1.13,-.34,T+.214,ink,'screen baseline')
txt('01',.35,-.35,T+.215,.091,ink,'screen number')
# Two lower oblong keys with orange-hot 'return'.
for i,(x,m,label) in enumerate([(-1.34,shell,'–'),(-.85,shell,'+'),(-.20,orange,'enter')]):
    w=.43 if i<2 else .71
    rr(w,.30,.042,x,-.94,T+.102,.115,dark,'key cup',.006)
    rr(w-.037,.26,.075,x,-.938,T+.143,.09,m,'soft key',.011)
    txt(label,x,-.973,T+.184,.125,white if i<2 else black,'key legend',True)
# Finned mechanical encoder. Ribs are modeled, not painted.
cyl(.45,.041,1.25,.48,T+.108,dark,'encoder seat')
N=96;v=[];faces=[]
for z,f in [(0,.95),(.03,1),(.21,1),(.241,.92)]:
    for i in range(N):
        a=2*math.pi*i/N;r=(.335 if i%4 in (1,2) else .355)*f
        v.append((1.25+r*math.cos(a),.48+r*math.sin(a),T+.14+z))
for k in range(3):
    for i in range(N):
        j=(i+1)%N;faces.append((k*N+i,k*N+j,(k+1)*N+j,(k+1)*N+i))
faces+=[tuple(range(N-1,-1,-1)),tuple(range(3*N,4*N))]
obj_mesh('knurled rotary encoder',v,faces,black)
cyl(.285,.012,1.25,.48,T+.386,shell,'encoder top',64,.003)
box(.044,.14,.005,1.25,.66,T+.396,orange,'encoder pointer',.001)
for i in range(11):
    a=math.radians(-37+i*25)
    cyl(.011,.004,1.25+.49*math.cos(a),.48+.49*math.sin(a),T+.088,dark,'dial tick',12,0)
for j in range(3):
    for i in range(7):
        cyl(.031,.006,.89+i*.113,-.77+j*.13,T+.088,black,'perforation',16,0)
txt('Field unit',.86,-.985,T+.093,.115,dark,'engraving')
for x in [-1.72,1.72]:
    for y in [-1.16,1.16]:screw(x,y,T+.091)
# Assign groups and bake down into three drawable meshes for runtime.
for name,objs in parts.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    bpy.ops.object.convert(target='MESH');bpy.ops.object.join()
    joined=bpy.context.object;joined.name=name
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
model=[bpy.data.objects[n] for n in parts]
bpy.ops.object.select_all(action='DESELECT')
for o in model:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(OUT/'pocket-terminal.glb'),export_format='GLB',use_selection=True,export_yup=True,export_cameras=False,export_lights=False,export_texcoords=False,export_normals=True,export_tangents=False,export_animations=False)
# Photographed on a neutral studio cyc; transparent object pass, neutral floor shadow.
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.27))
ground=bpy.context.object;ground.name='shadow catcher';ground.is_shadow_catcher=True
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=40;scene.cycles.use_denoising=False
scene.render.film_transparent=True;scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.55,.57,.53,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.7
def point(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def area(n,loc,p,power,size,color):
    light=bpy.data.lights.new(n,'AREA');light.energy=power;light.shape='DISK';light.size=size;light.color=color
    o=bpy.data.objects.new(n,light);bpy.context.collection.objects.link(o);o.location=loc;point(o,p)
area('north window',(-4.5,-3,8),(0,0,1),920,5.5,(1,.94,.85))
area('stripbox',(4,3.8,5),(0,0,1),740,4,(.84,.91,1))
area('front fill',(2,-6,3),(0,0,1),200,3,(1,.91,.85))
ca=bpy.data.cameras.new('perspective');co=bpy.data.objects.new('perspective',ca);bpy.context.collection.objects.link(co);scene.camera=co;co.location=(5.2,-8.4,6.8);point(co,(0,0,.98));ca.type='ORTHO';ca.ortho_scale=6.0
scene.render.resolution_x=1120;scene.render.resolution_y=992;scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA';scene.render.filepath=str(OUT/'pocket-render.png')
bpy.ops.render.render(write_still=True)
# Second photographic view also works without WebGL.
for name,distance in [('Board',-.50),('Top',-1.22)]:
    bpy.data.objects[name].location.z+=distance
co.location=(4.7,-8.7,7.0);point(co,(0,0,.43))
scene.render.filepath=str(OUT/'pocket-assembled.png')
bpy.ops.render.render(write_still=True)

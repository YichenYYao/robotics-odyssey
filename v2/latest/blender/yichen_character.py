# Blender 4.x: create the original stylized character and export modular mesh data.
import bpy, math, json, os
from mathutils import Vector
from math import sin, cos, pi
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
parts={}
def mat(name,hex):
    m=bpy.data.materials.new(name); m.diffuse_color=tuple(int(hex[i:i+2],16)/255 for i in (0,2,4))+(1,); return m
colors={'skin':'e4b99a','hair':'252126','hairLight':'3c3030','eye':'f5eee7','iris':'322a29','brow':'31282a','lip':'b87970','glasses':'25282c','shirt':'347e84','pants':'26384d','shoe':'eeeae2','white':'eee9de','trim':'d6b665'}
materials={k:mat(k,v) for k,v in colors.items()}
# Coordinates here are game coordinates. Blender is Z-up and front is -Y.
def xyz(p):return (p[0],-p[2],p[1])
def add(key, name, verts, faces, material):
    mesh=bpy.data.meshes.new(name);mesh.from_pydata([xyz(v) for v in verts],[],faces);mesh.update()
    ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob);ob.data.materials.append(materials[material])
    for p in mesh.polygons:p.use_smooth=True
    parts.setdefault(key,[]).append((ob,material));return ob
def ell(key,name,p,s,material,n=16,m=10,tilt=0,jaw=False):
    verts=[];faces=[]
    for j in range(m+1):
        t=pi*j/m
        for i in range(n):
            a=2*pi*i/n;x=s[0]*sin(t)*cos(a);y=s[1]*cos(t);z=s[2]*sin(t)*sin(a)
            if jaw and y<0:x*=1+.30*y/s[1]
            verts.append((p[0]+x*cos(tilt)-y*sin(tilt),p[1]+x*sin(tilt)+y*cos(tilt),p[2]+z))
    for j in range(m):
        for i in range(n):
            a=j*n+i;b=j*n+(i+1)%n;faces.append((a,b,b+n,a+n))
    return add(key,name,verts,faces,material)
def tube(key,name,pts,r,material,n=7,closed=False):
    vs=[];fs=[];N=len(pts)
    for i,p in enumerate(pts):
        d=Vector(pts[(i+1)%N] if closed or i<N-1 else p)-Vector(pts[(i-1)%N] if closed or i else p);d.normalize()
        a=d.cross(Vector((0,0,1)))
        if a.length<.01:a=d.cross(Vector((0,1,0)))
        a.normalize();b=d.cross(a).normalized()
        rad=r[i] if isinstance(r,list) else r
        for j in range(n):vs.append(tuple(Vector(p)+rad*(a*cos(j*2*pi/n)+b*sin(j*2*pi/n))))
    for i in range(N if closed else N-1):
        for j in range(n):fs.append((i*n+j,i*n+(j+1)%n,((i+1)%N)*n+(j+1)%n,((i+1)%N)*n+j))
    if not closed:fs.extend([tuple(range(n-1,-1,-1)),tuple(range((N-1)*n,N*n))])
    return add(key,name,vs,fs,material)
# Head is centered at origin for articulated reuse. Oval jaw, ears, eyelids, parted sculpted hair.
ell('head','Face / tapered jaw',(0,-.015,0),(.217,.252,.19),'skin',24,14,jaw=True)
for q in (-1,1):
    ell('head','Ear',(q*.207,-.025,0),(.041,.069,.042),'skin',12,8)
    ell('head','Eye white',(q*.079,.018,.176),(.046,.021,.020),'eye',14,8)
    ell('head','Iris',(q*.079,.018,.195),(.018,.019,.009),'iris',12,8)
    ell('head','Eye highlight',(q*.079-.006,.027,.204),(.007,.007,.004),'eye',8,6)
    tube('head','Eyebrow',[(q*.031,.065,.19),(q*.074,.078,.192),(q*.12,.065,.177)],.011,'brow')
ell('head','Nose',(0,-.033,.188),(.033,.055,.046),'skin',14,8)
tube('head','Lips',[(-.043,-.105,.166),(-.017,-.110,.178),(0,-.112,.182),(.017,-.110,.178),(.043,-.105,.166)],.007,'lip')
# Hair cap upper/back and asymmetrical swept locks, leaving brows exposed.
ell('head','Hair crown',(0,.118,-.045),(.236,.185,.201),'hair',20,12)
for q in (-1,1):
    ell('head','Sideburn',(q*.203,.055,-.015),(.044,.121,.107),'hair',12,8)
    for j in range(4):
        x=q*(.037+j*.044)
        tube('head','Swept fringe',[(q*.015,.247,.058),(x*.55,.227,.133),(x,.165-j*.011,.183),(q*(.065+j*.044),.100-j*.012,.17)],[.04,.055,.043,.009],'hairLight' if j==1 else 'hair',8)
for q in (-1,1):
    pts=[(q*.093+.068*cos(t*2*pi/24),.019+.054*sin(t*2*pi/24),.215) for t in range(24)]
    tube('glasses','Round spectacle frame',pts,.009,'glasses',6,True)
    tube('glasses','Temple',[(q*.16,.03,.21),(q*.223,.028,.04),(q*.215,.015,-.025)],.008,'glasses',6)
tube('glasses','Bridge',[(-.025,.033,.218),(0,.044,.221),(.025,.033,.218)],.008,'glasses',6)
# Rounded clothing silhouette / editable modular limbs, local pivots match the web animation.
def loft(key,name,rings,material,n=16):
    vs=[];fs=[]
    for y,x,z in rings:
        for i in range(n):
            a=i*2*pi/n
            vs.append((x*cos(a),y,z*sin(a)))
    for j in range(len(rings)-1):
        for i in range(n):
            a=j*n+i;b=j*n+(i+1)%n;fs.append((b,a,a+n,b+n))
    fs += [tuple(range(n)),tuple(range((len(rings)-1)*n,len(rings)*n))[::-1]]
    return add(key,name,vs,fs,material)
loft('torso','Tailored shirt', [(-.31,.17,.12),(-.27,.215,.144),(-.12,.218,.153),(.10,.256,.162),(.215,.273,.145),(.26,.19,.118),(.29,.096,.082)],'shirt')
ell('torso','Neck',(0,.29,0),(.083,.109,.08),'skin',12,8)
loft('torso','Waist and hips',[(-.40,.175,.116),(-.33,.226,.137),(-.24,.209,.127)],'pants')
loft('arm','Upper sleeve',[(-.24,.075,.08),(-.17,.097,.099),(-.03,.113,.104),(.045,.09,.087)],'shirt',12)
ell('arm','Forearm',(0,-.30,0),(.073,.162,.075),'skin',12,8)
ell('arm','Hand',(0,-.475,.013),(.074,.090,.055),'skin',12,8)
loft('leg','Trouser leg',[(-.47,.085,.085),(-.40,.104,.105),(-.22,.107,.105),(-.04,.116,.115),(.045,.106,.103)],'pants',12)
ell('leg','Shoe',(0,-.48,.064),(.115,.074,.17),'shoe',12,8)
# Move modular components into an assembled character for editing in Blender.
data={}
for key,objects in parts.items():
    data[key]=[]
    for ob,material in objects:
        mesh=ob.data;mesh.calc_loop_triangles()
        data[key].append({'name':ob.name,'color':colors[material],'role':material,
        'v':[round(c,4) for v in mesh.vertices for c in (v.co.x,v.co.z,-v.co.y)],
        'i':[i for tri in mesh.loop_triangles for i in tri.vertices]})
        off={'head':(0,1.56,0),'glasses':(0,1.56,0),'torso':(0,1.05,0),'arm':(.34,1.24,0),'leg':(.14,.72,0)}[key]
        ob.location=xyz(off)
        if key in ('arm','leg'):
            dup=ob.copy();dup.data=ob.data;bpy.context.collection.objects.link(dup);dup.location=xyz((-off[0],off[1],0))
out=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)),'Yichen_Character.blend'))
# Compact meshes exported from Blender, rather than an image or billboard.
with open(os.path.join(out,'yichen-character-data.js'),'w') as f:f.write('export const characterParts='+json.dumps(data,separators=(',',':'))+';\n')

"""Original Kreatifan hand-off. Run in Blender 5 with -- --at 0.35,0.74.
The same continuous timeline is sampled for desktop, touch and reduced motion.
Model space: XY is the image plane. The camera faces down -Z.
"""
from pathlib import Path
import argparse
import sys
import math
import time
from math import cos, sin, pi, radians
import bpy
from mathutils import Vector, Euler, Matrix
import numpy as np
import openvdb

root = Path(__file__).resolve().parent.parent
parser = argparse.ArgumentParser()
parser.add_argument('--at', default='0.04,0.29,0.49,0.74,0.98')
parser.add_argument('--range', type=int, nargs=2)
parser.add_argument('--count',type=int,default=288)
parser.add_argument('--size',type=int,default=720)
parser.add_argument('--samples',type=int,default=5)
parser.add_argument('--out',default='preview')
parser.add_argument('--cpu',action='store_true')
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
folder = root / '.render-cache' / args.out
folder.mkdir(parents=True,exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=args.samples
scene.cycles.max_bounces=5
scene.cycles.diffuse_bounces=2
scene.cycles.glossy_bounces=3
scene.cycles.use_denoising=True
scene.cycles.use_adaptive_sampling=False
scene.cycles.denoiser='OPENIMAGEDENOISE'
scene.cycles.denoising_use_gpu=True
scene.cycles.seed=17
prefs=bpy.context.preferences.addons['cycles'].preferences
if not args.cpu:
    prefs.compute_device_type='OPTIX'
    prefs.refresh_devices()
    for dev in prefs.devices:
        dev.use=dev.type=='OPTIX'
        if dev.use:
            scene.cycles.device='GPU'
            print('KF render on',dev.name,flush=True)
scene.render.use_persistent_data=True
scene.render.film_transparent=True
scene.render.resolution_x=args.size
scene.render.resolution_y=round(args.size*.875)
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.render.image_settings.compression=15
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=.05
scene.world=bpy.data.worlds.new('Studio sky')
scene.world.color=(.50,.47,.66)

def rgb(h):
    return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))
def v(x,y,z):
    return Vector((x,y,z))
def rot(x,y,z):
    return Euler(tuple(map(radians,(x,y,z)))).to_matrix()
def mix(a,b,t):
    return a+(b-a)*t
def ease(t):
    t=max(0,min(1,t))
    return t*t*(3-2*t)
def phase(t,a,b):
    return ease((t-a)/(b-a))

def track(t,keys):
    # Nonuniform cubic Hermite spline through director-selected poses.
    if t<=keys[0][0]:return np.array(keys[0][1:],float)
    if t>=keys[-1][0]:return np.array(keys[-1][1:],float)
    for i in range(len(keys)-1):
        a,b=keys[i:i+2]
        if t>b[0]:continue
        q=keys[max(i-1,0)]
        r=keys[min(i+2,len(keys)-1)]
        qa,aa,bb,rr=[np.array(k[1:],float) for k in (q,a,b,r)]
        dt=b[0]-a[0]
        u=(t-a[0])/dt
        da=(bb-qa)*dt/(b[0]-q[0])
        db=(rr-aa)*dt/(r[0]-a[0])
        return mix(aa,bb,ease(u))+u*(1-u)*((1-u)*da-u*db)

def link(name,data=None):
    obj=bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)
    return obj
cam=link('Camera',bpy.data.cameras.new('Lens'))
scene.camera=cam
cam.data.lens=57
cam.data.sensor_width=36
cam.location=(0,0,19.8)
def light(name,p,power,size,color,aim=(0,0,0)):
    bulb=bpy.data.lights.new(name,'AREA')
    bulb.energy=power
    bulb.color=rgb(color)
    bulb.shape='DISK'
    bulb.size=size
    obj=link(name,bulb)
    obj.location=p
    obj.rotation_euler=(Vector(aim)-obj.location).to_track_quat('-Z','Y').to_euler()
    return obj
light('Window',(-5,6,8),1080,5.2,'fff2df')
light('Bounce',(6,-3,7),570,5,'e2deff')
light('Lavender edge',(4,6,-3),1370,4,'d6cfff')
light('Warm edge',(-6,-1,-2),680,4,'ffe3d0')
light('Top strip',(1,8,2),420,5,'ffffff')

materials={}
def mat(name,col,rough=.34,metal=0,coat=.08,soft=0,glow=0):
    m=bpy.data.materials.new(name)
    if not m.node_tree:m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF')
    def val(k,x):
        if k in bs.inputs:bs.inputs[k].default_value=x
    val('Base Color',(*rgb(col),1))
    val('Roughness',rough)
    val('Metallic',metal)
    val('Coat Weight',coat)
    val('Coat Roughness',.23)
    val('Subsurface Weight',soft)
    val('Subsurface Scale',.08)
    val('Emission Color',(*rgb(col),1))
    val('Emission Strength',glow)
    materials[name]=m
    return m
def box(name,position,dims,m,bevel,parent=None,segments=5):
    bpy.ops.mesh.primitive_cube_add(size=1)
    obj=bpy.context.object
    obj.name=name
    obj.dimensions=dims
    bpy.ops.object.transform_apply(location=False, rotation=False,scale=True)
    obj.parent=parent
    obj.location=position
    obj.data.materials.append(m)
    if bevel:
        b=obj.modifiers.new('Rounded edges','BEVEL')
        b.width=bevel
        b.segments=segments
        b.harden_normals=True
        obj.modifiers.new('Polished','WEIGHTED_NORMAL')
    return obj

def disc(name,pos,radius,depth,m,parent=None,bevel=.025):
    bpy.ops.mesh.primitive_cylinder_add(vertices=56,radius=radius,depth=depth)
    obj=bpy.context.object
    obj.name=name
    obj.parent=parent
    obj.location=pos
    obj.data.materials.append(m)
    b=obj.modifiers.new('Fillet','BEVEL')
    b.width=bevel
    b.segments=4
    obj.modifiers.new('Shading','WEIGHTED_NORMAL')
    return obj

def rounded(name,pos,w,h,d,r,m,parent=None,edge=.035):
    pts=[]
    for i,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
        for a in np.linspace(pi*i/2,pi*(i+1)/2,12):
            pts.append((sx*(w/2-r)+r*cos(a),sy*(h/2-r)+r*sin(a)))
    n=len(pts)
    faces=[list(range(n-1,-1,-1)),list(range(n,n*2))]
    for i in range(n):
        j=(i+1)%n
        faces.append([i,j,j+n,i+n])
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([(x,y,z)for z in [-d/2,d/2] for x,y in pts],[],faces)
    obj=link(name,mesh)
    obj.parent=parent
    obj.location=pos
    mesh.materials.append(m)
    if edge:
        mod=obj.modifiers.new('Soft edges','BEVEL')
        mod.width=edge
        mod.segments=6
        mod.angle_limit=.30
        mod.harden_normals=True
        obj.modifiers.new('Corner normals','WEIGHTED_NORMAL')
    return obj

# A physical cartridge designed around the supplied game wordmark.
case=link('MOTOPEDIA')
porcelain=mat('Ice white','eeeefa',.25,.06,.23)
purple=mat('Purple resin','8a42e4',.26,.15,.3)
seam=mat('Deep violet','402267',.25,.3)
metal=mat('Aluminium','d9d1ed',.28,.78)
gold=mat('Contacts','ffb744',.23,.65)
ink=mat('Deep ink','18142e',.29,.1,.08)
glass=mat('Window','201535',.22,.12,.3)
cream=mat('Stamp','faf5ff',.31,0,.02,0,.34)
led=mat('LED','69ffd0',.24,0,.15,0,2)
cart_w,cart_h=4.28,4.75
rounded('Back',(0,0,-.21),cart_w,cart_h,.39,.36,purple,case,.11)
rounded('Gasket',(0,0,-.005),4.21,4.67,.12,.33,seam,case,.03)
rounded('Face',(0,0,.205),cart_w,cart_h,.38,.36,porcelain,case,.115)
rounded('Inset rim',(0,.015,.395),3.82,3.24,.10,.22,seam,case,.038)
rounded('Game label',(0,.015,.443),3.71,3.13,.04,.19,glass,case,.016)
rounded('Connector',(0,-2.03,.39),2.6,.63,.09,.1,ink,case,.026)
for i in range(12):
    box('Gold pin',((i-5.5)*.2,-2.04,.442),(.137,.46,.035),gold,.017,case)
for side in [-1,1]:
    disc('Screw',(1.68*side,-1.96,.393),.104,.052,metal,case,.015)
    box('Slot',(1.68*side,-1.96,.421),(.142,.03,.013),seam,.006,case).rotation_euler.z=side*.7
for i in range(6):
    rounded('Vent',(.67+i*.185,1.94,.398),.093,.36,.031,.045,purple,case,.012).rotation_euler.z=-.35
disc('Indicator ring',(0,1.94,.395),.11,.045,metal,case,.013)
disc('Activity',(0,1.94,.422),.074,.04,led,case,.016)

def word(text,position,h,m,parent):
    data=bpy.data.curves.new('Type','FONT')
    data.body=text
    data.align_x='CENTER'
    data.align_y='CENTER'
    data.font=bpy.data.fonts.load('C:/Windows/Fonts/arialbd.ttf',check_existing=True)
    data.size=h
    data.extrude=.002
    data.bevel_depth=.002
    data.bevel_resolution=2
    data.materials.append(m)
    obj=link(text,data)
    obj.location=position
    obj.parent=parent
    return obj
word('Kreatifan',(-1.03,1.94,.404),.345,seam,case)
# Use the original image as a material. Place it under a reflective varnish.
def label():
    tex=glass.node_tree
    bs=tex.nodes.get('Principled BSDF')
    def node(kind):return tex.nodes.new('ShaderNode'+kind)
    coords=node('TexCoord')
    uv=node('VectorMath');uv.operation='MULTIPLY_ADD'
    tex.links.new(coords.outputs['Generated'],uv.inputs[0])
    uv.inputs[1].default_value=(1,1.5,1)
    uv.inputs[2].default_value=(0,-.25,0)
    logo=node('TexImage')
    logo.image=bpy.data.images.load(str(root/'assets'/'motopedia.png'))
    logo.extension='CLIP'
    tex.links.new(uv.outputs[0],logo.inputs['Vector'])
    grad=node('SeparateXYZ')
    tex.links.new(coords.outputs['Generated'],grad.inputs[0])
    ramp=node('ValToRGB')
    cr=ramp.color_ramp
    cr.elements[0].color=(*rgb('f6b260'),1)
    cr.elements[1].color=(*rgb('ffd289'),1)
    for k,c in [(.21,'ffdfad'),(.48,'fff2d6'),(.72,'fff0cb'),(.88,'ffdca6')]:
        cr.elements.new(k).color=(*rgb(c),1)
    tex.links.new(grad.outputs['Y'],ramp.inputs[0])
    blend=node('MixRGB')
    blend.blend_type='MIX'
    tex.links.new(logo.outputs['Alpha'],blend.inputs[0])
    tex.links.new(ramp.outputs[0],blend.inputs[1])
    tex.links.new(logo.outputs[0],blend.inputs[2])
    tex.links.new(blend.outputs[0],bs.inputs['Base Color'])
    tex.links.new(blend.outputs[0],bs.inputs['Emission Color'])
    bs.inputs['Emission Strength'].default_value=.24
    bs.inputs['Coat Weight'].default_value=.035
    bs.inputs['Specular IOR Level'].default_value=.045
label()
# Tiny debossed-style celestial details flank the title.
def glint(parent,pos,m,r):
    mesh=bpy.data.meshes.new('Star')
    pts=[]
    for i in range(40):
        a=i*pi/20
        pts.append((r*cos(a)**3,r*sin(a)**3*1.3,0))
    mesh.from_pydata(pts,[],[list(range(40))])
    mesh.materials.append(m)
    star=link('Spark',mesh)
    star.parent=parent
    star.location=pos
    return star
for x,y,r in [(-1.36,1,.1),(.36,-.98,.075),(.97,1.14,.14),(-1.56,-.91,.056),(-.65,-1.24,.12),(.38,.84,.045)]:
    glint(case,(x,y,.469),cream,r)
for i in range(3):
    obj=rounded('Gleam',(1.34-i*.21,-1.06,.47),.094,.24+i*.069,.021,.047,cream,case,.006)
    obj.rotation_euler.z=-.36

# Desaturate just the project, never the hands.
grade=[]
for m in list(materials.values()):
    tex=m.node_tree
    bs=tex.nodes.get('Principled BSDF')
    for socket in ('Base Color','Emission Color'):
        orig=bs.inputs[socket]
        if socket=='Emission Color' and bs.inputs['Emission Strength'].default_value==0:
            continue
        hsv=tex.nodes.new('ShaderNodeHueSaturation')
        if orig.is_linked:
            tex.links.new(orig.links[0].from_socket,hsv.inputs['Color'])
        else:
            hsv.inputs['Color'].default_value=orig.default_value
        tex.links.new(hsv.outputs[0],orig)
        grade.append(hsv)

def colorize(t):
    lost=phase(t,.112,.218)*(1-phase(t,.714,.905))
    for node in grade:
        node.inputs['Saturation'].default_value=1.-lost
        node.inputs['Value'].default_value=1.-.51*lost
    led.node_tree.nodes.get('Principled BSDF').inputs['Emission Strength'].default_value=2.15*(1-lost)

# The hand is meshed from signed distances at each pose. Closely spaced
# phalanges, palm pads and the opposable thumb share one soft surface.
class Skin:
    def __init__(self,step):
        self.step=step
        self.lo=np.array((-2.7,-2.9,-3.35))
        self.field=np.full(tuple(np.ceil(np.array([7.,5.8,7.])/step).astype(int)),1.,dtype='f')
    def paint(self,a,b,r,s,k,stretch=(1,1,1)):
        a=np.array(a,dtype='f')
        b=np.array(b,dtype='f')
        stretch=np.array(stretch,dtype='f')
        extra=(max(r,s)+k+.05)*stretch
        l=np.maximum(0,np.floor((np.minimum(a,b)-extra-self.lo)/self.step).astype(int))
        h=np.minimum(self.field.shape,np.ceil((np.maximum(a,b)+extra-self.lo)/self.step).astype(int))
        if (l>=h).any():return
        target=self.field[tuple(slice(i,j) for i,j in zip(l,h))]
        p=[((np.arange(i,j,dtype='f')*self.step+float(self.lo[n]-a[n]))/stretch[n]).reshape(tuple(-1 if z==n else 1 for z in range(3))) for n,(i,j) in enumerate(zip(l,h))]
        d=(b-a)/stretch
        if np.dot(d,d)<1e-6:
            val=np.sqrt(sum(x*x for x in p))-r
        else:
            t=np.clip(sum(x*dx for x,dx in zip(p,d))/np.dot(d,d),0,1)
            val=np.sqrt(sum((x-t*dx)**2 for x,dx in zip(p,d)))-r-(s-r)*t
        blend=np.maximum(0.,1.-np.abs(target-val)/k)
        target[:]=np.minimum(target,val)-k*.25*blend*blend
    def pad(self,center,radii,k):
        avg=min(radii)
        self.paint(center,center,avg,avg,k,np.array(radii)/avg)
    def form(self,m):
        g=openvdb.FloatGrid(background=1.)
        g.copyFromArray(self.field)
        pts,tri,quad=g.convertToPolygons(0,.03)
        mesh=bpy.data.meshes.new('Glove')
        mesh.from_pydata(pts*self.step+self.lo,[],tri.tolist()+quad.tolist())
        mesh.polygons.foreach_set('use_smooth',np.ones(len(mesh.polygons),dtype=bool))
        mesh.materials.append(m)
        obj=link('Glove',mesh)
        smooth=obj.modifiers.new('Contour','SMOOTH')
        smooth.factor=.5
        smooth.iterations=3
        return obj

# Each row gives distances along the forearm and radii of the fabric.
def tailored(name,profile,mats):
    n=64
    pts=[]
    faces=[]
    for i,(x,r,slot) in enumerate(profile):
        for j in range(n):
            a=j*2*pi/n
            pts.append((x,cos(a)*r,sin(a)*r))
        if i:
            for j in range(n):
                a=(i-1)*n+j
                b=(i-1)*n+(j+1)%n
                faces.append((a,b,b+n,a+n))
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(pts,[],faces)
    for m in mats:mesh.materials.append(m)
    for poly in mesh.polygons:
        poly.use_smooth=True
        poly.material_index=profile[1+poly.index//n][2]
    obj=link(name,mesh)
    mod=obj.modifiers.new('Turned edge','SUBSURF')
    mod.levels=1
    mod.render_levels=1
    return obj

skins=[mat('Amethyst','9246ed',.425,.03,.045,.11),mat('Honey','ff9c36',.45,.018,.044,.14)]
arms=[mat('Mandarin','ed5e0b',.46,.05,.03),mat('Iris','4819ac',.46,.05,.03)]
bands=[mat('Apricot','ffba59',.35),mat('Wisteria','b58fff',.35)]
for m in arms:
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Sheen Weight'].default_value=.24

def wrist(i,center,orient):
    # Rings share a profile so highlights travel across a smoothly folded seam.
    sleeve=tailored('Jacket',[
        (-13,1.55,0),(-5,1.16,0),(-3.95,1.01,0),(-3.7,1,0),
        (-3.48,.99,0),(-3.31,1.016,0),(-3.24,.99,0),(-3.13,.935,0),
        (-3.08,.92,0),(-3.02,.96,0),(-2.8,.95,0),(-2.63,.94,0),
        (-2.47,.91,0),(-2.35,.82,0),(-2.30,.75,0),(-2.29,.6,0),
        (-2.27,.74,1),(-2.22,.795,1),(-2.12,.82,1),(-2.05,.82,1),
        (-2.04,.82,2),(-1.95,.82,2),(-1.92,.82,1),(-1.77,.83,1),
        (-1.69,.81,1),(-1.62,.75,1),(-1.61,.67,1),(-1.62,.55,1),(-1.65,.31,1)
    ],[arms[i],porcelain,bands[i]])
    sleeve.matrix_world=Matrix.Translation(center)@orient.to_4x4()
    return sleeve

# Angle of each knuckle, length of each bone, plus staggered extension
# and recovery per finger. The thumb has a separate opposition trajectory.
def glove(side,t,center,basis,grip,spread,curve,twist,wristBend):
    skin=Skin(.038 if args.size<850 else .029)
    skin.pad((-.11,-.01,-.03),(1.24,1.047,.46),.18)
    skin.pad((.36,-.10,-.07),(.79,1.04,.42),.31)
    skin.pad((-.45,.43,.15),(.86,.56,.44),.27)
    skin.pad((-.30,-.52,.04),(.73,.5,.36),.29)
    # Opposing thumb, index, middle, ring and little finger.
    root=np.array([.60,.72,.68,.51])
    lateral=np.array([.78,.257,-.296,-.805])
    lengths=[(.835,.54,.506),(.928,.59,.514),(.85,.56,.486),(.69,.45,.42)]
    radii=[.29,.302,.29,.258]
    gripA=[(-9,-2,10),(-10,3,9),(-4,7,13),(2,21,26)]
    gripFan=[11,7,-6,-5] if side==0 else [9,6,2,-4]
    for j,(lens,r) in enumerate(zip(lengths,radii)):
        offset=t*2*pi*3.4+j*.9+2*side
        c=curve[j]
        fan=mix([15,5,-7,-18][j]*spread+2.5*sin(offset),gripFan[j],grip[j])
        bend=[mix(10+c*22+7*sin(offset),gripA[j][0],grip[j]),
              mix(5+c*58+8*sin(offset+1),gripA[j][1],grip[j]),
              mix(6+c*36+4*sin(offset+2),gripA[j][2],grip[j])]
        start=v(root[j],lateral[j],-.11-grip[j]*.11)
        radius=r*1.035
        theta=0
        for n,ln in enumerate(lens):
            theta+=radians(bend[n])
            az=radians(fan*(1-.14*n))
            end=start+v(cos(az)*cos(theta),sin(az)*cos(theta),sin(theta))*ln
            rNext=r*[.935,.89,.865][n]
            skin.paint(start,end,radius,rNext,.105 if n==0 else .035)
            start=end
            radius=rNext
    # The thumb swings across the palm before closing on the faceplate.
    thumb=grip[4]
    root=v(-.67,.44,.14)
    a=v(-.27,.88,.44).lerp(v(-.19,.75,.65),thumb)
    b=v(.12,1.42+.13*spread,.72).lerp(v(.48,.88,1.22),thumb)
    tip=v(.58+twist,1.96-.48*curve[0],1.03+.32*curve[0]).lerp(
        v(1.22,.75,1.15) if side==0 else v(1.15,.72,1.18),thumb)
    skin.paint(root,a,.415,.373,.23)
    skin.paint(a,b,.382,.326,.17)
    skin.paint(b,tip,.309,.316,.052)
    # Use the heel as the pivot so the wrist stays seated inside the cuff.
    wristRot=rot(0,0,wristBend)
    heel=v(-1.05,0,0)
    skin.paint(heel+wristRot@v(-1.10,0,0),heel,.57,.62,.24,(1,1,.89))
    obj=skin.form(skins[side])
    obj.matrix_world=Matrix.Translation(center)@basis.to_4x4()
    sleeve=wrist(side,center+basis@(heel-wristRot@heel),basis@wristRot)
    return [obj,sleeve]

def animate(t):
    # x,y,z, pitch,yaw,roll. The cartridge descends, compresses slightly
    # under its own momentum, rises, then follows the second wrist.
    x,y,z,rx,ry,rz=track(t,[
        (0,-.48,.02,-.84,-13,39,-11),(.072,.02,.46,1.05,-9,-13,8),
        (.14,.14,.53,.68,-6,-22,10),(.19,.13,.35,.22,3,-10,-4),
        (.24,.19,.16,-.66,12,3,-10),(.286,.28,.13,-.94,10,17,-15),
        (.363,.48,-.94,-.83,3,10,-11),(.393,.48,-1.43,-.80,1,7,-6),
        (.443,.39,-.99,-.4,0,4,1),(.53,-.24,.56,.34,-6,-9,9),
        (.585,-.73,.55,.19,-7,-11,5),(.64,-.64,.32,.01,-6,-8,1),
        (.72,-.18,.12,-.27,-3,-2,-4),(.775,.03,.03,-.39,0,2,-5),
        (.827,.19,.13,-.14,-2,4,2),(.91,.71,.44,.55,-9,22,13),
        (.957,.41,.12,1.17,-6,11,7),(1,.16,.11,1.,-7,6,3)])
    case.location=(x,y,z)
    cart=rot(rx,ry,rz)
    case.rotation_euler=cart.to_euler()
    colorize(t)
    actors=[]
    # Transform a lifted elbow independently of the object's rotation.
    for side in [0,1]:
        if side==0:
            if t<.188 or t>.977:continue
            px,py,pz,roll,turn,bank,bend=track(t,[
                (.188,-7.33,-5.83,-.7,77,-12,-8,1),(.233,-4.18,-3.91,-.4,59,-3,-14,5),
                (.278,-4.01,-2.65,-.37,43,15,-31,16),
                (.323,-3.59,-2.63,-.77,23,12,-12,24),
                (.375,-2.66,-2.69,-.51,17,-1,1,22),
                (.479,-2.66,-2.69,-.51,17,-1,1,18),(.63,-2.66,-2.69,-.51,17,-1,1,24),(.737,-2.66,-2.69,-.51,17,-1,1,12),
                (.797,-2.66,-2.69,-.51,17,-1,1,6),
                (.832,-3.18,-2.92,-.68,18,6,-9,12),
                (.874,-4.21,-2.45,-.29,33,12,-31,8),
                (.926,-5.25,-3.62,.21,57,-4,-18,6),(.977,-10,-7.6,1,65,-12,-29,0)])
            close=[phase(t,.273+.009*(3-j),.365+.009*(3-j))*(1-phase(t,.777+.012*j,.855+.009*j)) for j in range(4)]
            close.append(phase(t,.301,.405)*(1-phase(t,.763,.844)))
            spread=track(t,[(.19,.2),(.295,1.04),(.372,.43),(.79,.44),(.872,1.04),(.955,.25)])[0]
            curve=[track(t,[(.188,.95),(.207+.015*j,.83),(.262+.014*j,-.095+.058*j),
                            (.37+.008*j,.28),(.78,.32),(.846+.008*j,-.13+.065*j),(.955-.011*j,.81)])[0] for j in range(4)]
        else:
            if t<.501:continue
            px,py,pz,roll,turn,bank,bend=track(t,[
                (.501,8.50,.87,-1.6,124,4,28,21),(.547,5.61,-.65,-.08,145,2,24,24),
                (.595,4.94,-.65,-.05,157,3,9,18),(.632,4.52,-.07,-.39,168,10,12,22),
                (.68,3.52,.76,-.72,184,11,4,15),(.733,2.79,.97,-.51,190,-2,0,18),
                (.793,2.79,.97,-.51,190,-2,0,11),(.909,2.79,.97,-.51,190,-2,0,-2),
                (1,2.79,.97,-.51,190,-2,0,14)])
            close=[phase(t,.625+.012*j,.711+.009*j) for j in range(4)]
            close.append(phase(t,.652,.756))
            spread=track(t,[(.51,.38),(.613,1.12),(.651,.87),(.74,.5)])[0]
            curve=[track(t,[(.50,.99),(.52+.013*j,.87),(.565+.016*j,-.065+.033*j),(.711+.008*j,.33)])[0] for j in range(4)]
        center=case.location+cart@v(px,py,pz)
        # Mirror the *local rig* before rotating the receiving wrist.
        # Both opposing thumbs sit above the radio-carpal joint.
        mirror=Matrix.Diagonal((1,-1 if side else 1,1))
        axis=cart@rot(bank,turn,roll)@mirror
        actors+=glove(side,t,center,axis,close,spread,curve,.21*sin(t*27),-bend if side else bend)
    return actors
def render(t,name):
    start=time.perf_counter()
    hands=animate(t)
    scene.render.filepath=str(folder/(name+'.png'))
    bpy.ops.render.render(write_still=True)
    for obj in hands:
        data=obj.data
        bpy.data.objects.remove(obj,do_unlink=True)
        if data and data.users==0:bpy.data.meshes.remove(data)
    print('KF',name,'%.2fs'%(time.perf_counter()-start),flush=True)
if args.range:
    for f in range(args.range[0],args.range[1]+1):
        render(f/(args.count-1),'f%03d'%f)
else:
    for i,value in enumerate(args.at.split(',')):
        render(float(value),'v%d'%i)


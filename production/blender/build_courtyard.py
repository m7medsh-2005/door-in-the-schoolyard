"""Build the editable courtyard, characters, and animation shots in Blender."""

from pathlib import Path
import math
import random
import sys

import bmesh
import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[2]
FPS = 15
random_source = random.Random(71)
target = None


def srgb(value):
    value /= 255
    return value / 12.92 if value < .04045 else ((value + .055) / 1.055) ** 2.4


def paint(name, code, roughness=.8, grain=0, glow=0):
    color = tuple(srgb(int(code[i:i + 2], 16)) for i in (0, 2, 4))
    material = bpy.data.materials.new(name)
    material.diffuse_color = (*color, 1)
    material.use_nodes = True
    nodes = material.node_tree.nodes
    links = material.node_tree.links
    shader = nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = roughness
    if glow:
        shader.inputs["Emission Color"].default_value = (*color, 1)
        shader.inputs["Emission Strength"].default_value = glow
    if grain:
        texture = nodes.new("ShaderNodeTexNoise")
        texture.inputs["Scale"].default_value = 115
        texture.inputs["Detail"].default_value = 2
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = grain
        bump.inputs["Distance"].default_value = .035
        links.new(texture.outputs["Fac"], bump.inputs["Height"])
        links.new(bump.outputs["Normal"], shader.inputs["Normal"])
    return material


def mesh(name, vertices, faces, material):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    target.objects.link(obj)
    if material:
        data.materials.append(material)
    return obj


def bevel(obj, width=.03):
    modifier = obj.modifiers.new("Soft model edges", "BEVEL")
    modifier.width = width
    modifier.segments = 2
    modifier = obj.modifiers.new("Face normals", "WEIGHTED_NORMAL")
    modifier.keep_sharp = True


def box(name, location, size, material, soft=0):
    a, b, c = (dimension / 2 for dimension in size)
    points = [(-a,-b,-c), (a,-b,-c), (a,b,-c), (-a,b,-c), (-a,-b,c), (a,-b,c), (a,b,c), (-a,b,c)]
    obj = mesh(name, points, [(3,2,1,0),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)], material)
    obj.location = location
    if soft:
        bevel(obj, soft)
    return obj


def primitive(name, location, size, material, sphere=True, detail=2):
    data = bpy.data.meshes.new(name)
    bm = bmesh.new()
    if sphere:
        bmesh.ops.create_icosphere(bm, subdivisions=detail, radius=1)
    else:
        bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=20, radius1=1, radius2=1, depth=2)
    bm.to_mesh(data)
    bm.free()
    data.materials.append(material)
    obj = bpy.data.objects.new(name, data)
    target.objects.link(obj)
    obj.location = location
    obj.scale = size
    for face in data.polygons:
        face.use_smooth = sphere
    return obj


def cylinder(name, location, radius, half_height, material):
    return primitive(name, location, (radius, radius, half_height), material, sphere=False)


def tube(name, points, radius, material, closed=False):
    data = bpy.data.curves.new(name, "CURVE")
    data.dimensions = "3D"
    data.resolution_u = 8
    data.bevel_resolution = 2
    data.bevel_depth = radius
    data.use_fill_caps = True
    spline = data.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for point, xyz in zip(spline.points, points):
        point.co = (*xyz, 1)
    spline.use_cyclic_u = closed
    obj = bpy.data.objects.new(name, data)
    target.objects.link(obj)
    data.materials.append(material)
    return obj


def poly_prism(name, points, front, back, material):
    vertices = [(x, y, z) for y in (front, back) for x, z in points]
    count = len(points)
    faces = [tuple(range(count)), tuple(reversed(range(count, 2 * count)))]
    for i in range(count):
        j = (i + 1) % count
        faces.append((i, count + i, count + j, j))
    if points[1][0] < points[0][0]:
        faces = [tuple(reversed(face)) for face in faces]
    obj = mesh(name, vertices, faces, material)
    bevel(obj, .013)
    return obj


def circle(x, y, z, rx, ry, segments=44):
    return [(x + rx * math.cos(math.tau * i / segments), y + ry * math.sin(math.tau * i / segments), z) for i in range(segments)]


def light(name, kind, position, strength, color, look_at, size=4):
    data = bpy.data.lights.new(name, kind)
    data.energy = strength
    data.color = color
    if kind == "AREA":
        data.shape = "DISK"
        data.size = size
    else:
        data.angle = size
    obj = bpy.data.objects.new(name, data)
    target.objects.link(obj)
    obj.location = position
    obj.rotation_euler = (Vector(look_at) - obj.location).to_track_quat("-Z", "Y").to_euler()


def camera(scene, name, position, focus, lens=37, ortho=None):
    data = bpy.data.cameras.new(name)
    data.lens = lens
    if ortho:
        data.type = "ORTHO"
        data.ortho_scale = ortho
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = position
    aim(obj, focus)
    return obj


def aim(obj, focus):
    obj.rotation_euler = (Vector(focus) - obj.location).to_track_quat("-Z", "Y").to_euler()


def key_camera(obj, frame, position, focus):
    obj.location = position
    aim(obj, focus)
    obj.keyframe_insert("location", frame=frame)
    obj.keyframe_insert("rotation_euler", frame=frame)


def stage(name, background, frames, world_strength=.24):
    global target
    scene = bpy.data.scenes.new(name)
    target = scene.collection
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 960
    scene.render.resolution_y = 540
    scene.render.resolution_percentage = 100
    scene.render.fps = FPS
    scene.render.threads_mode = "FIXED"
    scene.render.threads = 2
    scene.render.image_settings.file_format = "PNG"
    scene.frame_start, scene.frame_end = 1, frames
    scene.world = bpy.data.worlds.new(name + " • backdrop")
    scene.world.use_nodes = True
    ambient = scene.world.node_tree.nodes.get("Background")
    ambient.inputs[0].default_value = (*background, 1)
    ambient.inputs[1].default_value = world_strength
    scene.view_settings.view_transform = "AgX"
    return scene


def outdoor_lights():
    light("Warm daylight", "SUN", (-6,-7,12), 2.5, (1,.82,.63), (0,0,0), .16)
    light("Courtyard fill", "AREA", (1,1,13), 1400, (.75,.88,1), (0,0,0), 12)
    light("Wall bounce", "AREA", (7,-6,6), 410, (1,.81,.65), (0,0,1), 6)


def arch_strip(name, center, radius, thickness, front, back, material, first=0, last=math.pi, steps=12):
    x, z = center
    angles = [first + (last - first) * i / steps for i in range(steps + 1)]
    outer = [(x + (radius + thickness)*math.cos(a), z + (radius + thickness)*math.sin(a)) for a in angles]
    inner = [(x + radius*math.cos(a), z + radius*math.sin(a)) for a in reversed(angles)]
    return poly_prism(name, outer + inner, front, back, material)


def courtyard_tree(x, y, height, colors, trunk):
    stalk = cylinder("Palm trunk", (x,y,height*.46), .11, height*.48, trunk)
    stalk.rotation_euler.y = .11
    for i in range(10):
        direction = math.tau * i / 10 + .38
        length = random_source.uniform(.88, 1.6)
        dx, dy = math.cos(direction), math.sin(direction)
        points = [(x,y,height), (x+dx*.43,y+dy*.43,height+.27), (x+dx*.88,y+dy*.88,height+.14),
                  (x+dx*length,y+dy*length,height-.23)]
        tube("Palm rib", points, .019, colors[1])
        for j in (1,2,3):
            fraction = j / 4
            branch = Vector((x+length*dx*fraction,y+length*dy*fraction,height+.23- .22*fraction))
            for sign in (-1,1):
                vector = Vector((dx*.44-dy*.28*sign,dy*.44+dx*.28*sign,-.08))
                normal = Vector((-vector.y,vector.x,0)).normalized()*.08
                shape = [tuple(branch),tuple(branch+vector*.44+normal),tuple(branch+vector),tuple(branch+vector*.44-normal)]
                leaf = mesh("Palm leaf", shape, [(0,1,2,3)], colors[(i+j)%len(colors)])
                thick = leaf.modifiers.new("Leaf thickness","SOLIDIFY")
                thick.thickness=.012


def facade_panel(x, y, z, width, height, trim, shade, window):
    box("Window stone surround",(x,y,z),(width+.12,.12,height+.16),trim,.023)
    box("Recessed window",(x,y-.08,z),(width,.08,height),shade,.018)
    for offset in (-.22,.22):
        box("Blue green pane",(x+offset*width,y-.13,z),(width*.37,.034,height*.78),window,.01)
    box("Window crossbar",(x,y-.16,z-.08),(width,.035,.037),shade)


def build_campus(materials):
    global target
    sand, plaster, limestone, clay, white, shade, glass, asphalt, soil, leaf, trunk, iron, moss, linen = materials
    collection = bpy.data.collections.new("School buildings and planting")
    target = collection
    box("Sand and outer street",(0,0,-.19),(53,48,.32),sand,.05)
    box("Far pavement",(0,7.8,-.03),(25,3,.14),limestone,.045)
    box("Left colonnade",( -6.45,.9,1.52),(3.0,7.3,3.05),plaster,.09)
    box("Left roof cornice",(-6.45,.9,3.12),(3.15,7.45,.26),limestone,.078)
    box("Main classrooms",(0.3,6.28,2.55),(15.0,3.3,5.1),plaster,.11)
    box("Parapet",(.3,6.25,5.16),(15.25,3.5,.38),limestone,.07)
    box("Roof line",(.3,6.22,5.35),(15.27,3.52,.12),clay,.035)
    for z in (.37,2.60,4.83):
        box("Long horizontal stringcourse",(.3,4.56,z),(15.28,.26,.18),limestone,.025)
    for x in (-6.10,-4.28,-2.45,-.62,1.21,3.04,4.87,6.70):
        for z in (1.57,3.73):
            facade_panel(x,4.57,z,.9,1.18,limestone,shade,glass)
    for y in (-1.2,.64,2.48):
        panel=box("Side wing shutter",(-4.91,y,1.8),(.1,.84,1.14),shade,.04)
        box("Side shutter inset",(-4.84,y,1.8),(.05,.65,.89),glass,.018)
    for i in range(4):
        box("Classroom steps",(-1.16,3.31+i*.19,.055+i*.06),(1.7,1.1-i*.14,.13),limestone,.025)
    box("Library side wing",(6.17,2.03,1.62),(3.15,3.65,3.24),clay,.075)
    box("Library roof",(6.17,2.03,3.29),(3.23,3.73,.25),limestone,.052)
    box("Library shutters",(6.22,.15,1.69),(1.82,.20,1.66),shade,.04)
    for i in range(6):
        box("Library shutter slat",(5.51+i*.28,.016,1.70),(.06,.08,1.50),glass,.015)
    for x,y in [(-7.3,-2.8),(-7.9,3.7),(7.65,-1.75),(7.88,4.83),(-3.9,4.23)]:
        box("Raised planting bed",(x,y,.16),(1.50,1.25,.43),limestone,.14)
        box("Garden earth",(x,y,.37),(1.25,1.0,.065),soil,.07)
        courtyard_tree(x,y,random_source.uniform(2.8,3.6),(leaf,moss,glass),trunk)
    for i in range(30):
        x = random_source.uniform(-8,8)
        y = random_source.choice((-5.9,-5.6,4.14))
        box("Paving seams",(x,y,-.015),(random_source.uniform(.25,.58),.53,.075),random_source.choice((sand,limestone,white)),.018)
    return collection


def build_court(paint_set):
    global target
    bright, dark, chalk, rust = paint_set
    court = bpy.data.collections.new("The playing field")
    target = court
    box("Rubber court",(0,-.6,.034),(10.6,8.2,.12),dark,.108)
    for i in range(8):
        if i % 2 == 0:
            box("Court colour lanes",(-4.47+i*1.28,-.60,.097),(1.24,7.86,.01),bright)
    tube("Court boundary",[(-5,-4.43,.115),(5,-4.43,.115),(5,3.23,.115),(-5,3.23,.115)],.030,chalk,True)
    tube("Halfway line",[(0,-4.43,.119),(0,3.23,.119)],.027,chalk)
    tube("Centre circle",circle(0,-.63,.119,1.17,1.17),.030,chalk,True)
    cylinder("Centre spot",(0,-.63,.123),.085,.012,chalk)
    for side in (-1,1):
        x = 4.98 * side
        inside = 3.62 * side
        tube("Penalty area",[(x,-2.55,.12),(inside,-2.55,.12),(inside,1.19,.12),(x,1.19,.12)],.026,chalk)
        x = 5.16*side
        tube("Goal post",[(x,-1.68,.13),(x,-1.68,1.18),(x,.38,1.18),(x,.38,.13)],.055,chalk)
        for i in range(9):
            y = -1.57 + i*.23
            tube("Goal net support",[(x,y,1.10),(5.64*side,y,.14)],.009,chalk)
    return court


def close_gate(wood_colors, limestone, pastel, iron, clay, sand):
    threshold_y = -.64
    gate_pos = (0, 2.38)
    arch = 1.5
    for x in (-1.71,1.71):
        box("Cut limestone pier",(x,threshold_y,1.26),(.41,.82,2.51),limestone,.055)
        box("Plinth",(x,threshold_y-.03,.23),(.55,.95,.31),pastel,.036)
        for j in range(1,6):
            box("Pier bedding joint",(x,threshold_y-.425,.40*j+.11),(.39,.018,.02),clay)
    for i in range(15):
        start=math.pi*i/15+.016
        end=math.pi*(i+1)/15-.016
        arch_strip("Stone arch voussoir",gate_pos,arch,.36,threshold_y-.43,threshold_y+.39,
                   limestone if i%3 else pastel,start,end,3)
    for x in (-5.39,5.39):
        box("School boundary before expansion",(x,threshold_y,1.07),(7.61,.52,2.14),pastel,.06)
        box("Boundary wall cap",(x,threshold_y,2.18),(7.65,.73,.15),limestone,.038)
        for j in range(7):
            sx=x-3.4+j*1.03
            box("Boundary joint brick",(sx,threshold_y-.27,1.32),(.38,.025,.24),limestone,.014)
    box("Stone threshold",(0,threshold_y-.29,.064),(3.03,1.6,.13),limestone,.06)
    box("Old lane",(0,-3.66,-.032),(5.55,4.7,.075),sand,.05)
    for sign in (-1,1):
        pivot = bpy.data.objects.new("Gate hinge left" if sign<0 else "Gate hinge right", None)
        target.objects.link(pivot)
        pivot.location=(1.49*sign,threshold_y,0)
        pieces=[]
        for i in range(7):
            x1=sign*(.032+i*.204)
            x2=sign*(.032+(i+1)*.204-.017)
            left,right=sorted((x1,x2))
            peak=lambda x:2.38+math.sqrt(max(.01,arch*arch-x*x))-.08
            pieces.append(poly_prism("Arch cut timber plank",[(left,.20),(right,.20),(right,peak(right)),(left,peak(left))],
                                    threshold_y-.1,threshold_y+.10,wood_colors[i%len(wood_colors)]))
        for z in (.80,1.70,2.40):
            pieces.append(box("Cross brace",(sign*.74,threshold_y-.145,z),(1.39,.14,.11),iron,.02))
            for i in range(4):
                pin = primitive("Iron nail",(sign*(.15+i*.36),threshold_y-.226,z),(.036,.026,.036),limestone)
                pieces.append(pin)
        pieces.append(tube("Hand forged ring",[(sign*.23+.08*math.cos(math.tau*i/26),threshold_y-.235,
                                               1.76+.105*math.sin(math.tau*i/26)) for i in range(26)],.023,iron,True))
        for obj in pieces:
            obj.parent=pivot
            obj.location-=pivot.location
        pivot.rotation_euler.z=0
        pivot.keyframe_insert("rotation_euler",frame=1)
        pivot.keyframe_insert("rotation_euler",frame=14)
        pivot.rotation_euler.z=-sign*math.radians(29)
        pivot.keyframe_insert("rotation_euler",frame=61)


def make_recorder(colors):
    cream, tan, dark, green, copper, light_green, black, warm = colors
    box("Exhibit bench",(0,0,-.18),(18,14,.39),tan,.18)
    box("Recorder base",(0,.35,.47),(2.81,1.7,.84),cream,.13)
    box("CRT frame",(0,.55,1.18),(2.58,1.4,1.49),cream,.14)
    box("Inset CRT bezel",(0,-.19,1.24),(2.13,.13,1.04),dark,.09)
    box("CRT green screen",(0,-.28,1.24),(1.94,.09,.89),green,.10)
    box("Keyboard",(.08,-1.14,.17),(2.16,.62,.23),cream,.068)
    for row in range(3):
        for col in range(11):
            box("Keyboard key",(-.87+col*.18,-1.30+row*.16,.31),(.126,.104,.063),dark if row==0 else warm,.016)
    wave = [(i/28*1.74-.87,-.339,1.24+.23*math.sin(i*.8)*
             math.exp(-((i-15)/7.2)**2)) for i in range(29)]
    trace = tube("Waveform",wave,.025,light_green)
    trace.data.bevel_factor_end=0
    trace.data.keyframe_insert("bevel_factor_end",frame=21)
    trace.data.bevel_factor_end=1
    trace.data.keyframe_insert("bevel_factor_end",frame=56)
    for x in (-2.9,3.0):
        box("Felt mat",(x,.06,.04),(1.64,1.53,.10),dark,.11)
    cylinder("Mic stand",(-2.91,.08,.134),.57,.10,dark)
    cylinder("Mic post",(-2.91,.08,.52),.08,.32,copper)
    cylinder("Microphone capsule",(-2.91,.08,1.16),.27,.39,copper)
    primitive("Mic capsule cap",(-2.91,.08,1.56),(.27,.27,.24),copper)
    for z in (1.21,1.28,1.35,1.42,1.49):
        tube("Microphone grille",circle(-2.91,.08,z,.274,.274,28),.017,dark,True)
    box("Speaker body",(3,.06,.65),(1.18,.9,1.39),green,.10)
    box("Speaker grille panel",(3,-.42,.65),(.97,.074,1.21),dark,.05)
    for z,r in ((.46,.31),(1.01,.17)):
        tube("Speaker cone rim",[(3+r*math.cos(math.tau*i/28),-.47,z+r*math.sin(math.tau*i/28))
                                 for i in range(28)],.025,light_green,True)
        primitive("Speaker cone",(3,-.47,z),(r*.68,.043,r*.68),black)
    points=[(-2.91,-.24,.16),(-2.7,-1.05,.11),(-1.85,-1.60,.11),(-1.2,-1.3,.11),
            (-.42,-.91,.28),(.37,-.91,.28),(1.4,-1.3,.13),(2.44,-1.24,.13),(3.0,-.40,.18)]
    tube("Audio signal cable",points,.037,black)
    spark = primitive("Signal travelling along cable",points[0],(.107,.107,.107),light_green)
    for index,xyz in enumerate(points):
        spark.location=xyz
        spark.keyframe_insert("location", frame=5+index*10)


def make_reem(colors):
    skin, diffuse, hair, cloth, cream, yellow, white, black, red = colors
    primitive("Cardigan",(0,.10,.93),(1.02,.49,1.12),cloth,detail=3)
    primitive("Shirt",(0,-.31,.94),(.57,.18,.86),cream,detail=3)
    primitive("Neck",(0,-.03,1.82),(.39,.32,.48),skin,detail=3)
    primitive("Soft hair silhouette",(0,.22,2.72),(.91,.64,1.0),hair,detail=3)
    primitive("Face",(0,-.24,2.62),(.74,.49,.83),skin,detail=4)
    primitive("Ponytail",(.79,.30,2.19),(.52,.44,.73),hair,detail=3)
    for sign in (-1,1):
        primitive("Ear",(sign*.68,-.20,2.52),(.15,.12,.23),skin)
        primitive("Warm cheeks",(sign*.40,-.627,2.43),(.14,.052,.09),diffuse)
        primitive("Eye white",(sign*.25,-.674,2.68),(.164,.068,.129),white,detail=3)
        primitive("Eye pupil",(sign*.25-.025,-.729,2.68),(.067,.029,.081),black,detail=3)
        primitive("Eye highlight",(sign*.25-.045,-.756,2.708),(.018,.009,.023),white)
        tube("Eyebrow",[(sign*.25+x,-.673,2.89+.05*math.cos(x*14)) for x in (-.12,-.06,0,.06,.12)],.027,hair)
    primitive("Small nose",(-.006,-.736,2.52),(.09,.086,.10),skin,detail=3)
    smile = [(i*.028-.14,-.68,2.29+(i*.028-.14)**2*2.4) for i in range(11)]
    tube("Smile",smile,.021,red)
    hair_lock=primitive("Fringe",(-.24,-.44,3.17),(.56,.35,.30),hair,detail=3)
    hair_lock.rotation_euler.y=.31
    hair_lock=primitive("Side swept fringe",(.38,-.37,3.19),(.38,.28,.25),hair,detail=3)
    hair_lock.rotation_euler.y=-.3
    tube("Mustard hairband",[(.78*math.cos(a),-.395,2.79+.785*math.sin(a))
                             for a in [i*math.pi/34 for i in range(35)]],.051,yellow)
    book=box("Reem's notebook",(.34,-.50,.88),(.91,.17,1.09),yellow,.053)
    book.rotation_euler.y=-.18
    page=box("Notebook paper",(.34,-.61,.88),(.80,.063,.97),cream,.022)
    page.rotation_euler.y=-.18
    for j in range(6):
        line=box("Notebook lines",(.342,-.648,.59+j*.104),(.55,.026,.011),cloth,.005)
        line.rotation_euler.y=-.18
    arm=primitive("Sleeve holding notebook",(.74,-.27,.72),(.26,.32,.61),cloth,detail=3)
    arm.rotation_euler.y=-.4
    primitive("Hand",(.61,-.66,.57),(.24,.14,.17),skin,detail=3)


def build():
    global target
    old_default = bpy.context.scene
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    sand = paint("Limestone paving", "CEB68C", grain=.11)
    stucco = paint("Sun warmed plaster", "B98768", grain=.16)
    bone = paint("Pale sandstone", "DFC49B", grain=.15)
    clay = paint("Terracotta", "AE634A", grain=.10)
    linen = paint("Chalk", "FFE7C0", .71)
    green_black = paint("Deep green hardware", "26403A", .59)
    glass = paint("Painted green trim", "63897A", .46)
    path = paint("Court asphalt", "4B7164", .87, .11)
    soil = paint("Planting soil", "8A6C4F", .96,.19)
    foliage = paint("Garden green", "567552", .78)
    wood = paint("Palm wood", "946845", .9)
    iron = paint("Hammered iron", "33332F", .48,.08)
    moss = paint("Light palm green", "79926B", .76)
    copper = paint("Copper", "C38D52", .41)
    light_green = paint("Lime signal", "A4E0AB", .52, glow=.9)
    beam = paint("Amber scanner", "FFB14E", .5, glow=.85)
    gym = paint("Painted green court", "6A9080", .84, .07)

    old = stage("01 · The old gate", (.48,.42,.30), 61)
    modern = stage("02 · The courtyard today", (.52,.62,.63), 63)
    survey = stage("03 · Fieldwork", (.48,.53,.50), 101)
    recording = stage("04 · Recording lab", (.46,.44,.34), 94)
    portrait = stage("05 · Reem", (.55,.61,.50), 1)
    campus = build_campus((sand,stucco,bone,clay,linen,green_black,glass,path,soil,foliage,wood,iron,moss,linen))
    court = build_court((gym,path,linen,clay))
    for scene in (old,modern,survey):
        scene.collection.children.link(campus)
        if scene != old:
            scene.collection.children.link(court)
        target=scene.collection
        outdoor_lights()
    boards = [paint("Gate timber "+str(i), c,.73,.19) for i,c in enumerate(("6F503A","77573E","664A36","856248"))]
    target=old.collection
    close_gate(boards,bone,stucco,iron,clay,sand)
    front=(8.4,-12.8,7.2)
    focus=(0,1.1,1.74)
    old.camera=camera(old,"Old gate · camera",front,focus,39)
    key_camera(old.camera,1,front,focus)
    key_camera(old.camera,61,(7.2,-11.4,6.36),(0,.66,1.72))
    modern.camera=camera(modern,"Modern yard · camera",front,focus,39)
    key_camera(modern.camera,1,(7.2,-11.4,6.36),(0,.66,1.72))
    key_camera(modern.camera,63,(8.5,-13.8,8.18),(0,1.02,1.07))

    target=survey.collection
    survey.camera=camera(survey,"Fieldwork · travelling camera",(0,0,31),(0,0,0),ortho=24.25)
    key_camera(survey.camera,1,(0,0,31),(0,0,0))
    key_camera(survey.camera,32,(0,0,31),(0,0,0))
    key_camera(survey.camera,64,(8,-12,18),(0,-.22,0))
    key_camera(survey.camera,101,(8,-12,18),(0,-.22,0))
    for frame,value in ((1,24.25),(32,24.25),(65,15.5),(101,15.5)):
        survey.camera.data.ortho_scale=value
        survey.camera.data.keyframe_insert("ortho_scale",frame=frame)
    sweep = box("Sweep plane", (0,-6,-1), (10.3,.038,.085), beam,.009)
    for frame,y,z in ((1,-6,-1),(60,-6,-1),(61,-5,.17),(101,3,.17)):
        sweep.location=(0,y,z)
        sweep.keyframe_insert("location",frame=frame)
    target=recording.collection
    make_recorder((bone,sand,green_black,glass,copper,light_green,iron,linen))
    light("Softbox", "AREA", (-4,-6,7.2), 1450, (1,.82,.63), (0,0,0), 7)
    light("Fill", "AREA", (5,-3,5.5), 700, (.73,.84,1), (0,0,0), 7)
    light("Back light", "AREA", (0,5,6), 1100, (1,.82,.65), (0,0,0), 5)
    recording.camera=camera(recording,"Recording bench · camera",(6,-12,7.7),(0,0,.67),42)
    key_camera(recording.camera,1,(6,-12,7.7),(0,0,.67))
    key_camera(recording.camera,94,(3.9,-11.5,6.9),(0,.04,.75))

    target=portrait.collection
    skin=paint("Reem clay skin","C48D66",.78)
    cheek=paint("Reem blush","CF8B6D",.8)
    hair=paint("Reem dark clay hair","292F2A",.66)
    sweater=paint("Reem knit green","668B76",.94, .1)
    pink=paint("Reem smile","713F38",.7)
    make_reem((skin,cheek,hair,sweater,linen,copper,linen,iron,pink))
    light("Portrait key", "AREA", (-4,-5,7.5), 790, (1,.82,.65), (0,0,2), 4)
    light("Portrait fill", "AREA", (4,-4,4.9), 415, (.73,.86,1), (0,0,2), 4.5)
    light("Portrait rim", "AREA", (2,4,7), 850, (1,.73,.5), (0,0,2), 4)
    portrait.camera=camera(portrait,"Reem · portrait",(1.6,-8,3.50),(0,0,1.76),51)
    portrait.render.film_transparent=True

    modern["Shot notes"] = "Camera and lighting match the courtyard archive. Move the playhead to preview the shot."
    survey["Shot notes"] = "Wide overhead view, closer survey, amber sweep cue. Plan camera is perpendicular."
    recording["Shot notes"] = "Yellow-green pulse travels from the microphone through the computer to the speaker."
    bpy.context.window.scene=modern
    bpy.data.scenes.remove(old_default)
    for scene in (old,modern,survey,recording,portrait):
        scene.frame_set(1)
    modern.frame_set(40)
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/"production"/"blender"/"courtyard.blend"))


if __name__ == "__main__":
    build()

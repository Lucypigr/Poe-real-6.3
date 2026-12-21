"""Batch rigidly aligned glTF skin parts without welding vertices or changing weights."""
import numpy as np

def batch(doc, binary, offset):
    binary = bytearray(binary)
    accessors, views = doc['accessors'], doc['bufferViews']

    def read(i):
        a = accessors[i]
        view = views[a['bufferView']]
        assert not view.get('byteStride') and 'sparse' not in a
        dtype = {5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]
        size = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        start = offset + view.get('byteOffset',0) + a.get('byteOffset',0)
        return np.frombuffer(binary, dtype, size*a['count'], start).reshape(-1,size).copy()

    def append(i, data):
        a = dict(accessors[i], byteOffset=0, count=len(data), bufferView=len(views))
        for key, fn in [('min',np.min),('max',np.max)]:
            if key in a:
                a[key] = fn(data,axis=0).tolist()
        accessors.append(a)
        views.append(dict(buffer=0,byteOffset=len(binary)-offset,byteLength=data.nbytes))
        binary.extend(data.tobytes())
        binary.extend(bytes(-len(binary)%4))
        return len(accessors)-1

    groups = {}
    rigid = []
    for node in doc['nodes']:
        if 'mesh' not in node:
            continue
        if "skin" not in node:
            rigid.append((node, doc["meshes"][node["mesh"]]))
            continue
        assert set(node)=={'name','skin','mesh'}
        prim, = doc['meshes'][node.pop('mesh')]['primitives']
        detail = any(k in node['name'] for k in ['Cloak','Jaw','Eyes','Helmet'])
        groups.setdefault((node['skin'],prim['material'],detail),[]).append((node,prim))
    doc['meshes'] = []
    for parts in groups.values():
        node, first = parts[0]
        attrs = {}
        indices = []
        total = 0
        for part, prim in parts:
            assert prim['attributes'].keys()==first['attributes'].keys()
            for name, i in prim['attributes'].items():
                attrs.setdefault(name,[]).append(read(i))
            ids = read(prim['indices']).astype(np.uint32)
            assert ids.max()<len(attrs['POSITION'][-1])
            indices.append(ids+total)
            total += len(attrs['POSITION'][-1])
            if part is not node:
                del part['skin']
        ids = np.concatenate(indices)
        dt = read(first['indices']).dtype
        assert ids.max()<=np.iinfo(dt).max
        node['mesh']=len(doc['meshes'])
        doc['meshes'].append(dict(name=node['name'],primitives=[dict(
            material=first['material'], indices=append(first['indices'],ids.astype(dt)),
            attributes={k:append(first['attributes'][k],np.concatenate(v)) for k,v in attrs.items()}
        )]))
    for node, mesh in rigid:
        node["mesh"] = len(doc["meshes"])
        doc["meshes"].append(mesh)
    return binary

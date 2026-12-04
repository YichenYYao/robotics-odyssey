"""Regenerate the dependency-free, classic browser boot bundle from campus source."""
from pathlib import Path
import re
P=Path(__file__).resolve().parent
def read(name): return (P/name).read_text()
def esm_namespace(src):
    m=re.search(r'export\s*\{([^{}]+)\};\s*$',src)
    assert m, 'missing namespace export'
    fields=[]
    for item in m[1].split(','):
        if not item.strip(): continue
        parts=item.strip().split(' as ')
        fields.append(f'{parts[-1]}:{parts[0]}')
    return src[:m.start()]+'\nreturn {'+','.join(fields)+'};'
def addon(name, result):
    code=read(name)
    code=re.sub(r"import\s*\{(.*?)\}\s*from\s*'three';",r'const {\1}=T;',code,flags=re.S)
    code=re.sub(r"import\s*\{\s*toTrianglesDrawMode\s*\}\s*from\s*'[^']+';",'',code)
    code=re.sub(r'export\s*\{[^{}]+\};\s*$','',code)
    code=re.sub(r'\bexport\s+(?=(?:const|function|class)\s)', '',code)
    return f'const {result}=(()=>{{\n{code}\nreturn {result};\n}})();\n'
def local(name, result):
    code=re.sub(r'^import .*?;\s*$', '', read(name), flags=re.M)
    code=re.sub(r'\bexport\s+(?=(?:const|function|class)\s)', '',code)
    return f'const {result}=(()=>{{\n{code}\nreturn {result};\n}})();\n'
world=re.sub(r'^import .*?;\s*$', '',read('world-campus-hobbies.js'),flags=re.M)
bundle='''/* Robotics Odyssey · bundled Three.js r169 (MIT) and campus. See vendor/LICENSE. */
(()=>{try {
'''+'const T=(()=>{\n'+esm_namespace(read('vendor/three.module.min.js'))+'\n})();\n'
bundle+=addon('vendor/addons/utils/BufferGeometryUtils.js','toTrianglesDrawMode')
bundle+=addon('vendor/addons/loaders/GLTFLoader.js','GLTFLoader')
for name,result in [('assets-campus-refit.js','ASSETS'),('research-exhibits.js','buildResearch'),('yichen-character-data.js','characterParts'),('software-campus-perspective.js','SoftwareRenderer')]:
    bundle+=local(name,result)
bundle+=world+'\n}catch(e){console.error("Campus startup:",e);window.odysseyBootFailure?.(e);}})();\n'
(P/'campus-boot-v1.js').write_text(bundle)

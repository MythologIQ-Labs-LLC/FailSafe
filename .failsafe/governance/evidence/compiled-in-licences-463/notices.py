import re,sys
FILES=['Modules/_sha3/LICENSE','Modules/_blake2/blake2module.c','Modules/_blake2/impl/blake2b.c','Objects/unicodeobject.c','Modules/_sre/sre.c','Modules/_localemodule.c','Modules/_winapi.c','Modules/syslogmodule.c','Modules/_cursesmodule.c','Modules/_sqlite/module.c','Modules/binascii.c','Python/getopt.c','Include/dynamic_annotations.h']
out=["Notices in source files of CPython 3.11.18, https://github.com/python/cpython at tag v3.11.18.",
"Each is copied word for word from the file named above it. Not every file is part of every runtime.",""]
for f in FILES:
    s=open(f,encoding='utf-8').read()
    if f.endswith('LICENSE'): blocks=[s.strip('\n')]
    else:
        blocks=[c for c in re.findall(r'/\*.*?\*/',s,re.S) if re.search(r'copyright|crc-32',c,re.I) and re.search(r'permission|redistribut|may use|public domain|copyright \(c\)',c,re.I)]
        if f.endswith('unicodeobject.c'): blocks=blocks[:1]
        if f.endswith('_cursesmodule.c'): blocks=blocks[:1]
        if f.endswith('unicodeobject.c'): pass
    assert blocks,f
    out+=["="*78,f,"="*78,""]
    for b in blocks: out+=[b,""]
open(sys.argv[1],'w',encoding='utf-8').write('\n'.join(l.rstrip() for l in '\n'.join(out).split('\n')).rstrip('\n')+'\n')

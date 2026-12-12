from pathlib import Path
from PIL import Image
import hashlib,json
from collections import deque
root=Path(__file__).resolve().parents[1]
source=root/'assets/forest-enemies-v40.png'
asset=root/'assets/visual-lab/pathfinder-independent/master-poses.png'
raw=root/'assets/visual-lab/pathfinder-independent/art-source.png'
def git_hash(path):
    b=path.read_bytes()
    return hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest()
assert git_hash(source)=='c0e81dd0f2e3bbeb4a152f6435d0d226c2f1e91c'
assert git_hash(asset)=='45a316c9cb40092ec371e117c35cec92d7490dba'
assert git_hash(raw)=='ee5ef64d9892dae89367e38d4310e33d6d92e365'
im=Image.open(asset);assert im.mode=='RGBA' and im.size==(512,128)
ref=Image.open(source).convert('RGBA');assert ref.size==(288,96)
def components(a):
    points={(x,y) for y in range(128) for x in range(128) if a.getpixel((x,y))>100}
    n=len(points); sizes=[]
    while points:
        p=points.pop();q=deque([p]);size=1
        while q:
            x,y=q.popleft()
            for dx in (-1,0,1):
                for dy in (-1,0,1):
                    k=(x+dx,y+dy)
                    if k in points: points.remove(k);q.append(k);size+=1
        sizes.append(size)
    return n, sizes
frames=[];hashes=set()
for i,name in enumerate(('contact','descent','passing','elevation')):
    fr=im.crop((i*128,0,(i+1)*128,128));a=fr.getchannel('A');b=a.getbbox()
    assert b and b[0]>0 and b[1]>0 and b[2]<128 and b[3]==108, (name,b)
    n,sizes=components(a);assert n>2000 and len(sizes)==1,(name,n,sizes)
    hashes.add(hashlib.sha256(fr.tobytes()).hexdigest());frames.append(dict(pose=name,bbox=b,area=n,components=len(sizes)))
assert len(hashes)==4
print(json.dumps(dict(result='PASS',frames=frames,source_blob=git_hash(source),candidate_blob=git_hash(asset),artistic_gate='HOLD: identity, elevated pose, opposite half and in-betweens incomplete'),indent=2))

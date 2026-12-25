import glob,json,os,numpy as np,hear as H,welfin as F
E=[r['spk'] for r in json.load(open('r2.json')) if r['k']=='wel_9e'][0]
for f in sorted(glob.glob('wn2/*.wav')):
    k=os.path.basename(f)[:-4]; H.LINE[k]=F.T[k[:2]]; H.LINE[k.rsplit('_',1)[0]]=F.T[k[:2]]; r=H.one(f)
    print(k,'sim %.2f'%np.dot(r['spk'],E),'f0',r['f0lo'],r['f0'],r['f0hi'],'เด็ก',r['child'],'cer',min(r['cer']),'q',r['ovr'],r['sec'],'gap',r['gap'],r['asr'][0] if min(r['cer']) else '',flush=True)

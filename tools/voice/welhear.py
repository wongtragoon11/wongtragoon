import sys,os,json,glob; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import hear as H, wel
g,line,out=sys.argv[1:4]; T=wel.L[line]; R=[]
for f in sorted(glob.glob(g)):
    k=os.path.basename(f)[:-4]; H.LINE[k.rsplit('_',1)[0]]=T
    try: r=H.one(f)
    except Exception as e: print('ERR',k,repr(e)[:150]); continue
    R.append(r); print(k,r['sec'],'f0',r['f0lo'],r['f0'],r['f0hi'],'เด็ก',r['child'],'หญิง',r['fem'],'ชาย',r['male'],'cer',min(r['cer']),'q',r['ovr'],r['bak'],'gap',r['gap'],r['asr'][0] if min(r['cer']) else '')
json.dump(R,open(out,'w'),ensure_ascii=False)

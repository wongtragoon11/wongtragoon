import csv,re,sys,time,json,urllib.request,os
cat={r['เลขเสียง_Freesound']:r for r in csv.DictReader(open(sys.argv[1],encoding='utf-8'))}
out=sys.argv[3]; meta={}
UA={'User-Agent':'Mozilla/5.0 (game sound research)'}
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read()
for line in open(sys.argv[2],encoding='utf-8'):
    slot,i,desc=line.rstrip('\n').split('\t')
    m={'slot':slot,'id':i,'desc':desc}
    try:
        if i in cat:
            r=cat[i]; m.update(src='fsd',lic=r['ใบอนุญาต'],user=r['ผู้บันทึก'],title=re.sub(r'^.*?ชื่อ ','',r['ใช้ในเกมแล้ว_และหมายเหตุ']),used=r['ใช้ในเกมแล้ว_และหมายเหตุ'].split(' ')[0])
            fn=os.path.join(out,i+'.wav')
            if not os.path.exists(fn): open(fn,'wb').write(get('https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/'+r['path']))
        else:
            h=get('https://freesound.org/s/%s/'%i).decode('utf-8','replace'); time.sleep(1)
            au=re.search(r'og:audio" content="([^"]+)"',h); lic=re.search(r'creativecommons\.org/(licenses|publicdomain)/([a-z\-]+)/([\d.]+)',h)
            us=re.search(r'freesound\.org/people/([^/"]+)/sounds/%s'%i,h) or re.search(r'/people/([^/"]+)/sounds/%s'%i,h)
            ti=re.search(r'<title>([^<]+)</title>',h)
            m.update(src='fs',lic=('CC0' if lic and lic.group(2)=='zero' else ('CC '+lic.group(2).upper()+' '+lic.group(3)) if lic else '?'),user=us.group(1) if us else '?',title=(ti.group(1).strip()[:80] if ti else ''),used='?')
            if au:
                u=au.group(1); u=u[u.rfind('https://'):].replace('-lq.','-hq.'); uo=re.sub(r'\.mp3$','.ogg',u)  # og:audio ของหน้าเสียงมีที่อยู่ซ้อนสองชั้น ใช้ตัวท้าย
                fn=os.path.join(out,i+'.ogg')
                if not (os.path.exists(fn) and os.path.getsize(fn)>0):  # ไม่เขียนทับไฟล์ที่ดึงมาแล้ว
                    try: data=get(uo)
                    except Exception: data=get(u); fn=os.path.join(out,i+'.mp3')
                    open(fn,'wb').write(data)
        m['ok']=1
    except Exception as e: m['err']=str(e)[:120]
    meta[i]=m; print(i,m.get('src'),m.get('lic'),m.get('ok',m.get('err')),flush=True)
json.dump(meta,open(os.path.join(out,'..','meta.json'),'w'),ensure_ascii=False,indent=0)

# คนที่ 10 (9e) พูดบทจริงแบบร่าเริง หลายเทคแล้วคัด: python welfin.py
import wel,vb,torch,time,os,numpy as np; W=wel.W
T={'m1':'พี่ชายมาแล้ว ยินดีต้อนรับนะคะ','m2':'สวัสดีค่ะพี่ชาย ยินดีต้อนรับนะคะ','f1':'พี่สาวมาแล้ว ยินดีต้อนรับนะคะ','f2':'สวัสดีค่ะพี่สาว ยินดีต้อนรับนะคะ','n1':'มาแล้วเหรอคะ ยินดีต้อนรับนะคะ','n2':'สวัสดีค่ะ ยินดีต้อนรับนะคะ'}
ST=['very cheerful, bright, smiling, energetic cute girl','excited happy lively child, big smile, sing-song cute tone']
if __name__=='__main__':
    Z=np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ref337.npz')); r=torch.from_numpy(Z['wel_9e_m'].astype('float32')); m=wel.load(); O={}; t=time.time()
    it=[(k,j,s) for s in range(3,6) for j in range(2) for k in ('m1','f1','n1','m2','f2','n2')]
    for a in range(0,36,18):
        B=it[a:a+18]; X,ok=vb.gen(m,['('+ST[j]+')'+T[k] for k,j,s in B],[7000+a+i for i in range(len(B))],refs=[r]*len(B),max_len=48)
        for (k,j,s),x,o in zip(B,X,ok):
            if o: O['%s%s%d'%(k,'ab'[j],s)]=x
        torch.save(O,W+'/g1/welfin2.pt'); print(len(O),round(time.time()-t),flush=True)

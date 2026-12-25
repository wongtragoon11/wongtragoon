# ถอดลายเสียงเป็นไฟล์เสียง (แยกจากตัวสร้าง เพื่อไม่ให้หน่วยความจำเต็ม)
import os,sys,json,time,glob; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from base import W; import torch,numpy as np,soundfile as sf
from voxcpm.model import voxcpm2 as V2
torch.set_grad_enabled(False); torch.set_num_threads(2)
M=W+'/m/vox'
def vae():
    cfg=V2.VoxCPMConfig.model_validate_json(open(M+'/config.json',encoding='utf-8').read()); vc=getattr(cfg,'audio_vae_config',None)
    a=V2.AudioVAEV2(config=vc) if vc else V2.AudioVAEV2()
    ck=torch.load(M+'/audiovae.pth',map_location='cpu',weights_only=True); a.load_state_dict(ck.get('state_dict',ck)); return a.eval().float()
@torch.inference_mode()
def dec(a,lat): return a.decode(lat.permute(2,0,1).reshape(1,lat.shape[2],-1).float()).squeeze().numpy()
if __name__=='__main__':
    import resource
    src,out=sys.argv[1],sys.argv[2]; os.makedirs(out,exist_ok=True); a=vae(); t=time.time(); n=0
    L=torch.load(src)
    if isinstance(L,list): L={'%03d'%i:x for i,x in enumerate(L)}
    for k,x in L.items():
        p=out+'/'+k+'.wav'
        if os.path.exists(p): continue
        w=dec(a,x); sf.write(p,w,48000,subtype='PCM_16'); n+=1
    print('decoded',n,'in',round(time.time()-t,1),'s rss',round(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1e6,2),'GB')

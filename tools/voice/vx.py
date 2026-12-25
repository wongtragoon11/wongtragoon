# โหลดโมเดลเสียงพูดแบบประหยัดหน่วยความจำ (เครื่องนี้มี 7 กิกะไบต์ ไม่มีการ์ดจอ)
import os, sys, json, time, types
os.environ.setdefault('TOKENIZERS_PARALLELISM','false')
import torch, numpy as np
from contextlib import contextmanager
from safetensors.torch import load_file
from transformers import LlamaTokenizerFast
import voxcpm
from voxcpm.model import voxcpm2 as V2
from base import W; M=W+'/m/vox'
@contextmanager
def noinit():
    keep={}
    for n in ('kaiming_uniform_','kaiming_normal_','uniform_','normal_','xavier_uniform_','xavier_normal_','trunc_normal_'):
        keep[n]=getattr(torch.nn.init,n); setattr(torch.nn.init,n,lambda t,*a,**k:t)
    try: yield
    finally:
        for n,f in keep.items(): setattr(torch.nn.init,n,f)
def load(threads=2):
    torch.set_num_threads(threads); torch.set_grad_enabled(False)
    cfg=V2.VoxCPMConfig.model_validate_json(open(M+'/config.json',encoding='utf-8').read())
    tok=LlamaTokenizerFast.from_pretrained(M)
    vc=getattr(cfg,'audio_vae_config',None)
    vae=V2.AudioVAEV2(config=vc) if vc else V2.AudioVAEV2()
    ck=torch.load(M+'/audiovae.pth',map_location='cpu',weights_only=True); vsd=ck.get('state_dict',ck)
    d0=torch.get_default_dtype(); torch.set_default_dtype(torch.bfloat16)
    try:
        with noinit(): mdl=V2.VoxCPM2Model(cfg,tok,vae,None,device='cpu')
    finally: torch.set_default_dtype(d0)
    mdl=mdl.to(torch.bfloat16); mdl.audio_vae=mdl.audio_vae.to(torch.float32)
    sd=load_file(M+'/model.safetensors')
    for k,v in vsd.items(): sd['audio_vae.'+k]=v
    r=mdl.load_state_dict(sd,strict=False,assign=True); del sd
    print('missing',len(r.missing_keys),r.missing_keys[:4],'unexpected',len(r.unexpected_keys),r.unexpected_keys[:4],file=sys.stderr)
    mdl=mdl.to('cpu').eval().optimize(disable=True)
    return mdl
def say(mdl,text,seed,ref=None,ptext=None,cfg=2.0,steps=10,max_len=200,retry=True):
    torch.manual_seed(seed); np.random.seed(seed)
    pc=None
    if ref: pc=mdl.build_prompt_cache(prompt_text=ptext,prompt_wav_path=ref if ptext else None,reference_wav_path=ref)
    g=mdl._generate_with_prompt_cache(target_text=text,prompt_cache=pc,min_len=2,max_len=max_len,inference_timesteps=steps,cfg_value=cfg,retry_badcase=retry,retry_badcase_max_times=2,retry_badcase_ratio_threshold=6.0,streaming=False)
    w,_,_=next(g); g.close()
    return w.squeeze(0).cpu().float().numpy()

# จัดเรียงน้ำหนักโมเดลล่วงหน้าครั้งเดียว ให้ตัวคูณของซีพียูไม่ต้องจัดใหม่ทุกครั้ง
import torch, gc
LP=torch.ops.mkldnn._linear_pointwise.default
RP=torch.ops.mkldnn._reorder_linear_weight.default
class PL(torch.nn.Module):
    def __init__(s,l,bs):
        super().__init__(); s.in_features,s.out_features=l.in_features,l.out_features
        s.w=RP(l.weight.detach().contiguous(),bs); s.b=l.bias.detach() if l.bias is not None else None
    def forward(s,x): return LP(x,s.w,s.b,'none',[],'')
def pack(root,bs,pred=lambda n:True):
    k=0
    for n,mod in list(root.named_modules()):
        for cn,c in list(mod.named_children()):
            if type(c).__name__ in('Linear','LoRALinear') and c.weight.dtype==torch.bfloat16 and pred(n+'.'+cn): setattr(mod,cn,PL(c,bs)); k+=1
    gc.collect(); return k

import sys,wel,vb,torch,time; W=wel.W
S={**torch.load(W+'/g1/wel.pt'),**torch.load(W+'/g1/wel2.pt')}; K=['wel_'+x for x in '0b 1b 1c 1d 1e 2c 3a 3b 6d 7a 7g 8b 8c 9e 9f'.split()]
m=wel.load(); O={}; t=time.time()
for s in (1,2):
    X,ok=vb.gen(m,[wel.L['f']]*len(K),[900*s+i for i in range(len(K))],refs=[S[k] for k in K],max_len=62)
    for k,x,o in zip(K,X,ok):
        if o: O['%s_f%d'%(k,s)]=x
    torch.save(O,W+'/g1/welf.pt'); print(len(O),round(time.time()-t),flush=True)

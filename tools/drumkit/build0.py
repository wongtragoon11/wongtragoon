import numpy as np
SR=44100
def onset(y):
    a=np.abs(y).max(1); pk=a.max(); i=int(np.argmax(a>.06*pk)); return max(0,i-int(.001*SR))
def tail(y,mx):
    n=int(mx*SR); y=y[:n].copy() if len(y)>n else y.copy(); e=np.sqrt(np.convolve((y**2).mean(1),np.ones(882)/882,'same')); q=np.nonzero(e>e.max()*10**(-54/20))[0]; m=min(len(y),q[-1]+int(.05*SR)); y=y[:m]; f=min(int((.35 if mx>2 else .12)*SR),m//3); y[-f:]*=(np.linspace(1,0,f)**1.6)[:,None]; y[:44]*=np.linspace(0,1,44)[:,None]; return y

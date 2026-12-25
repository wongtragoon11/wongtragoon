# เสียงเก้าอี้และกระเดื่อง: ใช้ไมค์ใกล้เทคที่สะอาดสุด แล้วลดเสียงซ่าพื้นหลัง
import numpy as np, soundfile as sf, json, noisereduce as nr
from build0 import onset
SR=44100; R='/home/claude/kits/unruly/Samples/ns/cl/rr%d/%s_rr%d.flac'; J=json.load(open('/home/claude/work/fin.json'))
for n,f,rr,mx in (('n_sit','stool_sit',3,2.4),('n_turn','stool_turn',3,2.0),('n_kpd','kick_pedal_down',2,1.),('n_kpu','kick_pedal_up',2,1.),('n_hpd','hh_pedal_down',3,1.),('n_hpu','hh_pedal_up',1,1.)):
    y,sr=sf.read(R%(rr,f,rr),dtype='float64',always_2d=True); m=y.mean(1); m=m/np.abs(m).max()
    k=int(.02*sr); e=np.array([np.sqrt((m[i:i+k]**2).mean()) for i in range(0,len(m)-k,k)]); q=np.argsort(e)[:max(6,len(e)//6)]; ns=np.concatenate([m[i*k:i*k+k] for i in sorted(q)])
    z=nr.reduce_noise(y=m,sr=sr,y_noise=ns,stationary=True,prop_decrease=.92,n_std_thresh_stationary=1.6,n_fft=1024)
    a=np.abs(z); w=np.convolve(a,np.ones(220)/220,'same'); o=max(0,int(np.argmax(w>.05*w.max()))-88); z=z[o:o+int(mx*sr)]; E=np.sqrt(np.convolve(z**2,np.ones(882)/882,'same')); t=np.nonzero(E>E.max()*10**(-46/20))[0][-1]; z=z[:min(len(z),t+2200)].copy(); f0=min(len(z)//4,4400); z[-f0:]*=np.linspace(1,0,f0)**1.5; z[:88]*=np.linspace(0,1,88); z=z/np.abs(z).max()*.94
    sf.write('/home/claude/work/fin/%s.wav'%n,np.repeat(z[:,None],2,1).astype('f4'),SR); J[n]['sec']=round(len(z)/SR,2); J[n]['src']=[(R%(rr,f,rr)).split('/Samples/')[-1]]; J[n]['mics']=1
    e2=np.array([np.sqrt((z[i:i+k]**2).mean()) for i in range(0,len(z)-k,k)])+1e-9; print(n,J[n]['sec'],'เหนือเสียงซ่า %.0f เดิม %.0f'%(20*np.log10(e2.max()/np.percentile(e2,10)),20*np.log10(e.max()/np.percentile(e,10))))
json.dump(J,open('/home/claude/work/fin.json','w'),ensure_ascii=False,indent=0)

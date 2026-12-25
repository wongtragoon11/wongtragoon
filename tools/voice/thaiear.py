# หูภาษาไทยสองตัว ถอดเสียงพูดเป็นคำ ใช้ตรวจว่าพูดชัดและครบ
import sys,os,time,sherpa_onnx
import numpy as np, soundfile as sf
from base import W; D=W+'/m/th/'
Z=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=D+'encoder-epoch-12-avg-5.int8.onnx',decoder=D+'decoder-epoch-12-avg-5.onnx' if os.path.exists(D+'decoder-epoch-12-avg-5.onnx') else D+'decoder-epoch-12-avg-5.int8.onnx',joiner=D+'joiner-epoch-12-avg-5.int8.onnx',tokens=D+'tokens.txt',num_threads=2,decoding_method='modified_beam_search')
try: Y=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=D+'ty/encoder.int8.onnx',decoder=D+'ty/decoder.int8.onnx',joiner=D+'ty/joiner.int8.onnx',tokens=D+'ty/tokens.txt',num_threads=2,model_type='nemo_transducer')
except Exception as e: Y=None; print('typhoon',e)
from scipy.signal import resample_poly
from math import gcd
def r16(y,sr):
    g=gcd(16000,sr); return resample_poly(y,16000//g,sr//g).astype('float32') if sr!=16000 else y
def hear(R,y,sr):
    y=r16(y,sr); sr=16000
    s=R.create_stream(); s.accept_waveform(sr,np.concatenate([np.zeros(int(sr*.3),'float32'),y.astype('float32'),np.zeros(int(sr*.5),'float32')])); R.decode_stream(s); return s.result.text.strip()
if __name__=='__main__':
    t=time.time()
    for f in sys.argv[1:]:
        y,sr=sf.read(f,dtype='float32'); print(os.path.basename(f),'|',hear(Z,y,sr),'|',hear(Y,y,sr) if Y else '')
    print(round(time.time()-t,1),'s')

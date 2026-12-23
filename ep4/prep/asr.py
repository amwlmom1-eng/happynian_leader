import sherpa_onnx,wave,numpy as np,sys,os
# WORK = 원본 영상, 소리 조각(prox/), 받아쓰기 모델(asr/)이 있는 폴더
WORK=os.environ.get('WORK','/home/user/work')
d=WORK+'/asr/sherpa-onnx-whisper-turbo/'
r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'turbo-encoder.int8.onnx',decoder=d+'turbo-decoder.int8.onnx',tokens=d+'turbo-tokens.txt',language='ko',task='transcribe',num_threads=2)
def rec(x,sr=16000):
    s=r.create_stream(); s.accept_waveform(sr,x); r.decode_stream(s); return s.result.text.strip()
def load(f):
    w=wave.open(f); return np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
if __name__=='__main__':
    for a in sys.argv[1:]:
        p=a.split(':'); x=load(p[0])
        if len(p)>1: x=x[int(float(p[1])*16000):int(float(p[2])*16000)]
        print(a.split('/')[-1],'|',rec(x),flush=True)

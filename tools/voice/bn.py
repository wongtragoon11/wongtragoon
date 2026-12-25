# ทำหน้าฟังเลือกเสียงจากรายชื่อที่คัดแล้ว: python tools/voice/bn.py เลขชุด "ชื่อชุด" (อ่าน selเลขชุด.json ในโฟลเดอร์งาน)
import sys,json,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import page; from base import W
n=int(sys.argv[1]); S=json.load(open(W+'/sel%d.json'%n,encoding='utf-8')); c=sum(len(t['opts']) for t in S); T=sys.argv[2]
I=page.build(n,S,W+'/p%d'%n,'เลือกเสียงชุดที่ %d %s'%(n,T),'หน้าฟังและเลือกเสียงพูดของผู้คนในเกม ชุดที่ %d %s แต่ละหัวข้อเป็นกลุ่มปุ่มตัวเลือก กดแล้วได้ยินคนนั้นพูดหนึ่งประโยค และหน้าจำคำตอบไว้'%(n,T),
['มี %d หัวข้อ รวม %d คน ทุกคนในหัวข้อเดียวกันพูดประโยคเดียวกัน จะได้เทียบกันง่าย กดเลือกคนไหน จะได้ยินเสียงคนนั้น กดซ้ำเพื่อฟังอีกรอบ หน้านี้จำไว้ว่าเลือกใคร'%(len(S),c),'เป็นเสียงที่สร้างด้วยเอไอ ไม่ใช่คนจริงอัด และไม่ได้เลียนเสียงใคร คำว่าสูง กลาง ทุ้ม และเล็ก มาจากการวัดจริง คำอื่นคือแบบที่ผมสั่งให้ทำ ให้เชื่อหูของคุณเป็นหลัก','เลือกเสร็จแล้วบอกผมว่าเลือกเสร็จแล้ว ผมอ่านคำตอบจากหน้านี้ได้เอง'])
L=[v[0] for v in I.values()]; print('คน',len(I),'ดัง',min(L),max(L),'ยาว',min(v[2] for v in I.values()),max(v[2] for v in I.values()))
print(json.dumps([{'as':'index.html','path':W+'/p%d/index.html'%n}]+[{'as':'a/'+f,'path':W+'/p%d/a/%s'%(n,f)} for f in sorted(os.listdir(W+'/p%d/a'%n))]))

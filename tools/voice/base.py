# โฟลเดอร์งานของชุดเครื่องมือเสียงพูด ตั้งเองได้ด้วย VOICE_DIR (โมเดลอยู่ใน m เสียงที่ทำอยู่ใน g1 และ w1)
import os
W=os.environ.get('VOICE_DIR') or os.path.join(os.path.expanduser('~'),'voice')

# หัวข้อ = คนในโลกปัจจุบันของเกม  แต่ละแบบ = (คำบรรยายเสียงให้โมเดล, คำบอกบนหน้าเลือก)
R=[
('sev_f','สาวเซเว่น พนักงานคิดเงินร้านสะดวกซื้อ','สวัสดีค่ะ ยินดีต้อนรับค่ะ วันนี้รับขนมจีบเพิ่มไหมคะ',3,[
 ('A cute young Thai woman, sweet bright voice, smiling and cheerful','หวานใส ยิ้มแย้ม'),
 ('A young Thai woman, very cute high-pitched voice, playful and lively','น่ารัก ขี้เล่น'),
 ('A young Thai woman, soft gentle voice, polite and warm','นุ่มนวล สุภาพ'),
 ('A young Thai woman, clear crisp friendly voice, energetic customer service','ชัดถ้อยชัดคำ กระฉับกระเฉง'),
 ('A shy young Thai woman, light airy sweet voice','ขี้อาย หวาน'),
 ('A young Thai woman, cheerful sing-song voice, bubbly','ร่าเริง พูดมีจังหวะ'),
 ('A young Thai woman, warm mellow voice, calm and kind','อบอุ่น ใจดี')]),
('sev_m','หนุ่มเซเว่น พนักงานอุ่นอาหารและกะดึก','สวัสดีครับ ยินดีต้อนรับครับ ข้าวกล่องอุ่นเสร็จแล้ว ระวังร้อนนะครับ',3,[
 ('A handsome young Thai man, warm smooth voice, friendly smile','หล่อ อบอุ่น เป็นมิตร'),
 ('A young Thai man, bright cheerful energetic voice','สดใส กระฉับกระเฉง'),
 ('A young Thai man, soft gentle polite voice','นุ่ม สุภาพ'),
 ('A young Thai man, deep attractive voice, calm','มีเสน่ห์ นิ่งๆ'),
 ('A young Thai man, sleepy relaxed voice, casual, late night shift','ง่วงนิดๆ สบายๆ แบบกะดึก'),
 ('A young Thai man, clear youthful voice, polite','ใส วัยรุ่น สุภาพ')]),
('girl','เด็กหญิง ราวหกขวบ','พี่คะ พี่ชื่ออะไรคะ หนูอยากกินไอติมค่ะ',4,[
 ('A cute little girl, six years old, high-pitched childish voice, cheerful','ร่าเริง'),
 ('A six-year-old girl, sweet innocent small voice','ไร้เดียงสา'),
 ('A playful little girl, seven years old, bright lively child voice','ซน ช่างพูด'),
 ('A shy little girl, five years old, soft tiny voice','ขี้อาย'),
 ('A little girl child, excited, giggly, very high-pitched','ตื่นเต้น ดีใจ'),
 ('A kindergarten girl, clear cute child voice, polite','เรียบร้อย น่ารัก')]),
('boy','เด็กชาย ราวเจ็ดขวบ','พี่ครับ มาเล่นกับผมไหมครับ ผมวิ่งเร็วที่สุดเลยนะ',4,[
 ('A cute little boy, seven years old, high-pitched childish voice, cheerful','ร่าเริง'),
 ('A seven-year-old boy, energetic, excited child voice','พลังเยอะ ตื่นเต้น'),
 ('A shy little boy, six years old, soft small voice','ขี้อาย'),
 ('A naughty playful little boy, eight years old, lively','ซน'),
 ('A kindergarten boy, clear cute child voice, polite','เรียบร้อย น่ารัก')]),
('tot','เด็กน้อย ราวสามถึงสี่ขวบ อ้อนแม่','แม่จ๋า หนูอยากกินขนม ซื้อให้หนูหน่อยนะ',4,[
 ('A toddler girl, three years old, tiny cute baby-like voice','น่าเอ็นดู'),
 ('A very young child, four years old, adorable, pleading','อ้อน'),
 ('A tiny little girl, three years old, slow childish speech, sweet','พูดช้า อ้อน'),
 ('A four-year-old child, happy, squeaky high voice','ดีใจ'),
 ('A toddler, soft whiny pleading voice, cute','งอแงนิดๆ')]),
('bar_f','บาริสต้าสาว ร้านกาแฟ','สวัสดีค่ะ รับเครื่องดื่มอะไรดีคะ วันนี้ชาไทยเย็นอร่อยมากเลยค่ะ',3,[
 ('A stylish young Thai woman, soft warm voice, cafe barista, relaxed','นุ่ม อบอุ่น ชิลๆ'),
 ('A cute young Thai woman, bright sweet voice, friendly barista','หวานใส เป็นกันเอง'),
 ('A young Thai woman, slightly husky attractive voice, calm','แหบนิดๆ มีเสน่ห์'),
 ('A young Thai woman, cheerful and lively voice, enthusiastic','ร่าเริง กระตือรือร้น'),
 ('A young Thai woman, silky smooth elegant voice','เนียน ละมุน')]),
('bar_m','บาริสต้าหนุ่มหล่อ ร้านกาแฟ','สวัสดีครับ รับอะไรดีครับ วันนี้มีกาแฟคั่วใหม่ หอมมากเลยครับ',3,[
 ('A handsome young man, low velvety voice, charming and relaxed','นุ่ม มีเสน่ห์'),
 ('A handsome young Thai man, warm gentle voice, soft smile','อบอุ่น อ่อนโยน'),
 ('A cool young man, deep calm voice, slow and confident','เท่ นิ่ง มั่นใจ'),
 ('A young Thai man, friendly bright voice, easygoing','สดใส เป็นกันเอง'),
 ('A young man, slightly husky romantic voice, tender','แหบนิดๆ ละมุน'),
 ('A handsome young actor, clear resonant voice, polite','ก้อง ชัด แบบพระเอก')]),
('off_m','หนุ่มออฟฟิศหล่อ เพื่อนบ้านในคอนโด','สวัสดีครับ เพิ่งย้ายมาอยู่ที่นี่เหรอครับ มีอะไรให้ช่วย บอกได้เลยนะครับ',3,[
 ('A handsome man in his late twenties, deep warm voice, gentleman','อบอุ่น สุภาพบุรุษ'),
 ('A man in his late twenties, smooth charming voice, confident','ลื่นหู มั่นใจ'),
 ('A kind man around thirty, soft low voice, caring','นุ่ม ใจดี'),
 ('A young professional man, clear bright voice, polite and friendly','ชัด สดใส สุภาพ'),
 ('A mature handsome man, rich baritone voice, calm','เสียงผู้ใหญ่ เต็มเสียง')]),
('off_f','สาวออฟฟิศ ลูกค้าร้านกาแฟ','ขอลาเต้เย็นหวานน้อยหนึ่งแก้วค่ะ วันนี้มีประชุมทั้งวันเลย',3,[
 ('A woman in her late twenties, confident clear voice, professional','มั่นใจ ชัดเจน'),
 ('A pretty office woman, soft pleasant voice, a little tired','นุ่ม เหนื่อยนิดๆ'),
 ('A woman in her twenties, sweet friendly voice','หวาน เป็นมิตร'),
 ('A sophisticated woman, low smooth elegant voice','เนียน ดูแพง'),
 ('A cheerful office lady, bright and chatty','สดใส ช่างคุย')]),
('stu_f','นักศึกษาสาว','ไปกินชานมไข่มุกกันไหม วันนี้เราเลี้ยงเอง',3,[
 ('A college girl, twenty years old, cute lively voice, chatting with friends','น่ารัก คุยกับเพื่อน'),
 ('A twenty-year-old woman, bright cheerful voice, excited','สดใส ตื่นเต้น'),
 ('A twenty-year-old woman, soft shy voice','ขี้อาย'),
 ('A twenty-year-old woman, playful teasing voice, fast talker','ขี้เล่น พูดเร็ว'),
 ('A twenty-year-old woman, calm sweet voice','เรียบร้อย หวาน')]),
('stu_m','นักศึกษาหนุ่ม','โห วันนี้รถติดมากเลยครับ เกือบเข้าเรียนไม่ทันแน่ะ',3,[
 ('A college boy, twenty years old, cheerful casual voice','ร่าเริง เป็นกันเอง'),
 ('A twenty-year-old man, bright energetic voice, laughing','พลังเยอะ อารมณ์ดี'),
 ('A twenty-year-old man, soft gentle voice, a bit shy','นุ่ม ขี้อายนิดๆ'),
 ('A twenty-year-old man, cool low voice, relaxed','เท่ สบายๆ'),
 ('A twenty-year-old man, clear youthful idol-like voice','ใส แบบนักร้องวัยรุ่น')]),
('mkt_f','แม่ค้าตลาดนัด','เชิญจ้า เชิญเลยจ้า ของสดๆ ใหม่ๆ ลองชิมดูก่อนได้นะจ๊ะ',3,[
 ('A middle-aged Thai woman, loud cheerful market vendor voice, inviting customers','เสียงดัง เรียกลูกค้า'),
 ('A middle-aged Thai woman, warm friendly motherly voice','ใจดี เหมือนแม่'),
 ('A woman in her forties, energetic, lively, fast market seller','คล่องแคล่ว พูดเร็ว'),
 ('A middle-aged woman, slightly husky voice, humorous','แหบนิดๆ อารมณ์ขัน'),
 ('A young female market vendor, bright sweet voice, cheerful','แม่ค้าสาว เสียงหวาน')]),
('mkt_m','พ่อค้าตลาดนัด','มาแล้วครับ หมูปิ้งร้อนๆ ไม้ละสิบบาท เชิญเลยครับพี่',3,[
 ('A middle-aged Thai man, loud cheerful street vendor voice, calling customers','เสียงดัง เรียกลูกค้า'),
 ('A middle-aged man, hearty rough friendly voice','ห้าว เป็นกันเอง'),
 ('A man in his thirties, lively, fast, humorous seller','คล่องแคล่ว ตลก'),
 ('A middle-aged man, warm kind voice','ใจดี'),
 ('A young male street vendor, bright energetic voice','พ่อค้าหนุ่ม สดใส')]),
('guard','ลุงยามหมู่บ้าน','สวัสดีครับ มาหาบ้านเลขที่เท่าไหร่ครับ เดี๋ยวผมเปิดประตูให้',3,[
 ('A Thai man in his fifties, deep rough voice, security guard, polite','ห้าว สุภาพ'),
 ('A man in his late fifties, slow kind voice, friendly guard','พูดช้า ใจดี'),
 ('A middle-aged man, firm serious authoritative voice','เข้ม จริงจัง'),
 ('A middle-aged man, gravelly low voice, relaxed','แหบนิดๆ สบายๆ'),
 ('A man in his forties, clear strong voice, alert','ชัด แข็งขัน')]),
('juris','เจ้าหน้าที่นิติบุคคลคอนโด ผู้หญิง','สวัสดีค่ะ นิติบุคคลค่ะ มีพัสดุมาส่งถึงคุณหนึ่งกล่องนะคะ',3,[
 ('A woman in her thirties, polite professional clear voice, receptionist','สุภาพ มืออาชีพ'),
 ('A woman in her late twenties, warm pleasant receptionist voice','อบอุ่น น่าฟัง'),
 ('A woman in her thirties, calm soft voice, helpful','ใจเย็น นุ่มนวล'),
 ('A young woman, bright formal voice, hotel receptionist','สดใส แบบพนักงานโรงแรม'),
 ('A mature woman, elegant low voice, formal','เสียงผู้ใหญ่ เรียบหรู')]),
('aunt','คุณป้าข้างบ้าน','อ้าว กลับมาแล้วเหรอจ๊ะ กินข้าวมาหรือยัง ป้าทำแกงไว้เยอะเลย',3,[
 ('A woman in her late fifties, warm kind auntie voice, chatty','ใจดี ช่างคุย'),
 ('A woman around sixty, cheerful loud neighborly voice','เสียงดัง อารมณ์ดี'),
 ('A woman in her fifties, soft caring voice, gentle','อ่อนโยน ห่วงใย'),
 ('A woman in her late fifties, slightly husky, humorous','แหบนิดๆ ขี้เล่น'),
 ('A woman in her fifties, gossipy lively curious voice','อยากรู้ ช่างซัก')]),
('uncle','คุณลุงวัยเกษียณ','อรุณสวัสดิ์ครับ เช้านี้อากาศดีนะ ลุงออกมาเดินออกกำลังทุกวันเลย',3,[
 ('A man in his early sixties, warm gentle voice, friendly','อบอุ่น เป็นมิตร'),
 ('A sixty-five-year-old man, deep mellow voice, calm','ใจเย็น'),
 ('A man in his sixties, cheerful hearty voice, laughing','อารมณ์ดี หัวเราะง่าย'),
 ('A retired teacher, sixty-two years old, clear dignified male voice','เหมือนครูเกษียณ ชัดเจน'),
 ('A man in his sixties, slightly raspy voice, slow','แหบนิดๆ พูดช้า')]),
('gran','คุณยาย','เดินระวังๆ นะลูก ยายเป็นห่วง แวะกินน้ำกินขนมก่อนไหม',4,[
 ('An elderly grandmother, seventy-five years old, soft trembling kind voice','เสียงสั่นนิดๆ ใจดี'),
 ('An old woman, seventy years old, warm slow gentle voice','อบอุ่น พูดช้า'),
 ('An elderly woman, eighty years old, frail raspy voice, loving','แหบแห้ง เอ็นดู'),
 ('A cheerful old grandmother, seventy years old, lively','ร่าเริง'),
 ]),
('gramp','คุณตา','ตามานั่งเล่นที่สวนทุกเย็นแหละ มานั่งคุยกันก่อนสิ',4,[
 ('An elderly grandfather, seventy-five years old, deep slow kind voice','พูดช้า ใจดี'),
 ('An old man, seventy years old, raspy warm voice','แหบ อบอุ่น'),
 ('An elderly man, eighty years old, trembling frail voice, gentle','เสียงสั่นนิดๆ'),
 ('A cheerful old man, seventy years old, humorous','อารมณ์ขัน')]),
('moto','พี่วินมอเตอร์ไซค์','ไปไหนดีครับพี่ ขึ้นมาเลยครับ นั่งแป๊บเดียวก็ถึงแล้ว',3,[
 ('A Thai man in his thirties, casual friendly voice, motorcycle taxi driver','เป็นกันเอง'),
 ('A man in his thirties, loud lively voice, fast talker','เสียงดัง พูดเร็ว'),
 ('A man around forty, rough husky voice, easygoing','แหบห้าว สบายๆ'),
 ('A man in his twenties, cheerful energetic voice, playful','หนุ่ม ขี้เล่น'),
 ('A man in his thirties, deep calm voice, reliable','ใจเย็น น่าไว้ใจ')]),
('rider','ไรเดอร์ส่งอาหาร','สวัสดีครับ อาหารมาส่งแล้วครับ ทั้งหมดร้อยยี่สิบบาทครับ',3,[
 ('A young Thai man, polite quick voice, delivery rider','สุภาพ พูดกระชับ'),
 ('A man in his twenties, bright friendly voice','สดใส เป็นมิตร'),
 ('A man in his twenties, slightly out of breath, hurried','รีบๆ หอบนิดๆ'),
 ('A man in his thirties, warm low voice, polite','อบอุ่น สุภาพ')]),
('station','เสียงประกาศสถานีรถไฟฟ้า','ผู้โดยสารโปรดทราบ ขบวนรถกำลังเข้าสู่ชานชาลา กรุณายืนหลังเส้นสีเหลืองค่ะ',3,[
 ('A professional female announcer, clear formal train station announcement','ทางการ ชัดเจน'),
 ('A female announcer, soft elegant airport announcement voice','นุ่ม แบบสนามบิน'),
 ('A young female announcer, bright polite voice, public address','สดใส สุภาพ'),
 ('A mature female news anchor, steady authoritative voice','แบบผู้ประกาศข่าว')]),
('nurse','พยาบาลสาว','เชิญนั่งก่อนนะคะ เดี๋ยววัดความดันให้ ไม่ต้องกลัวนะคะ',3,[
 ('A young Thai woman, gentle soothing voice, caring nurse','อ่อนโยน ปลอบโยน'),
 ('A woman in her twenties, sweet kind voice, reassuring','หวาน ใจดี'),
 ('A woman in her thirties, calm warm professional voice','ใจเย็น มืออาชีพ'),
 ('A young woman, bright cheerful encouraging voice','สดใส ให้กำลังใจ')]),
('tech','ช่างซ่อมแอร์','สวัสดีครับ ช่างมาล้างแอร์ครับ ขอเข้าไปดูเครื่องหน่อยนะครับ',2,[
 ('A Thai man in his thirties, polite friendly repairman voice','สุภาพ เป็นมิตร'),
 ('A man around forty, rough low voice, easygoing handyman','ห้าว สบายๆ'),
 ('A man in his twenties, bright quick voice, cheerful technician','หนุ่ม คล่องแคล่ว'),
 ('A middle-aged man, calm warm voice, experienced','ใจเย็น ดูเก๋า'),
 ('A man in his thirties, slightly husky voice, humorous','แหบนิดๆ ขี้เล่น')]),
('mom','คุณแม่ลูกอ่อน','ขอโทษนะคะ ลูกเพิ่งหลับ ช่วยคุยกันเบาๆ หน่อยนะคะ',2,[
 ('A woman in her late twenties, soft gentle voice, speaking quietly, young mother','อ่อนโยน พูดเบา'),
 ('A woman around thirty, warm sweet voice, caring mother','อบอุ่น หวาน'),
 ('A woman in her late twenties, tired but kind voice','เพลียๆ แต่ใจดี'),
 ('A woman around thirty, clear calm polite voice','ใจเย็น สุภาพ'),
 ('A young mother, cute soft high voice','น่ารัก')]),
('prog','โปรแกรมเมอร์ที่ทำงานที่บ้าน','ขอกาแฟเข้มๆ แก้วหนึ่งครับ เมื่อคืนนั่งแก้บั๊กยันเช้าเลย',2,[
 ('A man in his late twenties, sleepy low voice, relaxed','ง่วงๆ'),
 ('A man in his late twenties, soft gentle voice, a bit shy','นุ่ม ขี้อายนิดๆ'),
 ('A man in his twenties, clear friendly voice, witty','กวนๆ ขี้เล่น'),
 ('A man around thirty, deep smooth handsome voice','หล่อ ทุ้มนุ่ม'),
 ('A man in his late twenties, fast talking, energetic','พูดเร็ว')])
]
# รอบสอง: เด็กชายกับเด็กน้อยรอบแรกออกมาเป็นเสียงผู้ใหญ่ เปลี่ยนคำบรรยายให้เป็นเด็กชัดขึ้น
R2={
'boy_r2':[('A cute little kid, six years old, high-pitched childish voice, cheerful','ร่าเริง'),('A small child, five years old, sweet innocent tiny voice','ไร้เดียงสา'),('A playful energetic child, seven years old, excited high-pitched kid voice','พลังเยอะ ตื่นเต้น'),('A shy small child, six years old, soft tiny high voice','ขี้อาย'),('A kindergarten child, clear cute kid voice, very high-pitched','เรียบร้อย น่ารัก'),('A naughty little kid, giggling, squeaky high voice','ซน')],
'tot_r2':[('A four-year-old child, happy, squeaky high voice','ดีใจ'),('A tiny toddler, three years old, very high-pitched squeaky baby voice, slow speech','พูดช้า อ้อน'),('A little kid, four years old, giggling, high-pitched tiny voice','ขำคิกคัก'),('A small child, three years old, adorable high-pitched pleading voice','อ้อนแม่'),('A preschool child, excited, very high squeaky voice','ตื่นเต้น'),('A cute little kid, four years old, clear high childish voice','พูดชัด น่ารัก')]}
for _k in ('stu_f','stu_m','mkt_m','moto'): R2[_k+'_r2']={k:D for k,t,l,c,D in R}[_k]
def desc(key):
    pre,i=key.rsplit('_',1); i=int(i[:-1]); return (R2.get(pre) or {k:D for k,t,l,c,D in R}[pre])[i]
if __name__=='__main__':
    n=0
    for k,t,l,c,d in R: n+=c*len(d); print(k,t,len(d),'แบบ',c*len(d),'คน')
    print(len(R),'หัวข้อ',n,'คน')

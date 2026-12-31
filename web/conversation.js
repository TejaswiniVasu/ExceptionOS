import {languages,year,inr,evaluate} from './core.js'
export const labels=Object.keys(languages)
export function detect(q,prev=0){
 const s=q.normalize().replace(/EX-\d+/gi,'')
 const counts=['Latin','Devanagari','Kannada','Tamil','Telugu','Devanagari','Bengali'].map(k=>(s.match(new RegExp('\\p{Script='+k+'}','gu'))||[]).length)
 const native=Math.max(...counts.slice(1))
 if(!native)return counts[0]?0:prev
 const i=counts.indexOf(native,1)
 if(i!==1)return i
 if(/आहे|आहेत|काय|कसे|कोण|पुढ|हवे|मला|दाखवा|सांगा|तफावत|वर्षाची|किती|करावे|झाले|च्या|मध्ये|फरक|चूक|कधी|ळ/.test(s)&&!(/क्या|है|क्यों|बताओ|बताएं/.test(s)))return 5
 return /है|क्या|क्यों|कब|बताइ|मुझे|दिखा|कितना|करें|अंतर/.test(s)?1:prev===5?5:1
}
const copy=[
"Open Investigate to collect both records.|The financial years differ.|Request a verified statement for|Same year, different amounts.|Escalate for individual review.|The records match.|The verified replacement matches.|A supervisor must review the evidence.|Ask about the dates, amounts or next step.|Declaration|Statement",
"दोनों दस्तावेज़ पाने के लिए Investigate खोलें।|वित्तीय वर्ष अलग हैं।|इस वर्ष का सत्यापित विवरण माँगें|वर्ष एक है लेकिन रकम अलग है।|मामला अलग से समीक्षा के लिए भेजें।|दोनों रिकॉर्ड मेल खाते हैं।|नया सत्यापित विवरण मेल खाता है।|पर्यवेक्षक को साक्ष्य की समीक्षा करनी होगी।|वर्ष, राशि या अगले कदम के बारे में पूछें।|घोषणा|विवरण",
"ಎರಡೂ ದಾಖಲೆಗಳಿಗಾಗಿ Investigate ತೆರೆಯಿರಿ.|ಹಣಕಾಸು ವರ್ಷಗಳು ಬೇರೆ ಬೇರೆ.|ಈ ವರ್ಷದ ಪರಿಶೀಲಿಸಿದ ವಿವರ ಕೇಳಿ|ವರ್ಷ ಒಂದೇ, ಮೊತ್ತ ಬೇರೆ.|ಪ್ರತ್ಯೇಕ ಪರಿಶೀಲನೆಗೆ ಕಳುಹಿಸಿ.|ದಾಖಲೆಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತವೆ.|ಹೊಸ ದೃಢೀಕೃತ ವಿವರ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ.|ಮೇಲ್ವಿಚಾರಕರು ಸಾಕ್ಷ್ಯವನ್ನು ಪರಿಶೀಲಿಸಬೇಕು.|ವರ್ಷ, ಮೊತ್ತ ಅಥವಾ ಮುಂದಿನ ಹಂತದ ಬಗ್ಗೆ ಕೇಳಿ.|ಘೋಷಣೆ|ಹಣಕಾಸು ವಿವರ",
"இரு பதிவுகளையும் பெற Investigate திறக்கவும்.|நிதியாண்டுகள் வேறுபடுகின்றன.|இந்த ஆண்டின் சரிபார்க்கப்பட்ட அறிக்கையைக் கேளுங்கள்|ஒரே ஆண்டு, வெவ்வேறு தொகைகள்.|தனி ஆய்வுக்கு அனுப்பவும்.|பதிவுகள் பொருந்துகின்றன.|புதிய சரிபார்க்கப்பட்ட அறிக்கை பொருந்துகிறது.|மேற்பார்வையாளர் ஆதாரங்களை ஆய்வு செய்ய வேண்டும்.|ஆண்டு, தொகை அல்லது அடுத்த படி பற்றி கேளுங்கள்.|அறிவிப்பு|அறிக்கை",
"రెండు రికార్డుల కోసం Investigate తెరవండి.|ఆర్థిక సంవత్సరాలు వేరు.|ఈ సంవత్సరానికి ధృవీకరించిన నివేదిక అడగండి|ఒకే సంవత్సరం, వేర్వేరు మొత్తాలు.|ప్రత్యేక సమీక్షకు పంపండి.|రికార్డులు సరిపోలాయి.|కొత్త ధృవీకరించిన నివేదిక సరిపోలింది.|పర్యవేక్షకుడు ఆధారాలను సమీక్షించాలి.|సంవత్సరం, మొత్తం లేదా తదుపరి దశ గురించి అడగండి.|ప్రకటన|నివేదిక",
"दोन्ही नोंदींसाठी Investigate उघडा.|आर्थिक वर्षे वेगवेगळी आहेत.|या वर्षाचे पडताळलेले विवरण मागा|वर्ष एकच पण रक्कम वेगळी आहे.|स्वतंत्र तपासणीसाठी पाठवा.|नोंदी जुळतात.|नवीन पडताळलेले विवरण जुळते.|पर्यवेक्षकाने पुरावे तपासणे आवश्यक आहे.|वर्ष, रक्कम किंवा पुढील टप्प्याबद्दल विचारा.|घोषणा|विवरण",
"দুটি নথি পেতে Investigate খুলুন।|অর্থবছর আলাদা।|এই বছরের যাচাইকৃত বিবরণী চান|একই বছর, ভিন্ন অঙ্ক।|আলাদা পর্যালোচনার জন্য পাঠান।|নথি দুটি মিলেছে।|নতুন যাচাইকৃত বিবরণী মিলেছে।|তত্ত্বাবধায়ককে প্রমাণ পর্যালোচনা করতে হবে।|বছর, অঙ্ক বা পরবর্তী ধাপ নিয়ে প্রশ্ন করুন।|ঘোষণা|বিবরণী"
].map(x=>x.split('|'))
export function hint(q){
 if(/next|should|ಮುಂದ|अगल|आगे|करें|पुढ|அடுத்த|తదుపరి|পরবর্তী|এরপর/i.test(q))return 'next'
 if(/amount|how much|राशि|रकम|रक्कम|ಮೊತ್ತ|தொகை|మొత్త|টাকা/i.test(q))return 'amount'
 if(/year|वर्ष|साल|ವರ್ಷ|ஆண்டு|సంవత్సర|বছর/i.test(q))return 'year'
 if(/why|wrong|compare|difference|mismatch|status|क्या|क्यों|काय|ಏನು|ಏಕೆ|ಸಮಸ್ಯೆ|என்ன|ఏమి|ఏంటి|কি|কেন/i.test(q))return 'compare'
 return 'help'
}
export function answer(i,intent,records){
 const t=copy[i], [a,b,c]=records||[]
 if(intent==='help')return t[8]
 if(!a||!b)return t[0]
 const {reason,status}=evaluate(a,b,c)
 const why=reason.startsWith('Different reporting')?1:reason.startsWith('Same financial')?3:status==='Matched'?5:status==='Ready'?6:7
 const next=why===1?t[2]+' '+year(a.period):why===3?t[4]:t[7]
 const format=x=>intent==='year'?year(x.period):intent==='amount'?inr(x.amount):year(x.period)+' · '+inr(x.amount)
 const pair=t[9]+'  '+format(a)+'\n'+t[10]+'  '+format(b)
 return intent==='next'?next:intent==='compare'?t[why]+'\n'+pair+(why===1||why===3?'\n'+next:''):pair
}

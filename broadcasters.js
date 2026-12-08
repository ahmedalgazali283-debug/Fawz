/* FAWZ — official broadcasters directory (قانوني 100٪ — منصات رسمية فقط)
   كل رابط هو الصفحة الرسمية للمنصة. لا توجد أي روابط بث غير رسمية.
   leagues[] = slugs المطابقة لملف leagues.json */
window.BROADCASTERS = {
  mena: {
    ar: "الشرق الأوسط وشمال إفريقيا", fl: "🌍",
    list: [
      { name:"SSC", ar:"القنوات الرياضية السعودية", url:"https://ssc.sa",
        color:"linear-gradient(135deg,#19c37d,#0f9e64)",
        desc:"دوري روشن السعودي والبطولات المحلية", leagues:["ksa.1"] },
      { name:"Shahid", ar:"شاهد VIP", url:"https://shahid.mbc.net",
        color:"linear-gradient(135deg,#8b5cf6,#6d35e0)",
        desc:"دوري أبطال أوروبا + دوريات أوروبية (MENA)", leagues:["uefa.champions","uefa.europa","ita.1"] },
      { name:"TOD", ar:"TOD (beIN سابقاً أونلاين)", url:"https://www.tod.tv",
        color:"linear-gradient(135deg,#111827,#334155)",
        desc:"الدوريات الأوروبية الكبرى في الشرق الأوسط", leagues:["eng.1","esp.1","ita.1","ger.1","fra.1"] },
      { name:"beIN", ar:"beIN SPORTS", url:"https://www.beinsports.com/en-mena/",
        color:"linear-gradient(135deg,#5b21b6,#7c3aed)",
        desc:"الناقل الرئيسي للدوريات الأوروبية بالمنطقة", leagues:["eng.1","esp.1","ger.1","fra.1","uefa.champions"] },
      { name:"AD Sports", ar:"أبوظبي الرياضية", url:"https://adsports.ad",
        color:"linear-gradient(135deg,#dc2626,#991b1b)",
        desc:"الدوري الإماراتي والبطولات الخليجية", leagues:["uae.1"] },
      { name:"Dubai Sports", ar:"دبي الرياضية", url:"https://dubaisports.ae",
        color:"linear-gradient(135deg,#0ea5e9,#0369a1)",
        desc:"بطولات محلية وإقليمية", leagues:["uae.1"] }
    ]
  },
  europe: {
    ar: "أوروبا", fl:"🇪🇺",
    list: [
      { name:"UEFA.tv", ar:"يويفا الرسمية (مجاني)", url:"https://www.uefa.tv",
        color:"linear-gradient(135deg,#0b1f3a,#1d4ed8)",
        desc:"بث مباريات مختارة + مؤتمرات وملخصات مجاناً", leagues:["uefa.champions","uefa.europa","uefa.europa.conf"] },
      { name:"Sky", ar:"Sky Sports", url:"https://www.skysports.com",
        color:"linear-gradient(135deg,#0ea5e9,#0c4a6e)",
        desc:"الدوري الإنجليزي (بريطانيا)", leagues:["eng.1","eng.2"] },
      { name:"DAZN", ar:"دازن", url:"https://www.dazn.com",
        color:"linear-gradient(135deg,#f8fafc,#cbd5e1)", textDark:true,
        desc:"سيري آ + بوندسليغا + دوريات متعددة", leagues:["ita.1","ger.1","esp.1"] },
      { name:"Canal+", ar:"كانال بلس", url:"https://www.canalplus.com",
        color:"linear-gradient(135deg,#111827,#374151)",
        desc:"الدوري الفرنسي (فرنسا)", leagues:["fra.1","fra.2"] },
      { name:"Movistar", ar:"موفيستار بلس", url:"https://www.movistarplus.es",
        color:"linear-gradient(135deg,#059669,#065f46)",
        desc:"الدوري الإسباني (إسبانيا)", leagues:["esp.1","esp.2"] },
      { name:"Sport TV", ar:"سبورت تي في", url:"https://www.sporttv.pt",
        color:"linear-gradient(135deg,#16a34a,#14532d)",
        desc:"الدوري البرتغالي (البرتغال)", leagues:["por.1"] }
    ]
  },
  americas: {
    ar:"الأمريكتان", fl:"🌎",
    list:[
      { name:"MLS Pass", ar:"MLS Season Pass (Apple)", url:"https://www.apple.com/apple-tv-app/mls-season-pass/",
        color:"linear-gradient(135deg,#1e293b,#0f172a)",
        desc:"كل مباريات الدوري الأمريكي", leagues:["usa.1"] },
      { name:"ESPN", ar:"ESPN / ESPN+", url:"https://www.espn.com/watch/",
        color:"linear-gradient(135deg,#dc2626,#7f1d1d)",
        desc:"دوريات أمريكية وأوروبية (أمريكا)", leagues:["usa.1","ger.1","eng.1"] },
      { name:"Globo", ar:"Globoplay", url:"https://globoplay.globo.com",
        color:"linear-gradient(135deg,#2563eb,#1e40af)",
        desc:"الدوري البرازيلي (البرازيل)", leagues:["bra.1"] }
    ]
  },
  global: {
    ar:"عالمي / رسمي مجاني", fl:"🏆",
    list:[
      { name:"FIFA+", ar:"فيفا بلس (مجاني)", url:"https://www.fifa.com/fifaplus/",
        color:"linear-gradient(135deg,#2563eb,#0891b2)",
        desc:"بث مباريات ووثائقيات وأرشيف مجاناً", leagues:[] },
      { name:"FotMob", ar:"فوت موب (نتائج مباشرة)", url:"https://www.fotmob.com",
        color:"linear-gradient(135deg,#16a34a,#15803d)",
        desc:"نتائج وتشكيلات لحظية — مرجع رسمي للبيانات", leagues:[] }
    ]
  }
};

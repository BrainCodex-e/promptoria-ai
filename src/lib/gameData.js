export const avatars = [
  {id:'wizard', label:'קוסם', description:'מטיל קסמים חכם', emoji:'🧙‍♂️', actionLabel:'קסם', outfit:'#7c3aed', accent:'#4c1d95', preview:['mage-body.png','mage-pants.png','mage-shirt.png','mage-hair-male.png','mage-hat.png']},
  {id:'elf', label:'לוחמת', description:'לוחמת אמיצה בשריון', emoji:'🛡️', actionLabel:'חרב', outfit:'#2563eb', accent:'#1e3a8a', preview:['warrior-shield.png','warrior-body.png','warrior-boots.png','warrior-skirt.png','warrior-sleeves.png','warrior-armor.png','warrior-sword.png','warrior-hair.png']},
  {id:'archer', label:'קשת', description:'קשת מיומן', emoji:'🏹', actionLabel:'קשת', outfit:'#15803d', accent:'#14532d', preview:['archer.png']},
  {id:'dwarf', label:'גמד לוחם', description:'מגן קשוח עם גרזן', emoji:'🪓', actionLabel:'גרזן', outfit:'#b45309', accent:'#78350f', preview:['dwarf-body.png','dwarf-boots.png','dwarf-pants.png','dwarf-shirt.png','dwarf-axe.png','dwarf-hair.png']},
];

export const regions = [
  {id:'machines', name:'אחו המכונות', npc:'פרופסור פיקסל', npcKey:'pixel', x:540, outfit:'#f8fafc', accent:'#64748b', item:'אבן ההבחנה', badge:'חקר הבינה', icon:'⚙️',
    intro:['שלום! אני פרופסור פיקסל.','לא כל דבר חכם הוא AI.','בואו נמיין כלים ונגלה את ההבדל.'],
    quest:'מיינו כל כלי: AI, תוכנה רגילה, או לא בטוח.'},
  {id:'training', name:'יער האימון', npc:'דאטה', npcKey:'data', x:1020, outfit:'#16a34a', accent:'#14532d', item:'אבן הדוגמאות', badge:'אימון חכם', icon:'🌲', map:'whispering_grove',
    intro:['אני דאטה, שומרת יער הלחישות.','משהו משנה את היער לאחרונה — יצורי הריר חשודים והעצים משתנים.','עזרו לי לחקור, לאסוף דגימות ולהגיע אל לב ההשחתה.'],
    quest:'חקרו את יער הלחישות, הביסו יצורי ריר, אספו דגימות והגיעו אל לב ההשחתה — שש משימות אצל דאטה.'},
  {id:'prediction', name:'מכרה התחזיות', npc:'טוקן', npcKey:'token', x:1500, outfit:'#92400e', accent:'#fbbf24', item:'אבן התחזית', badge:'חיזוי זהיר', icon:'💎',
    intro:['אני טוקן, כורה המילים.','AI מנבא את האסימון הבא.','תשובה בטוחה יכולה להיות שגויה.'],
    quest:'בחרו אסימון סביר וגלו את האשליה.'},
  {id:'prompts', name:'נמל הפרומפטים', npc:'קפטן פרומפט', npcKey:'captain', x:1980, outfit:'#1d4ed8', accent:'#facc15', item:'אבן הפרומפט', badge:'בונה הפרומפטים', icon:'⛵',
    intro:['אהוי! אני קפטן פרומפט.','פרומפט טוב: מטרה, הקשר, קהל, פורמט, מגבלות.','בואו נשפר את "תעזור לי ללמוד".'],
    quest:'בנו פרומפט משופר והשוו תשובות.'},
  {id:'academy', name:'אקדמיית הלמידה', npc:'חכמונית', npcKey:'hachmonit', x:2460, outfit:'#7c3aed', accent:'#f0abfc', item:'אבן הלמידה', badge:'למידה אחראית', icon:'📚',
    intro:['שלום, אני חכמונית.','AI יכול לעזור כמו מורה פרטי — אבל לא להכין את שיעורי הבית במקומכם.','בואו נכין תוכנית למידה.'],
    quest:'עזרו לתלמיד ללמוד באחריות.'},
  {id:'creative', name:'כפר היצירה', npc:'ניצוץ', npcKey:'nitzotz', x:2940, outfit:'#ec4899', accent:'#fde047', item:'אבן היצירה', badge:'יצירה מקורית', icon:'🎨',
    intro:['אני ניצוץ, אמנית הרעיונות!','AI עוזר לדמיין — אבל הבחירה והיצירה נשארות שלכם.','בואו ניצור רעיון מקורי.'],
    quest:'שלבו נושא, קהל, אווירה ופורמט.'},
  {id:'safety', name:'מצודת הבטיחות', npc:'מגן הפרטיות', npcKey:'magen', x:3420, outfit:'#0d9488', accent:'#cbd5e1', item:'אבן הבטיחות', badge:'הגנת מידע', icon:'🛡️',
    intro:['אני מגן הפרטיות.','לעולם אל תשתפו מידע אישי עם AI.','בואו נזהה סכנות ונתקן פרומפטים.'],
    quest:'זהו את הסכנות ותקנו את הפרומפטים.'},
];

export const finalRegion = { id:'final', name:'מגדל האשליות', npc:'מלך האשליות', npcKey:'king', x:3740, item:'אבן החוכמה', badge:'שמירת הבינה המלאכותית', icon:'🏰',
  intro:['אני מלך האשליות.','ערפל הבלבול משכנע אנשים לסמוך על תשובות שגויות.','הוכיחו שלמדתם הכול — וזכו בתואר.'],
  quest:'זהו כל הבעיות, שפרו, ובחרו כיצד לאמת.'};

export const scrolls = [
  {id:'s1', x:300, text:'מגילת ידע: AI לומד מדוגמאות — לא מכללים קבועים.'},
  {id:'s2', x:780, text:'מגילת ידע: דוגמאות חסרות יוצרות הטיה.'},
  {id:'s3', x:1260, text:'מגילת ידע: כל תשובה בטוחה צריכה בדיקה.'},
  {id:'s4', x:1740, text:'מגילת ידע: פרומפט מפורט = תשובה ממוקדת.'},
  {id:'s5', x:2220, text:'מגילת ידע: AI עוזר ללמוד — לא מחליף אותך.'},
  {id:'s6', x:2700, text:'מגילת ידע: היוצר האנושי הוא הקובע.'},
  {id:'s7', x:3180, text:'מגילת ידע: מידע אישי לא משותף עם AI.'},
];

export const xpPerLevel = 150;
export const questXp = 150;
export const scrollXp = 30;
export const finalXp = 300;

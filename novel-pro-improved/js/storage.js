const STORAGE_KEY = 'novelcraft_db';
const SETTINGS_KEY = 'novelcraft_settings';

const defaultNovels = [
  {
    id: 'n1', title: 'จันทราในเงาฝน', cover: '',
    authorId: 'user_001',
    category: 'โรแมนติก', tags: ['ดราม่า', 'ย้อนยุค'],
    status: 'ongoing', views: 12500, likes: 342,
    synopsis: 'ท่ามกลางสายฝนพรำในเมืองเก่า เธอพบกับเขา...',
    createdAt: '2026-06-15', updatedAt: '2026-07-02',
    chapters: [
      { id: 'c1', title: 'บทนำ - หยาดฝนแรก', content: 'สายฝนโปรยปรายลงบนถนนเก่า สะท้อนแสงไฟนีออน...', status: 'published', order: 1, views: 3200 },
      { id: 'c2', title: 'บทที่ 1 - คนแปลกหน้า', content: 'เขาชื่อ "ภาคิน" เจ้าของร้านกาแฟเล็กๆ...', status: 'published', order: 2, views: 2800 }
    ],
    comments: [
      { id: 'cm1', chapterId: 'c1', username: 'นักอ่านกลางคืน', text: 'บรรยายได้เห็นภาพมากค่ะ', likes: 24, createdAt: '2026-07-01' }
    ]
  },
  {
    id: 'n2', title: 'ปริศนาลายคราม', cover: '',
    authorId: 'user_001',
    category: 'สืบสวน', tags: ['ลึกลับ', 'ประวัติศาสตร์'],
    status: 'ongoing', views: 8900, likes: 256,
    synopsis: 'ลายครามบนผืนผ้าโบราณนำพาเธอสู่ปริศนา...',
    createdAt: '2026-06-20', updatedAt: '2026-07-01',
    chapters: [
      { id: 'c3', title: 'บทนำ - ผ้าผืนเก่า', content: 'มือเรียวบางลูบไล้ไปบนผืนผ้าไหมเก่าแก่...', status: 'published', order: 1, views: 4500 }
    ],
    comments: []
  }
];

function loadNovels() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try { return JSON.parse(stored); }
    catch(e) { return JSON.parse(JSON.stringify(defaultNovels)); }
  }
  return JSON.parse(JSON.stringify(defaultNovels));
}

function saveNovels(novels) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(novels));
}

function loadSettings() {
  const stored = localStorage.getItem(SETTINGS_KEY);
  return stored ? JSON.parse(stored) : {
    theme: 'dark',
    fontSize: 'md',
    fontFamily: 'sarabun'
  };
}

function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

function generateId() {
  return 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 9);
}

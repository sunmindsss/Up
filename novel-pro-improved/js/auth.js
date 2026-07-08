const AUTH_KEY = 'novelcraft_auth';
const USERS_KEY = 'novelcraft_users';

// หมายเหตุ: รหัสผ่าน default เหล่านี้จะถูก hash อัตโนมัติตอน Auth.init() ครั้งแรก
// (migration จาก plain text เดิม ถ้ามีข้อมูลเก่าอยู่ใน localStorage)
const DEFAULT_USERS = [
  { id: 'user_001', username: 'นักเขียนมือโปร', email: 'writer@novel.com', password: '123456', avatar: '', bio: 'นักเขียนนิยายมืออาชีพ', createdAt: '2026-01-01' },
  { id: 'user_002', username: 'นักอ่านตัวยง', email: 'reader@novel.com', password: '123456', avatar: '', bio: 'ชอบอ่านนิยายทุกแนว', createdAt: '2026-02-15' }
];

const Auth = {
  currentUser: null,
  users: [],

  async init() {
    const stored = localStorage.getItem(USERS_KEY);
    this.users = stored ? JSON.parse(stored) : JSON.parse(JSON.stringify(DEFAULT_USERS));
    await this.migrateToHashed(); // เผื่อมีข้อมูลเก่าที่ยังเป็น plain text ค้างอยู่

    const session = localStorage.getItem(AUTH_KEY);
    if (session) {
      try { this.currentUser = JSON.parse(session); } catch(e) { this.currentUser = null; }
    }
    this.updateUI();
  },

  // แปลง user ที่ยังเก็บ password เป็น plain text ให้เป็น hash+salt
  // เช็คจาก field ที่ไม่มี "salt" = ยังไม่ได้ hash
  async migrateToHashed() {
    let changed = false;
    for (const u of this.users) {
      if (!u.salt) {
        const salt = generateSalt();
        u.passwordHash = await hashPassword(u.password, salt);
        u.salt = salt;
        delete u.password;
        changed = true;
      }
    }
    if (changed) this.saveUsers();
  },

  saveUsers() {
    localStorage.setItem(USERS_KEY, JSON.stringify(this.users));
  },

  async register(username, email, password) {
    if (!username || !email || !password) return { success: false, message: 'กรุณากรอกข้อมูลให้ครบ' };
    if (password.length < 4) return { success: false, message: 'รหัสผ่านต้องอย่างน้อย 4 ตัวอักษร' };
    const exists = this.users.find(u => u.email === email || u.username === username);
    if (exists) return { success: false, message: 'ชื่อผู้ใช้หรืออีเมลนี้มีอยู่แล้ว' };
    const salt = generateSalt();
    const passwordHash = await hashPassword(password, salt);
    const newUser = {
      id: 'user_' + generateId(), username, email, passwordHash, salt,
      avatar: '', bio: '', createdAt: new Date().toISOString().split('T')[0]
    };
    this.users.push(newUser);
    this.saveUsers();
    return { success: true, message: 'สมัครสมาชิกสำเร็จ!' };
  },

  async login(email, password) {
    const user = this.users.find(u => u.email === email);
    if (!user) return { success: false, message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' };
    const attemptHash = await hashPassword(password, user.salt);
    if (attemptHash !== user.passwordHash) return { success: false, message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' };
    this.currentUser = { id: user.id, username: user.username, email: user.email, avatar: user.avatar, bio: user.bio, createdAt: user.createdAt };
    localStorage.setItem(AUTH_KEY, JSON.stringify(this.currentUser));
    this.updateUI();
    return { success: true, message: 'เข้าสู่ระบบสำเร็จ!' };
  },

  logout() {
    this.currentUser = null;
    localStorage.removeItem(AUTH_KEY);
    this.updateUI();
    router.navigate('home');
  },

  async updateProfile(data) {
    if (!this.currentUser) return;
    const user = this.users.find(u => u.id === this.currentUser.id);
    if (!user) return;
    if (data.username) user.username = data.username;
    if (data.bio) user.bio = data.bio;
    if (data.password && data.password.trim()) {
      if (data.password.trim().length < 4) {
        alert('รหัสผ่านต้องอย่างน้อย 4 ตัวอักษร');
      } else {
        const salt = generateSalt();
        user.passwordHash = await hashPassword(data.password.trim(), salt);
        user.salt = salt;
      }
    }
    this.saveUsers();
    this.currentUser.username = user.username;
    this.currentUser.bio = user.bio;
    localStorage.setItem(AUTH_KEY, JSON.stringify(this.currentUser));
    this.updateUI();
  },

  isLoggedIn() { return this.currentUser !== null; },

  updateUI() {
    const profileLabel = document.querySelector('.nav-item[data-tab="profile"] span');
    if (profileLabel) {
      profileLabel.textContent = this.isLoggedIn() ? this.currentUser.username : 'โปรไฟล์';
    }
  },

  getUserNovels() {
    if (!this.currentUser) return [];
    return App.novels.filter(n => n.authorId === this.currentUser.id);
  }
};

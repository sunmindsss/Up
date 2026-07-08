function createLoginModal() {
  return `
    <h2>${ICONS.login} เข้าสู่ระบบ</h2>
    <div class="form-group"><label>อีเมล</label><input type="email" id="loginEmail" placeholder="your@email.com" value="writer@novel.com"></div>
    <div class="form-group"><label>รหัสผ่าน</label><input type="password" id="loginPassword" placeholder="รหัสผ่าน" value="123456"></div>
    <div class="modal-actions">
      <button class="btn" onclick="App.closeModal()">ยกเลิก</button>
      <button class="btn btn-primary" onclick="AuthUI.handleLogin()">${ICONS.login} เข้าสู่ระบบ</button>
    </div>
    <p class="text-center mt-16" style="font-size:0.85rem;color:var(--text-muted);">
      ยังไม่มีบัญชี? <button class="btn btn-sm" onclick="AuthUI.showRegisterModal()" style="color:var(--accent);">สมัครสมาชิก</button>
    </p>`;
}

function createRegisterModal() {
  return `
    <h2>${ICONS.register} สมัครสมาชิก</h2>
    <div class="form-group"><label>ชื่อผู้ใช้</label><input type="text" id="regUsername" placeholder="ชื่อผู้ใช้"></div>
    <div class="form-group"><label>อีเมล</label><input type="email" id="regEmail" placeholder="your@email.com"></div>
    <div class="form-group"><label>รหัสผ่าน</label><input type="password" id="regPassword" placeholder="อย่างน้อย 4 ตัวอักษร"></div>
    <div class="form-group"><label>ยืนยันรหัสผ่าน</label><input type="password" id="regConfirmPassword" placeholder="ใส่รหัสผ่านอีกครั้ง"></div>
    <div class="modal-actions">
      <button class="btn" onclick="AuthUI.showLoginModal()">กลับ</button>
      <button class="btn btn-primary" onclick="AuthUI.handleRegister()">${ICONS.register} สมัครสมาชิก</button>
    </div>`;
}

function createEditProfileModal() {
  const user = Auth.currentUser;
  if (!user) return '';
  return `
    <h2>${ICONS.edit} แก้ไขโปรไฟล์</h2>
    <div class="form-group"><label>ชื่อผู้ใช้</label><input type="text" id="editProfileUsername" value="${escapeHtml(user.username)}"></div>
    <div class="form-group"><label>คำอธิบาย</label><textarea id="editProfileBio" rows="2">${escapeForTextarea(user.bio || '')}</textarea></div>
    <div class="form-group"><label>รหัสผ่านใหม่ (เว้นว่างถ้าไม่เปลี่ยน)</label><input type="password" id="editProfilePassword" placeholder="รหัสผ่านใหม่"></div>
    <div class="modal-actions">
      <button class="btn" onclick="App.closeModal()">ยกเลิก</button>
      <button class="btn btn-primary" onclick="AuthUI.handleUpdateProfile()">${ICONS.check} บันทึก</button>
    </div>`;
}

function createProfilePage() {
  if (!Auth.isLoggedIn()) {
    return `
      <div class="animate-in text-center" style="padding:40px 0;">
        <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="color:var(--text-muted);margin-bottom:16px;"><circle cx="12" cy="8" r="4"/><path d="M4 20v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/></svg>
        <h2 style="margin-bottom:8px;">ยังไม่ได้เข้าสู่ระบบ</h2>
        <p style="color:var(--text-muted);margin-bottom:20px;">เข้าสู่ระบบเพื่อจัดการนิยายของคุณ</p>
        <button class="btn btn-primary" onclick="AuthUI.showLoginModal()">${ICONS.login} เข้าสู่ระบบ</button>
        <button class="btn mt-8" onclick="AuthUI.showRegisterModal()" style="margin-left:8px;">${ICONS.register} สมัครสมาชิก</button>
        <div class="mt-16" style="margin-top:32px;">
          <h3 style="display:flex;align-items:center;gap:8px;justify-content:center;margin-bottom:12px;">${ICONS.settings} ตั้งค่า</h3>
          <div class="settings-panel">
            <div class="setting-row">
              <span style="display:flex;align-items:center;gap:6px;">${App.settings.theme === 'dark' ? ICONS.moon : ICONS.sun} โหมดสี</span>
              <button class="btn btn-sm" onclick="App.toggleTheme()">${App.settings.theme === 'dark' ? ICONS.moon + ' มืด' : ICONS.sun + ' สว่าง'}</button>
            </div>
            <div class="setting-row">
              <span>ขนาดตัวอักษร</span>
              <select onchange="App.setFontSize(this.value)" style="padding:6px 12px;background:var(--bg-input);border:1px solid var(--border);border-radius:8px;color:var(--text-primary);">
                <option value="sm" ${App.settings.fontSize==='sm'?'selected':''}>เล็ก</option>
                <option value="md" ${App.settings.fontSize==='md'?'selected':''}>กลาง</option>
                <option value="lg" ${App.settings.fontSize==='lg'?'selected':''}>ใหญ่</option>
              </select>
            </div>
          </div>
        </div>
      </div>`;
  }

  const user = Auth.currentUser;
  const userNovels = Auth.getUserNovels();
  
  return `
    <div class="animate-in">
      <div class="flex-between mb-16">
        <h2 style="display:flex;align-items:center;gap:8px;">${ICONS.user} ${escapeHtml(user.username)}</h2>
        <button class="btn btn-sm btn-danger" onclick="Auth.logout()">${ICONS.logout} ออกจากระบบ</button>
      </div>
      <div class="settings-panel mb-16">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
          <div style="width:50px;height:50px;border-radius:50%;background:var(--bg-input);display:flex;align-items:center;justify-content:center;">${ICONS.user}</div>
          <div>
            <strong>${escapeHtml(user.username)}</strong>
            <div style="font-size:0.8rem;color:var(--text-muted);">${escapeHtml(user.email)}</div>
            <div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(user.bio) || 'ไม่มีคำอธิบาย'}</div>
          </div>
        </div>
        <button class="btn btn-sm" onclick="AuthUI.showEditProfileModal()">${ICONS.edit} แก้ไขโปรไฟล์</button>
      </div>
      <h3 style="display:flex;align-items:center;gap:8px;margin-bottom:12px;">${ICONS.book} นิยายของฉัน (${userNovels.length})</h3>
      <div class="novel-grid">
        ${userNovels.length > 0 ? userNovels.map(n => createNovelCard(n)).join('') : '<p style="color:var(--text-muted);">ยังไม่มีนิยาย</p>'}
      </div>
      <div class="mt-16">
        <h3 style="display:flex;align-items:center;gap:8px;margin-bottom:12px;">${ICONS.settings} ตั้งค่า</h3>
        <div class="settings-panel">
          <div class="setting-row">
            <span style="display:flex;align-items:center;gap:6px;">${App.settings.theme === 'dark' ? ICONS.moon : ICONS.sun} โหมดสี</span>
            <button class="btn btn-sm" onclick="App.toggleTheme()">${App.settings.theme === 'dark' ? ICONS.moon + ' มืด' : ICONS.sun + ' สว่าง'}</button>
          </div>
          <div class="setting-row">
            <span>ขนาดตัวอักษร</span>
            <select onchange="App.setFontSize(this.value)" style="padding:6px 12px;background:var(--bg-input);border:1px solid var(--border);border-radius:8px;color:var(--text-primary);">
              <option value="sm" ${App.settings.fontSize==='sm'?'selected':''}>เล็ก</option>
              <option value="md" ${App.settings.fontSize==='md'?'selected':''}>กลาง</option>
              <option value="lg" ${App.settings.fontSize==='lg'?'selected':''}>ใหญ่</option>
            </select>
          </div>
        </div>
      </div>
    </div>`;
}

const AuthUI = {
  showLoginModal() {
    document.getElementById('modalContent').innerHTML = createLoginModal();
    document.getElementById('modalOverlay').classList.remove('hidden');
  },
  showRegisterModal() {
    document.getElementById('modalContent').innerHTML = createRegisterModal();
    document.getElementById('modalOverlay').classList.remove('hidden');
  },
  showEditProfileModal() {
    document.getElementById('modalContent').innerHTML = createEditProfileModal();
    document.getElementById('modalOverlay').classList.remove('hidden');
  },
  async handleLogin() {
    const email = document.getElementById('loginEmail')?.value.trim();
    const password = document.getElementById('loginPassword')?.value.trim();
    if (!email || !password) { alert('กรุณากรอกอีเมลและรหัสผ่าน'); return; }
    const result = await Auth.login(email, password);
    alert(result.message);
    if (result.success) { App.closeModal(); router.render(); }
  },
  async handleRegister() {
    const username = document.getElementById('regUsername')?.value.trim();
    const email = document.getElementById('regEmail')?.value.trim();
    const password = document.getElementById('regPassword')?.value;
    const confirm = document.getElementById('regConfirmPassword')?.value;
    if (!username || !email || !password) { alert('กรุณากรอกข้อมูลให้ครบ'); return; }
    if (password !== confirm) { alert('รหัสผ่านไม่ตรงกัน'); return; }
    const result = await Auth.register(username, email, password);
    alert(result.message);
    if (result.success) { await Auth.login(email, password); App.closeModal(); router.render(); }
  },
  async handleUpdateProfile() {
    const data = {
      username: document.getElementById('editProfileUsername')?.value.trim(),
      bio: document.getElementById('editProfileBio')?.value.trim(),
      password: document.getElementById('editProfilePassword')?.value
    };
    if (!data.username) { alert('กรุณากรอกชื่อผู้ใช้'); return; }
    await Auth.updateProfile(data);
    App.closeModal();
    router.render();
    alert('อัปเดตโปรไฟล์แล้ว!');
  }
};

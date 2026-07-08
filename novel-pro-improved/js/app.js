const App = {
  novels: [],
  settings: {},
  currentFilter: 'all',

  async init() {
    await Auth.init();
    this.novels = loadNovels();
    this.settings = loadSettings();
    this.applyTheme();
    router.navigate('home');
    this.bindEvents();
    this.updateThemeIcon();
  },

  bindEvents() {
    document.querySelectorAll('.bottom-nav .nav-item[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => router.switchTab(btn.dataset.tab));
    });
    
    document.getElementById('navAdd')?.addEventListener('click', () => this.showAddNovelModal());
    document.getElementById('fabToc')?.addEventListener('click', () => this.toggleSidebar());
    document.getElementById('fabTheme')?.addEventListener('click', () => { this.toggleTheme(); this.updateThemeIcon(); });
    document.getElementById('closeSidebar')?.addEventListener('click', () => this.toggleSidebar(false));
    document.getElementById('sidebarOverlay')?.addEventListener('click', () => this.toggleSidebar(false));
    document.getElementById('fabScrollTop')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    
    document.getElementById('modalOverlay')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.closeModal();
    });

    window.addEventListener('scroll', () => {
      const fab = document.getElementById('fabScrollTop');
      if (fab) fab.style.opacity = window.scrollY > 500 ? '1' : '0';
    });
  },

  updateProgressBar() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    const bar = document.getElementById('readingProgress');
    if (bar) bar.style.width = progress + '%';
  },

  updateThemeIcon() {
    const icon = document.getElementById('fabThemeIcon');
    if (!icon) return;
    if (this.settings.theme === 'dark') {
      icon.innerHTML = '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>';
    } else {
      icon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
    }
  },

  getNovelById(id) { return this.novels.find(n => n.id === id); },
  openEditor(novelId, chapterId = null) { router.navigate('editor', novelId, chapterId); },

  showAddNovelModal() {
    document.getElementById('modalContent').innerHTML = `
      <h2>${ICONS.plus} นิยายเรื่องใหม่</h2>
      <div class="form-group"><label>ชื่อเรื่อง</label><input type="text" id="newTitle" placeholder="ชื่อเรื่อง..."></div>
      <div class="form-group">
        <label>ภาพปกนิยาย</label>
        <div class="cover-upload" id="newCoverUpload" onclick="App.triggerCoverFile('new')"
             ondragover="event.preventDefault(); this.classList.add('drag-over')"
             ondragleave="this.classList.remove('drag-over')"
             ondrop="this.classList.remove('drag-over'); App.onCoverFileDropped(event, 'new')">
          <div class="cover-upload-placeholder" id="newCoverPlaceholder">${ICONS.image}<span>แตะหรือวางรูปที่นี่</span></div>
          <img id="newCoverImg" class="hidden" src="" alt="ตัวอย่างภาพปก">
          <button type="button" class="cover-remove-btn hidden" id="newCoverRemoveBtn" onclick="event.stopPropagation(); App.removeCoverImage('new')" aria-label="ลบรูปปก">${ICONS.close}</button>
        </div>
        <input type="file" id="newCoverFile" accept="image/*" class="hidden" onchange="App.onCoverFileSelected(event, 'new')">
        <p class="cover-upload-hint">JPG, PNG หรือ WebP ไม่เกิน 5MB (ปรับขนาดให้อัตโนมัติ)</p>
        <button type="button" class="cover-url-toggle" id="newCoverUrlToggle" onclick="App.toggleCoverUrlInput('new')">หรือวาง URL รูปภาพแทน</button>
        <div class="form-group hidden" id="newCoverUrlGroup" style="margin-top:6px;">
          <input type="text" id="newCoverUrlInput" placeholder="https://..." onblur="App.applyCoverUrl('new')" onkeydown="if(event.key==='Enter'){event.preventDefault(); App.applyCoverUrl('new');}">
        </div>
      </div>
      <div class="form-group"><label>หมวดหมู่</label><input type="text" id="newCategory" placeholder="เช่น โรแมนติก"></div>
      <div class="form-group"><label>แท็ก (คั่นด้วย ,)</label><input type="text" id="newTags" placeholder="ดราม่า, ย้อนยุค"></div>
      <div class="form-group"><label>เรื่องย่อ</label><textarea id="newSynopsis" rows="3" placeholder="เรื่องย่อสั้นๆ..."></textarea></div>
      <div class="form-group"><label>เนื้อหาบทแรก</label><textarea id="newContent" rows="4" placeholder="เริ่มเขียนบทแรก..."></textarea></div>
      <div class="modal-actions">
        <button class="btn" onclick="App.closeModal()">ยกเลิก</button>
        <button class="btn btn-primary" onclick="App.addNovel()">${ICONS.check} เพิ่มนิยาย</button>
      </div>`;
    document.getElementById('modalOverlay').classList.remove('hidden');
  },

  addNovel() {
    const title = document.getElementById('newTitle')?.value.trim();
    if (!title) { alert('กรุณาใส่ชื่อเรื่อง'); return; }
    const novel = {
      id: generateId(), title,
      authorId: Auth.isLoggedIn() ? Auth.currentUser.id : 'anonymous',
      cover: this.getCoverValue('new'),
      category: document.getElementById('newCategory')?.value.trim() || '',
      tags: (document.getElementById('newTags')?.value || '').split(',').map(t=>t.trim()).filter(Boolean),
      synopsis: document.getElementById('newSynopsis')?.value.trim() || '',
      status: 'ongoing', views: 0, likes: 0,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      chapters: [], comments: []
    };
    const content = document.getElementById('newContent')?.value.trim();
    if (content) {
      novel.chapters.push({ id: generateId(), title: 'บทนำ', content, status: 'draft', order: 1, views: 0 });
    }
    this.novels.unshift(novel);
    saveNovels(this.novels);
    this.closeModal();
    router.navigate('library');
  },

  editNovel(novelId) {
    const novel = this.getNovelById(novelId);
    if (!novel) return;
    const hasCover = !!novel.cover;
    document.getElementById('modalContent').innerHTML = `
      <h2>${ICONS.edit} แก้ไขนิยาย</h2>
      <div class="form-group"><label>ชื่อเรื่อง</label><input type="text" id="editTitle" value="${escapeHtml(novel.title)}"></div>
      <div class="form-group">
        <label>ภาพปกนิยาย</label>
        <div class="cover-upload ${hasCover ? 'has-image' : ''}" id="editCoverUpload" onclick="App.triggerCoverFile('edit')"
             ondragover="event.preventDefault(); this.classList.add('drag-over')"
             ondragleave="this.classList.remove('drag-over')"
             ondrop="this.classList.remove('drag-over'); App.onCoverFileDropped(event, 'edit')">
          <div class="cover-upload-placeholder ${hasCover ? 'hidden' : ''}" id="editCoverPlaceholder">${ICONS.image}<span>แตะหรือวางรูปที่นี่</span></div>
          <img id="editCoverImg" class="${hasCover ? '' : 'hidden'}" src="${escapeHtml(novel.cover || '')}" alt="ตัวอย่างภาพปก">
          <button type="button" class="cover-remove-btn ${hasCover ? '' : 'hidden'}" id="editCoverRemoveBtn" onclick="event.stopPropagation(); App.removeCoverImage('edit')" aria-label="ลบรูปปก">${ICONS.close}</button>
        </div>
        <input type="file" id="editCoverFile" accept="image/*" class="hidden" onchange="App.onCoverFileSelected(event, 'edit')">
        <p class="cover-upload-hint">JPG, PNG หรือ WebP ไม่เกิน 5MB (ปรับขนาดให้อัตโนมัติ)</p>
        <button type="button" class="cover-url-toggle" id="editCoverUrlToggle" onclick="App.toggleCoverUrlInput('edit')">หรือวาง URL รูปภาพแทน</button>
        <div class="form-group hidden" id="editCoverUrlGroup" style="margin-top:6px;">
          <input type="text" id="editCoverUrlInput" placeholder="https://..." onblur="App.applyCoverUrl('edit')" onkeydown="if(event.key==='Enter'){event.preventDefault(); App.applyCoverUrl('edit');}">
        </div>
      </div>
      <div class="form-group"><label>หมวดหมู่</label><input type="text" id="editCategory" value="${escapeHtml(novel.category || '')}"></div>
      <div class="form-group"><label>แท็ก</label><input type="text" id="editTags" value="${escapeHtml(novel.tags.join(', '))}"></div>
      <div class="form-group"><label>เรื่องย่อ</label><textarea id="editSynopsis" rows="3">${escapeForTextarea(novel.synopsis || '')}</textarea></div>
      <div class="modal-actions">
        <button class="btn" onclick="App.closeModal()">ยกเลิก</button>
        <button class="btn btn-primary" onclick="App.saveEditNovel('${novelId}')">${ICONS.check} บันทึก</button>
      </div>`;
    document.getElementById('modalOverlay').classList.remove('hidden');
  },

  saveEditNovel(novelId) {
    const novel = this.getNovelById(novelId);
    if (!novel) return;
    novel.title = document.getElementById('editTitle')?.value.trim() || novel.title;
    novel.cover = this.getCoverValue('edit');
    novel.category = document.getElementById('editCategory')?.value.trim() || '';
    novel.tags = (document.getElementById('editTags')?.value || '').split(',').map(t=>t.trim()).filter(Boolean);
    novel.synopsis = document.getElementById('editSynopsis')?.value.trim() || '';
    novel.updatedAt = new Date().toISOString().split('T')[0];
    saveNovels(this.novels);
    this.closeModal();
    router.render();
  },

  // --- อัปโหลด/จัดการภาพปกนิยาย (mode คือ 'new' หรือ 'edit' แยกตามฟอร์ม) ---
  triggerCoverFile(mode) {
    document.getElementById(mode + 'CoverFile')?.click();
  },

  onCoverFileSelected(event, mode) {
    const file = event.target.files && event.target.files[0];
    event.target.value = ''; // เคลียร์ไว้ เผื่อผู้ใช้เลือกไฟล์เดิมซ้ำในครั้งถัดไป
    if (file) this.processCoverFile(file, mode);
  },

  onCoverFileDropped(event, mode) {
    event.preventDefault();
    const file = event.dataTransfer?.files && event.dataTransfer.files[0];
    if (file) this.processCoverFile(file, mode);
  },

  async processCoverFile(file, mode) {
    if (!file.type.startsWith('image/')) { alert('กรุณาเลือกไฟล์รูปภาพเท่านั้น'); return; }
    if (file.size > 5 * 1024 * 1024) { alert('ไฟล์รูปใหญ่เกินไป (สูงสุด 5MB)'); return; }
    const placeholder = document.getElementById(mode + 'CoverPlaceholder');
    const wasHidden = placeholder?.classList.contains('hidden');
    const originalHTML = placeholder ? placeholder.innerHTML : '';
    try {
      if (placeholder) { placeholder.classList.remove('hidden'); placeholder.innerHTML = '<span>กำลังประมวลผลรูป...</span>'; }
      const dataUrl = await resizeImageToDataUrl(file);
      this.setCoverPreview(mode, dataUrl);
    } catch (err) {
      alert('ไม่สามารถโหลดรูปนี้ได้ ลองไฟล์อื่น');
      if (placeholder) { placeholder.innerHTML = originalHTML; if (wasHidden) placeholder.classList.add('hidden'); }
    }
  },

  setCoverPreview(mode, url) {
    const upload = document.getElementById(mode + 'CoverUpload');
    const placeholder = document.getElementById(mode + 'CoverPlaceholder');
    const img = document.getElementById(mode + 'CoverImg');
    const removeBtn = document.getElementById(mode + 'CoverRemoveBtn');
    if (!img) return;
    img.setAttribute('src', url);
    img.classList.remove('hidden');
    placeholder?.classList.add('hidden');
    upload?.classList.add('has-image');
    removeBtn?.classList.remove('hidden');
  },

  removeCoverImage(mode) {
    const upload = document.getElementById(mode + 'CoverUpload');
    const placeholder = document.getElementById(mode + 'CoverPlaceholder');
    const img = document.getElementById(mode + 'CoverImg');
    const removeBtn = document.getElementById(mode + 'CoverRemoveBtn');
    const urlInput = document.getElementById(mode + 'CoverUrlInput');
    if (img) { img.setAttribute('src', ''); img.classList.add('hidden'); }
    if (placeholder) { placeholder.innerHTML = `${ICONS.image}<span>แตะหรือวางรูปที่นี่</span>`; placeholder.classList.remove('hidden'); }
    upload?.classList.remove('has-image');
    removeBtn?.classList.add('hidden');
    if (urlInput) urlInput.value = '';
  },

  toggleCoverUrlInput(mode) {
    const group = document.getElementById(mode + 'CoverUrlGroup');
    const toggle = document.getElementById(mode + 'CoverUrlToggle');
    if (!group) return;
    const nowHidden = group.classList.toggle('hidden');
    if (toggle) toggle.textContent = nowHidden ? 'หรือวาง URL รูปภาพแทน' : 'ซ่อนช่อง URL';
    if (!nowHidden) document.getElementById(mode + 'CoverUrlInput')?.focus();
  },

  applyCoverUrl(mode) {
    const input = document.getElementById(mode + 'CoverUrlInput');
    const url = input?.value.trim();
    if (!url) return;
    const img = document.getElementById(mode + 'CoverImg');
    if (!img) return;
    img.onerror = () => { alert('โหลดรูปจาก URL นี้ไม่ได้ กรุณาตรวจสอบลิงก์'); img.onerror = null; this.removeCoverImage(mode); };
    img.onload = () => { img.onerror = null; };
    this.setCoverPreview(mode, url);
  },

  getCoverValue(mode) {
    const img = document.getElementById(mode + 'CoverImg');
    if (!img || img.classList.contains('hidden')) return '';
    return img.getAttribute('src') || '';
  },

  deleteNovel(novelId) {
    if (!confirm('ลบนิยายนี้ถาวร?')) return;
    this.novels = this.novels.filter(n => n.id !== novelId);
    saveNovels(this.novels);
    router.navigate('library');
  },

  togglePublish(chapterId) {
    for (const n of this.novels) {
      const ch = n.chapters.find(c => c.id === chapterId);
      if (ch) { ch.status = ch.status === 'published' ? 'draft' : 'published'; break; }
    }
    saveNovels(this.novels);
    router.render();
  },

  deleteChapter(chapterId) {
    if (!confirm('ลบบทนี้?')) return;
    for (const n of this.novels) n.chapters = n.chapters.filter(c => c.id !== chapterId);
    saveNovels(this.novels);
    router.render();
  },

  addComment(chapterId) {
    const input = document.getElementById('commentInput');
    const text = input?.value.trim();
    if (!text) return;
    const novel = this.getNovelById(router.selectedNovelId);
    if (!novel) return;
    novel.comments.push({
      id: generateId(), chapterId,
      username: Auth.isLoggedIn() ? Auth.currentUser.username : 'นักอ่าน',
      text, likes: 0, createdAt: new Date().toISOString().split('T')[0]
    });
    saveNovels(this.novels);
    if (input) input.value = '';
    router.render();
  },

  likeComment(commentId) {
    for (const n of this.novels) {
      const cm = n.comments.find(c => c.id === commentId);
      if (cm) { cm.likes++; break; }
    }
    saveNovels(this.novels);
    router.render();
  },

  toggleBookmark(chapterId) {
    const bookmarks = JSON.parse(localStorage.getItem('bookmarks') || '[]');
    const idx = bookmarks.indexOf(chapterId);
    if (idx > -1) bookmarks.splice(idx, 1); else bookmarks.push(chapterId);
    localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
    alert(idx > -1 ? 'ลบบุ๊กมาร์กแล้ว' : 'บุ๊กมาร์กแล้ว');
  },

  addToHistory(novelId, chapterId) {
    const history = JSON.parse(localStorage.getItem('readingHistory') || '[]');
    history.unshift({ novelId, chapterId, timestamp: new Date().toLocaleString('th-TH') });
    localStorage.setItem('readingHistory', JSON.stringify(history.slice(0, 50)));
  },

  searchNovels(query) {
    const filtered = this.novels.filter(n =>
      n.title.toLowerCase().includes(query.toLowerCase()) ||
      n.category.toLowerCase().includes(query.toLowerCase()) ||
      n.tags.some(t => t.toLowerCase().includes(query.toLowerCase()))
    );
    const grid = document.getElementById('novelGrid');
    if (grid) grid.innerHTML = filtered.map(n => createNovelCard(n)).join('') || '<p style="color:var(--text-muted);text-align:center;">ไม่พบผลลัพธ์</p>';
  },

  filterNovels(filter, btn) {
    this.currentFilter = filter;
    document.querySelectorAll('#homeFilterBar .btn-sm').forEach(b => b.classList.remove('btn-primary'));
    if (btn) btn.classList.add('btn-primary');
    router.render();
  },

  toggleTheme() {
    this.settings.theme = this.settings.theme === 'dark' ? 'light' : 'dark';
    saveSettings(this.settings);
    this.applyTheme();
    this.updateThemeIcon();
    // รีเรนเดอร์เฉพาะหน้าโปรไฟล์ เพราะมีข้อความ/ไอคอนที่ผูกกับ theme อยู่ในนั้น
    // หน้าอื่นไม่ต้อง re-render เลย เพราะสีถูกคุมด้วย CSS variable ผ่าน data-theme อยู่แล้ว
    if (router.currentView === 'profile') router.render();
  },

  applyTheme() { document.documentElement.setAttribute('data-theme', this.settings.theme); },
  setFontSize(size) { this.settings.fontSize = size; saveSettings(this.settings); },

  toggleSidebar(show = true) {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (!sidebar || !overlay) return;
    if (show === false || sidebar.classList.contains('open')) {
      sidebar.classList.remove('open');
      overlay.classList.add('hidden');
    } else {
      router.updateSidebar();
      sidebar.classList.add('open');
      overlay.classList.remove('hidden');
    }
  },

  closeModal() { document.getElementById('modalOverlay').classList.add('hidden'); }
};

// Editor Controller
const Editor = {
  autoSaveInterval: null,

  init() {
    const textarea = document.getElementById('editorContent');
    if (!textarea) return;
    this.updateWordCount();
    textarea.addEventListener('input', () => this.updateWordCount());
    if (this.autoSaveInterval) clearInterval(this.autoSaveInterval);
    this.autoSaveInterval = setInterval(() => this.saveDraft(true), 30000);
  },

  updateWordCount() {
    const textarea = document.getElementById('editorContent');
    const counter = document.getElementById('wordCount');
    if (!textarea || !counter) return;
    const text = textarea.value.trim();
    const words = text ? text.split(/\s+/).filter(w => w.length > 0).length : 0;
    counter.textContent = words.toLocaleString() + ' คำ';
  },

  insertMarkdown(syntax) {
    const textarea = document.getElementById('editorContent');
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = textarea.value.substring(start, end);
    const newText = syntax + selected + syntax;
    textarea.value = textarea.value.substring(0, start) + newText + textarea.value.substring(end);
    textarea.focus();
    textarea.setSelectionRange(start + syntax.length, end + syntax.length);
    this.updateWordCount();
  },

  saveDraft(silent = false) {
    const novelId = document.getElementById('editorNovelId')?.value;
    const chapterId = document.getElementById('editorChapterId')?.value;
    const title = document.getElementById('editorChapterTitle')?.value.trim();
    const content = document.getElementById('editorContent')?.value;
    if (!novelId || !title) { if (!silent) alert('กรุณาใส่ชื่อบท'); return; }
    const novel = App.getNovelById(novelId);
    if (!novel) return;
    if (chapterId) {
      const ch = novel.chapters.find(c => c.id === chapterId);
      if (ch) { ch.title = title; ch.content = content; }
    } else {
      const newCh = { id: generateId(), title, content, status: 'draft', order: novel.chapters.length + 1, views: 0 };
      novel.chapters.push(newCh);
      document.getElementById('editorChapterId').value = newCh.id;
    }
    novel.updatedAt = new Date().toISOString().split('T')[0];
    saveNovels(App.novels);
    if (!silent) alert('บันทึกร่างแล้ว!');
  },

  publish() {
    const novelId = document.getElementById('editorNovelId')?.value;
    const chapterId = document.getElementById('editorChapterId')?.value;
    const title = document.getElementById('editorChapterTitle')?.value.trim();
    const content = document.getElementById('editorContent')?.value;
    if (!novelId || !title) { alert('กรุณาใส่ชื่อบท'); return; }
    const novel = App.getNovelById(novelId);
    if (!novel) return;
    if (chapterId) {
      const ch = novel.chapters.find(c => c.id === chapterId);
      if (ch) { ch.title = title; ch.content = content; ch.status = 'published'; }
    } else {
      const newCh = { id: generateId(), title, content, status: 'published', order: novel.chapters.length + 1, views: 0 };
      novel.chapters.push(newCh);
    }
    novel.updatedAt = new Date().toISOString().split('T')[0];
    saveNovels(App.novels);
    alert('เผยแพร่แล้ว!');
    router.navigate('novelDetail', novelId);
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());

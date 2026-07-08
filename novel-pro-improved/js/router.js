const router = {
  currentTab: 'home',
  currentView: 'home',
  selectedNovelId: null,
  selectedChapterId: null,

  navigate(view, novelId = null, chapterId = null) {
    this.currentView = view;
    this.selectedNovelId = novelId;
    this.selectedChapterId = chapterId;
    this.render();
    this.updateNav();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  switchTab(tab) {
    this.currentTab = tab;
    const views = { home: 'home', library: 'library', history: 'history', profile: 'profile' };
    this.navigate(views[tab] || 'home');
  },

  updateNav() {
    document.querySelectorAll('.bottom-nav .nav-item').forEach(b => b.classList.remove('active'));
    const tabMap = { home: 0, library: 1, history: 3, profile: 4, novelDetail: 1, reader: 1 };
    const idx = tabMap[this.currentView] ?? 0;
    const items = document.querySelectorAll('.bottom-nav .nav-item');
    if (idx >= 0 && items[idx]) items[idx].classList.add('active');

    const isEditor = this.currentView === 'editor';
    document.getElementById('bottomNav').classList.toggle('hidden', isEditor);
    document.getElementById('fabContainer').classList.toggle('hidden', isEditor);
  },

  updateSidebar() {
    const novel = App.getNovelById(this.selectedNovelId);
    const toc = document.getElementById('sidebarToc');
    if (!novel || !toc) return;
    toc.innerHTML = novel.chapters.map(ch => createChapterLink(ch, novel.id, ch.id === this.selectedChapterId)).join('');
  },

  render() {
    const main = document.getElementById('mainContent');
    const novels = App.novels;

    switch(this.currentView) {
      case 'home': {
        const filtered = novels.filter(n => {
          if (App.currentFilter === 'ongoing') return n.status === 'ongoing';
          if (App.currentFilter === 'completed') return n.status === 'completed';
          return true;
        });
        main.innerHTML = createHomeView(filtered);
        const si = document.getElementById('searchInput');
        if (si) si.addEventListener('input', (e) => App.searchNovels(e.target.value));
        break;
      }
      case 'library': {
        if (!Auth.isLoggedIn()) {
          main.innerHTML = `
            <div class="animate-in text-center" style="padding:40px 0;">
              <h2 style="margin-bottom:8px;">เข้าสู่ระบบเพื่อดูคลังนิยายของคุณ</h2>
              <button class="btn btn-primary" onclick="AuthUI.showLoginModal()">${ICONS.login} เข้าสู่ระบบ</button>
            </div>`;
          break;
        }
        const myNovels = Auth.getUserNovels();
        main.innerHTML = `
          <div class="animate-in">
            <div class="flex-between mb-16">
              <h2 style="display:flex;align-items:center;gap:8px;">${ICONS.library} คลังนิยายของฉัน</h2>
              <button class="btn btn-primary btn-sm" onclick="App.showAddNovelModal()">${ICONS.plus} เพิ่มใหม่</button>
            </div>
            <div class="novel-grid">${myNovels.map(n => createNovelCard(n)).join('')}</div>
            ${myNovels.length === 0 ? '<p class="text-center" style="color:var(--text-muted);margin-top:40px;">ยังไม่มีนิยาย</p>' : ''}
          </div>`;
        break;
      }
      case 'novelDetail': {
        const novel = App.getNovelById(this.selectedNovelId);
        if (!novel) { main.innerHTML = '<p class="text-center mt-16">ไม่พบนิยาย</p>'; break; }
        const isOwner = Auth.isLoggedIn() && Auth.currentUser.id === novel.authorId;
        main.innerHTML = `
          <div class="animate-in">
            <button class="btn btn-sm mb-16" onclick="router.navigate('library')">${ICONS.arrowLeft} กลับ</button>
            <div class="novel-card" style="margin-bottom:20px;">
              <div class="novel-cover" style="height:200px;">${novel.cover ? `<img src="${escapeHtml(novel.cover)}" style="width:100%;height:100%;object-fit:cover;">` : ICONS.book}</div>
              <div class="novel-info">
                <h2>${escapeHtml(novel.title)}</h2>
                <p style="color:var(--text-secondary);margin-top:4px;">${escapeHtml(novel.synopsis) || 'ไม่มีเรื่องย่อ'}</p>
                <div class="flex-between gap-8 mt-8" style="flex-wrap:wrap;">${novel.tags.map(t => `<span class="tag">${ICONS.tag} ${escapeHtml(t)}</span>`).join('')}</div>
                <div class="novel-meta mt-8"><span>${ICONS.views} ${novel.views.toLocaleString()}</span><span>${ICONS.heart} ${novel.likes.toLocaleString()}</span><span>${ICONS.list} ${novel.chapters.length} บท</span></div>
              </div>
            </div>
            ${isOwner ? `
            <div class="flex-between gap-8 mb-16">
              <button class="btn btn-primary btn-sm" onclick="App.openEditor('${novel.id}')">${ICONS.plus} เพิ่มบท</button>
              <button class="btn btn-sm" onclick="App.editNovel('${novel.id}')">${ICONS.edit} แก้ไข</button>
              <button class="btn btn-sm btn-danger" onclick="App.deleteNovel('${novel.id}')">${ICONS.trash}</button>
            </div>` : ''}
            <h3 style="display:flex;align-items:center;gap:8px;">${ICONS.list} รายการบท</h3>
            ${novel.chapters.filter(ch => isOwner || ch.status === 'published').map((ch, i) => `
              <div style="background:var(--bg-card);border:1px solid var(--border);border-radius:12px;padding:12px 16px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                <div onclick="router.navigate('reader','${novel.id}','${ch.id}')" style="cursor:pointer;flex:1;min-width:150px;"><strong>บทที่ ${i+1}: ${escapeHtml(ch.title)}</strong><span style="font-size:0.75rem;color:var(--text-muted);margin-left:8px;">${ch.status === 'published' ? ICONS.check + ' เผยแพร่' : ICONS.edit + ' ร่าง'}</span></div>
                ${isOwner ? `
                <div class="flex-between gap-8">
                  <button class="btn btn-sm" onclick="event.stopPropagation();App.openEditor('${novel.id}','${ch.id}')">${ICONS.edit}</button>
                  <button class="btn btn-sm" onclick="event.stopPropagation();App.togglePublish('${ch.id}')">${ch.status === 'published' ? ICONS.eyeOff : ICONS.eye}</button>
                  <button class="btn btn-sm btn-danger" onclick="event.stopPropagation();App.deleteChapter('${ch.id}')">${ICONS.trash}</button>
                </div>` : ''}
              </div>`).join('') || '<p style="color:var(--text-muted);text-align:center;">ยังไม่มีบท</p>'}
          </div>`;
        this.updateSidebar();
        break;
      }
      case 'editor': {
        const eNovel = App.getNovelById(this.selectedNovelId);
        const eChapter = this.selectedChapterId ? eNovel?.chapters.find(c => c.id === this.selectedChapterId) : null;
        if (!eNovel) { main.innerHTML = '<p class="text-center mt-16">ไม่พบนิยาย</p>'; break; }
        main.innerHTML = createEditorView(eNovel, eChapter);
        setTimeout(() => { if (typeof Editor !== 'undefined') Editor.init(); }, 100);
        break;
      }
      case 'reader': {
        const rNovel = App.getNovelById(this.selectedNovelId);
        const chapter = rNovel?.chapters.find(c => c.id === this.selectedChapterId);
        if (!rNovel || !chapter) { main.innerHTML = '<p class="text-center mt-16">ไม่พบบท</p>'; break; }
        main.innerHTML = createReaderView(rNovel, chapter);
        this.updateSidebar();
        chapter.views++;
        saveNovels(App.novels);
        window.addEventListener('scroll', App.updateProgressBar);
        break;
      }
      case 'history': {
        const history = JSON.parse(localStorage.getItem('readingHistory') || '[]');
        main.innerHTML = `
          <div class="animate-in">
            <h2 style="display:flex;align-items:center;gap:8px;">${ICONS.history} ประวัติการอ่าน</h2>
            ${history.length === 0 ? `<p style="color:var(--text-muted);text-align:center;margin-top:40px;">${ICONS.clock} ยังไม่มีประวัติ</p>` : history.map(h => {
              const n = App.getNovelById(h.novelId);
              const ch = n?.chapters.find(c => c.id === h.chapterId);
              return n && ch ? `<div style="background:var(--bg-card);border:1px solid var(--border);border-radius:12px;padding:12px;margin-bottom:8px;cursor:pointer;" onclick="router.navigate('reader','${h.novelId}','${h.chapterId}')"><strong style="display:flex;align-items:center;gap:4px;">${ICONS.book} ${escapeHtml(n.title)}</strong><span style="display:flex;align-items:center;gap:4px;font-size:0.85rem;color:var(--text-secondary);">${ICONS.list} ${escapeHtml(ch.title)}</span><div style="font-size:0.75rem;color:var(--text-muted);display:flex;align-items:center;gap:4px;margin-top:4px;">${ICONS.clock} ${escapeHtml(h.timestamp)}</div></div>` : '';
            }).join('')}
          </div>`;
        break;
      }
      case 'profile':
        main.innerHTML = createProfilePage();
        break;
      default:
        main.innerHTML = createHomeView(novels);
    }
  }
};

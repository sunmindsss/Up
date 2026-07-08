function createNovelCard(novel) {
  const cover = novel.cover 
    ? `<div class="novel-cover"><img src="${escapeHtml(novel.cover)}" alt="${escapeHtml(novel.title)}" loading="lazy"></div>`
    : `<div class="novel-cover">${ICONS.book}</div>`;
  return `
    <div class="novel-card animate-in" onclick="router.navigate('novelDetail','${novel.id}')">
      ${cover}
      <div class="novel-info">
        <h3>${escapeHtml(novel.title)}</h3>
        <div class="novel-meta">
          <span>${ICONS.tag} ${escapeHtml(novel.category) || 'ไม่มีหมวด'}</span>
          <span>${ICONS.list} ${novel.chapters.length} บท</span>
        </div>
        <div class="novel-meta mt-8">
          <span>${ICONS.views} ${novel.views.toLocaleString()}</span>
          <span>${ICONS.heart} ${novel.likes.toLocaleString()}</span>
        </div>
      </div>
    </div>`;
}

function createChapterLink(chapter, novelId, isActive) {
  const statusIcon = chapter.status === 'published' ? ICONS.check : ICONS.edit;
  return `
    <div class="toc-link ${isActive ? 'active' : ''}" onclick="router.navigate('reader','${novelId}','${chapter.id}')">
      <span>${escapeHtml(chapter.title)}</span>
      <span style="display:flex;align-items:center;gap:4px;font-size:0.7rem;color:var(--text-muted)">${statusIcon} ${chapter.status === 'published' ? 'เผยแพร่' : 'ร่าง'}</span>
    </div>`;
}

function createReaderView(novel, chapter) {
  const totalChapters = novel.chapters.length;
  const currentIdx = novel.chapters.findIndex(c => c.id === chapter.id);
  const progress = totalChapters > 0 ? Math.round(((currentIdx + 1) / totalChapters) * 100) : 100;
  App.addToHistory(novel.id, chapter.id);
  
  return `
    <div class="reader-container animate-in">
      <div class="reader-header">
        <button class="btn btn-sm" onclick="router.navigate('novelDetail','${novel.id}')">${ICONS.arrowLeft} กลับ</button>
        <div style="text-align:right;">
          <div style="font-size:0.8rem;color:var(--text-muted);">${ICONS.list} บทที่ ${currentIdx + 1} จาก ${totalChapters}</div>
          <div style="font-size:0.75rem;color:var(--accent);">${progress}%</div>
        </div>
      </div>
      <h1 class="reader-title">${escapeHtml(chapter.title)}</h1>
      <div class="flex-between mb-16">
        <div class="flex-between gap-8">
          <span class="tag">${ICONS.tag} ${escapeHtml(novel.category)}</span>
          <span class="tag">${ICONS.views} ${chapter.views.toLocaleString()}</span>
        </div>
        <button class="btn btn-sm" onclick="App.toggleBookmark('${chapter.id}')">${ICONS.bookmark}</button>
      </div>
      <div class="reader-content font-${App.settings.fontSize} ${App.settings.fontFamily === 'charm' ? 'font-serif' : ''}">${escapeHtml(chapter.content)}</div>
      <div class="reader-nav">
        ${currentIdx > 0 ? `<button class="btn" onclick="router.navigate('reader','${novel.id}','${novel.chapters[currentIdx-1].id}')">${ICONS.arrowLeft} บทก่อนหน้า</button>` : '<div></div>'}
        ${currentIdx < totalChapters - 1 ? `<button class="btn btn-primary" onclick="router.navigate('reader','${novel.id}','${novel.chapters[currentIdx+1].id}')">บทถัดไป ${ICONS.arrowRight}</button>` : '<div></div>'}
      </div>
      <div style="margin-top:32px;">
        <h3 style="margin-bottom:12px;display:flex;align-items:center;gap:8px;">${ICONS.comment} ความคิดเห็น (${novel.comments.filter(c=>c.chapterId===chapter.id).length})</h3>
        <div class="flex-between gap-8 mb-16">
          <input type="text" id="commentInput" placeholder="แสดงความคิดเห็น..." class="w-full" style="flex:1;padding:10px 14px;background:var(--bg-input);border:1px solid var(--border);border-radius:24px;color:var(--text-primary);font-family:var(--font-ui);">
          <button class="btn btn-primary btn-sm" onclick="App.addComment('${chapter.id}')">ส่ง</button>
        </div>
        ${novel.comments.filter(c=>c.chapterId===chapter.id).map(c => `
          <div class="comment-card">
            <div class="comment-header"><strong style="font-size:0.85rem;display:flex;align-items:center;gap:4px;">${ICONS.user} ${escapeHtml(c.username)}</strong><span style="font-size:0.7rem;color:var(--text-muted);display:flex;align-items:center;gap:4px;">${ICONS.clock} ${escapeHtml(c.createdAt)}</span></div>
            <p style="font-size:0.9rem;">${escapeHtml(c.text)}</p>
            <button class="btn btn-sm mt-8" onclick="App.likeComment('${c.id}')">${ICONS.heart} ${c.likes}</button>
          </div>`).join('') || '<p style="color:var(--text-muted);text-align:center;">ยังไม่มีความคิดเห็น</p>'}
      </div>
    </div>`;
}

function createEditorView(novel, chapter) {
  const isNew = !chapter;
  return `
    <div class="editor-container animate-in">
      <div class="editor-toolbar">
        <button class="btn btn-sm" onclick="router.navigate('novelDetail','${novel.id}')">${ICONS.arrowLeft} กลับ</button>
        <span class="editor-title-label">${isNew ? 'เขียนบทใหม่' : 'แก้ไขบท'}</span>
        <div class="flex-between gap-8">
          <button class="btn btn-sm" onclick="Editor.saveDraft()">${ICONS.save} บันทึก</button>
          <button class="btn btn-sm btn-primary" onclick="Editor.publish()">${ICONS.globe} เผยแพร่</button>
        </div>
      </div>
      <div class="editor-title-wrap">
        <input type="text" id="editorChapterTitle" class="editor-title-input" placeholder="ชื่อบท..." value="${escapeHtml(chapter ? chapter.title : '')}">
      </div>
      <div class="editor-content-area">
        <div class="editor-toolbar-mini">
          <button class="btn btn-sm" onclick="Editor.insertMarkdown('**')" title="ตัวหนา">${ICONS.bold}</button>
          <button class="btn btn-sm" onclick="Editor.insertMarkdown('*')" title="ตัวเอียง">${ICONS.italic}</button>
          <button class="btn btn-sm" onclick="Editor.insertMarkdown('___')" title="เส้นคั่น">${ICONS.divider}</button>
          <span style="flex:1;"></span>
          <span style="font-size:0.75rem;color:var(--text-muted);" id="wordCount">0 คำ</span>
        </div>
        <textarea id="editorContent" class="editor-textarea" placeholder="เริ่มเขียนเนื้อหาของคุณที่นี่...">${escapeForTextarea(chapter ? chapter.content : '')}</textarea>
      </div>
    </div>
    <input type="hidden" id="editorNovelId" value="${novel.id}">
    <input type="hidden" id="editorChapterId" value="${chapter ? chapter.id : ''}">`;
}

function createHomeView(novels) {
  const featured = novels[0];
  return `
    <div class="animate-in">
      ${featured ? `
        <div class="novel-card" style="margin-bottom:24px;" onclick="router.navigate('novelDetail','${featured.id}')">
          <div class="novel-cover" style="height:200px;">${featured.cover ? `<img src="${escapeHtml(featured.cover)}" alt="${escapeHtml(featured.title)}" style="width:100%;height:100%;object-fit:cover;">` : ICONS.book}</div>
          <div class="novel-info">
            <h2 style="font-size:1.3rem;display:flex;align-items:center;gap:6px;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>${escapeHtml(featured.title)}</h2>
            <p style="color:var(--text-secondary);font-size:0.9rem;margin-top:4px;">${escapeHtml(featured.synopsis) || ''}</p>
            <div class="novel-meta mt-8"><span>${ICONS.views} ${featured.views.toLocaleString()}</span><span>${ICONS.heart} ${featured.likes.toLocaleString()}</span><span>${ICONS.list} ${featured.chapters.length} บท</span></div>
          </div>
        </div>` : ''}
      <div class="flex-between mb-16">
        <h2 style="display:flex;align-items:center;gap:8px;">${ICONS.globe} นิยายทั้งหมด</h2>
        <div style="position:relative;display:flex;align-items:center;">
          <span style="position:absolute;left:10px;color:var(--text-muted);">${ICONS.search}</span>
          <input type="text" id="searchInput" placeholder="ค้นหา..." style="padding:8px 14px 8px 34px;background:var(--bg-input);border:1px solid var(--border);border-radius:20px;color:var(--text-primary);font-size:0.85rem;width:140px;font-family:var(--font-ui);">
        </div>
      </div>
      <div class="flex-between gap-8 mb-16" style="overflow-x:auto;" id="homeFilterBar">
        ${['all','ongoing','completed'].map(f => `<button class="btn btn-sm ${App.currentFilter === f ? 'btn-primary' : ''}" onclick="App.filterNovels('${f}', this)">${{all:'ทั้งหมด',ongoing:'กำลังเขียน',completed:'จบแล้ว'}[f]}</button>`).join('')}
      </div>
      <div class="novel-grid" id="novelGrid">${novels.map(n => createNovelCard(n)).join('')}</div>
    </div>`;
}

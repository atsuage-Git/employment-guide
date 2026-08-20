/**
 * 高山市 産業人材育成・就労支援「20の施策ガイドブック」
 * アプリケーション制御ロジック
 */

document.addEventListener('DOMContentLoaded', () => {
  // State
  let currentCategory = 'all';
  let searchQuery = '';
  let currentViewMode = 'grid'; // 'grid', 'book', 'table'
  let bookCurrentIndex = 0;
  let activeModalIndex = 0;
  let bookmarkedIds = JSON.parse(localStorage.getItem('takayama_bookmarks') || '[]');
  let customImages = JSON.parse(localStorage.getItem('takayama_custom_images') || '{}');
  
  // Modal Zoom/Pan State
  let zoomLevel = 1;
  let isDragging = false;
  let startX = 0, startY = 0;
  let translateX = 0, translateY = 0;

  // DOM Elements
  const guideGrid = document.getElementById('guideGrid');
  const bookViewContainer = document.getElementById('bookViewContainer');
  const tableViewContainer = document.getElementById('tableViewContainer');
  const quickJumpStrip = document.getElementById('quickJumpStrip');
  const categoryTabs = document.getElementById('categoryTabs');
  const searchInput = document.getElementById('searchInput');
  const searchClearBtn = document.getElementById('searchClearBtn');
  const resultsCountEl = document.getElementById('resultsCount');
  const viewModeBtns = document.querySelectorAll('.view-mode-btn');
  const fabTop = document.getElementById('fabTop');

  // Modal Elements
  const detailModal = document.getElementById('detailModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalPrevBtn = document.getElementById('modalPrevBtn');
  const modalNextBtn = document.getElementById('modalNextBtn');
  const modalImgDisplay = document.getElementById('modalImgDisplay');
  const modalImgContainer = document.getElementById('modalImgContainer');
  const zoomInBtn = document.getElementById('zoomInBtn');
  const zoomOutBtn = document.getElementById('zoomOutBtn');
  const zoomResetBtn = document.getElementById('zoomResetBtn');
  const zoomLevelText = document.getElementById('zoomLevelText');
  const modalNumBadge = document.getElementById('modalNumBadge');
  const modalTitle = document.getElementById('modalTitle');
  const modalDetailContent = document.getElementById('modalDetailContent');
  const modalBookmarkBtn = document.getElementById('modalBookmarkBtn');

  // Book View Elements
  const bookPrevBtn = document.getElementById('bookPrevBtn');
  const bookNextBtn = document.getElementById('bookNextBtn');
  const bookPageBadge = document.getElementById('bookPageBadge');
  const bookMediaSide = document.getElementById('bookMediaSide');
  const bookDetailSide = document.getElementById('bookDetailSide');

  // Image Manager Elements
  const fileDropZone = document.getElementById('fileDropZone');
  const fileInput = document.getElementById('fileInput');
  const uploadModal = document.getElementById('uploadModal');
  const openUploadModalBtn = document.getElementById('openUploadModalBtn');
  const closeUploadModalBtn = document.getElementById('closeUploadModalBtn');

  /**
   * 1. データのソートと取得
   * ファイル名先頭の数値の昇順で厳格にソート
   */
  function getSortedGuides() {
    return [...GUIDE_ITEMS].sort((a, b) => {
      const numA = parseInt(a.number, 10);
      const numB = parseInt(b.number, 10);
      return numA - numB;
    });
  }

  function getGuideImage(guide) {
    if (customImages[guide.id]) {
      return customImages[guide.id];
    }
    return guide.image;
  }

  /**
   * 2. フィルタリングと検索
   */
  function getFilteredGuides() {
    const sorted = getSortedGuides();
    return sorted.filter(item => {
      // カテゴリ絞り込み
      if (currentCategory === 'bookmarks') {
        if (!bookmarkedIds.includes(item.id)) return false;
      } else if (currentCategory !== 'all' && item.category !== currentCategory) {
        return false;
      }

      // 検索キーワード絞り込み
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase().trim();
        const matchTitle = item.title.toLowerCase().includes(query);
        const matchSubtitle = item.subtitle ? item.subtitle.toLowerCase().includes(query) : false;
        const matchSummary = item.summary.toLowerCase().includes(query);
        const matchTarget = item.targetAudience.toLowerCase().includes(query);
        const matchTags = item.tags.some(t => t.toLowerCase().includes(query));
        const matchHighlights = item.highlights.some(h => 
          h.label.toLowerCase().includes(query) || h.value.toLowerCase().includes(query)
        );
        const matchSteps = item.steps.some(s => 
          s.name.toLowerCase().includes(query) || s.desc.toLowerCase().includes(query)
        );
        const matchNumber = item.number.includes(query);

        return matchTitle || matchSubtitle || matchSummary || matchTarget || matchTags || matchHighlights || matchSteps || matchNumber;
      }

      return true;
    });
  }

  /**
   * 3. クイックジャンプバーの描画 (#01〜#20)
   */
  function renderQuickJumpStrip() {
    if (!quickJumpStrip) return;
    const sorted = getSortedGuides();
    quickJumpStrip.innerHTML = `
      <span class="jump-label"><i class="bi bi-list-ol"></i> 施策目次:</span>
      ${sorted.map(item => `
        <button class="jump-btn" data-id="${item.id}" title="${item.number}: ${item.title}">
          #${item.number}
        </button>
      `).join('')}
    `;

    quickJumpStrip.querySelectorAll('.jump-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.id, 10);
        if (currentViewMode === 'book') {
          const idx = sorted.findIndex(g => g.id === id);
          if (idx !== -1) {
            bookCurrentIndex = idx;
            renderBookView();
          }
        } else {
          const card = document.getElementById(`guide-card-${id}`);
          if (card) {
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
            card.classList.add('highlight-glow');
            setTimeout(() => card.classList.remove('highlight-glow'), 1500);
          } else {
            // もしフィルターで隠れていたら解除して開く
            currentCategory = 'all';
            searchQuery = '';
            if (searchInput) searchInput.value = '';
            updateCategoryTabs();
            renderAllViews();
            setTimeout(() => {
              const targetCard = document.getElementById(`guide-card-${id}`);
              if (targetCard) targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 100);
          }
        }
      });
    });
  }

  /**
   * 4. カテゴリタブの描画
   */
  function renderCategoryTabs() {
    if (!categoryTabs) return;
    const categoriesWithBookmarks = [
      ...CATEGORIES,
      { id: 'bookmarks', name: `保存済み (${bookmarkedIds.length})`, icon: 'bi-bookmark-star-fill' }
    ];

    categoryTabs.innerHTML = categoriesWithBookmarks.map(cat => `
      <button class="cat-tab ${currentCategory === cat.id ? 'active' : ''}" data-cat="${cat.id}">
        <i class="bi ${cat.icon}"></i>
        ${cat.name}
      </button>
    `).join('');

    categoryTabs.querySelectorAll('.cat-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        currentCategory = btn.dataset.cat;
        updateCategoryTabs();
        renderAllViews();
      });
    });
  }

  function updateCategoryTabs() {
    categoryTabs.querySelectorAll('.cat-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.cat === currentCategory);
    });
  }

  /**
   * 5. グリッドビューの描画 (Card Grid)
   */
  function renderGridView(filtered) {
    if (!guideGrid) return;
    if (filtered.length === 0) {
      guideGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; background: #fff; border-radius: 16px; border: 1px dashed #cbd5e1;">
          <i class="bi bi-search" style="font-size: 3rem; color: #94a3b8; margin-bottom: 1rem; display: block;"></i>
          <h3 style="font-size: 1.25rem; font-weight: 700; color: #334155; margin-bottom: 0.5rem;">該当する施策が見つかりませんでした</h3>
          <p style="color: #64748b; font-size: 0.9rem; margin-bottom: 1.5rem;">検索条件を変更するか、カテゴリーを「すべての施策」に戻してください。</p>
          <button id="resetSearchBtn" class="btn-detail" style="max-width: 200px; margin: 0 auto;">検索をリセット</button>
        </div>
      `;
      const resetBtn = document.getElementById('resetSearchBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          searchQuery = '';
          currentCategory = 'all';
          if (searchInput) searchInput.value = '';
          if (searchClearBtn) searchClearBtn.classList.remove('visible');
          updateCategoryTabs();
          renderAllViews();
        });
      }
      return;
    }

    guideGrid.innerHTML = filtered.map(item => {
      const isBookmarked = bookmarkedIds.includes(item.id);
      const imgSrc = getGuideImage(item);

      return `
        <article class="guide-card" id="guide-card-${item.id}">
          <div class="card-media" onclick="window.openGuideModal(${item.id})">
            <img class="card-img" src="${imgSrc}" alt="${item.title}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80'">
            <div class="card-img-overlay">
              <div class="card-top-badges">
                <div class="number-badge">
                  <span>#</span>${item.number}
                </div>
                <div class="category-badge" style="background-color: ${item.color}cc">
                  ${item.categoryLabel}
                </div>
              </div>
              <div class="card-zoom-hint">
                <i class="bi bi-arrows-fullscreen"></i> クリックで拡大・詳細
              </div>
            </div>
          </div>

          <div class="card-content">
            <div class="card-target-pill">
              <i class="bi bi-people-fill"></i> ${item.targetAudience}
            </div>
            <h3 class="card-title" onclick="window.openGuideModal(${item.id})">${item.title}</h3>
            <p class="card-summary">${item.summary}</p>

            <div class="card-highlights">
              ${item.highlights.slice(0, 3).map(h => `
                <div class="highlight-row">
                  <span class="highlight-key">${h.label}:</span>
                  <span class="highlight-val">${h.value}</span>
                </div>
              `).join('')}
            </div>

            <div class="card-tags">
              ${item.tags.map(tag => `<span class="tag-badge" onclick="window.searchByTag('${tag}')">#${tag}</span>`).join('')}
            </div>

            <div class="card-footer">
              <button class="btn-detail" onclick="window.openGuideModal(${item.id})">
                <i class="bi bi-file-earmark-text"></i> ガイドブック詳細
              </button>
              <button class="btn-bookmark ${isBookmarked ? 'bookmarked' : ''}" onclick="window.toggleBookmark(${item.id})" title="${isBookmarked ? '保存を解除' : 'お気に入り保存'}">
                <i class="bi ${isBookmarked ? 'bi-bookmark-star-fill' : 'bi-bookmark'}"></i>
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  /**
   * 6. ブックビューの描画 (Sequential Book Mode)
   */
  function renderBookView() {
    if (!bookViewContainer) return;
    const sorted = getSortedGuides();
    if (bookCurrentIndex < 0) bookCurrentIndex = 0;
    if (bookCurrentIndex >= sorted.length) bookCurrentIndex = sorted.length - 1;

    const item = sorted[bookCurrentIndex];
    if (!item) return;

    const isBookmarked = bookmarkedIds.includes(item.id);
    const imgSrc = getGuideImage(item);

    bookPageBadge.innerHTML = `施策 #${item.number} / ${sorted.length} <span style="font-weight: 400; font-size: 0.8rem; margin-left: 0.5rem;">(${item.categoryLabel})</span>`;
    bookPrevBtn.disabled = bookCurrentIndex === 0;
    bookNextBtn.disabled = bookCurrentIndex === sorted.length - 1;

    bookMediaSide.innerHTML = `
      <img class="book-large-img" src="${imgSrc}" alt="${item.title}" onclick="window.openGuideModal(${item.id})" title="クリックして高精細ズーム拡大">
      <div style="position: absolute; bottom: 1.5rem; right: 1.5rem; background: rgba(0,0,0,0.7); color: #fff; padding: 0.35rem 0.75rem; border-radius: 9999px; font-size: 0.8rem; pointer-events: none;">
        <i class="bi bi-zoom-in"></i> クリックで高精細ズーム
      </div>
    `;

    bookDetailSide.innerHTML = `
      <div>
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
          <span class="card-target-pill" style="font-size: 0.85rem;">
            <i class="bi bi-people-fill"></i> ${item.targetAudience}
          </span>
          <button class="btn-bookmark ${isBookmarked ? 'bookmarked' : ''}" onclick="window.toggleBookmark(${item.id})">
            <i class="bi ${isBookmarked ? 'bi-bookmark-star-fill' : 'bi-bookmark'}"></i>
          </button>
        </div>

        <h2 style="font-size: 1.6rem; font-weight: 800; line-height: 1.35; color: #0f172a; margin-bottom: 0.75rem;">
          ${item.title}
        </h2>
        <p style="font-size: 1rem; color: #475569; line-height: 1.7; margin-bottom: 1.75rem;">
          ${item.summary}
        </p>

        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.25rem; margin-bottom: 1.75rem;">
          <h4 style="font-size: 0.85rem; font-weight: 800; color: #1e3a8a; margin-bottom: 0.75rem;">
            <i class="bi bi-check2-circle"></i> 施策のポイント・支援内容
          </h4>
          <div style="display: flex; flex-direction: column; gap: 0.6rem;">
            ${item.highlights.map(h => `
              <div style="display: flex; font-size: 0.875rem;">
                <strong style="min-width: 120px; color: #334155;">${h.label}:</strong>
                <span style="color: #0f172a;">${h.value}</span>
              </div>
            `).join('')}
          </div>
        </div>

        ${item.steps && item.steps.length > 0 ? `
          <div style="margin-bottom: 1.75rem;">
            <h4 style="font-size: 0.85rem; font-weight: 800; color: #1e3a8a; margin-bottom: 0.75rem;">
              <i class="bi bi-signpost-split"></i> 実施の流れ・ステップ
            </h4>
            <div class="steps-timeline">
              ${item.steps.map(s => `
                <div class="timeline-item">
                  <div class="timeline-step-tag">${s.step}</div>
                  <div class="timeline-step-name">${s.name}</div>
                  <div class="timeline-step-desc">${s.desc}</div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>

      <div style="display: flex; align-items: center; justify-content: space-between; border-top: 1px solid #e2e8f0; padding-top: 1.5rem; margin-top: 1.5rem;">
        <div class="card-tags">
          ${item.tags.map(t => `<span class="tag-badge" onclick="window.searchByTag('${t}')">#${t}</span>`).join('')}
        </div>
        <button class="btn-detail" style="max-width: 180px;" onclick="window.openGuideModal(${item.id})">
          <i class="bi bi-arrows-fullscreen"></i> 全画面拡大表示
        </button>
      </div>
    `;
  }

  /**
   * 7. テーブル／インデックスビューの描画
   */
  function renderTableView(filtered) {
    if (!tableViewContainer) return;
    tableViewContainer.innerHTML = `
      <table class="guide-table">
        <thead>
          <tr>
            <th style="width: 80px;">番号</th>
            <th style="width: 100px;">資料画像</th>
            <th style="width: 160px;">カテゴリー</th>
            <th>施策タイトル・概要</th>
            <th style="width: 180px;">対象者</th>
            <th style="width: 120px; text-align: center;">操作</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.map(item => {
            const imgSrc = getGuideImage(item);
            return `
              <tr>
                <td class="table-num">#${item.number}</td>
                <td>
                  <img class="table-thumb" src="${imgSrc}" alt="${item.title}" onclick="window.openGuideModal(${item.id})">
                </td>
                <td>
                  <span class="category-badge" style="background-color: ${item.color}; color: #fff;">
                    ${item.categoryLabel}
                  </span>
                </td>
                <td>
                  <strong style="color: #0f172a; font-size: 0.95rem; display: block; margin-bottom: 0.25rem; cursor: pointer;" onclick="window.openGuideModal(${item.id})">
                    ${item.title}
                  </strong>
                  <span style="color: #64748b; font-size: 0.8rem; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
                    ${item.summary}
                  </span>
                </td>
                <td>
                  <span style="font-size: 0.8rem; color: #0f766e; background: #f0fdfa; padding: 0.2rem 0.5rem; border-radius: 4px; display: inline-block;">
                    ${item.targetAudience}
                  </span>
                </td>
                <td style="text-align: center;">
                  <button class="btn-detail" style="padding: 0.35rem 0.75rem; font-size: 0.75rem;" onclick="window.openGuideModal(${item.id})">
                    開く
                  </button>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    `;
  }

  /**
   * 8. ビュー全体の再描画
   */
  function renderAllViews() {
    const filtered = getFilteredGuides();
    if (resultsCountEl) {
      resultsCountEl.textContent = `全 20 施策中 ${filtered.length} 件を表示中`;
    }

    if (currentViewMode === 'grid') {
      guideGrid.style.display = 'grid';
      bookViewContainer.classList.remove('active');
      tableViewContainer.classList.remove('active');
      renderGridView(filtered);
    } else if (currentViewMode === 'book') {
      guideGrid.style.display = 'none';
      bookViewContainer.classList.add('active');
      tableViewContainer.classList.remove('active');
      renderBookView();
    } else if (currentViewMode === 'table') {
      guideGrid.style.display = 'none';
      bookViewContainer.classList.remove('active');
      tableViewContainer.classList.add('active');
      renderTableView(filtered);
    }
  }

  /**
   * 9. 高精細ライトボックスモーダル制御
   */
  window.openGuideModal = function(id) {
    const sorted = getSortedGuides();
    const idx = sorted.findIndex(g => g.id === id);
    if (idx === -1) return;
    activeModalIndex = idx;
    updateModalContent();
    detailModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    resetZoom();
  };

  function updateModalContent() {
    const sorted = getSortedGuides();
    const item = sorted[activeModalIndex];
    if (!item) return;

    const isBookmarked = bookmarkedIds.includes(item.id);
    const imgSrc = getGuideImage(item);

    modalNumBadge.textContent = `#${item.number}`;
    modalTitle.textContent = item.title;
    modalImgDisplay.src = imgSrc;
    modalImgDisplay.alt = item.title;

    modalBookmarkBtn.innerHTML = `<i class="bi ${isBookmarked ? 'bi-bookmark-star-fill' : 'bi-bookmark'}"></i>`;
    modalBookmarkBtn.classList.toggle('bookmarked', isBookmarked);

    modalDetailContent.innerHTML = `
      <div class="detail-block">
        <div class="section-label">${item.categoryLabel}</div>
        <h2 class="detail-title">${item.title}</h2>
        ${item.subtitle ? `<div class="detail-subtitle">${item.subtitle}</div>` : ''}
        <div class="card-target-pill" style="margin-top: 0.75rem;">
          <i class="bi bi-people-fill"></i> 対象: ${item.targetAudience}
        </div>
      </div>

      <div class="detail-block">
        <div class="section-label"><i class="bi bi-info-circle-fill"></i> 概要</div>
        <p class="detail-summary-text">${item.summary}</p>
      </div>

      <div class="detail-block">
        <div class="section-label"><i class="bi bi-stars"></i> 主なポイント・助成内容</div>
        <div class="card-highlights" style="background: #f8fafc; border: 1px solid #e2e8f0;">
          ${item.highlights.map(h => `
            <div class="highlight-row" style="font-size: 0.85rem;">
              <span class="highlight-key" style="min-width: 110px; color: #1e3a8a;">${h.label}:</span>
              <span class="highlight-val">${h.value}</span>
            </div>
          `).join('')}
        </div>
      </div>

      ${item.steps && item.steps.length > 0 ? `
        <div class="detail-block">
          <div class="section-label"><i class="bi bi-arrow-right-circle-fill"></i> 申請・参加の流れ</div>
          <div class="steps-timeline">
            ${item.steps.map(s => `
              <div class="timeline-item">
                <div class="timeline-step-tag">${s.step}</div>
                <div class="timeline-step-name">${s.name}</div>
                <div class="timeline-step-desc">${s.desc}</div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="detail-block">
        <div class="section-label"><i class="bi bi-tags-fill"></i> 関連キーワード</div>
        <div class="card-tags">
          ${item.tags.map(t => `<span class="tag-badge" onclick="window.searchByTag('${t}')">#${t}</span>`).join('')}
        </div>
      </div>
    `;
  }

  function closeModal() {
    detailModal.classList.remove('active');
    document.body.style.overflow = '';
    resetZoom();
  }

  // Zoom / Pan Logic
  function applyZoom() {
    modalImgDisplay.style.transform = `translate(${translateX}px, ${translateY}px) scale(${zoomLevel})`;
    zoomLevelText.textContent = `${Math.round(zoomLevel * 100)}%`;
  }

  function resetZoom() {
    zoomLevel = 1;
    translateX = 0;
    translateY = 0;
    applyZoom();
  }

  zoomInBtn.addEventListener('click', () => {
    if (zoomLevel < 3.0) {
      zoomLevel += 0.25;
      applyZoom();
    }
  });

  zoomOutBtn.addEventListener('click', () => {
    if (zoomLevel > 0.75) {
      zoomLevel -= 0.25;
      applyZoom();
    }
  });

  zoomResetBtn.addEventListener('click', resetZoom);

  // Pan with mouse drag
  modalImgContainer.addEventListener('mousedown', (e) => {
    if (zoomLevel > 1) {
      isDragging = true;
      startX = e.clientX - translateX;
      startY = e.clientY - translateY;
      modalImgContainer.style.cursor = 'grabbing';
    }
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    translateX = e.clientX - startX;
    translateY = e.clientY - startY;
    applyZoom();
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
    modalImgContainer.style.cursor = zoomLevel > 1 ? 'grab' : 'default';
  });

  // Modal navigation
  modalCloseBtn.addEventListener('click', closeModal);
  modalPrevBtn.addEventListener('click', () => {
    const sorted = getSortedGuides();
    if (activeModalIndex > 0) {
      activeModalIndex--;
      updateModalContent();
      resetZoom();
    }
  });

  modalNextBtn.addEventListener('click', () => {
    const sorted = getSortedGuides();
    if (activeModalIndex < sorted.length - 1) {
      activeModalIndex++;
      updateModalContent();
      resetZoom();
    }
  });

  // Book View Navigation
  bookPrevBtn.addEventListener('click', () => {
    if (bookCurrentIndex > 0) {
      bookCurrentIndex--;
      renderBookView();
    }
  });

  bookNextBtn.addEventListener('click', () => {
    const sorted = getSortedGuides();
    if (bookCurrentIndex < sorted.length - 1) {
      bookCurrentIndex++;
      renderBookView();
    }
  });

  // Global Helpers
  window.toggleBookmark = function(id) {
    if (bookmarkedIds.includes(id)) {
      bookmarkedIds = bookmarkedIds.filter(bId => bId !== id);
    } else {
      bookmarkedIds.push(id);
    }
    localStorage.setItem('takayama_bookmarks', JSON.stringify(bookmarkedIds));
    renderCategoryTabs();
    renderAllViews();
    if (detailModal.classList.contains('active')) {
      updateModalContent();
    }
  };

  modalBookmarkBtn.addEventListener('click', () => {
    const sorted = getSortedGuides();
    const item = sorted[activeModalIndex];
    if (item) {
      window.toggleBookmark(item.id);
    }
  });

  window.searchByTag = function(tag) {
    searchQuery = tag;
    if (searchInput) searchInput.value = tag;
    if (searchClearBtn) searchClearBtn.classList.add('visible');
    closeModal();
    renderAllViews();
  };

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (detailModal.classList.contains('active')) {
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft') modalPrevBtn.click();
      if (e.key === 'ArrowRight') modalNextBtn.click();
    } else if (currentViewMode === 'book') {
      if (e.key === 'ArrowLeft') bookPrevBtn.click();
      if (e.key === 'ArrowRight') bookNextBtn.click();
    }
  });

  // Search input events
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    searchClearBtn.classList.toggle('visible', searchQuery.length > 0);
    renderAllViews();
  });

  searchClearBtn.addEventListener('click', () => {
    searchInput.value = '';
    searchQuery = '';
    searchClearBtn.classList.remove('visible');
    renderAllViews();
  });

  // View Mode Buttons
  viewModeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      viewModeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentViewMode = btn.dataset.view;
      renderAllViews();
    });
  });

  // Floating Back to Top Button
  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      fabTop.classList.add('visible');
    } else {
      fabTop.classList.remove('visible');
    }
  });

  fabTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Image Upload / Local File Drop Logic
  if (openUploadModalBtn && uploadModal) {
    openUploadModalBtn.addEventListener('click', () => {
      uploadModal.classList.add('active');
    });
  }

  if (closeUploadModalBtn && uploadModal) {
    closeUploadModalBtn.addEventListener('click', () => {
      uploadModal.classList.remove('active');
    });
  }

  if (fileDropZone && fileInput) {
    fileDropZone.addEventListener('click', () => fileInput.click());
    fileDropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      fileDropZone.classList.add('dragover');
    });
    fileDropZone.addEventListener('dragleave', () => {
      fileDropZone.classList.remove('dragover');
    });
    fileDropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      fileDropZone.classList.remove('dragover');
      handleFiles(e.dataTransfer.files);
    });

    fileInput.addEventListener('change', (e) => {
      handleFiles(e.target.files);
    });
  }

  function handleFiles(files) {
    if (!files || files.length === 0) return;
    let count = 0;
    Array.from(files).forEach(file => {
      const match = file.name.match(/^(\d{1,2})/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num >= 1 && num <= 20) {
          const reader = new FileReader();
          reader.onload = (event) => {
            customImages[num] = event.target.result;
            localStorage.setItem('takayama_custom_images', JSON.stringify(customImages));
            renderAllViews();
          };
          reader.readAsDataURL(file);
          count++;
        }
      }
    });
    alert(`${count}件の画像を読み込み、ガイドブックへ反映しました。`);
    if (uploadModal) uploadModal.classList.remove('active');
  }

  // Print button
  const printPageBtn = document.getElementById('printPageBtn');
  if (printPageBtn) {
    printPageBtn.addEventListener('click', () => {
      window.print();
    });
  }

  // Initial Initialization
  renderQuickJumpStrip();
  renderCategoryTabs();
  renderAllViews();
});

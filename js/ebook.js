/**
 * 高山市 産業雇用施策「20の資料 電子ブック（E-Book）」
 * コアエンジン・ビューア制御ロジック
 */

document.addEventListener('DOMContentLoaded', () => {
  // State
  let currentPage = 1; // 1-indexed (1 to 20)
  let viewMode = window.innerWidth > 960 ? 'spread' : 'single'; // 'spread' (見開き) or 'single' (単ページ)
  let zoomLevel = 1.0;
  let isDragging = false;
  let startX = 0, startY = 0;
  let translateX = 0, translateY = 0;
  let isAutoPlaying = false;
  let autoPlayTimer = null;
  let bookmarks = JSON.parse(localStorage.getItem('takayama_ebook_bookmarks') || '[]');

  const totalPages = EBOOK_PAGES.length; // 20

  // DOM Elements
  const bookStage = document.getElementById('bookStage');
  const pageNavInput = document.getElementById('pageNavInput');
  const totalPagesLabel = document.getElementById('totalPagesLabel');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const hotspotPrev = document.getElementById('hotspotPrev');
  const hotspotNext = document.getElementById('hotspotNext');
  const viewModeBtn = document.getElementById('viewModeBtn');
  const zoomInBtn = document.getElementById('zoomInBtn');
  const zoomOutBtn = document.getElementById('zoomOutBtn');
  const zoomResetBtn = document.getElementById('zoomResetBtn');
  const zoomSlider = document.getElementById('zoomSlider');
  const zoomValText = document.getElementById('zoomValText');
  const tocToggleBtn = document.getElementById('tocToggleBtn');
  const tocDrawer = document.getElementById('tocDrawer');
  const tocCloseBtn = document.getElementById('tocCloseBtn');
  const tocSearchInput = document.getElementById('tocSearchInput');
  const tocList = document.getElementById('tocList');
  const filmstripTrack = document.getElementById('filmstripTrack');
  const filmstripPrevBtn = document.getElementById('filmstripPrevBtn');
  const filmstripNextBtn = document.getElementById('filmstripNextBtn');
  const gridModalBtn = document.getElementById('gridModalBtn');
  const gridModal = document.getElementById('gridModal');
  const gridModalCloseBtn = document.getElementById('gridModalCloseBtn');
  const allPagesGrid = document.getElementById('allPagesGrid');
  const bookmarkBtn = document.getElementById('bookmarkBtn');
  const autoPlayBtn = document.getElementById('autoPlayBtn');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const toastMsg = document.getElementById('toastMsg');
  const toastText = document.getElementById('toastText');

  // Helper to detect mobile / small screens
  const isMobile = () => window.innerWidth <= 960 || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  /**
   * 1. ページ描画 (Render Page Stage)
   */
  function renderStage() {
    if (!bookStage) return;

    // Reset Zoom when changing page if zoom was 1
    if (zoomLevel === 1.0) {
      translateX = 0;
      translateY = 0;
    }
    applyTransform();

    // Update Header Navigation inputs
    if (pageNavInput) pageNavInput.value = currentPage;
    if (totalPagesLabel) totalPagesLabel.textContent = `/ ${totalPages}`;

    // Update Bookmark Button state
    const isBookmarked = bookmarks.includes(currentPage);
    if (bookmarkBtn) {
      bookmarkBtn.classList.toggle('active', isBookmarked);
      bookmarkBtn.title = isBookmarked ? 'しおりを外す' : 'このページにしおりを挟む';
    }

    // iPhone・スマートフォン等の携帯端末では確実に「単ページ表示」
    const isSingle = isMobile() || viewMode === 'single';

    if (isSingle) {
      const item = EBOOK_PAGES[currentPage - 1];
      if (!item) return;

      bookStage.innerHTML = `
        <div class="book-single">
          <div class="book-page" data-page="${item.page}">
            <img class="book-page-img" src="${item.image}" alt="${item.title}" title="ダブルクリックでズーム拡大">
            <div class="page-info-tag">
              <span style="font-family: var(--font-num); font-weight: 800; color: #60a5fa;">#${item.code}</span>
              <span>P.${String(item.page).padStart(2, '0')}</span>
              <span style="font-weight: 400; opacity: 0.85;">${item.title}</span>
            </div>
          </div>
        </div>
      `;
    } else {
      // Spread Mode (見開き: 2ページ並び)
      // Calculate spread pair (1-2, 3-4, 5-6, etc.)
      const leftPageNum = currentPage % 2 === 1 ? currentPage : currentPage - 1;
      const rightPageNum = leftPageNum + 1;

      const leftItem = EBOOK_PAGES[leftPageNum - 1];
      const rightItem = rightPageNum <= totalPages ? EBOOK_PAGES[rightPageNum - 1] : null;

      let html = `<div class="book-spread">`;

      // Left Page
      if (leftItem) {
        html += `
          <div class="book-page left" data-page="${leftItem.page}">
            <img class="book-page-img" src="${leftItem.image}" alt="${leftItem.title}" title="ダブルクリックでズーム拡大">
            <div class="page-info-tag">
              <span style="font-family: var(--font-num); font-weight: 800; color: #60a5fa;">#${leftItem.code}</span>
              <span>P.${String(leftItem.page).padStart(2, '0')}</span>
              <span style="font-weight: 400; opacity: 0.85;">${leftItem.title}</span>
            </div>
          </div>
        `;
      }

      // Right Page
      if (rightItem) {
        html += `
          <div class="book-page right" data-page="${rightItem.page}">
            <img class="book-page-img" src="${rightItem.image}" alt="${rightItem.title}" title="ダブルクリックでズーム拡大">
            <div class="page-info-tag">
              <span style="font-family: var(--font-num); font-weight: 800; color: #60a5fa;">#${rightItem.code}</span>
              <span>P.${String(rightItem.page).padStart(2, '0')}</span>
              <span style="font-weight: 400; opacity: 0.85;">${rightItem.title}</span>
            </div>
          </div>
        `;
      } else {
        html += `
          <div class="book-page right" style="background: #090d16; min-width: 400px; display: flex; align-items: center; justify-content: center; color: #64748b;">
            <span>高山市 産業雇用施策ガイドブック</span>
          </div>
        `;
      }

      html += `</div>`;
      bookStage.innerHTML = html;
    }

    // Add double click listeners to images for quick zoom
    bookStage.querySelectorAll('.book-page-img').forEach(img => {
      img.addEventListener('dblclick', () => {
        if (zoomLevel === 1.0) {
          setZoom(2.0);
          showToast('🔍 200%拡大 (ドラッグで移動可能)');
        } else {
          setZoom(1.0);
          showToast('🔍 等倍リセット');
        }
      });
    });

    // Update Active states in Filmstrip, TOC, and Grid
    updateActiveThumb();
    updateActiveTocItem();
  }

  /**
   * 2. ページナビゲーション
   */
  function goToPage(pageNum) {
    let target = parseInt(pageNum, 10);
    if (isNaN(target)) target = 1;
    if (target < 1) target = 1;
    if (target > totalPages) target = totalPages;

    currentPage = target;
    renderStage();
  }

  function prevPage() {
    if (!isMobile() && viewMode === 'spread') {
      if (currentPage > 2) {
        goToPage(currentPage - 2);
      } else {
        goToPage(1);
      }
    } else {
      if (currentPage > 1) {
        goToPage(currentPage - 1);
      }
    }
  }

  function nextPage() {
    if (!isMobile() && viewMode === 'spread') {
      if (currentPage < totalPages - 1) {
        goToPage(currentPage + 2);
      } else {
        goToPage(totalPages);
      }
    } else {
      if (currentPage < totalPages) {
        goToPage(currentPage + 1);
      }
    }
  }

  // Event Listeners for Nav
  if (prevBtn) prevBtn.addEventListener('click', prevPage);
  if (nextBtn) nextBtn.addEventListener('click', nextPage);
  if (hotspotPrev) hotspotPrev.addEventListener('click', prevPage);
  if (hotspotNext) hotspotNext.addEventListener('click', nextPage);

  if (pageNavInput) {
    pageNavInput.addEventListener('change', (e) => {
      goToPage(e.target.value);
    });
    pageNavInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        goToPage(e.target.value);
        pageNavInput.blur();
      }
    });
  }

  // View Mode Switcher
  if (viewModeBtn) {
    viewModeBtn.addEventListener('click', () => {
      viewMode = viewMode === 'spread' ? 'single' : 'spread';
      viewModeBtn.innerHTML = viewMode === 'spread' 
        ? '<i class="bi bi-book-half"></i> 見開き表示' 
        : '<i class="bi bi-file-earmark-text"></i> 単ページ表示';
      showToast(viewMode === 'spread' ? '📖 見開きモード（2ページ並び）に切り替えました' : '📄 単ページモードに切り替えました');
      renderStage();
    });
  }

  /**
   * 3. ズーム＆パン操作 (Zoom & Pan)
   */
  function setZoom(level) {
    zoomLevel = Math.max(0.8, Math.min(3.0, level));
    if (zoomLevel === 1.0) {
      translateX = 0;
      translateY = 0;
      bookStage.classList.remove('zoomed');
    } else {
      bookStage.classList.add('zoomed');
    }
    if (zoomSlider) zoomSlider.value = zoomLevel;
    if (zoomValText) zoomValText.textContent = `${Math.round(zoomLevel * 100)}%`;
    applyTransform();
  }

  function applyTransform() {
    bookStage.style.transform = `translate(${translateX}px, ${translateY}px) scale(${zoomLevel})`;
  }

  if (zoomInBtn) zoomInBtn.addEventListener('click', () => setZoom(zoomLevel + 0.25));
  if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => setZoom(zoomLevel - 0.25));
  if (zoomResetBtn) zoomResetBtn.addEventListener('click', () => setZoom(1.0));

  if (zoomSlider) {
    zoomSlider.addEventListener('input', (e) => {
      setZoom(parseFloat(e.target.value));
    });
  }

  // Drag Pan when zoomed
  bookStage.addEventListener('mousedown', (e) => {
    if (zoomLevel > 1.0) {
      isDragging = true;
      startX = e.clientX - translateX;
      startY = e.clientY - translateY;
    }
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    translateX = e.clientX - startX;
    translateY = e.clientY - startY;
    applyTransform();
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
  });

  /**
   * 4. 下部フィルムストリップ (Filmstrip Thumbnails)
   */
  function renderFilmstrip() {
    if (!filmstripTrack) return;
    filmstripTrack.innerHTML = EBOOK_PAGES.map(item => {
      const isBookmarked = bookmarks.includes(item.page);
      return `
        <div class="thumb-item ${item.page === currentPage ? 'active' : ''} ${isBookmarked ? 'bookmarked' : ''}" 
             data-page="${item.page}" id="thumb-p-${item.page}" title="P.${item.page}: #${item.code} ${item.title}">
          <img class="thumb-img" src="${item.image}" alt="${item.title}" loading="lazy">
          <span class="thumb-badge">P.${item.page}</span>
          <i class="bi bi-bookmark-star-fill thumb-bookmark-icon"></i>
        </div>
      `;
    }).join('');

    filmstripTrack.querySelectorAll('.thumb-item').forEach(thumb => {
      thumb.addEventListener('click', () => {
        const p = parseInt(thumb.dataset.page, 10);
        goToPage(p);
      });
    });
  }

  function updateActiveThumb() {
    if (!filmstripTrack) return;
    filmstripTrack.querySelectorAll('.thumb-item').forEach(t => {
      const p = parseInt(t.dataset.page, 10);
      const isActive = (viewMode === 'spread' && window.innerWidth > 960)
        ? (p === currentPage || (currentPage % 2 === 1 && p === currentPage + 1) || (currentPage % 2 === 0 && p === currentPage - 1))
        : p === currentPage;
      
      t.classList.toggle('active', isActive);
      t.classList.toggle('bookmarked', bookmarks.includes(p));
    });

    const activeEl = document.getElementById(`thumb-p-${currentPage}`);
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }

  if (filmstripPrevBtn) {
    filmstripPrevBtn.addEventListener('click', () => {
      filmstripTrack.scrollBy({ left: -300, behavior: 'smooth' });
    });
  }
  if (filmstripNextBtn) {
    filmstripNextBtn.addEventListener('click', () => {
      filmstripTrack.scrollBy({ left: 300, behavior: 'smooth' });
    });
  }

  /**
   * 5. 目次サイドバー (Table of Contents Drawer)
   */
  function renderTOC(filterText = '') {
    if (!tocList) return;
    const query = filterText.toLowerCase().trim();
    const filtered = EBOOK_PAGES.filter(item => {
      if (!query) return true;
      return item.title.toLowerCase().includes(query) ||
             item.code.includes(query) ||
             item.subtitle.toLowerCase().includes(query) ||
             item.category.toLowerCase().includes(query) ||
             item.tags.some(t => t.toLowerCase().includes(query));
    });

    if (filtered.length === 0) {
      tocList.innerHTML = `<div style="padding: 2rem 1.25rem; text-align: center; color: #64748b; font-size: 0.85rem;">該当する施策が見つかりません</div>`;
      return;
    }

    tocList.innerHTML = filtered.map(item => {
      const isBookmarked = bookmarks.includes(item.page);
      return `
        <div class="toc-item ${item.page === currentPage ? 'active' : ''}" data-page="${item.page}" id="toc-p-${item.page}">
          <span class="toc-num-badge">#${item.code}</span>
          <div class="toc-item-text">
            <span class="toc-item-title">${item.title}</span>
            <span class="toc-item-cat">${item.category}</span>
          </div>
          <span class="toc-page-num">P.${item.page}</span>
          ${isBookmarked ? '<i class="bi bi-bookmark-star-fill" style="color: #f59e0b; font-size: 0.85rem;"></i>' : ''}
        </div>
      `;
    }).join('');

    tocList.querySelectorAll('.toc-item').forEach(row => {
      row.addEventListener('click', () => {
        const p = parseInt(row.dataset.page, 10);
        goToPage(p);
        if (window.innerWidth < 768) {
          tocDrawer.classList.remove('open');
        }
      });
    });
  }

  function updateActiveTocItem() {
    if (!tocList) return;
    tocList.querySelectorAll('.toc-item').forEach(row => {
      const p = parseInt(row.dataset.page, 10);
      row.classList.toggle('active', p === currentPage);
    });
  }

  if (tocToggleBtn) {
    tocToggleBtn.addEventListener('click', () => {
      tocDrawer.classList.toggle('open');
      if (tocDrawer.classList.contains('open') && tocSearchInput) {
        tocSearchInput.focus();
      }
    });
  }

  if (tocCloseBtn) {
    tocCloseBtn.addEventListener('click', () => {
      tocDrawer.classList.remove('open');
    });
  }

  if (tocSearchInput) {
    tocSearchInput.addEventListener('input', (e) => {
      renderTOC(e.target.value);
    });
  }

  /**
   * 6. 全ページ鳥瞰グリッドモーダル (Overview Grid Modal)
   */
  function renderAllPagesGrid() {
    if (!allPagesGrid) return;
    allPagesGrid.innerHTML = EBOOK_PAGES.map(item => `
      <div class="grid-card ${item.page === currentPage ? 'active' : ''}" data-page="${item.page}">
        <div class="grid-card-media">
          <img class="grid-card-img" src="${item.image}" alt="${item.title}" loading="lazy">
          <span class="thumb-badge" style="font-size: 0.75rem; padding: 0.2rem 0.5rem; bottom: 6px; right: 6px;">P.${item.page}</span>
        </div>
        <div class="grid-card-content">
          <div style="font-size: 0.75rem; font-weight: 800; color: #60a5fa; margin-bottom: 0.25rem;">#${item.code}</div>
          <div class="grid-card-title">${item.title}</div>
        </div>
      </div>
    `).join('');

    allPagesGrid.querySelectorAll('.grid-card').forEach(card => {
      card.addEventListener('click', () => {
        const p = parseInt(card.dataset.page, 10);
        goToPage(p);
        closeGridModal();
      });
    });
  }

  function openGridModal() {
    renderAllPagesGrid();
    gridModal.classList.add('active');
  }

  function closeGridModal() {
    gridModal.classList.remove('active');
  }

  if (gridModalBtn) gridModalBtn.addEventListener('click', openGridModal);
  if (gridModalCloseBtn) gridModalCloseBtn.addEventListener('click', closeGridModal);

  /**
   * 7. しおり（ブックマーク）機能
   */
  if (bookmarkBtn) {
    bookmarkBtn.addEventListener('click', () => {
      if (bookmarks.includes(currentPage)) {
        bookmarks = bookmarks.filter(p => p !== currentPage);
        showToast(`🔖 P.${currentPage} のしおりを外しました`);
      } else {
        bookmarks.push(currentPage);
        bookmarks.sort((a, b) => a - b);
        showToast(`⭐ P.${currentPage} にしおりを挟みました`);
      }
      localStorage.setItem('takayama_ebook_bookmarks', JSON.stringify(bookmarks));
      renderStage();
      renderFilmstrip();
      renderTOC(tocSearchInput ? tocSearchInput.value : '');
    });
  }

  /**
   * 8. 自動ページ送り（スライドショー）
   */
  function toggleAutoPlay() {
    isAutoPlaying = !isAutoPlaying;
    if (isAutoPlaying) {
      autoPlayBtn.classList.add('active');
      autoPlayBtn.innerHTML = '<i class="bi bi-pause-fill"></i> 停止';
      showToast('▶ 自動再生を開始しました（5秒間隔）');
      autoPlayTimer = setInterval(() => {
        if (currentPage >= totalPages) {
          goToPage(1);
        } else {
          nextPage();
        }
      }, 5000);
    } else {
      autoPlayBtn.classList.remove('active');
      autoPlayBtn.innerHTML = '<i class="bi bi-play-fill"></i> 自動送り';
      showToast('⏸ 自動再生を停止しました');
      if (autoPlayTimer) clearInterval(autoPlayTimer);
    }
  }

  if (autoPlayBtn) autoPlayBtn.addEventListener('click', toggleAutoPlay);

  /**
   * 9. 全画面モード (Fullscreen)
   */
  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => alert(err.message));
        fullscreenBtn.innerHTML = '<i class="bi bi-fullscreen-exit"></i>';
      } else {
        document.exitFullscreen();
        fullscreenBtn.innerHTML = '<i class="bi bi-fullscreen"></i>';
      }
    });
  }

  /**
   * 10. トースト通知ヘルパー
   */
  let toastTimer = null;
  function showToast(text) {
    if (!toastMsg || !toastText) return;
    toastText.textContent = text;
    toastMsg.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastMsg.classList.remove('show');
    }, 2500);
  }

  /**
   * 11. キーボードショートカット
   */
  window.addEventListener('keydown', (e) => {
    // Ignore when typing in inputs
    if (e.target.tagName === 'INPUT') return;

    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault();
      nextPage();
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      prevPage();
    } else if (e.key === 'Home') {
      goToPage(1);
    } else if (e.key === 'End') {
      goToPage(totalPages);
    } else if (e.key === '+' || e.key === '=') {
      setZoom(zoomLevel + 0.25);
    } else if (e.key === '-') {
      setZoom(zoomLevel - 0.25);
    } else if (e.key === '0') {
      setZoom(1.0);
    } else if (e.key === 'f' || e.key === 'F') {
      if (fullscreenBtn) fullscreenBtn.click();
    } else if (e.key === 'm' || e.key === 'M' || e.key === 't' || e.key === 'T') {
      if (tocToggleBtn) tocToggleBtn.click();
    } else if (e.key === 'g' || e.key === 'G') {
      if (gridModalBtn) gridModalBtn.click();
    } else if (e.key === 'b' || e.key === 'B') {
      if (bookmarkBtn) bookmarkBtn.click();
    } else if (e.key === 'Escape') {
      if (gridModal.classList.contains('active')) closeGridModal();
      if (tocDrawer.classList.contains('open')) tocDrawer.classList.remove('open');
      if (zoomLevel > 1.0) setZoom(1.0);
    }
  });

  /**
   * 12. スマホ・タブレット用 タッチスワイプ ＆ タップ操作
   */
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartTime = 0;

  bookStage.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
    touchStartTime = Date.now();
  }, { passive: true });

  bookStage.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].screenX;
    const touchEndY = e.changedTouches[0].screenY;
    const diffX = touchStartX - touchEndX;
    const diffY = touchStartY - touchEndY;
    const timeTaken = Date.now() - touchStartTime;

    // スワイプ判定 (横方向に大きく動かした場合)
    if (zoomLevel <= 1.0) {
      if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
        if (diffX > 0) {
          nextPage(); // 左へスワイプ -> 次のページ
        } else {
          prevPage(); // 右へスワイプ -> 前のページ
        }
        return;
      }

      // タップ判定 (移動がほとんどなく短いタップ)
      if (timeTaken < 300 && Math.abs(diffX) < 15 && Math.abs(diffY) < 15) {
        const stageRect = bookStage.getBoundingClientRect();
        const tapX = e.changedTouches[0].clientX - stageRect.left;
        const width = stageRect.width;

        if (tapX < width * 0.35) {
          prevPage(); // 画面左側タップで前へ
        } else if (tapX > width * 0.65) {
          nextPage(); // 画面右側タップで次へ
        }
      }
    }
  }, { passive: true });

  // Window resize & orientation change handler
  window.addEventListener('resize', () => {
    renderStage();
  });
  window.addEventListener('orientationchange', () => {
    setTimeout(renderStage, 200);
  });

  // Initial Boot
  renderFilmstrip();
  renderTOC();
  renderStage();
});

(() => {
  'use strict';

  const TOTAL_RAW_LINES = 2661;
  const WEEKS_30D = 30 / 7;

  // ==================== SYNTHETIC DATA (Tide & Timber Brewing Co.) ====================
  // Every SKU reconciles between single-store Harbor View intake and 3-store territory totals.
  const BRAND_SKUS = [
    {
      code: 'TT-IPA-4PK',
      name: 'Breakwater Hazy IPA',
      pack: '4-pk 16oz',
      upc: '085001244011',
      defaultApproved: true,
      storeUnits: 218,
      units3: 432,
      netSales3: 7193.68,
      discountPct: 16.9,
      tier: 'Surging',
      delta: '+52.1%',
      deltaNum: 52.1,
      deltaType: 'up',
    },
    {
      code: 'TT-PIL-4PK',
      name: 'Granite Coast Pilsner',
      pack: '4-pk 16oz',
      upc: '085001244028',
      defaultApproved: true,
      storeUnits: 128,
      units3: 369,
      netSales3: 4751.31,
      discountPct: 5.7,
      tier: 'Steady',
      delta: '+3.9%',
      deltaNum: 3.9,
      deltaType: 'up',
    },
    {
      code: 'TT-PAL-6PK',
      name: 'Harbor Line Pale Ale',
      pack: '6-pk 12oz',
      upc: '085001244035',
      defaultApproved: true,
      storeUnits: 92,
      units3: 306,
      netSales3: 4500.94,
      discountPct: 14.1,
      tier: 'Slowing',
      delta: '-41.9%',
      deltaNum: -41.9,
      deltaType: 'down',
    },
    {
      code: 'TT-STO-4PK',
      name: 'Winter Mooring Stout',
      pack: '4-pk 16oz',
      upc: '085001244042',
      defaultApproved: true,
      storeUnits: 63,
      units3: 213,
      netSales3: 3733.87,
      discountPct: 23.0,
      tier: 'Surging',
      delta: '+47.9%',
      deltaNum: 47.9,
      deltaType: 'up',
    },
    {
      code: 'TT-KOL-6PK',
      name: 'Dockside Kolsch',
      pack: '6-pk 12oz',
      upc: '085001244059',
      defaultApproved: true,
      storeUnits: 58,
      units3: 135,
      netSales3: 1878.65,
      discountPct: 3.7,
      tier: 'Steady',
      delta: '-4.9%',
      deltaNum: -4.9,
      deltaType: 'down',
    },
    {
      code: 'TT-SOUR-4PK',
      name: 'Blueberry Tide Sour',
      pack: '4-pk 16oz',
      upc: '085001244066',
      defaultApproved: false,
      storeUnits: 44,
      units3: 96,
      netSales3: 1631.04,
      discountPct: 8.2,
      tier: 'Steady',
      delta: '+11.4%',
      deltaNum: 11.4,
      deltaType: 'up',
    },
  ];

  // Generic non-brand register items + all 6 brand SKUs so filter preview reflects any allowlist choice
  const SAMPLE_REGISTER_LINES = [
    { code: 'EXT-CIDER-4PK', label: 'Regional Dry Cider 4-pk', brand: false },
    { code: 'TT-IPA-4PK', label: 'Breakwater Hazy IPA 4-pk', brand: true },
    { code: 'EXT-LAG-12PK', label: 'Domestic Lager 12-pk', brand: false },
    { code: 'TT-SOUR-4PK', label: 'Blueberry Tide Sour 4-pk', brand: true },
    { code: 'EXT-WINE-750', label: 'Pinot Grigio 750ml', brand: false },
    { code: 'TT-PIL-4PK', label: 'Granite Coast Pilsner 4-pk', brand: true },
    { code: 'EXT-SELTZ-8PK', label: 'Citrus Hard Seltzer 8-pk', brand: false },
    { code: 'TT-KOL-6PK', label: 'Dockside Kolsch 6-pk', brand: true },
    { code: 'EXT-SNACK-01', label: 'Sea Salt Pretzel Bag', brand: false },
    { code: 'TT-PAL-6PK', label: 'Harbor Line Pale Ale 6-pk', brand: true },
    { code: 'EXT-IPA-6PK', label: 'Other Craft IPA 6-pk', brand: false },
    { code: 'TT-STO-4PK', label: 'Winter Mooring Stout 4-pk', brand: true },
  ];

  const POS_ALERTS = [
    {
      id: 'alert-1',
      type: 'silent',
      typeLabel: 'Silent Shelf',
      severity: 'High',
      store: 'Kennebec Corner Grocer',
      sku: 'Dockside Kolsch',
      skuCode: 'TT-KOL-6PK',
      summary: 'No scans in 5 days after steady sales.',
      action: 'Check cold box / back room before Thursday reorder',
      briefAction: 'Verify shelf / reorder',
      briefCopy: 'No register scans in 5 days after steady 17.3 UPSW at this store. Wholesale invoice showed 4 cases delivered 11 days ago — check back room or out-of-stock tag before Thursday reorder.',
      pos30dUnits: 74,
      upsw: '17.3',
      lastScan: '5 days ago',
      wholesaleNote: '4 cases delivered 11 days ago (separate depletion lane)',
      recommendation: 'Steady 17+ units/wk stopped abruptly. Verify whether shelf tag is out or remaining cases are sitting in back storage.',
      snoozed: false,
    },
    {
      id: 'alert-2',
      type: 'drop',
      typeLabel: 'Velocity Drop',
      severity: 'High',
      store: 'Casco Craft Beverage',
      sku: 'Harbor Line Pale Ale',
      skuCode: 'TT-PAL-6PK',
      summary: 'Weekly sales fell 42% over the last 14 days.',
      action: 'Confirm endcap placement with store buyer',
      briefAction: 'Check placement',
      briefCopy: 'Weekly register velocity fell 42% over the last 14 days (down to 26.1 UPSW at this store). Confirm endcap was not rotated out ahead of weekend traffic.',
      pos30dUnits: 112,
      upsw: '26.1',
      lastScan: 'Today, 11:14 AM',
      wholesaleNote: '6 cases delivered 18 days ago (separate depletion lane)',
      recommendation: 'Two consecutive weeks of lower register pull after prior display cycle. Bring velocity brief to confirm cold-box eye-level facing.',
      snoozed: false,
    },
    {
      id: 'alert-3',
      type: 'surge',
      typeLabel: 'Velocity Surge',
      severity: 'Medium',
      store: 'Harbor View Bottle Shop',
      sku: 'Breakwater Hazy IPA',
      skuCode: 'TT-IPA-4PK',
      summary: 'Weekly sales rose 52% over the last 14 days.',
      action: 'Pitch extra facing ahead of Friday order',
      briefAction: 'Pitch extra facing',
      briefCopy: 'Weekly sales rose 52% over the last 14 days (50.9 UPSW at Harbor View; 33.6 UPSW across all 3 stores). Strong candidate for a second cold-box facing before Friday delivery.',
      pos30dUnits: 218,
      upsw: '50.9',
      lastScan: 'Today, 2:42 PM',
      wholesaleNote: '8 cases delivered 9 days ago (separate depletion lane)',
      recommendation: 'Fastest-moving brand SKU in store with low discount share. Strong evidence to expand from 1 to 2 facings before weekend.',
      snoozed: false,
    },
  ];

  // ==================== STATE ====================
  const state = {
    step: 1,
    repSubtab: 'alerts',
    selectedStore: 'Harbor View Bottle Shop',
    approvedCodes: new Set(BRAND_SKUS.filter(s => s.defaultApproved).map(s => s.code)),
    customAliases: {},
    editingAliasCode: null,
    inviteToken: 'grant_hv_842c',
    intakeMethod: 'square_csv',
    intakeCompleted: false,
    grantStatus: 'active', // active | paused | revoked
    alertFilter: 'all',
    velocitySearch: '',
    velocityTier: 'all',
    filterRunning: false,
  };

  const NARRATOR = {
    1: {
      badge: 'Step 1 of 3 · Supplier Admin',
      copy: 'The supplier selects an approved SKU allowlist and generates an invite link scoped strictly to its own brand.',
      nextLabel: 'Next: Retailer Privacy Filter',
      nextStep: 2,
    },
    2: {
      badge: 'Step 2 of 3 · Retail Buyer',
      copy: 'The store approves those exact SKUs and imports POS data. Every non-brand or unapproved line is discarded in memory before storage.',
      nextLabel: 'Next: Rep Shelf Alerts',
      nextStep: 3,
    },
    3: {
      badge: 'Step 3 of 3 · Territory Rep',
      copy: 'Reps receive deterministic POS-only shelf alerts, brand velocity, and one 6:30 AM route brief — reflecting the exact live consent scope.',
      nextLabel: 'Restart: Step 1',
      nextStep: 1,
    },
  };

  // ==================== HELPERS ====================
  const $ = (id) => document.getElementById(id);
  let toastTimer = null;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('is-hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('is-hidden'), 2800);
  }

  function storeInitials(name) {
    return name.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  }

  function storeSlug(name) {
    if (name.includes('Harbor')) return 'hv';
    if (name.includes('Kennebec')) return 'kc';
    return 'cc';
  }

  function formatMoney(num) {
    return '$' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function getApprovedSkus() {
    return BRAND_SKUS.filter(s => state.approvedCodes.has(s.code));
  }

  function getActiveStoreCount() {
    return state.grantStatus === 'revoked' ? 2 : 3;
  }

  function computeSingleStoreStats() {
    const approved = getApprovedSkus();
    const kept = approved.reduce((sum, s) => sum + s.storeUnits, 0);
    const discarded = Math.max(0, TOTAL_RAW_LINES - kept);
    const upsw = kept / WEEKS_30D;
    const weightedTrend = kept > 0
      ? approved.reduce((sum, s) => sum + s.storeUnits * s.deltaNum, 0) / kept
      : 0;
    const topSku = approved.reduce((best, s) => (!best || s.storeUnits > best.storeUnits ? s : best), null);
    return {
      kept,
      discarded,
      upsw,
      trendLabel: `${weightedTrend >= 0 ? '+' : ''}${weightedTrend.toFixed(1)}%`,
      topSkuName: topSku ? topSku.name : 'None',
    };
  }

  function computeVelocityRows() {
    const activeStores = getActiveStoreCount();
    const isRevoked = state.grantStatus === 'revoked';
    return getApprovedSkus().map(sku => {
      const units = isRevoked ? Math.max(0, sku.units3 - sku.storeUnits) : sku.units3;
      const ratio = sku.units3 > 0 ? units / sku.units3 : 0;
      const netSalesNum = sku.netSales3 * ratio;
      const totalWeekly = units / WEEKS_30D;
      const upsw = activeStores > 0 ? totalWeekly / activeStores : 0;
      return {
        ...sku,
        units,
        totalWeekly,
        upsw,
        netSalesNum,
        netSales: formatMoney(netSalesNum),
        discount: `${sku.discountPct.toFixed(1)}%`,
      };
    });
  }

  function getConsentedAlerts() {
    return POS_ALERTS.filter(a => {
      if (!state.approvedCodes.has(a.skuCode)) return false;
      if (state.grantStatus === 'revoked' && a.store === state.selectedStore) return false;
      return true;
    });
  }

  function syncAllConsentViews() {
    updateInviteSummary();
    syncRetailerHeader();
    if (!state.filterRunning) {
      renderInitialFilterPreview();
    }
    updateBriefGrantUI();
    renderRetailerApprovedList();
    renderScopeBanners();
    renderAlerts();
    renderVelocityTable();
    renderMorningBrief();
  }

  function restoreDefaultScope() {
    state.approvedCodes = new Set(BRAND_SKUS.filter(s => s.defaultApproved).map(s => s.code));
    state.grantStatus = 'active';
    state.alertFilter = 'all';
    state.velocitySearch = '';
    state.velocityTier = 'all';
    if ($('velocity-search')) $('velocity-search').value = '';
    if ($('velocity-tier-filter')) $('velocity-tier-filter').value = 'all';
    $('alert-filter-pills').querySelectorAll('.pill-btn').forEach(b => {
      b.classList.toggle('is-active', b.dataset.filter === 'all');
    });
    renderInviteSkus();
    syncAllConsentViews();
    showToast('Restored default 5-SKU active consent scope across all 3 stores.');
  }

  // ==================== NAVIGATION ====================
  function setStep(stepNum, subtab) {
    state.step = stepNum;
    document.querySelectorAll('.view-panel').forEach(p => {
      p.classList.toggle('is-active', Number(p.dataset.view) === stepNum);
    });
    document.querySelectorAll('.step-btn').forEach(btn => {
      const active = Number(btn.dataset.step) === stepNum;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
    });

    const n = NARRATOR[stepNum];
    $('narrator-badge').textContent = n.badge;
    $('narrator-copy').textContent = n.copy;
    $('narrator-next-label').textContent = n.nextLabel;
    $('narrator-next').dataset.targetStep = String(n.nextStep);

    if (stepNum === 2) {
      syncRetailerHeader();
      updateBriefGrantUI();
      renderRetailerApprovedList();
      if (!state.intakeCompleted && !state.filterRunning) {
        renderInitialFilterPreview();
      }
    }
    if (stepNum === 3) {
      renderScopeBanners();
      renderAlerts();
      renderVelocityTable();
      renderMorningBrief();
      if (subtab) setRepSubtab(subtab);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function setRepSubtab(tab) {
    state.repSubtab = tab;
    document.querySelectorAll('.subtab-btn').forEach(btn => {
      const active = btn.dataset.subtab === tab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.subview').forEach(sv => {
      sv.classList.toggle('is-active', sv.id === `subview-${tab}`);
    });
    ['alerts', 'velocity', 'brief'].forEach(key => {
      const railBtn = $(`rail-${key}-btn`);
      if (railBtn) railBtn.classList.toggle('is-active', key === tab);
    });

    const titles = {
      alerts: ['Alerts & Focus', 'Live register signals · Territory-scoped'],
      velocity: ['Retail Velocity', 'Register sales by product and store'],
      brief: ['Morning Route Brief', '6:30 AM ET digest · Scoped by seat'],
    };
    $('rep-topbar-title').textContent = titles[tab][0];
    $('rep-topbar-sub').textContent = titles[tab][1];
  }

  // ==================== STEP 1: SUPPLIER INVITE ====================
  function renderInviteSkus() {
    const container = $('invite-sku-list');
    container.innerHTML = BRAND_SKUS.map(sku => {
      const checked = state.approvedCodes.has(sku.code);
      return `
        <label class="sku-row ${checked ? 'is-checked' : ''}">
          <span class="sku-row-left">
            <input type="checkbox" data-sku-code="${sku.code}" ${checked ? 'checked' : ''} />
            <span>
              <div class="sku-name">${sku.name}</div>
              <div class="sku-codes">${sku.code} · UPC ${sku.upc}</div>
            </span>
          </span>
          <span class="sku-pack">${sku.pack}</span>
        </label>
      `;
    }).join('');

    container.querySelectorAll('input[type="checkbox"]').forEach(input => {
      input.addEventListener('change', (e) => {
        const code = e.target.dataset.skuCode;
        if (!e.target.checked && state.approvedCodes.size === 1) {
          e.target.checked = true;
          showToast('Keep at least 1 approved SKU in the grant.');
          return;
        }
        if (e.target.checked) state.approvedCodes.add(code);
        else state.approvedCodes.delete(code);
        renderInviteSkus();
        syncAllConsentViews();
      });
    });

    updateInviteSummary();
  }

  function updateInviteSummary() {
    const count = state.approvedCodes.size;
    $('sku-selected-count').textContent = `${count} of ${BRAND_SKUS.length} selected`;
    $('invite-token-id').textContent = state.inviteToken;
    $('invite-url-text').textContent = `https://demo.slateops.local/claim/${state.inviteToken}`;
    $('invite-ready-desc').innerHTML = `Scoped for <strong>${escapeHtml(state.selectedStore)}</strong> with <strong>${count} approved SKU${count === 1 ? '' : 's'}</strong> from Tide &amp; Timber Brewing Co.`;
  }

  // ==================== STEP 2: RETAILER CONSENT & IN-MEMORY FILTER ====================
  function syncRetailerHeader() {
    const initials = storeInitials(state.selectedStore);
    document.querySelectorAll('.store-id-badge').forEach(el => { el.textContent = initials; });
    $('retailer-top-store-name').textContent = state.selectedStore;
    $('retailer-kicker-store').textContent = state.selectedStore;
    $('brief-store-name').textContent = state.selectedStore;
    const count = state.approvedCodes.size;
    $('retailer-sku-count-label').textContent = `${count} approved SKU${count === 1 ? '' : 's'}`;
    const methodLabel = state.intakeMethod === 'square_csv' ? 'Connected via Square' : 'Connected via Legacy POS CSV';
    $('brief-source-line').textContent = `${methodLabel} · ${state.selectedStore}`;
  }

  function buildFilterPreviewRows(offset) {
    // Always include at least one currently approved SKU in the visible 6-row preview window
    const approvedLines = SAMPLE_REGISTER_LINES.filter(r => r.brand && state.approvedCodes.has(r.code));
    const slice = [];
    for (let i = 0; i < 6; i++) {
      slice.push(SAMPLE_REGISTER_LINES[(offset + i) % SAMPLE_REGISTER_LINES.length]);
    }
    if (approvedLines.length > 0 && !slice.some(r => r.brand && state.approvedCodes.has(r.code))) {
      slice[1] = approvedLines[offset % approvedLines.length];
    }
    return slice;
  }

  function renderFilterRowsHtml(rows, livePhase) {
    return rows.map(row => {
      const keep = row.brand && state.approvedCodes.has(row.code);
      const alias = state.customAliases[row.code];
      const displayCode = alias ? `${row.code} (${alias})` : row.code;
      const dropLabel = livePhase
        ? (row.brand ? 'UNAPPROVED · DROP' : 'DISCARDED IN RAM')
        : (row.brand ? 'UNAPPROVED · DROP' : 'NON-BRAND · DROP');
      const keepLabel = livePhase ? 'SAVED TO GRANT' : 'MATCH · KEEP';
      return `
        <div class="stream-row ${keep ? 'is-keep' : 'is-discard'}">
          <div class="stream-item-left">
            <span class="stream-code">${escapeHtml(displayCode)}</span>
            <span class="stream-item-label">${escapeHtml(row.label)}</span>
          </div>
          <span class="stream-tag ${keep ? 'stream-tag-keep' : 'stream-tag-discard'}">
            ${keep ? keepLabel : dropLabel}
          </span>
        </div>
      `;
    }).join('');
  }

  function renderInitialFilterPreview() {
    const stream = $('filter-stream');
    const previewRows = buildFilterPreviewRows(0);
    stream.innerHTML = renderFilterRowsHtml(previewRows, false);
    const stats = computeSingleStoreStats();
    $('live-discard-count').textContent = '0';
    $('live-keep-count').textContent = '0';
    $('filter-status-label').textContent = `Ready · ${TOTAL_RAW_LINES.toLocaleString()} lines (${stats.kept.toLocaleString()} in current ${state.approvedCodes.size}-SKU scope)`;
  }

  function runInMemoryFilterDemo() {
    if (state.filterRunning) return;
    const consentBox = $('consent-checkbox');
    if (!consentBox.checked) {
      showToast('Check the consent box to approve brand-only sharing.');
      return;
    }

    state.filterRunning = true;
    const btn = $('run-import-btn');
    btn.disabled = true;
    $('filter-status-label').textContent = 'Filtering in memory…';

    const stats = computeSingleStoreStats();
    const targetDiscards = stats.discarded;
    const targetKept = stats.kept;
    const totalFrames = 14;
    let frame = 0;

    const timer = setInterval(() => {
      frame += 1;
      const progress = Math.min(1, frame / totalFrames);
      const discards = Math.round(targetDiscards * progress);
      const kept = Math.round(targetKept * progress);
      $('live-discard-count').textContent = discards.toLocaleString();
      $('live-keep-count').textContent = kept.toLocaleString();

      const slice = buildFilterPreviewRows(frame);
      $('filter-stream').innerHTML = renderFilterRowsHtml(slice, true);

      if (frame >= totalFrames) {
        clearInterval(timer);
        state.filterRunning = false;
        state.intakeCompleted = true;
        state.grantStatus = 'active';
        btn.disabled = false;
        $('filter-status-label').textContent = `Complete · ${targetDiscards.toLocaleString()} discarded · ${targetKept.toLocaleString()} kept`;

        setTimeout(() => {
          $('retailer-intake-card').classList.add('is-hidden');
          $('retailer-brief-card').classList.remove('is-hidden');
          syncAllConsentViews();
          showToast(`Import complete: ${targetKept.toLocaleString()} approved lines kept, ${targetDiscards.toLocaleString()} discarded before storage.`);
        }, 240);
      }
    }, 80);
  }

  function updateBriefGrantUI() {
    const pill = $('brief-status-pill');
    const syncPill = $('brief-sync-pill');
    const revokedBanner = $('revoked-banner');
    const pauseBtn = $('pause-grant-btn');
    const stats = computeSingleStoreStats();

    if ($('revoked-row-count')) {
      $('revoked-row-count').textContent = stats.kept.toLocaleString();
    }

    if (state.grantStatus === 'active') {
      pill.className = 'status-pill status-teal';
      pill.innerHTML = '<span class="status-dot"></span>Active';
      syncPill.innerHTML = '<span class="sync-dot"></span>Synced 4m ago';
      revokedBanner.classList.add('is-hidden');
      pauseBtn.textContent = 'Pause Sync';
      $('brief-units').textContent = stats.kept.toLocaleString();
      $('brief-upsw').textContent = stats.upsw.toFixed(1);
      $('brief-trend').textContent = stats.trendLabel;
      $('brief-top-sku').textContent = stats.topSkuName;
      $('proof-discard-num').textContent = stats.discarded.toLocaleString();
      $('proof-keep-summary').textContent = `${stats.kept.toLocaleString()} approved lines kept (${state.approvedCodes.size} of ${BRAND_SKUS.length} SKUs) · 0 competitor SKUs stored · Forced RLS active`;
    } else if (state.grantStatus === 'paused') {
      pill.className = 'status-pill status-amber';
      pill.innerHTML = '<span class="status-dot"></span>Paused';
      syncPill.innerHTML = '<span class="sync-dot" style="background:#B45309"></span>Sync paused by store';
      revokedBanner.classList.add('is-hidden');
      pauseBtn.textContent = 'Resume Sync';
      $('brief-units').textContent = stats.kept.toLocaleString();
      $('brief-upsw').textContent = stats.upsw.toFixed(1);
      $('brief-trend').textContent = stats.trendLabel;
      $('brief-top-sku').textContent = stats.topSkuName;
      $('proof-discard-num').textContent = stats.discarded.toLocaleString();
      $('proof-keep-summary').textContent = `Sync paused · ${stats.kept.toLocaleString()} historical lines held · New reads blocked`;
    } else {
      pill.className = 'status-pill status-danger';
      pill.innerHTML = '<span class="status-dot"></span>Revoked & Purged';
      syncPill.innerHTML = '<span class="sync-dot" style="background:#B91C1C"></span>Disconnected';
      revokedBanner.classList.remove('is-hidden');
      pauseBtn.textContent = 'Pause Sync';
      $('brief-units').textContent = '0';
      $('brief-upsw').textContent = '0.0';
      $('brief-trend').textContent = '—';
      $('brief-top-sku').textContent = 'Purged';
      $('proof-discard-num').textContent = '0';
      $('proof-keep-summary').textContent = 'Grant revoked · OAuth token cleared & all store POS rows hard-deleted';
    }
  }

  function renderRetailerApprovedList() {
    const list = $('retailer-approved-list');
    const approved = getApprovedSkus();
    list.innerHTML = approved.map(sku => {
      const alias = state.customAliases[sku.code];
      const isEditing = state.editingAliasCode === sku.code;
      return `
        <div class="approved-sku-item">
          <div class="approved-sku-meta">
            <span class="approved-sku-name">
              ${escapeHtml(sku.name)}
              ${alias ? `<span class="alias-chip">POS: ${escapeHtml(alias)}</span>` : ''}
            </span>
            <span class="mono-sm">${sku.code} · UPC ${sku.upc} · ${sku.storeUnits} units (30d)</span>
            <button type="button" class="approved-sku-link" data-edit-alias="${sku.code}">
              ${alias ? 'Edit POS code / Alt UPC' : 'Custom POS code / Alt UPC'}
            </button>
            ${isEditing ? `
              <div class="alias-editor">
                <input type="text" class="alias-input" id="alias-input-${sku.code}" value="${escapeHtml(alias || '')}" placeholder="e.g. HV-POS-4011" aria-label="Custom POS code or alternate UPC for ${escapeHtml(sku.name)}" />
                <button type="button" class="btn-teal btn-xs" data-save-alias="${sku.code}">Save</button>
                <button type="button" class="btn-outline btn-xs" data-cancel-alias="${sku.code}">Cancel</button>
              </div>
            ` : ''}
          </div>
          <button type="button" class="btn-outline btn-xs" data-remove-sku="${sku.code}">Remove</button>
        </div>
      `;
    }).join('');

    list.querySelectorAll('[data-edit-alias]').forEach(btn => {
      btn.addEventListener('click', () => {
        const code = btn.dataset.editAlias;
        state.editingAliasCode = state.editingAliasCode === code ? null : code;
        renderRetailerApprovedList();
        if (state.editingAliasCode) {
          const inp = $(`alias-input-${code}`);
          if (inp) inp.focus();
        }
      });
    });

    list.querySelectorAll('[data-save-alias]').forEach(btn => {
      btn.addEventListener('click', () => {
        const code = btn.dataset.saveAlias;
        const inp = $(`alias-input-${code}`);
        const val = inp ? inp.value.trim() : '';
        if (val) {
          state.customAliases[code] = val;
          showToast(`Saved custom POS alias "${val}" for ${code}.`);
        } else {
          delete state.customAliases[code];
          showToast(`Cleared custom POS alias for ${code}.`);
        }
        state.editingAliasCode = null;
        renderRetailerApprovedList();
        renderInitialFilterPreview();
      });
    });

    list.querySelectorAll('[data-cancel-alias]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.editingAliasCode = null;
        renderRetailerApprovedList();
      });
    });

    list.querySelectorAll('[data-remove-sku]').forEach(btn => {
      btn.addEventListener('click', () => {
        const code = btn.dataset.removeSku;
        if (state.approvedCodes.size === 1) {
          showToast('At least 1 approved SKU must remain, or use Revoke & Purge.');
          return;
        }
        state.approvedCodes.delete(code);
        if (state.editingAliasCode === code) state.editingAliasCode = null;
        renderInviteSkus();
        syncAllConsentViews();
        showToast(`Removed ${code} from approved grant scope — KPIs and rep views updated.`);
      });
    });
  }

  // ==================== STEP 3: SCOPE BANNER, ALERTS, VELOCITY & BRIEF ====================
  function renderScopeBanners() {
    const count = state.approvedCodes.size;
    const activeStores = getActiveStoreCount();
    const isNarrowed = count < 5 || state.grantStatus !== 'active';
    const stats = computeSingleStoreStats();

    let statusText = 'Grant Active';
    let cls = 'scope-banner';
    if (state.grantStatus === 'paused') {
      statusText = `${state.selectedStore} Paused`;
      cls = 'scope-banner is-warn';
    } else if (state.grantStatus === 'revoked') {
      statusText = `${state.selectedStore} Revoked & Purged`;
      cls = 'scope-banner is-danger';
    }

    const html = `
      <div class="scope-banner-main">
        <strong>Live Consent Scope:</strong>
        <span>${count} of ${BRAND_SKUS.length} SKUs approved · ${activeStores} active store${activeStores === 1 ? '' : 's'} · ${escapeHtml(statusText)}</span>
        <span class="mono-sm">(${stats.kept.toLocaleString()} kept / ${stats.discarded.toLocaleString()} discarded at ${escapeHtml(state.selectedStore)})</span>
      </div>
      <div class="scope-banner-actions">
        <button type="button" class="btn-outline btn-xs" data-scope-edit="1">Edit Scope (Step 1)</button>
        ${isNarrowed ? '<button type="button" class="btn-teal btn-xs" data-scope-restore="1">Restore Default Scope</button>' : ''}
      </div>
    `;

    ['rep-scope-banner', 'velocity-consent-banner'].forEach(id => {
      const el = $(id);
      if (!el) return;
      el.className = cls;
      el.innerHTML = html;
      el.querySelectorAll('[data-scope-edit]').forEach(btn => {
        btn.addEventListener('click', () => setStep(1));
      });
      el.querySelectorAll('[data-scope-restore]').forEach(btn => {
        btn.addEventListener('click', restoreDefaultScope);
      });
    });
  }

  function renderAlerts() {
    const list = $('alert-list');
    const consented = getConsentedAlerts();
    const withheldCount = POS_ALERTS.length - consented.length;

    // Update filter pill counts dynamically
    const counts = {
      all: consented.length,
      silent: consented.filter(a => a.type === 'silent').length,
      drop: consented.filter(a => a.type === 'drop').length,
      surge: consented.filter(a => a.type === 'surge').length,
      discrepancy: consented.filter(a => a.type === 'discrepancy').length,
    };
    Object.keys(counts).forEach(k => {
      const el = $(`pill-count-${k}`);
      if (el) el.textContent = String(counts[k]);
    });

    const filtered = consented.filter(a => state.alertFilter === 'all' || a.type === state.alertFilter);
    const activeCount = consented.filter(a => !a.snoozed).length;
    $('rail-alert-count').textContent = String(activeCount);
    document.querySelectorAll('.ws-rail .rail-badge').forEach(b => { b.textContent = String(activeCount); });

    if (filtered.length === 0) {
      const msg = withheldCount > 0 && state.alertFilter === 'all'
        ? `No open alerts inside the current ${state.approvedCodes.size}-SKU consent scope (${withheldCount} alert${withheldCount === 1 ? '' : 's'} withheld for unapproved SKUs or revoked stores). Approved SKUs are tracking within normal thresholds.`
        : 'No open alerts in this category. All consented SKU UPCs match retailer catalog cleanly.';
      list.innerHTML = `
        <div style="padding: 18px 0; color: var(--secondary); font-size: var(--text-sm);">
          ${escapeHtml(msg)}
        </div>
      `;
      return;
    }

    list.innerHTML = filtered.map(a => `
      <div class="alert-row ${a.snoozed ? 'is-snoozed' : ''}">
        <div class="alert-main">
          <div class="alert-tags">
            <span class="sev-pill ${a.severity === 'High' ? 'sev-high' : 'sev-med'}">
              <span class="sev-dot"></span>${a.severity}
            </span>
            <span class="alert-type-label">${a.typeLabel}</span>
            ${a.snoozed ? '<span class="mono-sm">· Snoozed 7d</span>' : ''}
          </div>
          <div class="alert-title">${a.store} · ${a.sku}</div>
          <div class="alert-desc">${a.summary}</div>
        </div>
        <div class="alert-actions">
          <button type="button" class="btn-outline btn-xs" data-dropin-id="${a.id}">Account Sell-Through Summary</button>
          <button type="button" class="snooze-btn" data-snooze-id="${a.id}">${a.snoozed ? 'Unsnooze' : 'Snooze 7d'}</button>
        </div>
      </div>
    `).join('');

    list.querySelectorAll('[data-dropin-id]').forEach(btn => {
      btn.addEventListener('click', () => openDropIn(btn.dataset.dropinId));
    });
    list.querySelectorAll('[data-snooze-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = POS_ALERTS.find(item => item.id === btn.dataset.snoozeId);
        if (!target) return;
        target.snoozed = !target.snoozed;
        renderAlerts();
        showToast(target.snoozed ? `Snoozed alert for ${target.store} (7 days).` : `Restored alert for ${target.store}.`);
      });
    });
  }

  function openDropIn(alertId) {
    const alert = POS_ALERTS.find(a => a.id === alertId);
    if (!alert) return;

    $('dropin-title').textContent = `${alert.store} — ${alert.sku}`;
    $('dropin-body').innerHTML = `
      <div class="alert-tags">
        <span class="sev-pill ${alert.severity === 'High' ? 'sev-high' : 'sev-med'}"><span class="sev-dot"></span>${alert.severity} · ${alert.typeLabel}</span>
        <span class="mono-sm">${alert.skuCode}</span>
      </div>
      <p style="font-size: var(--text-sm); color: var(--secondary);">${alert.summary}</p>
      <div class="dropin-grid">
        <div class="dropin-stat">
          <div class="dropin-stat-label">Consented POS Units (30d · 1 Store)</div>
          <div class="dropin-stat-val mono-num">${alert.pos30dUnits}</div>
        </div>
        <div class="dropin-stat">
          <div class="dropin-stat-label">Weekly Velocity (1 Store · UPSW)</div>
          <div class="dropin-stat-val mono-num">${alert.upsw}</div>
        </div>
        <div class="dropin-stat">
          <div class="dropin-stat-label">Last Register Scan</div>
          <div class="dropin-stat-val" style="font-size:0.95rem;">${alert.lastScan}</div>
        </div>
        <div class="dropin-stat">
          <div class="dropin-stat-label">Recommended Field Action</div>
          <div class="dropin-stat-val" style="font-size:0.875rem; line-height:1.3;">${alert.action}</div>
        </div>
      </div>
      <div class="privacy-pledge">
        <div><strong>Field Note:</strong> ${alert.recommendation}</div>
      </div>
      <div class="notes-status">
        <strong>Wholesale Depletion Audit Lane (Separate):</strong> ${alert.wholesaleNote}. Wholesale shipment records are never mixed into register velocity math.
      </div>
    `;

    $('dropin-backdrop').classList.remove('is-hidden');
    $('dropin-backdrop').setAttribute('aria-hidden', 'false');
  }

  function closeDropIn() {
    $('dropin-backdrop').classList.add('is-hidden');
    $('dropin-backdrop').setAttribute('aria-hidden', 'true');
  }

  function renderVelocityTable() {
    const activeStores = getActiveStoreCount();
    const allApprovedRows = computeVelocityRows();
    const q = state.velocitySearch.trim().toLowerCase();
    const rows = allApprovedRows.filter(r => {
      const matchesTier = state.velocityTier === 'all' || r.tier === state.velocityTier;
      const matchesQuery = !q || r.name.toLowerCase().includes(q) || r.code.toLowerCase().includes(q);
      return matchesTier && matchesQuery;
    });

    const isFiltered = Boolean(q || state.velocityTier !== 'all');

    // Recompute KPIs strictly from visible filtered + consented rows
    const totalUnits = rows.reduce((sum, r) => sum + r.units, 0);
    const totalWeekly = rows.reduce((sum, r) => sum + r.totalWeekly, 0);
    const totalUpsw = rows.reduce((sum, r) => sum + r.upsw, 0);
    const totalNet = rows.reduce((sum, r) => sum + r.netSalesNum, 0);
    const weightedDisc = totalNet > 0
      ? rows.reduce((sum, r) => sum + r.netSalesNum * r.discountPct, 0) / totalNet
      : 0;

    $('velocity-window-pill').textContent = `Consented POS sales · ${activeStores} store${activeStores === 1 ? '' : 's'} · 30d window`;
    $('vel-kpi-units-label').textContent = `Units Sold (30d · ${activeStores} store${activeStores === 1 ? '' : 's'})`;
    $('vel-kpi-upsw-label').textContent = `Weekly Velocity (UPSW · ${activeStores} store${activeStores === 1 ? '' : 's'})`;
    $('upsw-col-sub').textContent = `(${activeStores} store${activeStores === 1 ? '' : 's'})`;

    $('vel-kpi-units').textContent = totalUnits.toLocaleString();
    $('vel-kpi-upsw').textContent = totalUpsw.toFixed(1);
    $('vel-kpi-weekly-sub').textContent = `${totalWeekly.toFixed(1)} total units/wk across ${activeStores} store${activeStores === 1 ? '' : 's'}`;
    $('vel-kpi-net').textContent = formatMoney(totalNet);
    $('vel-kpi-discount').textContent = totalNet > 0 ? `${weightedDisc.toFixed(1)}%` : '—';

    const filterBits = [];
    if (q) filterBits.push(`"${state.velocitySearch.trim()}"`);
    if (state.velocityTier !== 'all') filterBits.push(`Tier: ${state.velocityTier}`);
    $('velocity-kpi-scope-label').textContent = isFiltered
      ? `KPI Scope: Filtered view · ${rows.length} of ${allApprovedRows.length} approved SKUs (${filterBits.join(' · ')}) · ${activeStores} active stores · 30d`
      : `KPI Scope: All ${allApprovedRows.length} approved SKUs · ${activeStores} active stores · 30d`;
    $('clear-velocity-filter-btn').classList.toggle('is-hidden', !isFiltered);

    $('velocity-count-label').textContent = `${rows.length} of ${allApprovedRows.length} approved SKUs`;
    const maxUpsw = Math.max(36, ...allApprovedRows.map(r => r.upsw));

    const tierClass = {
      Surging: 'tier-surging',
      Steady: 'tier-steady',
      Slowing: 'tier-slowing',
      Silent: 'tier-silent',
    };

    if (rows.length === 0) {
      $('velocity-tbody').innerHTML = `
        <tr>
          <td colspan="7" style="padding: 18px 14px; color: var(--muted-ink); font-size: var(--text-sm);">
            No approved SKUs match the current filter. Clear the search or adjust approved SKUs in Step 1.
          </td>
        </tr>
      `;
      return;
    }

    $('velocity-tbody').innerHTML = rows.map(r => {
      const pct = Math.min(100, Math.round((r.upsw / maxUpsw) * 100));
      const deltaCls = r.deltaType === 'up' ? 'delta-up' : 'delta-down';
      return `
        <tr class="${r.tier === 'Silent' ? 'row-silent' : ''}">
          <td>
            <div style="font-weight:600; color:var(--ink);">${escapeHtml(r.name)}</div>
            <div class="mono-sm">${r.code}</div>
          </td>
          <td><span class="tier-pill ${tierClass[r.tier]}">● ${r.tier}</span></td>
          <td class="num-col">${r.units.toLocaleString()}</td>
          <td>
            <div class="upsw-bar-cell">
              <div class="upsw-track"><div class="upsw-fill" style="width:${pct}%"></div></div>
              <span class="mono-sm" style="color:var(--ink); font-weight:600; width:38px; text-align:right;">${r.upsw.toFixed(1)}</span>
            </div>
          </td>
          <td class="num-col ${deltaCls}">${r.delta}</td>
          <td class="num-col">${r.netSales}</td>
          <td class="num-col">${r.discount}</td>
        </tr>
      `;
    }).join('');
  }

  function renderMorningBrief() {
    const activeStores = getActiveStoreCount();
    const consented = getConsentedAlerts();
    const skuCount = state.approvedCodes.size;

    $('brief-subject-text').textContent = consented.length > 0
      ? `Coastal Maine Route Brief — ${consented.length} priority shelf action${consented.length === 1 ? '' : 's'} today`
      : 'Coastal Maine Route Brief — No urgent shelf actions today';
    $('brief-scope-text').textContent = `${activeStores} active store${activeStores === 1 ? '' : 's'} · ${skuCount} approved SKU${skuCount === 1 ? '' : 's'} · Brand-only consented POS data`;

    if (consented.length === 0) {
      $('brief-lead-text').textContent = `Good morning — all ${skuCount} approved SKU${skuCount === 1 ? '' : 's'} across your ${activeStores} active stores are tracking steadily with no urgent shelf alerts today.`;
      $('brief-email-items').innerHTML = `
        <div class="email-item">
          <strong>No alerts triggered inside current consent scope</strong>
          <p>Alerts for unapproved SKUs or revoked stores are never generated or emailed. Expand the approved SKU allowlist in Step 1 to preview territory alerts.</p>
        </div>
      `;
      return;
    }

    $('brief-lead-text').textContent = `Good morning — here ${consented.length === 1 ? 'is the 1 account' : `are the ${consented.length} accounts`} in your territory with register changes to act on before orders lock:`;
    $('brief-email-items').innerHTML = consented.map(a => `
      <div class="email-item ${a.severity === 'High' ? 'email-item-high' : 'email-item-med'}">
        <div class="email-item-head">
          <span class="sev-pill ${a.severity === 'High' ? 'sev-high' : 'sev-med'}"><span class="sev-dot"></span>${a.severity} · ${a.typeLabel}</span>
          <span class="mono-sm">Action: ${escapeHtml(a.briefAction)}</span>
        </div>
        <strong>${escapeHtml(a.store)} · ${escapeHtml(a.sku)}</strong>
        <p>${escapeHtml(a.briefCopy)}</p>
      </div>
    `).join('');
  }

  // ==================== MODAL ====================
  function openNotes() {
    $('notes-backdrop').classList.remove('is-hidden');
    $('notes-backdrop').setAttribute('aria-hidden', 'false');
  }

  function closeNotes() {
    $('notes-backdrop').classList.add('is-hidden');
    $('notes-backdrop').setAttribute('aria-hidden', 'true');
  }

  // ==================== EVENT WIRING ====================
  function wireEvents() {
    // Top step navigation
    document.querySelectorAll('.step-btn').forEach(btn => {
      btn.addEventListener('click', () => setStep(Number(btn.dataset.step)));
    });

    $('narrator-next').addEventListener('click', () => {
      const target = Number($('narrator-next').dataset.targetStep || 2);
      setStep(target);
    });

    // Rail jump links
    document.querySelectorAll('[data-jump-step]').forEach(btn => {
      btn.addEventListener('click', () => {
        setStep(Number(btn.dataset.jumpStep), btn.dataset.subtab);
      });
    });

    // Rep subtabs
    document.querySelectorAll('[data-subtab]').forEach(btn => {
      if (btn.hasAttribute('data-jump-step')) return;
      btn.addEventListener('click', () => setRepSubtab(btn.dataset.subtab));
    });

    // Step 1 controls
    $('invite-store-select').addEventListener('change', (e) => {
      state.selectedStore = e.target.value;
      state.inviteToken = `grant_${storeSlug(state.selectedStore)}_842c`;
      syncAllConsentViews();
    });

    $('generate-invite-btn').addEventListener('click', () => {
      const rand = Math.floor(100 + Math.random() * 899);
      state.inviteToken = `grant_${storeSlug(state.selectedStore)}_${rand}c`;
      updateInviteSummary();
      showToast(`Generated scoped invite for ${state.selectedStore} (${state.approvedCodes.size} SKUs).`);
    });

    $('copy-invite-btn').addEventListener('click', () => {
      const url = $('invite-url-text').textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).catch(() => {});
      }
      showToast('Scoped demo invite link copied.');
    });

    $('open-as-buyer-btn').addEventListener('click', () => {
      state.intakeCompleted = false;
      $('retailer-intake-card').classList.remove('is-hidden');
      $('retailer-brief-card').classList.add('is-hidden');
      renderInitialFilterPreview();
      setStep(2);
    });

    // Step 2 Store Home button — now genuinely responsive
    $('store-home-btn').addEventListener('click', () => {
      if (state.intakeCompleted) {
        const intakeVisible = !$('retailer-intake-card').classList.contains('is-hidden');
        if (intakeVisible) {
          $('retailer-intake-card').classList.add('is-hidden');
          $('retailer-brief-card').classList.remove('is-hidden');
          updateBriefGrantUI();
          showToast(`Returned to Store Home for ${state.selectedStore}.`);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          showToast(`Store Home: ${state.selectedStore} (${state.grantStatus === 'active' ? 'Grant Active' : state.grantStatus}).`);
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast(`Store Home: ${state.selectedStore} has 1 pending brand invite ready to review.`);
      }
    });

    // Step 2 controls
    document.querySelectorAll('.method-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.intakeMethod = btn.dataset.method;
        document.querySelectorAll('.method-btn').forEach(b => {
          const sel = b === btn;
          b.classList.toggle('is-selected', sel);
          b.setAttribute('aria-pressed', String(sel));
        });
        syncRetailerHeader();
      });
    });

    $('run-import-btn').addEventListener('click', runInMemoryFilterDemo);

    $('replay-filter-btn').addEventListener('click', () => {
      $('retailer-brief-card').classList.add('is-hidden');
      $('retailer-intake-card').classList.remove('is-hidden');
      renderInitialFilterPreview();
    });

    $('pause-grant-btn').addEventListener('click', () => {
      if (state.grantStatus === 'revoked') return;
      state.grantStatus = state.grantStatus === 'paused' ? 'active' : 'paused';
      syncAllConsentViews();
      showToast(state.grantStatus === 'paused' ? 'Sync paused. No new POS lines will be pulled.' : 'Sync resumed.');
    });

    $('revoke-grant-btn').addEventListener('click', () => {
      state.grantStatus = 'revoked';
      syncAllConsentViews();
      showToast('Grant revoked: OAuth token scrubbed, store rows hard-deleted, and rep view updated.');
    });

    $('restore-grant-btn').addEventListener('click', () => {
      state.grantStatus = 'active';
      syncAllConsentViews();
      showToast('Demo grant restored across retailer and rep views.');
    });

    $('copy-brief-btn').addEventListener('click', () => {
      const stats = computeSingleStoreStats();
      const summary = `${state.selectedStore} · Tide & Timber (${state.approvedCodes.size} SKUs): ${stats.kept} units (30d), ${stats.upsw.toFixed(1)} UPSW (1 store), top SKU ${stats.topSkuName}.`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(summary).catch(() => {});
      }
      showToast('Store Brand Brief summary copied.');
    });

    $('jump-to-rep-btn').addEventListener('click', () => setStep(3, 'alerts'));

    // Step 3 controls
    $('alert-filter-pills').querySelectorAll('.pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.alertFilter = btn.dataset.filter;
        $('alert-filter-pills').querySelectorAll('.pill-btn').forEach(b => b.classList.toggle('is-active', b === btn));
        renderAlerts();
      });
    });

    $('velocity-search').addEventListener('input', (e) => {
      state.velocitySearch = e.target.value;
      renderVelocityTable();
    });

    $('velocity-tier-filter').addEventListener('change', (e) => {
      state.velocityTier = e.target.value;
      renderVelocityTable();
    });

    $('clear-velocity-filter-btn').addEventListener('click', () => {
      state.velocitySearch = '';
      state.velocityTier = 'all';
      $('velocity-search').value = '';
      $('velocity-tier-filter').value = 'all';
      renderVelocityTable();
    });

    // Drawers & Modals
    $('close-dropin-btn').addEventListener('click', closeDropIn);
    $('dropin-backdrop').addEventListener('click', (e) => {
      if (e.target === $('dropin-backdrop')) closeDropIn();
    });

    $('open-notes-btn').addEventListener('click', openNotes);
    $('close-notes-btn').addEventListener('click', closeNotes);
    $('notes-backdrop').addEventListener('click', (e) => {
      if (e.target === $('notes-backdrop')) closeNotes();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeDropIn();
        closeNotes();
      }
    });
  }

  // ==================== INIT ====================
  renderInviteSkus();
  syncAllConsentViews();
  wireEvents();
})();

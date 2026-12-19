(() => {
  'use strict';

  // ==================== SYNTHETIC DATA (Tide & Timber Brewing Co.) ====================
  const BRAND_SKUS = [
    { code: 'TT-IPA-4PK', name: 'Breakwater Hazy IPA', pack: '4-pk 16oz', upc: '085001244011', defaultApproved: true },
    { code: 'TT-PIL-4PK', name: 'Granite Coast Pilsner', pack: '4-pk 16oz', upc: '085001244028', defaultApproved: true },
    { code: 'TT-PAL-6PK', name: 'Harbor Line Pale Ale', pack: '6-pk 12oz', upc: '085001244035', defaultApproved: true },
    { code: 'TT-STO-4PK', name: 'Winter Mooring Stout', pack: '4-pk 16oz', upc: '085001244042', defaultApproved: true },
    { code: 'TT-KOL-6PK', name: 'Dockside Kolsch', pack: '6-pk 12oz', upc: '085001244059', defaultApproved: false },
    { code: 'TT-SOUR-4PK', name: 'Blueberry Tide Sour', pack: '4-pk 16oz', upc: '085001244066', defaultApproved: false },
  ];

  // Generic non-brand register items (no real competitor brand names)
  const SAMPLE_REGISTER_LINES = [
    { code: 'EXT-CIDER-4PK', label: 'Regional Dry Cider 4-pk', brand: false },
    { code: 'TT-IPA-4PK', label: 'Breakwater Hazy IPA 4-pk', brand: true },
    { code: 'EXT-LAG-12PK', label: 'Domestic Lager 12-pk', brand: false },
    { code: 'EXT-WINE-750', label: 'Pinot Grigio 750ml', brand: false },
    { code: 'TT-PIL-4PK', label: 'Granite Coast Pilsner 4-pk', brand: true },
    { code: 'EXT-SELTZ-8PK', label: 'Citrus Hard Seltzer 8-pk', brand: false },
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
      pos30dUnits: 218,
      upsw: '50.9',
      lastScan: 'Today, 2:42 PM',
      wholesaleNote: '8 cases delivered 9 days ago (separate depletion lane)',
      recommendation: 'Fastest-moving brand SKU in store with low discount share. Strong evidence to expand from 1 to 2 facings before weekend.',
      snoozed: false,
    },
  ];

  const VELOCITY_ROWS = [
    { name: 'Breakwater Hazy IPA', code: 'TT-IPA-4PK', tier: 'Surging', units: 432, upsw: 100.8, delta: '+52.1%', deltaType: 'up', netSales: '$7,193.68', discount: '16.9%' },
    { name: 'Granite Coast Pilsner', code: 'TT-PIL-4PK', tier: 'Steady', units: 369, upsw: 86.1, delta: '+3.9%', deltaType: 'up', netSales: '$4,751.31', discount: '5.7%' },
    { name: 'Harbor Line Pale Ale', code: 'TT-PAL-6PK', tier: 'Slowing', units: 306, upsw: 71.4, delta: '-41.9%', deltaType: 'down', netSales: '$4,500.94', discount: '14.1%' },
    { name: 'Winter Mooring Stout', code: 'TT-STO-4PK', tier: 'Surging', units: 213, upsw: 49.7, delta: '+47.9%', deltaType: 'up', netSales: '$3,733.87', discount: '23.0%' },
    { name: 'Dockside Kolsch', code: 'TT-KOL-6PK', tier: 'Steady', units: 135, upsw: 31.5, delta: '-4.9%', deltaType: 'down', netSales: '$1,878.65', discount: '3.7%' },
    { name: 'Blueberry Tide Sour', code: 'TT-SOUR-4PK', tier: 'Silent', units: 0, upsw: 0, delta: '-100.0%', deltaType: 'down', netSales: '$0.00', discount: '—' },
  ];

  // ==================== STATE ====================
  const state = {
    step: 1,
    repSubtab: 'alerts',
    selectedStore: 'Harbor View Bottle Shop',
    approvedCodes: new Set(BRAND_SKUS.filter(s => s.defaultApproved).map(s => s.code)),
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
      copy: 'The store approves those exact SKUs and imports POS data. Every non-brand line is discarded in memory before storage.',
      nextLabel: 'Next: Rep Shelf Alerts',
      nextStep: 3,
    },
    3: {
      badge: 'Step 3 of 3 · Territory Rep',
      copy: 'Reps receive deterministic POS-only shelf alerts, brand velocity, and one 6:30 AM route brief — never blended with shipments.',
      nextLabel: 'Restart: Step 1',
      nextStep: 1,
    },
  };

  // ==================== HELPERS ====================
  const $ = (id) => document.getElementById(id);
  let toastTimer = null;

  function showToast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('is-hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('is-hidden'), 2600);
  }

  function storeInitials(name) {
    return name.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  }

  function storeSlug(name) {
    if (name.includes('Harbor')) return 'hv';
    if (name.includes('Kennebec')) return 'kc';
    return 'cc';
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
      renderRetailerApprovedList();
    }
    if (stepNum === 3 && subtab) {
      setRepSubtab(subtab);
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
        updateInviteSummary();
      });
    });

    updateInviteSummary();
  }

  function updateInviteSummary() {
    const count = state.approvedCodes.size;
    $('sku-selected-count').textContent = `${count} of ${BRAND_SKUS.length} selected`;
    $('invite-token-id').textContent = state.inviteToken;
    $('invite-url-text').textContent = `https://demo.slateops.local/claim/${state.inviteToken}`;
    $('invite-ready-desc').innerHTML = `Scoped for <strong>${state.selectedStore}</strong> with <strong>${count} approved SKU${count === 1 ? '' : 's'}</strong> from Tide &amp; Timber Brewing Co.`;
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

  function renderInitialFilterPreview() {
    const stream = $('filter-stream');
    const previewRows = SAMPLE_REGISTER_LINES.slice(0, 6);
    stream.innerHTML = previewRows.map(row => {
      const keep = row.brand && state.approvedCodes.has(row.code);
      return `
        <div class="stream-row ${keep ? 'is-keep' : 'is-discard'}">
          <div class="stream-item-left">
            <span class="stream-code">${row.code}</span>
            <span class="stream-item-label">${row.label}</span>
          </div>
          <span class="stream-tag ${keep ? 'stream-tag-keep' : 'stream-tag-discard'}">
            ${keep ? 'MATCH · KEEP' : 'NON-BRAND · DROP'}
          </span>
        </div>
      `;
    }).join('');
    $('live-discard-count').textContent = '0';
    $('live-keep-count').textContent = '0';
    $('filter-status-label').textContent = 'Ready · 2,661 sample lines';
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

    const stream = $('filter-stream');
    const targetDiscards = 2160;
    const targetKept = 501;
    const totalFrames = 14;
    let frame = 0;

    const timer = setInterval(() => {
      frame += 1;
      const progress = Math.min(1, frame / totalFrames);
      const discards = Math.round(targetDiscards * progress);
      const kept = Math.round(targetKept * progress);
      $('live-discard-count').textContent = discards.toLocaleString();
      $('live-keep-count').textContent = kept.toLocaleString();

      // Rotate visible sample lines to show live scanning
      const offset = frame % SAMPLE_REGISTER_LINES.length;
      const slice = [];
      for (let i = 0; i < 6; i++) {
        slice.push(SAMPLE_REGISTER_LINES[(offset + i) % SAMPLE_REGISTER_LINES.length]);
      }
      stream.innerHTML = slice.map(row => {
        const keep = row.brand && state.approvedCodes.has(row.code);
        return `
          <div class="stream-row ${keep ? 'is-keep' : 'is-discard'}">
            <div class="stream-item-left">
              <span class="stream-code">${row.code}</span>
              <span class="stream-item-label">${row.label}</span>
            </div>
            <span class="stream-tag ${keep ? 'stream-tag-keep' : 'stream-tag-discard'}">
              ${keep ? 'SAVED TO GRANT' : 'DISCARDED IN RAM'}
            </span>
          </div>
        `;
      }).join('');

      if (frame >= totalFrames) {
        clearInterval(timer);
        state.filterRunning = false;
        state.intakeCompleted = true;
        state.grantStatus = 'active';
        btn.disabled = false;
        $('filter-status-label').textContent = 'Complete · 2,160 discarded before storage';

        setTimeout(() => {
          $('retailer-intake-card').classList.add('is-hidden');
          $('retailer-brief-card').classList.remove('is-hidden');
          syncRetailerHeader();
          updateBriefGrantUI();
          renderRetailerApprovedList();
          showToast('Import complete: 2,160 non-brand lines discarded before storage.');
        }, 280);
      }
    }, 85);
  }

  function updateBriefGrantUI() {
    const pill = $('brief-status-pill');
    const syncPill = $('brief-sync-pill');
    const revokedBanner = $('revoked-banner');
    const pauseBtn = $('pause-grant-btn');

    if (state.grantStatus === 'active') {
      pill.className = 'status-pill status-teal';
      pill.innerHTML = '<span class="status-dot"></span>Active';
      syncPill.innerHTML = '<span class="sync-dot"></span>Synced 4m ago';
      revokedBanner.classList.add('is-hidden');
      pauseBtn.textContent = 'Pause Sync';
      $('brief-units').textContent = '501';
      $('brief-upsw').textContent = '116.9';
      $('brief-trend').textContent = '-5.65%';
      $('brief-top-sku').textContent = 'Breakwater Hazy IPA';
      $('proof-discard-num').textContent = '2,160';
    } else if (state.grantStatus === 'paused') {
      pill.className = 'status-pill status-amber';
      pill.innerHTML = '<span class="status-dot"></span>Paused';
      syncPill.innerHTML = '<span class="sync-dot" style="background:#B45309"></span>Sync paused by store';
      revokedBanner.classList.add('is-hidden');
      pauseBtn.textContent = 'Resume Sync';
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
    }
  }

  function renderRetailerApprovedList() {
    const list = $('retailer-approved-list');
    const approved = BRAND_SKUS.filter(s => state.approvedCodes.has(s.code));
    list.innerHTML = approved.map(sku => `
      <div class="approved-sku-item">
        <div class="approved-sku-meta">
          <span class="approved-sku-name">${sku.name}</span>
          <span class="mono-sm">${sku.code}</span>
          <span class="approved-sku-link">Custom POS code / Alt UPC</span>
        </div>
        <button type="button" class="btn-outline btn-xs" data-remove-sku="${sku.code}">Remove</button>
      </div>
    `).join('');

    list.querySelectorAll('[data-remove-sku]').forEach(btn => {
      btn.addEventListener('click', () => {
        const code = btn.dataset.removeSku;
        if (state.approvedCodes.size === 1) {
          showToast('At least 1 approved SKU must remain, or use Revoke & Purge.');
          return;
        }
        state.approvedCodes.delete(code);
        renderRetailerApprovedList();
        renderInviteSkus();
        syncRetailerHeader();
        showToast(`Removed ${code} from approved grant scope.`);
      });
    });
  }

  // ==================== STEP 3: REP ALERTS & VELOCITY ====================
  function renderAlerts() {
    const list = $('alert-list');
    const filtered = POS_ALERTS.filter(a => state.alertFilter === 'all' || a.type === state.alertFilter);

    const activeCount = POS_ALERTS.filter(a => !a.snoozed).length;
    $('rail-alert-count').textContent = String(activeCount);

    if (filtered.length === 0) {
      list.innerHTML = `
        <div style="padding: 20px 0; color: var(--muted-ink); font-size: var(--text-sm);">
          No open alerts in this category. All SKU UPCs match retailer catalog cleanly.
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
          <div class="dropin-stat-label">Consented POS Units (30d)</div>
          <div class="dropin-stat-val mono-num">${alert.pos30dUnits}</div>
        </div>
        <div class="dropin-stat">
          <div class="dropin-stat-label">Weekly Velocity (UPSW)</div>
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
    const q = state.velocitySearch.trim().toLowerCase();
    const rows = VELOCITY_ROWS.filter(r => {
      const matchesTier = state.velocityTier === 'all' || r.tier === state.velocityTier;
      const matchesQuery = !q || r.name.toLowerCase().includes(q) || r.code.toLowerCase().includes(q);
      return matchesTier && matchesQuery;
    });

    $('velocity-count-label').textContent = `${rows.length} of ${VELOCITY_ROWS.length} SKUs`;
    const maxUpsw = 105;

    const tierClass = {
      Surging: 'tier-surging',
      Steady: 'tier-steady',
      Slowing: 'tier-slowing',
      Silent: 'tier-silent',
    };

    $('velocity-tbody').innerHTML = rows.map(r => {
      const pct = Math.min(100, Math.round((r.upsw / maxUpsw) * 100));
      const deltaCls = r.deltaType === 'up' ? 'delta-up' : 'delta-down';
      return `
        <tr class="${r.tier === 'Silent' ? 'row-silent' : ''}">
          <td>
            <div style="font-weight:600; color:var(--ink);">${r.name}</div>
            <div class="mono-sm">${r.code}</div>
          </td>
          <td><span class="tier-pill ${tierClass[r.tier]}">● ${r.tier}</span></td>
          <td class="num-col">${r.units.toLocaleString()}</td>
          <td>
            <div class="upsw-bar-cell">
              <div class="upsw-track"><div class="upsw-fill" style="width:${pct}%"></div></div>
              <span class="mono-sm" style="color:var(--ink); font-weight:600; width:38px; text-align:right;">${r.upsw}</span>
            </div>
          </td>
          <td class="num-col ${deltaCls}">${r.delta}</td>
          <td class="num-col">${r.netSales}</td>
          <td class="num-col">${r.discount}</td>
        </tr>
      `;
    }).join('');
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
      updateInviteSummary();
      syncRetailerHeader();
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
      updateBriefGrantUI();
      showToast(state.grantStatus === 'paused' ? 'Sync paused. No new POS lines will be pulled.' : 'Sync resumed.');
    });

    $('revoke-grant-btn').addEventListener('click', () => {
      state.grantStatus = 'revoked';
      updateBriefGrantUI();
      showToast('Grant revoked: OAuth token scrubbed and stored POS rows hard-deleted.');
    });

    $('restore-grant-btn').addEventListener('click', () => {
      state.grantStatus = 'active';
      updateBriefGrantUI();
      showToast('Demo grant restored.');
    });

    $('copy-brief-btn').addEventListener('click', () => {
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
  syncRetailerHeader();
  renderInitialFilterPreview();
  renderRetailerApprovedList();
  renderAlerts();
  renderVelocityTable();
  wireEvents();
})();

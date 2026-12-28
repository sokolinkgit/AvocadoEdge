(() => {
  'use strict';

  const WHATSAPP_NUMBER = '254710535303';
  const DISPLAY_PHONE = '0710 535 303';

  // Footer year
  const yearEl = document.getElementById('yearNow');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Sticky header shadow
  const header = document.getElementById('siteHeader');
  window.addEventListener('scroll', () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 24);
  });

  // Mobile nav toggle
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const open = mainNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Reveal on scroll
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  // =========================================================
  // Dry Matter Matters™ — Oil Recovery & Profitability Simulator
  // =========================================================
  const defaults = {
    dryMatter: 25,
    batchTonnes: 10,
    efficiency: 82,
    fruitPrice: 0.55,
    oilPrice: 6.50,
    procCost: 110
  };

  const els = {
    dryMatter: document.getElementById('dryMatter'),
    batchTonnes: document.getElementById('batchTonnes'),
    efficiency: document.getElementById('efficiency'),
    fruitPrice: document.getElementById('fruitPrice'),
    oilPrice: document.getElementById('oilPrice'),
    procCost: document.getElementById('procCost'),
    dryMatterVal: document.getElementById('dryMatterVal'),
    batchTonnesVal: document.getElementById('batchTonnesVal'),
    efficiencyVal: document.getElementById('efficiencyVal'),
    resOilContent: document.getElementById('resOilContent'),
    resOilLitres: document.getElementById('resOilLitres'),
    resOilKg: document.getElementById('resOilKg'),
    resRevenue: document.getElementById('resRevenue'),
    resProfit: document.getElementById('resProfit'),
    resMargin: document.getElementById('resMargin'),
    resBreakeven: document.getElementById('resBreakeven'),
    statusBadge: document.getElementById('simStatusBadge'),
    chart: document.getElementById('simChart'),
    reset: document.getElementById('simReset'),
    copyBtn: document.getElementById('btnDownloadReport')
  };

  const OIL_DENSITY = 0.916; // kg per litre
  const PULP_FRACTION = 0.72; // average edible mesocarp ratio of whole avocado

  function computeBatch(dm, tonnes, effPct, fruitUsdKg, oilUsdL, procUsdT) {
    // Indicative mesocarp oil % correlation with dry matter %
    const mesocarpOilPct = Math.max(4, 0.85 * dm - 5.6);
    const wholeFruitKg = tonnes * 1000;
    const mesocarpKg = wholeFruitKg * PULP_FRACTION;
    const theoreticalOilKg = mesocarpKg * (mesocarpOilPct / 100);
    const recoveredOilKg = theoreticalOilKg * (effPct / 100);
    const recoveredOilL = recoveredOilKg / OIL_DENSITY;
    const revenue = recoveredOilL * oilUsdL;
    const fruitCost = wholeFruitKg * fruitUsdKg;
    const totalCost = fruitCost + tonnes * procUsdT;
    const profit = revenue - totalCost;
    const margin = revenue > 0 ? (profit / revenue) * 100 : 0;

    return {
      mesocarpOilPct,
      recoveredOilKg,
      recoveredOilL,
      revenue,
      totalCost,
      profit,
      margin
    };
  }

  function findBreakEvenDM(tonnes, effPct, fruitUsdKg, oilUsdL, procUsdT) {
    for (let dm = 14; dm <= 40; dm += 0.1) {
      const r = computeBatch(dm, tonnes, effPct, fruitUsdKg, oilUsdL, procUsdT);
      if (r.profit >= 0) return dm;
    }
    return null;
  }

  function fmtUSD(val) {
    const sign = val < 0 ? '-' : '';
    return `${sign}$${Math.abs(Math.round(val)).toLocaleString('en-US')}`;
  }

  function renderChart(currentDM, tonnes, effPct, fruitUsdKg, oilUsdL, procUsdT) {
    const svg = els.chart;
    if (!svg) return;
    const W = 600, H = 210;
    const pad = { top: 20, right: 20, bottom: 32, left: 58 };
    const innerW = W - pad.left - pad.right;
    const innerH = H - pad.top - pad.bottom;

    const points = [];
    for (let dm = 18; dm <= 35; dm += 0.5) {
      const r = computeBatch(dm, tonnes, effPct, fruitUsdKg, oilUsdL, procUsdT);
      points.push({ dm, profit: r.profit });
    }

    const minP = Math.min(0, ...points.map((p) => p.profit));
    const maxP = Math.max(1000, ...points.map((p) => p.profit));
    const span = maxP - minP || 1;

    const x = (dm) => pad.left + ((dm - 18) / (35 - 18)) * innerW;
    const y = (p) => pad.top + innerH - ((p - minP) / span) * innerH;
    const zeroY = y(0);

    const linePath = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(p.dm).toFixed(1)} ${y(p.profit).toFixed(1)}`)
      .join(' ');

    const areaPath = `${linePath} L ${x(35).toFixed(1)} ${zeroY.toFixed(1)} L ${x(18).toFixed(1)} ${zeroY.toFixed(1)} Z`;

    const current = computeBatch(currentDM, tonnes, effPct, fruitUsdKg, oilUsdL, procUsdT);
    const cx = x(currentDM);
    const cy = y(current.profit);

    const xTicks = [18, 21, 24, 27, 30, 33, 35];

    svg.innerHTML = `
      <defs>
        <linearGradient id="goldArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#DFB961" stop-opacity="0.38"/>
          <stop offset="100%" stop-color="#DFB961" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      <line x1="${pad.left}" y1="${zeroY.toFixed(1)}" x2="${W - pad.right}" y2="${zeroY.toFixed(1)}" stroke="rgba(255,255,255,0.28)" stroke-dasharray="4 4"/>
      <text x="${pad.left - 8}" y="${(zeroY + 4).toFixed(1)}" text-anchor="end" fill="rgba(255,255,255,0.55)" font-size="10">$0</text>
      <text x="${pad.left - 8}" y="${(pad.top + 8).toFixed(1)}" text-anchor="end" fill="rgba(255,255,255,0.55)" font-size="10">${fmtUSD(maxP)}</text>
      <path d="${areaPath}" fill="url(#goldArea)" />
      <path d="${linePath}" fill="none" stroke="#DFB961" stroke-width="2.6" stroke-linejoin="round"/>
      ${xTicks.map((t) => `
        <text x="${x(t).toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="rgba(255,255,255,0.55)" font-size="10">${t}%</text>
      `).join('')}
      <line x1="${cx.toFixed(1)}" y1="${pad.top}" x2="${cx.toFixed(1)}" y2="${H - pad.bottom}" stroke="rgba(158,232,190,0.45)" stroke-dasharray="3 3"/>
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6" fill="#9EE8BE" stroke="#11261C" stroke-width="2.2"/>
    `;
  }

  let lastSummary = '';

  function updateSimulator() {
    if (!els.dryMatter) return;
    const dm = parseFloat(els.dryMatter.value);
    const tonnes = parseFloat(els.batchTonnes.value);
    const eff = parseFloat(els.efficiency.value);
    const fruitP = Math.max(0.05, parseFloat(els.fruitPrice.value) || 0);
    const oilP = Math.max(0.5, parseFloat(els.oilPrice.value) || 0);
    const procC = Math.max(0, parseFloat(els.procCost.value) || 0);

    els.dryMatterVal.textContent = `${dm.toFixed(1)}%`;
    els.batchTonnesVal.textContent = `${tonnes} t`;
    els.efficiencyVal.textContent = `${eff}%`;

    const res = computeBatch(dm, tonnes, eff, fruitP, oilP, procC);
    const be = findBreakEvenDM(tonnes, eff, fruitP, oilP, procC);

    els.resOilContent.textContent = `${res.mesocarpOilPct.toFixed(1)}%`;
    els.resOilLitres.textContent = `${Math.round(res.recoveredOilL).toLocaleString('en-US')} L`;
    els.resOilKg.textContent = `${Math.round(res.recoveredOilKg).toLocaleString('en-US')} kg yield`;
    els.resRevenue.textContent = fmtUSD(res.revenue);
    els.resProfit.textContent = fmtUSD(res.profit);
    els.resMargin.textContent = `${res.margin.toFixed(1)}% net margin`;
    els.resBreakeven.textContent = be ? `${be.toFixed(1)}%` : '> 40%';

    // Status badge
    els.statusBadge.className = 'sim-badge';
    if (res.profit < 0) {
      els.statusBadge.classList.add('danger');
      els.statusBadge.textContent = 'Loss-Making — Delay Harvest or Reprice';
    } else if (dm < 23) {
      els.statusBadge.classList.add('warn');
      els.statusBadge.textContent = 'Marginal Dry Matter — Monitor Closely';
    } else {
      els.statusBadge.textContent = 'Optimal Harvest & Recovery Window';
    }

    renderChart(dm, tonnes, eff, fruitP, oilP, procC);

    lastSummary = `AvocadoEdge — Dry Matter Matters™ Scenario\nDry Matter: ${dm.toFixed(1)}% | Batch: ${tonnes}t | Efficiency: ${eff}%\nFruit Cost: $${fruitP}/kg | Oil Price: $${oilP}/L | Processing: $${procC}/t\nEst. Oil Content: ${res.mesocarpOilPct.toFixed(1)}%\nRecoverable Oil: ${Math.round(res.recoveredOilL).toLocaleString()} L (${Math.round(res.recoveredOilKg).toLocaleString()} kg)\nRevenue: ${fmtUSD(res.revenue)} | Net Profit: ${fmtUSD(res.profit)} (${res.margin.toFixed(1)}% margin)\nBreak-even DM: ${be ? be.toFixed(1) + '%' : '>40%'}`;
  }

  ['dryMatter', 'batchTonnes', 'efficiency', 'fruitPrice', 'oilPrice', 'procCost'].forEach((k) => {
    if (els[k]) els[k].addEventListener('input', updateSimulator);
  });

  if (els.reset) {
    els.reset.addEventListener('click', () => {
      Object.entries(defaults).forEach(([k, v]) => {
        if (els[k]) els[k].value = v;
      });
      updateSimulator();
    });
  }

  if (els.copyBtn) {
    els.copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(lastSummary);
        const orig = els.copyBtn.textContent;
        els.copyBtn.textContent = 'Summary Copied ✓';
        setTimeout(() => { els.copyBtn.textContent = orig; }, 2200);
      } catch {
        openModal('Scenario Summary', `<pre style="white-space:pre-wrap;font-size:0.85rem;background:#F2EFE7;padding:1rem;border-radius:10px;color:#1B3B2B;">${lastSummary}</pre>`);
      }
    });
  }

  updateSimulator();

  // =========================================================
  // Articles & Technical Insights
  // =========================================================
  const articles = [
    {
      category: 'agronomy',
      label: 'Agronomy',
      readTime: '6 min read',
      title: 'Why Dry Matter Is the Single Most Reliable Predictor of Oil Yield',
      excerpt: 'Moving beyond calendar harvest dates: how structured farm-gate dry matter testing protects processor margins and aligns grower pricing.',
      body: `<p>For decades, many avocado oil facilities relied on visual maturity or harvest calendars—often resulting in premature fruit entering the line with oil content below 10%. Every single percentage point of missing dry matter translates directly into thousands of unrecovered litres across a commercial season.</p><p>By implementing standardized oven or NIR dry matter sampling prior to intake, processors can tier fruit pricing fairly, schedule ripening rooms accurately, and raise average extraction profitability without buying extra tonnage.</p>`
    },
    {
      category: 'processing',
      label: 'Processing',
      readTime: '8 min read',
      title: 'Malaxing Temperature vs. Throughput: Balancing Extra Virgin Quality',
      excerpt: 'Practical lessons from the factory floor on keeping thermal exposure low while breaking stubborn oil-water emulsions.',
      body: `<p>Malaxing is where yield and quality either align or collide. Raising temperature too aggressively can temporarily lower viscosity, yet it rapidly degrades volatile aromatics, polyphenols, and oxidative stability required for true extra virgin classification.</p><p>Esther’s field playbook focuses on matching residence time, enzyme activity, and decanter differential speed so facilities achieve strong commercial recovery at controlled cold-press temperatures.</p>`
    },
    {
      category: 'quality',
      label: 'Quality',
      readTime: '5 min read',
      title: 'Controlling Free Fatty Acids (FFA) from Orchard Crate to Storage Tank',
      excerpt: 'Micro-bruising, delayed processing, and poor tank headspace management silently erode export value. Here is the 5-point control loop.',
      body: `<p>Premium export buyers routinely reject batches based on elevated FFA and peroxide values. In most audits, root causes trace back to post-harvest bruising, warm holding queues, and oxygen exposure inside intermediate buffer tanks.</p><p>Simple SOP discipline—shaded crates, first-in-first-out ripening, rapid sanitation turnarounds, and nitrogen-blanketed storage—can preserve extra virgin specifications month after month.</p>`
    },
    {
      category: 'market',
      label: 'Market Intel',
      readTime: '7 min read',
      title: 'Global Avocado Oil Demand: Where Processors Capture Higher Margins',
      excerpt: 'Understanding bulk crude vs. refined vs. branded cold-press positioning across retail, foodservice, and cosmetics buyers.',
      body: `<p>As global health-conscious consumers shift toward high-smoke-point, monounsaturated cooking oils, demand for authentic avocado oil continues to expand across North America, Europe, and Asia-Pacific.</p><p>Processors who pair traceable sourcing with verified lab certificates and consistent sensory profiles consistently command stronger contract terms than commodity spot sellers.</p>`
    },
    {
      category: 'processing',
      label: 'Processing',
      readTime: '6 min read',
      title: 'Turning Avocado Oil By-Products into Secondary Revenue Streams',
      excerpt: 'From pomace and pits to wastewater recovery—evaluating practical valorization options for East African and global plants.',
      body: `<p>Modern agri-processing profitability does not end at the decanter oil outlet. Strategic assessment of skin, pit, and defatted pomace streams can offset energy costs or create new ancillary B2B products.</p><p>Before investing capital, Esther recommends quantifying seasonal volumes, moisture profiles, and local off-take agreements to ensure positive payback within 18 to 30 months.</p>`
    },
    {
      category: 'quality',
      label: 'Quality',
      readTime: '5 min read',
      title: 'Preparing Your Facility for HACCP & ISO 22000 Buyer Audits',
      excerpt: 'A realistic roadmap for moving from informal shift logs to audit-ready digital traceability and food safety governance.',
      body: `<p>International buyers expect documented control points, calibration records, and batch-level traceability. Building these systems progressively—starting with intake, CCP temperature monitoring, and cleaning verification—avoids costly last-minute audit scrambles.</p><p>Downloadable SOP templates inside AvocadoEdge accelerate this transition for lean plant teams.</p>`
    }
  ];

  const articlesGrid = document.getElementById('articlesGrid');
  function renderArticles(filter = 'all') {
    if (!articlesGrid) return;
    const list = filter === 'all' ? articles : articles.filter((a) => a.category === filter);
    articlesGrid.innerHTML = list.map((a, idx) => `
      <article class="article-card">
        <div class="article-meta">
          <span>${a.label}</span>
          <span>${a.readTime}</span>
        </div>
        <h3>${a.title}</h3>
        <p>${a.excerpt}</p>
        <button class="read-more" data-article="${articles.indexOf(a)}">Read executive brief →</button>
      </article>
    `).join('');

    articlesGrid.querySelectorAll('.read-more').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = articles[Number(btn.dataset.article)];
        openModal(item.title, `
          <div style="font-size:0.78rem;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;color:#C89B3C;margin-bottom:0.85rem;">${item.label} · ${item.readTime}</div>
          ${item.body}
          <div style="margin-top:1.5rem;padding-top:1rem;border-top:1px solid #E2DDD2;display:flex;gap:0.75rem;flex-wrap:wrap;">
            <a class="btn btn-primary" target="_blank" rel="noopener noreferrer" href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hello Esther, I read "' + item.title + '" on AvocadoEdge and would like to discuss it further.')}">Discuss on WhatsApp</a>
            <a class="btn btn-outline" href="tel:0710535303">Call ${DISPLAY_PHONE}</a>
          </div>
        `);
      });
    });
  }

  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderArticles(btn.dataset.filter);
    });
  });
  renderArticles('all');

  // =========================================================
  // Billing Toggle (Monthly / Annual)
  // =========================================================
  const billingSwitch = document.getElementById('billingSwitch');
  const labelMonthly = document.getElementById('labelMonthly');
  const labelAnnual = document.getElementById('labelAnnual');

  if (billingSwitch) {
    billingSwitch.addEventListener('click', () => {
      const isAnnual = billingSwitch.getAttribute('aria-pressed') === 'true';
      const nextAnnual = !isAnnual;
      billingSwitch.setAttribute('aria-pressed', String(nextAnnual));
      labelMonthly.classList.toggle('active', !nextAnnual);
      labelAnnual.classList.toggle('active', nextAnnual);
      document.querySelectorAll('.price-amount .num').forEach((el) => {
        el.textContent = nextAnnual ? el.dataset.annual : el.dataset.monthly;
      });
    });
  }

  // =========================================================
  // Modal Helper + Enrollment Buttons
  // =========================================================
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalBody = document.getElementById('modalBody');
  const modalClose = document.getElementById('modalClose');

  function openModal(title, htmlContent) {
    if (!modalBackdrop || !modalBody) return;
    modalBody.innerHTML = `<h3 id="modalTitle">${title}</h3>${htmlContent}`;
    modalBackdrop.classList.add('open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  document.querySelectorAll('[data-enroll]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.dataset.enroll;
      const waMsg = encodeURIComponent(`Hello Esther, I am interested in enrolling / licensing: ${item} via AvocadoEdge.`);
      openModal(item, `
        <p>Thank you for your interest in <strong>${item}</strong>. To confirm availability, payment options (M-Pesa, card, or bank transfer), and onboarding details, connect directly with Esther Wangari below.</p>
        <div style="display:flex;gap:0.85rem;flex-wrap:wrap;margin-top:1.25rem;">
          <a href="https://wa.me/${WHATSAPP_NUMBER}?text=${waMsg}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Continue on WhatsApp</a>
          <a href="tel:0710535303" class="btn btn-outline">Call ${DISPLAY_PHONE}</a>
        </div>
      `);
    });
  });

  // =========================================================
  // Contact Form -> WhatsApp Redirect
  // =========================================================
  const contactForm = document.getElementById('contactForm');
  const formNote = document.getElementById('formNote');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('cName').value.trim();
      const org = document.getElementById('cOrg').value.trim();
      const email = document.getElementById('cEmail').value.trim();
      const topic = document.getElementById('cTopic').value;
      const message = document.getElementById('cMessage').value.trim();

      const text = `Hello Esther Wangari,\n\nName: ${name}${org ? ` (${org})` : ''}\nEmail: ${email}\nTopic: ${topic}\n\nMessage:\n${message}`;
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
      if (formNote) {
        formNote.textContent = `Opening WhatsApp to ${DISPLAY_PHONE}...`;
      }
    });
  }
  // =========================================================
  // Hero Auto-Simulation Ticker (synced with flowing oil SVG)
  // =========================================================
  const heroDM = document.getElementById('heroLiveDM');
  const heroOil = document.getElementById('heroLiveOil');
  const heroMargin = document.getElementById('heroLiveMargin');
  const heroTag = document.getElementById('heroProfitTag');
  if (heroDM && heroOil && heroMargin && heroTag) {
    const frames = [
      { dm: '22.5%', oil: '1,140 L', margin: '+28.4% Margin', profit: '+$8,410' },
      { dm: '24.8%', oil: '1,345 L', margin: '+36.2% Margin', profit: '+$11,640' },
      { dm: '26.5%', oil: '1,490 L', margin: '+42.8% Margin', profit: '+$14,820' },
      { dm: '28.2%', oil: '1,635 L', margin: '+48.1% Margin', profit: '+$17,950' }
    ];
    let i = 0;
    setInterval(() => {
      i = (i + 1) % frames.length;
      heroDM.textContent = frames[i].dm;
      heroOil.textContent = frames[i].oil;
      heroMargin.textContent = frames[i].margin;
      heroTag.textContent = frames[i].profit;
    }, 1800);
  }
})();

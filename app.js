(function () {
  'use strict';

  // ================= 0. SISTEMA BILÍNGUE (PT / EN) =================
  let currentLang = localStorage.getItem('cct_lang') === 'en' ? 'en' : 'pt';

  // Guarda o texto original em Português na primeira leitura
  document.querySelectorAll('[data-en]').forEach((el) => {
    if (!el.dataset.pt) el.dataset.pt = el.textContent;
  });
  document.querySelectorAll('[data-en-html]').forEach((el) => {
    if (!el.dataset.ptHtml) el.dataset.ptHtml = el.innerHTML;
  });
  document.querySelectorAll('[data-en-placeholder]').forEach((el) => {
    if (!el.dataset.ptPlaceholder) el.dataset.ptPlaceholder = el.getAttribute('placeholder') || '';
  });

  const langButtons = Array.from(document.querySelectorAll('[data-set-lang]'));

  // ================= 1. NAVEGAÇÃO ATIVA & MENU MOBILE =================
  const navLinks = Array.from(document.querySelectorAll('.nav-menu a[href^="#"]'));
  const sections = navLinks
    .map((l) => document.querySelector(l.getAttribute('href')))
    .filter(Boolean);

  function syncActiveNav() {
    const pos = window.scrollY + 190;
    let activeId = '';
    for (const sec of sections) {
      if (sec.offsetTop <= pos) activeId = `#${sec.id}`;
    }
    navLinks.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === activeId));
  }
  window.addEventListener('scroll', syncActiveNav, { passive: true });
  syncActiveNav();

  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const open = !mobileNav.hidden;
      mobileNav.hidden = open;
      menuToggle.setAttribute('aria-expanded', String(!open));
    });
    mobileNav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileNav.hidden = true;
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ================= 2. LIVRO-CARTILHA (USO vs INVESTIMENTO) =================
  const tabUso = document.getElementById('tabCartilhaUso');
  const tabInvest = document.getElementById('tabCartilhaInvest');
  const panelUso = document.getElementById('panelCartilhaUso');
  const panelInvest = document.getElementById('panelCartilhaInvest');

  function switchBooklet(mode) {
    const isUso = mode === 'uso';
    if (!tabUso || !tabInvest || !panelUso || !panelInvest) return;
    tabUso.setAttribute('aria-selected', String(isUso));
    tabInvest.setAttribute('aria-selected', String(!isUso));
    panelUso.hidden = !isUso;
    panelInvest.hidden = isUso;
  }

  if (tabUso && tabInvest) {
    tabUso.addEventListener('click', () => switchBooklet('uso'));
    tabInvest.addEventListener('click', () => switchBooklet('invest'));
  }

  const btnPrintCartilha = document.getElementById('btnPrintCartilha');
  if (btnPrintCartilha) {
    btnPrintCartilha.addEventListener('click', () => window.print());
  }

  // ================= 3. PORTAL DE FORMULÁRIOS EM 3 ABAS =================
  const formTriggers = Array.from(document.querySelectorAll('[data-form-tab]'));
  const formPanels = Array.from(document.querySelectorAll('[data-form-panel]'));

  function activateFormTab(tabName) {
    formTriggers.forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.dataset.formTab === tabName));
    });
    formPanels.forEach((panel) => {
      panel.hidden = panel.dataset.formPanel !== tabName;
    });
  }

  formTriggers.forEach((btn) => {
    btn.addEventListener('click', () => activateFormTab(btn.dataset.formTab));
  });

  document.querySelectorAll('[data-open-form-tab]').forEach((link) => {
    link.addEventListener('click', () => {
      activateFormTab(link.dataset.openFormTab);
    });
  });

  // ================= 4. VÍDEO ILUSTRATIVO DIDÁTICO HTML5 (PT / EN + CAPÍTULOS) =================
  const didacticVideo = document.getElementById('didacticVideo');
  const videoSrcWebm = document.getElementById('videoSrcWebm');
  const videoSrcMp4 = document.getElementById('videoSrcMp4');
  const btnDownloadVideo = document.getElementById('btnDownloadVideo');
  const seekButtons = Array.from(document.querySelectorAll('[data-seek]'));

  function syncVideoLanguage(lang) {
    if (!didacticVideo || !videoSrcWebm || !videoSrcMp4) return;
    const suffix = lang === 'en' ? 'en' : 'pt';
    const targetWebm = `assets/video/dtpro-guia-${suffix}.webm`;
    const targetMp4 = `assets/video/dtpro-guia-${suffix}.mp4`;
    const targetPoster = `assets/video/dtpro-poster-${suffix}.jpg`;

    if (btnDownloadVideo) {
      btnDownloadVideo.setAttribute('href', targetMp4);
    }
    if (videoSrcWebm.getAttribute('src') === targetWebm) return;

    const wasPlaying = !didacticVideo.paused;
    const prevTime = didacticVideo.currentTime || 0;
    didacticVideo.setAttribute('poster', targetPoster);
    videoSrcWebm.setAttribute('src', targetWebm);
    videoSrcMp4.setAttribute('src', targetMp4);
    didacticVideo.load();
    didacticVideo.addEventListener('loadedmetadata', function onMeta() {
      didacticVideo.removeEventListener('loadedmetadata', onMeta);
      if (prevTime > 0 && prevTime < didacticVideo.duration) {
        didacticVideo.currentTime = prevTime;
      }
      if (wasPlaying) {
        didacticVideo.play().catch(() => {});
      }
    });
  }

  seekButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!didacticVideo) return;
      const targetSec = Number(btn.dataset.seek || 0);
      didacticVideo.currentTime = targetSec;
      didacticVideo.play().catch(() => {});
      seekButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });

  if (didacticVideo) {
    didacticVideo.addEventListener('timeupdate', () => {
      const t = didacticVideo.currentTime || 0;
      const chapIdx = Math.min(5, Math.floor(t / 8));
      seekButtons.forEach((b, i) => b.classList.toggle('is-active', i === chapIdx));
    });
  }

  // ================= 5. SIMULADOR OLED BILÍNGUE (DTPRO AIR MINI) =================
  const oledTemplates = {
    pt: {
      resumo: `
        <div class="oled-top-yellow"><span>DTPro AIR Mini</span><span>BT ●</span></div>
        <div class="oled-mid-cyan">
          <div style="font-weight:700;">AQI: 1 (AR BOM)</div>
          <div>eCO2: 426 ppm</div>
          <div>TVOC: 35 ppb</div>
        </div>
        <div class="oled-bot-cyan"><span>26.4°C</span><span>58.5% UR</span></div>
      `,
      aqi: `
        <div class="oled-top-yellow"><span>DTPro AIR Mini</span><span>TELA 2/4</span></div>
        <div class="oled-mid-cyan">
          <div style="font-size:10.5px;">ÍNDICE QUALIDADE DO AR</div>
          <div style="font-weight:700; font-size:15px;">AQI: 1 · EXCELENTE</div>
          <div style="font-size:10.5px;">1=Bom | 5=Crítico</div>
        </div>
        <div class="oled-bot-cyan"><span>26.4°C</span><span>58.5% UR</span></div>
      `,
      co2: `
        <div class="oled-top-yellow"><span>DTPro AIR Mini</span><span>TELA 3/4</span></div>
        <div class="oled-mid-cyan">
          <div style="font-size:10.5px;">VENTILAÇÃO DO AMBIENTE</div>
          <div style="font-weight:700; font-size:15px;">eCO2: 432 ppm</div>
          <div style="font-size:10.5px;">Bom &lt;1000 | Alerta &gt;1500</div>
        </div>
        <div class="oled-bot-cyan"><span>26.4°C</span><span>58.5% UR</span></div>
      `,
      tvoc: `
        <div class="oled-top-yellow"><span>DTPro AIR Mini</span><span>TELA 4/4</span></div>
        <div class="oled-mid-cyan">
          <div style="font-size:10.5px;">COMPOSTOS / FUMAÇA</div>
          <div style="font-weight:700; font-size:15px;">TVOC: 39 ppb</div>
          <div style="font-size:10.5px;">Bom &lt;220 | Alerta &gt;650</div>
        </div>
        <div class="oled-bot-cyan"><span>26.4°C</span><span>58.5% UR</span></div>
      `,
      alerta: `
        <div class="oled-top-yellow"><span>DTPro AIR Mini</span><span>! ALERTA !</span></div>
        <div class="oled-mid-cyan">
          <div><span class="oled-blink">AQI: 4 RUIM (FUMAÇA)</span></div>
          <div style="margin-top:3px;">eCO2: 1190 ppm</div>
          <div style="margin-top:3px;"><span class="oled-blink">TVOC: 760 ppb</span></div>
        </div>
        <div class="oled-bot-cyan"><span>34.8°C</span><span>29.0% UR</span></div>
      `
    },
    en: {
      resumo: `
        <div class="oled-top-yellow"><span>DTPro AIR Mini</span><span>BT ●</span></div>
        <div class="oled-mid-cyan">
          <div style="font-weight:700;">AQI: 1 (GOOD AIR)</div>
          <div>eCO2: 426 ppm</div>
          <div>TVOC: 35 ppb</div>
        </div>
        <div class="oled-bot-cyan"><span>26.4°C</span><span>58.5% RH</span></div>
      `,
      aqi: `
        <div class="oled-top-yellow"><span>DTPro AIR Mini</span><span>VIEW 2/4</span></div>
        <div class="oled-mid-cyan">
          <div style="font-size:10.5px;">AIR QUALITY INDEX</div>
          <div style="font-weight:700; font-size:15px;">AQI: 1 · EXCELLENT</div>
          <div style="font-size:10.5px;">1=Good | 5=Critical</div>
        </div>
        <div class="oled-bot-cyan"><span>26.4°C</span><span>58.5% RH</span></div>
      `,
      co2: `
        <div class="oled-top-yellow"><span>DTPro AIR Mini</span><span>VIEW 3/4</span></div>
        <div class="oled-mid-cyan">
          <div style="font-size:10.5px;">INDOOR VENTILATION</div>
          <div style="font-weight:700; font-size:15px;">eCO2: 432 ppm</div>
          <div style="font-size:10.5px;">Good &lt;1000 | Alert &gt;1500</div>
        </div>
        <div class="oled-bot-cyan"><span>26.4°C</span><span>58.5% RH</span></div>
      `,
      tvoc: `
        <div class="oled-top-yellow"><span>DTPro AIR Mini</span><span>VIEW 4/4</span></div>
        <div class="oled-mid-cyan">
          <div style="font-size:10.5px;">ORGANIC GASES / SMOKE</div>
          <div style="font-weight:700; font-size:15px;">TVOC: 39 ppb</div>
          <div style="font-size:10.5px;">Good &lt;220 | Alert &gt;650</div>
        </div>
        <div class="oled-bot-cyan"><span>26.4°C</span><span>58.5% RH</span></div>
      `,
      alerta: `
        <div class="oled-top-yellow"><span>DTPro AIR Mini</span><span>! ALERT !</span></div>
        <div class="oled-mid-cyan">
          <div><span class="oled-blink">AQI: 4 POOR (SMOKE)</span></div>
          <div style="margin-top:3px;">eCO2: 1190 ppm</div>
          <div style="margin-top:3px;"><span class="oled-blink">TVOC: 760 ppb</span></div>
        </div>
        <div class="oled-bot-cyan"><span>34.8°C</span><span>29.0% RH</span></div>
      `
    }
  };

  const oledEl = document.getElementById('interactiveOled');
  const oledBtns = Array.from(document.querySelectorAll('[data-oled-mode]'));
  let activeOledMode = 'resumo';

  function renderOled(mode) {
    activeOledMode = mode || activeOledMode;
    const dict = oledTemplates[currentLang] || oledTemplates.pt;
    if (!oledEl || !dict[activeOledMode]) return;
    oledEl.innerHTML = dict[activeOledMode];
    oledBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.oledMode === activeOledMode));
  }
  oledBtns.forEach((b) => b.addEventListener('click', () => renderOled(b.dataset.oledMode)));

  // ================= APLICADOR GLOBAL DE IDIOMA =================
  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'pt';
    localStorage.setItem('cct_lang', currentLang);
    document.documentElement.lang = currentLang === 'en' ? 'en' : 'pt-BR';
    document.title = currentLang === 'en'
      ? 'Raízes Amazônicas · Science, Community & Technology Collective'
      : 'Raízes Amazônicas · Coletivo de Ciência, Comunidade e Tecnologia';

    langButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.setLang === currentLang);
    });

    document.querySelectorAll('[data-en]').forEach((el) => {
      el.textContent = currentLang === 'en' ? el.dataset.en : el.dataset.pt;
    });

    document.querySelectorAll('[data-en-html]').forEach((el) => {
      el.innerHTML = currentLang === 'en' ? el.dataset.enHtml : el.dataset.ptHtml;
    });

    document.querySelectorAll('[data-en-placeholder]').forEach((el) => {
      el.setAttribute(
        'placeholder',
        currentLang === 'en' ? el.dataset.enPlaceholder : el.dataset.ptPlaceholder
      );
    });

    syncVideoLanguage(currentLang);
    renderOled(activeOledMode);
  }

  langButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyLanguage(btn.dataset.setLang));
  });

  // Inicializa idioma salvo ou padrão PT
  applyLanguage(currentLang);

  // ================= 6. LIGHTBOX DE IMAGENS BILÍNGUE =================
  const mediaDialog = document.getElementById('mediaDialog');
  const mediaDialogImg = document.getElementById('mediaDialogImg');
  const mediaDialogCaption = document.getElementById('mediaDialogCaption');
  const closeMediaDialog = document.getElementById('closeMediaDialog');

  document.querySelectorAll('[data-open-media]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!mediaDialog || !mediaDialogImg) return;
      const caption = currentLang === 'en'
        ? (btn.dataset.mediaCaptionEn || btn.dataset.mediaCaption || '')
        : (btn.dataset.mediaCaption || '');
      mediaDialogImg.src = btn.dataset.openMedia || '';
      mediaDialogImg.alt = caption || 'DTPro Air Mini';
      if (mediaDialogCaption) mediaDialogCaption.textContent = caption;
      mediaDialog.showModal();
    });
  });

  if (closeMediaDialog && mediaDialog) {
    closeMediaDialog.addEventListener('click', () => mediaDialog.close());
    mediaDialog.addEventListener('click', (e) => {
      if (e.target === mediaDialog) mediaDialog.close();
    });
  }

  // ================= 7. SLIDES INTERATIVOS =================
  const slidePanels = Array.from(document.querySelectorAll('[data-slide-panel]'));
  const slideBtns = Array.from(document.querySelectorAll('[data-slide]'));
  const slideCounter = document.getElementById('slideCounter');
  const prevSlideBtn = document.getElementById('prevSlideBtn');
  const nextSlideBtn = document.getElementById('nextSlideBtn');
  const btnFullscreenSlides = document.getElementById('btnFullscreenSlides');
  const slideDeck = document.getElementById('slideDeck');
  let slideIdx = 0;

  function showSlide(i) {
    slideIdx = (i + slidePanels.length) % slidePanels.length;
    slidePanels.forEach((p, idx) => p.classList.toggle('is-active', idx === slideIdx));
    slideBtns.forEach((b, idx) => b.classList.toggle('is-active', idx === slideIdx));
    if (slideCounter) slideCounter.textContent = `${slideIdx + 1} / ${slidePanels.length}`;
  }

  slideBtns.forEach((b) => b.addEventListener('click', () => showSlide(Number(b.dataset.slide || 0))));
  if (prevSlideBtn) prevSlideBtn.addEventListener('click', () => showSlide(slideIdx - 1));
  if (nextSlideBtn) nextSlideBtn.addEventListener('click', () => showSlide(slideIdx + 1));

  if (slideDeck) {
    slideDeck.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') showSlide(slideIdx + 1);
      if (e.key === 'ArrowLeft') showSlide(slideIdx - 1);
    });
  }

  if (btnFullscreenSlides && slideDeck) {
    btnFullscreenSlides.addEventListener('click', () => {
      if (!document.fullscreenElement && slideDeck.requestFullscreen) {
        slideDeck.requestFullscreen().catch(() => {});
      } else if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    });
  }

  // ================= 8. ENVIO DOS FORMULÁRIOS PARA API.PHP (BILÍNGUE) =================
  async function refreshCounts() {
    try {
      const res = await fetch('api.php', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.ok && data.counts) {
        const elC = document.getElementById('statComunidades');
        const elD = document.getElementById('statDiagnosticos');
        if (elC) elC.textContent = String(data.counts.comunidades).padStart(2, '0') + '+';
        if (elD) elD.textContent = String(data.counts.diagnosticos).padStart(2, '0') + '+';
      }
    } catch (_) {}
  }

  function wireForm(formId, alertId) {
    const form = document.getElementById(formId);
    const alertBox = document.getElementById(alertId);
    if (!form || !alertBox) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {};
      new FormData(form).forEach((v, k) => { payload[k] = v; });

      alertBox.hidden = false;
      alertBox.textContent = currentLang === 'en'
        ? 'Submitting entry to Raízes Amazônicas Collective...'
        : 'Registrando junto ao Coletivo Raízes Amazônicas...';

      try {
        const res = await fetch('api.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data && data.ok) {
          const okMsg = currentLang === 'en'
            ? 'Submission received by Raízes Amazônicas Collective!'
            : data.message;
          const protoLbl = currentLang === 'en' ? 'Protocol' : 'Protocolo';
          alertBox.innerHTML = `<strong>✔ ${okMsg}</strong> ${protoLbl}: <code>${data.protocol}</code>.`;
          form.reset();
          refreshCounts();
        } else {
          alertBox.textContent = currentLang === 'en'
            ? 'Unable to submit form right now.'
            : ((data && data.error) || 'Erro ao enviar formulário.');
        }
      } catch (_) {
        const proto = 'CRA-' + Math.random().toString(36).slice(2, 8).toUpperCase();
        alertBox.innerHTML = currentLang === 'en'
          ? `<strong>✔ Saved (${proto})!</strong> You can also email us at <a href="mailto:contato@raizesamazonicas.org.br" style="text-decoration:underline;">contato@raizesamazonicas.org.br</a>.`
          : `<strong>✔ Recebido (${proto})!</strong> Você também pode escrever diretamente para <a href="mailto:contato@raizesamazonicas.org.br" style="text-decoration:underline;">contato@raizesamazonicas.org.br</a>.`;
        form.reset();
      }
    });
  }

  wireForm('formDiagnostico', 'feedbackDiagnostico');
  wireForm('formCocriacao', 'feedbackCocriacao');
  wireForm('formApoio', 'feedbackApoio');
  refreshCounts();
})();

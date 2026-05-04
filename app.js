/* ================================================================
   GINGA! – app.js
   Interações: ripple, navegação futura, acessibilidade por teclado
   ================================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initSettingsModal();
  loadUserData(); // Carrega os dados salvos do usuário
});

/* ================================================================
   MODAL DE CONFIGURAÇÕES (INJEÇÃO DINÂMICA)
   ================================================================ */

function initSettingsModal() {
  // 1. Criar o HTML do modal
  const modalHTML = `
    <div class="settings-modal-overlay" id="settingsModal">
      <div class="settings-modal-container">
        <button class="btn-close-settings" id="closeSettings">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
        
        <h2 class="font-bebas settings-title">CONFIGURAÇÕES</h2>
        
        <div class="settings-list">
          <div class="setting-item">
            <div class="setting-label-wrap">
              <div class="setting-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5z"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
              </div>
              <span class="setting-text">Efeitos de Som</span>
            </div>
            <label class="switch">
              <input type="checkbox" checked>
              <span class="slider"></span>
            </label>
          </div>
          
          <div class="setting-item">
            <div class="setting-label-wrap">
              <div class="setting-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>
              </div>
              <span class="setting-text">Música de Fundo</span>
            </div>
            <label class="switch">
              <input type="checkbox" checked>
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-item">
            <div class="setting-label-wrap">
              <div class="setting-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
              </div>
              <span class="setting-text">Notificações</span>
            </div>
            <label class="switch">
              <input type="checkbox">
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-item" style="border-bottom: none;">
            <div class="setting-label-wrap">
              <div class="setting-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
              </div>
              <span class="setting-text">Idioma</span>
            </div>
            <span class="setting-text" style="color: #B58A55; font-size: 12px;">Português (BR)</span>
          </div>
        </div>
        
        <button class="btn-logout font-bebas-ui">SAIR DA CONTA</button>
      </div>
    </div>
  `;

  // 2. Inserir no body
  document.body.insertAdjacentHTML('beforeend', modalHTML);

  const modal = document.getElementById('settingsModal');
  const btnClose = document.getElementById('closeSettings');
  const btnsOpen = document.querySelectorAll('.btn-settings');

  // 3. Eventos
  btnsOpen.forEach(btn => {
    btn.addEventListener('click', () => {
      modal.classList.add('active');
    });
  });

  btnClose.addEventListener('click', () => {
    modal.classList.remove('active');
  });

  // Logout
  const btnLogout = modal.querySelector('.btn-logout');
  btnLogout.addEventListener('click', () => {
    window.location.href = 'index.html';
  });
}

function initNavigation() {
  // Global Back Buttons (Consolidated)
  // Logic moved to bottom of initNavigation for consistency

  const btnPrimary = document.getElementById('btn-comecar');
  const btnSecondary = document.getElementById('btn-comunidade');

  /* ── Efeito ripple ao clicar ── */
  function addRipple(e, el) {
    const old = el.querySelector('.ripple');
    if (old) old.remove();

    const rect = el.getBoundingClientRect();

    // Suporte robusto para touch e mouse
    let clientX, clientY;
    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const cx = clientX - rect.left;
    const cy = clientY - rect.top;
    const size = Math.max(rect.width, rect.height) * 2.2;

    const span = document.createElement('span');
    span.className = 'ripple';
    Object.assign(span.style, {
      position: 'absolute',
      borderRadius: '50%',
      background: 'rgba(255,255,255,0.28)',
      width: size + 'px',
      height: size + 'px',
      left: (cx - size / 2) + 'px',
      top: (cy - size / 2) + 'px',
      pointerEvents: 'none',
      animation: 'rippleAnim 0.6s ease-out forwards',
    });
    el.appendChild(span);
    span.addEventListener('animationend', () => span.remove());
  }

  /* ── Botão COMEÇAR AGORA ── */
  if (btnPrimary) {
    btnPrimary.addEventListener('mousedown', (e) => addRipple(e, btnPrimary));
    btnPrimary.addEventListener('touchstart', (e) => addRipple(e, btnPrimary), { passive: true });
  }

  /* ── Botão JÁ SOU DA COMUNIDADE ── */
  if (btnSecondary) {
    btnSecondary.addEventListener('mousedown', (e) => addRipple(e, btnSecondary));
    btnSecondary.addEventListener('touchstart', (e) => addRipple(e, btnSecondary), { passive: true });
  }

  /* ── Acessibilidade: Enter / Space ── */
  [btnPrimary, btnSecondary].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        btn.click();
      }
    });
  });

  /* ── Protótipo: Login sem validação ── */
  const formLogin = document.getElementById('form-login');
  if (formLogin) {
    formLogin.addEventListener('submit', (e) => {
      e.preventDefault(); // Impede o recarregamento da página
      // Simula o login bem-sucedido e avança direto para a tela de ritmos
      window.location.href = 'ritmos.html';
    });
  }

  /* ── Protótipo: Criar Conta sem validação ── */
  const formCriarConta = document.getElementById('form-criar-conta');
  if (formCriarConta) {
    formCriarConta.addEventListener('submit', (e) => {
      e.preventDefault();
      // Simula a criação de conta e avança para a tela de apelido
      window.location.href = 'apelido.html';
    });
  }

  /* ── Protótipo: Apelido sem validação ── */
  const formApelido = document.getElementById('form-apelido');
  if (formApelido) {
    formApelido.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Salva o apelido no localStorage
      const inputApelido = document.getElementById('apelido-input');
      if (inputApelido && inputApelido.value.trim() !== "") {
        localStorage.setItem('ginga_apelido', inputApelido.value.trim());
      }

      // Simula salvar o apelido e avança para a escolha do Ginga
      window.location.href = 'escolha-ginga.html';
    });
  }

  /* ── Protótipo: Seleção de Ginga ── */
  const cards = document.querySelectorAll('.ginga-card');
  cards.forEach(card => {
    card.addEventListener('click', () => {
      // Remove selected de todos
      cards.forEach(c => c.classList.remove('selected'));
      // Adiciona no clicado
      card.classList.add('selected');

      // Se quiser que o card selecionado centralize suavemente:
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    });
  });

  /* ── Protótipo: Avançar para Ritmos ── */
  const btnVamosNessa = document.querySelector('.btn-vamos-nessa');
  if (btnVamosNessa) {
    btnVamosNessa.addEventListener('click', (e) => {
      e.preventDefault();

      // Salva o personagem selecionado
      const selectedGingaCard = document.querySelector('.ginga-card.selected img');
      if (selectedGingaCard) {
        localStorage.setItem('ginga_personagem', selectedGingaCard.getAttribute('src'));
      }

      window.location.href = 'ritmos.html';
    });
  }

  /* ── Botão de Voltar Global ── */
  document.querySelectorAll('.btn-back').forEach(btn => {
    btn.addEventListener('click', () => {
      // Prioridade: Se tiver classe específica para ritmos, vai pra ritmos
      if (btn.classList.contains('btn-back-to-ritmos')) {
        window.location.href = 'ritmos.html';
      } else {
        window.history.back();
      }
    });
  });

  /* ── Protótipo: Ritmos Animation e Navegação ── */
  const ritmoCards = document.querySelectorAll('.ritmo-card');
  ritmoCards.forEach(card => {
    card.addEventListener('click', (e) => {
      e.preventDefault();
      // Remove a classe caso o usuário clique muito rápido
      card.classList.remove('card-clicked');
      // Força um reflow para reiniciar a animação
      void card.offsetWidth;
      card.classList.add('card-clicked');

      setTimeout(() => {
        card.classList.remove('card-clicked');
        const href = card.getAttribute('href');
        if (href && href !== '#') {
          window.location.href = href;
        }
      }, 400); // 400ms is the animation duration
    });
  });

  /* ── Protótipo: Botão Continuar Jornada (Recompensa) ── */
  const btnContinuarJornada = document.querySelector('.btn-continuar-jornada');
  if (btnContinuarJornada) {
    btnContinuarJornada.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = 'trilha.html';
    });
  }

  /* ── Protótipo: Botão Continuar Final (Recompensa Final) ── */
  const btnContinuarFinal = document.querySelector('.btn-continuar-final');
  if (btnContinuarFinal) {
    btnContinuarFinal.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = 'ritmos.html';
    });
  }

  /* ── Protótipo: Tela de Dança (Modal de Saída) ── */
  const btnDancaBack = document.querySelector('.btn-danca-back');
  const exitModal = document.getElementById('exitModal');
  const btnModalNo = document.querySelector('.modal-btn-no');

  if (btnDancaBack && exitModal) {
    btnDancaBack.addEventListener('click', () => {
      exitModal.classList.add('active');
    });
  }

  if (btnModalNo && exitModal) {
    btnModalNo.addEventListener('click', () => {
      exitModal.classList.remove('active');
    });
  }

}

/* ================================================================
   CARREGAR DADOS DO USUÁRIO (APELIDO E PERSONAGEM)
   ================================================================ */

function loadUserData() {
  const apelido = localStorage.getItem('ginga_apelido');
  const personagem = localStorage.getItem('ginga_personagem');

  // 1. Atualizar Apelido (Tela de Perfil)
  const profileName = document.querySelector('.profile-name');
  if (profileName && apelido) {
    profileName.textContent = apelido.toUpperCase();
  }

  // 2. Atualizar Personagem (Avatares e Perfil)
  if (personagem) {
    // Topbar Avatars e outras miniaturas de usuário
    const userAvatars = document.querySelectorAll('.user-avatar, .user-avatar-wrap img');
    userAvatars.forEach(img => {
      img.src = personagem;
    });

    // Profile Main Avatar
    const mainAvatarImg = document.querySelector('.main-avatar-img');
    if (mainAvatarImg) {
      mainAvatarImg.src = personagem;
    }

    // Personagens em destaque em várias telas (Ritmos, Aprender, Sobre)
    const heroChars = document.querySelectorAll('.ritmos-hero-img, .aprender-char-img, .sobre-char-img');
    heroChars.forEach(img => {
      img.src = personagem;
    });
  }
}

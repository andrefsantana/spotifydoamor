// CONFIGURAÇÃO GLOBAL
window.globalStartDate = new Date(2025, 7, 9, 0, 0, 0);
window.lastScrollPosition = 0;

// Carregar dados do JSON via proxy PHP
fetch('get_data.php?v=' + new Date().getTime())
  .then(response => response.json())
  .then(data => {
    // Atualizar Textos
    if (data.music_title) {
      const el = document.getElementById('musicTitle');
      if (el) el.innerText = data.music_title;
    }
    if (data.music_artist) {
      const el = document.getElementById('musicArtist');
      if (el) el.innerText = data.music_artist;
    }

    const coupleNames = `${data.couple_he} e ${data.couple_she}`;
    const coupleNamesStyled = `${data.couple_he} <span style="color: #969696;">&</span> ${data.couple_she}`;

    if (data.couple_he && data.couple_she) {
      if (document.getElementById('coupleNames1')) document.getElementById('coupleNames1').innerHTML = coupleNames + ' ❤️';
      if (document.getElementById('coupleNames2')) document.getElementById('coupleNames2').innerText = coupleNames;
      if (document.getElementById('coupleNames3')) document.getElementById('coupleNames3').innerText = coupleNames;
      if (document.getElementById('coupleNames4')) document.getElementById('coupleNames4').innerText = coupleNames;
      if (document.getElementById('coupleNamesStyled')) document.getElementById('coupleNamesStyled').innerHTML = coupleNamesStyled;
    }

    if (data.romantic_phrase) {
      const romPhraseEl = document.getElementById('romanticPhrase');
      if (romPhraseEl) romPhraseEl.innerText = data.romantic_phrase;
    }

    // Função auxiliar para mudar muito levemente a cor hexadecimal para enganar a barra do Android Chrome PWA
    function offsetColor(hex) {
      hex = hex.replace('#', '');
      if (hex.length === 3) {
        hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
      }
      if (hex.length !== 6) return '#' + hex;

      let r = parseInt(hex.substring(0, 2), 16);
      let g = parseInt(hex.substring(2, 4), 16);
      let b = parseInt(hex.substring(4, 6), 16);

      b = (b < 255) ? b + 1 : b - 1;

      return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }

    // Cores
    if (data.bgcolor) {
      document.documentElement.style.setProperty('--bgcolor', data.bgcolor);
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      if (themeMeta) {
        themeMeta.setAttribute('content', offsetColor(data.bgcolor));
      }
    }
    if (data.bgcolor2) {
      document.documentElement.style.setProperty('--bgcolor2', data.bgcolor2);
    }

    // Listener de scroll para mudar a cor da barra de status dinamicamente
    window.addEventListener('scroll', () => {
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      if (!themeMeta || document.body.classList.contains('stories-active') || document.body.classList.contains('popup-ativo')) return;

      // Se passou de 40% da altura da tela no scroll, muda para a cor secundária, senão volta para a principal
      const scrollY = window.scrollY || window.pageYOffset;
      const triggerHeight = window.innerHeight * 0.4;

      if (scrollY > triggerHeight && data.bgcolor2) {
        themeMeta.setAttribute('content', offsetColor(data.bgcolor2));
      } else if (data.bgcolor) {
        themeMeta.setAttribute('content', offsetColor(data.bgcolor));
      }
    });

    if (data.start_date) {
      // data.start_date vem como YYYY-MM-DD
      // Precisamos ajustar o fuso horário ou criar a data corretamente
      const parts = data.start_date.split('-');
      // Nota: O mês é baseado em 0 no construtor Date
      window.globalStartDate = new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0);

      const year = window.globalStartDate.getFullYear();
      const day = window.globalStartDate.getDate();
      const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
        "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
      ];
      const month = monthNames[window.globalStartDate.getMonth()];

      if (document.getElementById('sinceYear')) document.getElementById('sinceYear').innerText = year;
      if (document.getElementById('sinceYearPopup')) document.getElementById('sinceYearPopup').innerText = year;

      if (document.getElementById('specialDateText')) document.getElementById('specialDateText').innerText = `${day < 10 ? '0' + day : day} de ${month}`;
      if (document.getElementById('skyDate')) document.getElementById('skyDate').innerText = `${day < 10 ? '0' + day : day} DE ${month.toUpperCase()} DE ${year}`;
    }

    if (data.special_message) {
      if (document.getElementById('sourceMessage')) document.getElementById('sourceMessage').innerText = data.special_message;
      if (document.getElementById('fullMessage')) document.getElementById('fullMessage').innerText = data.special_message;
    }

    if (data.music_file) {
      if (typeof audio !== 'undefined') {
        audio.src = data.music_file;
        // Se não estiver tocando, carrega. Se estiver, talvez não devêssemos interromper?
        // Como é no carregamento (load), ok.
        audio.load();
      }
    }

    if (data.album_image) {
      const albumImg = document.getElementById('albumImage');
      if (albumImg) albumImg.src = data.album_image;

      const albumImgFinal = document.getElementById('albumImageFinal');
      if (albumImgFinal) albumImgFinal.src = data.album_image;
    }

    if (data.about_bg) {
      const aboutSection = document.getElementById('aboutUsSection');
      if (aboutSection) {
        aboutSection.style.backgroundImage = `url('${data.about_bg}')`;
      }
    }

    // Opções da roleta
    if (data.spin_options && Array.isArray(data.spin_options) && data.spin_options.length > 0) {
      options = data.spin_options;
      const containerSpin = document.querySelector('.container-spin');
      if (containerSpin) {
        containerSpin.innerHTML = '';
        // As classes CSS para 6 itens são .one, .two... .six
        const classes = ['one', 'two', 'three', 'four', 'five', 'six'];
        options.forEach((opt, index) => {
          if (index < 6) {
            const div = document.createElement('div');
            div.className = classes[index];
            div.innerText = opt;
            containerSpin.appendChild(div);
          }
        });
      }
    }

    // Dados do Álbum
    if (data.album_data) {
      if (data.album_data.title) {
        const albumTitle = document.querySelector('.album-header h2');
        if (albumTitle) albumTitle.innerText = data.album_data.title;
      }
      if (data.album_data.description) {
        const albumDesc = document.querySelector('.album-header p');
        if (albumDesc) albumDesc.innerText = data.album_data.description;
      }

      // Renderiza o Carrossel
      if (data.album_data.images && Array.isArray(data.album_data.images) && data.album_data.images.length > 0) {
        const albumContainer = document.querySelector('.album-container');
        if (albumContainer) {
          // Mantém os botões
          const btnPrev = albumContainer.querySelector('.btn-prev');
          const btnNext = albumContainer.querySelector('.btn-next');

          // Limpa itens existentes mas salva os botões se eles existirem, ou os adiciona novamente
          albumContainer.innerHTML = '';

          data.album_data.images.forEach((imgObj, index) => {
            const div = document.createElement('div');
            div.className = 'album-item' + (index === 0 ? ' active' : '');
            div.setAttribute('data-index', index);

            // Lida com o formato de string antigo ou o novo formato de objeto
            const src = typeof imgObj === 'string' ? imgObj : imgObj.src;
            const title = typeof imgObj === 'object' ? (imgObj.title || '') : '';
            const desc = typeof imgObj === 'object' ? (imgObj.description || '') : '';

            div.setAttribute('data-title', title);
            div.setAttribute('data-desc', desc);

            const img = document.createElement('img');
            img.src = src;
            img.alt = title || ('Foto ' + (index + 1));

            div.appendChild(img);
            albumContainer.appendChild(div);
          });

          if (btnPrev) albumContainer.appendChild(btnPrev);
          if (btnNext) albumContainer.appendChild(btnNext);

          // Reinicia a lógica do carrossel se necessário (pode depender de seletores simples)
          initCarousel();
        }
      }
    }

    // Vista do Céu / Mapa Estelar
    if (data.sky_image) {
      const skyCircle = document.querySelector('.sky-circle');
      if (skyCircle) skyCircle.style.backgroundImage = `url('${data.sky_image}')`;
    }
    if (data.sky_quote) {
      const skyQuote = document.querySelector('.sky-quote');
      if (skyQuote) skyQuote.innerText = `"${data.sky_quote}"`;
    }

    // Formatando sky_date:
    let formattedSkyDate = "09 DE AGOSTO DE 2025";
    if (data.sky_date) {
      const parts = data.sky_date.split('-');
      if (parts.length === 3) {
        // Date espera ano, mês (base 0), dia
        const d = new Date(parts[0], parts[1] - 1, parts[2]);
        const day = d.getDate();
        const year = d.getFullYear();
        const monthNames = ["JANEIRO", "FEVEREIRO", "MARÇO", "ABRIL", "MAIO", "JUNHO", "JULHO", "AGOSTO", "SETEMBRO", "OUTUBRO", "NOVEMBRO", "DEZEMBRO"];
        const month = monthNames[d.getMonth()];
        formattedSkyDate = `${day < 10 ? '0' + day : day} DE ${month} DE ${year}`;
      }
    }

    const skyInfo = document.querySelector('.sky-info');
    if (skyInfo && data.sky_location) {
      skyInfo.innerHTML = `
        ${data.sky_location.toUpperCase()}<br>
        <span id="skyDate">${formattedSkyDate}</span> - ${data.sky_time || '00:00'}<br>
        ${data.sky_latitude || ''} ${data.sky_longitude || ''}
      `;
    }

    // A lógica para Estações e Lua será chamada após o carregamento dos dados
    updateSeasonsAndMoon();
  })
  .catch(error => console.error('Erro ao carregar dados:', error));

// POPUP PRINCIPAL
const showMessageBtn = document.getElementById('showMessage');
const popup = document.getElementById('popup');
const closePopup = document.getElementById('closePopup');
const main = document.querySelector('main');
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

let popupOriginalThemeColor = '';
let popupOriginalBodyBg = '';

// Mostra o popup principal
showMessageBtn.addEventListener('click', () => {
  window.lastScrollPosition = window.scrollY || document.documentElement.scrollTop;

  popup.classList.add('active');
  document.body.classList.add('popup-ativo'); // trava o scroll
  main.style.display = 'none'; // esconde o conteúdo atrás

  // Salva cores originais
  if (themeColorMeta) {
    popupOriginalThemeColor = themeColorMeta.getAttribute('content');
  }
  popupOriginalBodyBg = document.body.style.backgroundColor;

  // Troca as cores
  const popColor = getComputedStyle(document.documentElement).getPropertyValue('--popcolor').trim();
  document.body.style.backgroundColor = popColor;
  if (themeColorMeta && popColor) {
    themeColorMeta.setAttribute('content', popColor);
  }
});

// Fecha o popup principal
closePopup.addEventListener('click', () => {
  popup.classList.remove('active');
  document.body.classList.remove('popup-ativo');
  main.style.display = ''; // mostra o conteúdo novamente
  setTimeout(() => {
    window.scrollTo(0, window.lastScrollPosition); // Restaura o scroll
  }, 10);

  // Restaura as cores originais
  document.body.style.backgroundColor = popupOriginalBodyBg;
  if (themeColorMeta && popupOriginalThemeColor) {
    themeColorMeta.setAttribute('content', popupOriginalThemeColor);
  }

  // Desabilita as animações e transições temporariamente e atualiza barra de status se necessário
  setTimeout(() => window.dispatchEvent(new Event('scroll')), 50);
});

// ÁUDIO PRINCIPAL
const audio = new Audio('assets/music/musica.mp3');
audio.preload = 'metadata'; // Carrega os metadados (duração) antes do play
audio.loop = true;

// ELEMENTOS DO PLAYER PRINCIPAL
const mainPlayBtn = document.getElementById('play');
const mainSeek = document.getElementById('seek');
const mainCurrent = document.getElementById('currentTime');
const mainDuration = document.getElementById('duration');

// ELEMENTOS DO PLAYER DO POPUP
const popupPlayBtn = document.getElementById('popupPlay');
const popupSeek = document.getElementById('popupSeek');
const popupCurrent = document.getElementById('popupCurrentTime');
const popupDuration = document.getElementById('popupDuration');

let isPlaying = false;

// Função: Formata o tempo no formato mm:ss
function formatTime(seconds) {
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);
  return `${min}:${sec < 10 ? '0' + sec : sec}`;
}

// Atualiza barras de progresso e exibição de tempo nos dois players
function updateProgress() {
  if (audio.duration) {
    const progress = (audio.currentTime / audio.duration) * 100;
    const formattedCurrent = formatTime(audio.currentTime);
    const formattedDuration = formatTime(audio.duration);

    // Atualiza principal
    mainSeek.value = progress;
    mainCurrent.textContent = formattedCurrent;
    mainDuration.textContent = formattedDuration;

    // Atualiza popup
    popupSeek.value = progress;
    popupCurrent.textContent = formattedCurrent;
    popupDuration.textContent = formattedDuration;
  }
}

// Função: Play/Pause sincronizados entre os players
function togglePlay(fromPopup = false) {
  if (isPlaying) {
    audio.pause();
  } else {
    audio.play();
  }
  isPlaying = !isPlaying;
  updatePlayButtons();
}


function updatePlayButtons() {
  const buttons = [
    { btn: mainPlayBtn, img: mainPlayBtn.querySelector('img') },
    { btn: popupPlayBtn, img: popupPlayBtn.querySelector('img') }
  ];

  buttons.forEach(({ img }) => {
    img.src = isPlaying ? 'assets/img/pause.png' : 'assets/img/play.png';
  });
}

// Permite controle manual da barra de progresso
function seekAudio(value) {
  if (audio.duration) {
    audio.currentTime = (value / 100) * audio.duration;
    updateProgress();
  }
}

// Eventos principais do player
audio.addEventListener('timeupdate', updateProgress);

// Carrega a duração e atualiza as barras mesmo antes do play
audio.addEventListener('loadedmetadata', updateProgress);

// Resetar estilo ao encerrar música
audio.addEventListener('ended', () => {
  isPlaying = false;
  updatePlayButtons();
});

// Quando usuário mexer na barra do principal
mainSeek.addEventListener('input', e => seekAudio(e.target.value));

// Quando mexer na barra do popup
popupSeek.addEventListener('input', e => seekAudio(e.target.value));

// Play / Pause em ambos
mainPlayBtn.addEventListener('click', () => togglePlay(false));
popupPlayBtn.addEventListener('click', () => togglePlay(true));

// CONTADOR DE NAMORO (tempo juntos)
function atualizarContador() {
  const dataInicio = window.globalStartDate;
  const agora = new Date();

  let diff = agora - dataInicio;
  if (diff < 0) diff = 0;

  const segundosTotais = Math.floor(diff / 1000);
  const minutosTotais = Math.floor(segundosTotais / 60);
  const horasTotais = Math.floor(minutosTotais / 60);
  const diasTotais = Math.floor(horasTotais / 24);

  let anos = agora.getFullYear() - dataInicio.getFullYear();
  let meses = agora.getMonth() - dataInicio.getMonth();
  let dias = agora.getDate() - dataInicio.getDate();

  if (dias < 0) {
    meses--;
    const ultimoMes = new Date(agora.getFullYear(), agora.getMonth(), 0);
    dias += ultimoMes.getDate();
  }
  if (meses < 0) {
    anos--;
    meses += 12;
  }

  const horas = agora.getHours();
  const minutos = agora.getMinutes();
  const segundos = agora.getSeconds();

  const valores = {
    '.year .dating-var': anos,
    '.month .dating-var': meses,
    '.day .dating-var': dias,
    '.hour .dating-var': horas,
    '.minute .dating-var': minutos,
    '.seconds .dating-var': segundos.toString().padStart(2, '0')
  };

  for (const seletor in valores) {
    const el = document.querySelector(seletor);
    const novoValor = valores[seletor];

    if (el.textContent !== novoValor.toString()) {
      el.textContent = novoValor;
      el.classList.remove('fade'); // reinicia a animação
      void el.offsetWidth; // força reflow para reiniciar o efeito
      el.classList.add('fade');
    }
  }
}

setInterval(atualizarContador, 1000);
atualizarContador();

// STORIES (formato Instagram)
(function () {
  const STORY_DURATION = 15000; // duração da animação da barra (ms)
  const SHOW_NEXT_AFTER = Math.floor(STORY_DURATION * 1); // quando o botão "Próximo" aparece (ms)

  const storiesPopup = document.getElementById('storiesPopup');
  const storiesStage = document.getElementById('storiesStage');
  const segments = Array.from(document.querySelectorAll('.story-segment .progress-bar'));
  const stories = Array.from(document.querySelectorAll('.story'));
  const btnClose = document.getElementById('storiesClose');
  const btnVolume = document.getElementById('storiesVolume');
  const btnVolumeIcon = document.getElementById('storiesVolumeIcon');
  const btnNext = document.getElementById('storiesNext');

  const mainContent = document.querySelector('main');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  let originalThemeColor = '';
  let originalHtmlBackgroundColor = ''; // <-- Variável para guardar a cor original do HTML

  let current = 0;
  let showNextTimer = null;
  let currentBar = null;
  let currentBarHandler = null;

  const wrappedBanner = document.querySelector('.wrapped-banner, .wrapped img, .wrapped');
  if (wrappedBanner) {
    wrappedBanner.addEventListener('click', openStories);
  }

  function openStories() {
    if (!isPlaying) {
      audio.play()
        .then(() => {
          isPlaying = true;
          updatePlayButtons();
        })
        .catch(err => console.log("Autoplay bloqueado pelo navegador:", err));
    }
    window.lastScrollPosition = window.scrollY || document.documentElement.scrollTop;
    if (mainContent) {
      mainContent.style.display = 'none';
    }
    if (themeColorMeta) {
      originalThemeColor = themeColorMeta.getAttribute('content');
      themeColorMeta.setAttribute('content', '#000000');
    }
    // Guarda a cor de fundo original do <html> e a define como preta
    originalHtmlBackgroundColor = document.documentElement.style.backgroundColor;
    document.documentElement.style.backgroundColor = '#000000';
    document.body.style.backgroundColor = '#000000';

    document.body.classList.add('stories-active');

    storiesPopup.classList.add('active');
    storiesPopup.setAttribute('aria-hidden', 'false');
    document.body.classList.add('popup-ativo');
    goToStory(0);
  }

  function closeStories() {
    if (mainContent) {
      mainContent.style.display = '';
    }
    
    // Pequeno delay para garantir que o render do display '' ocorreu
    setTimeout(() => {
      if (window.lastScrollPosition !== undefined) {
        window.scrollTo(0, window.lastScrollPosition);
      }
    }, 10);

    if (themeColorMeta && originalThemeColor) {
      themeColorMeta.setAttribute('content', originalThemeColor);
    }
    const popupSpin = document.querySelector('.popup-spin');
    if (popupSpin) {
      popupSpin.remove();
      document.body.classList.remove('popup-ativo');
    }
    // Restaura a cor de fundo original
    document.documentElement.style.backgroundColor = originalHtmlBackgroundColor;
    document.body.style.backgroundColor = '';

    document.body.classList.remove('stories-active');

    // Tira a classe 'active' de todas as stories para acionar os limpadores (MutationObservers) de cada seção
    stories.forEach(s => s.classList.remove('active'));

    clearAllTimers();
    storiesPopup.classList.remove('active');
    storiesPopup.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('popup-ativo');
    resetAllBars();
    btnNext.classList.remove('show');
    btnNext.textContent = 'Próxima seção';

    // Dispara scroll event para reavaliar cor de tema caso necessário
    setTimeout(() => window.dispatchEvent(new Event('scroll')), 50);
  }
  btnClose.addEventListener('click', closeStories);

  btnVolume.addEventListener('click', () => {
    if (typeof audio !== 'undefined') {
      audio.muted = !audio.muted;
      updateVolumeIcon();
    } else {
      const off = btnVolumeIcon.getAttribute('data-muted') === 'true';
      btnVolumeIcon.setAttribute('data-muted', (!off).toString());
      btnVolumeIcon.src = (!off) ? 'assets/img/vol_off.png' : 'assets/img/vol_on.png';
    }
  });

  function updateVolumeIcon() {
    if (!btnVolumeIcon) return;
    if (typeof audio !== 'undefined' && audio.muted) {
      btnVolumeIcon.src = 'assets/img/vol_off.png';
    } else {
      btnVolumeIcon.src = 'assets/img/vol_on.png';
    }
  }
  updateVolumeIcon();

  btnNext.addEventListener('click', () => {
    btnNext.classList.remove('show');
    gotoNext();
  });

  // Função responsável por exibir a story atual e controlar o progresso
  function goToStory(index) {
    clearAllTimers();
    resetAllBars();
    btnNext.classList.remove('show');

    current = Math.max(0, Math.min(index, stories.length - 1));

    stories.forEach(s => s.classList.remove('active'));
    const activeStory = stories[current];
    if (activeStory) activeStory.classList.add('active');

    // Lógica de mudar o texto do botão na última story
    if (current === stories.length - 1) {
      btnNext.textContent = 'Fechar Wrapped';
    } else {
      btnNext.textContent = 'Próxima seção';
    }
    // FIM Lógica de mudar o texto do botão

    const bar = segments[current];
    if (bar) {
      if (currentBar && currentBarHandler) {
        currentBar.removeEventListener('transitionend', currentBarHandler);
      }

      currentBar = bar;
      bar.style.transition = 'none';
      bar.style.width = '0%';
      void bar.offsetWidth;
      bar.style.transition = `width ${STORY_DURATION}ms linear`;
      setTimeout(() => { bar.style.width = '100%'; }, 50);

      currentBarHandler = function (e) {
        if (e.propertyName !== 'width') return;
        if (bar.style.width === '100%') {
          btnNext.classList.add('show');
          bar.setAttribute('data-completed', 'true');
        }
      };
      bar.addEventListener('transitionend', currentBarHandler);
    }

    showNextTimer = setTimeout(() => {
      btnNext.classList.add('show');
    }, SHOW_NEXT_AFTER);

    updateVolumeIcon();
  }
  // Fim da função goToStory

  function gotoNext() {
    if (current < stories.length - 1) {
      goToStory(current + 1);
    } else {
      closeStories();
    }
  }

  function resetAllBars() {
    segments.forEach(bar => {
      bar.style.transition = 'none';
      bar.style.width = '0%';
      bar.removeAttribute('data-completed');
    });
    if (currentBar && currentBarHandler) {
      currentBar.removeEventListener('transitionend', currentBarHandler);
      currentBar = null;
      currentBarHandler = null;
    }
  }

  function clearAllTimers() {
    if (showNextTimer) { clearTimeout(showNextTimer); showNextTimer = null; }
    if (currentBar && currentBarHandler) {
      currentBar.removeEventListener('transitionend', currentBarHandler);
      currentBar = null;
      currentBarHandler = null;
    }
  }
  // Função para voltar/passar story clicando nas laterais
  /*storiesStage.addEventListener('click', (e) => {
    const rect = storiesStage.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (x > rect.width * 0.6) {
      gotoNext();
    } else if (x < rect.width * 0.4) {
      if (current > 0) goToStory(current - 1);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!storiesPopup.classList.contains('active')) return;
    if (e.key === 'ArrowRight') gotoNext();
    if (e.key === 'ArrowLeft' && current > 0) goToStory(current - 1);
    if (e.key === 'Escape') closeStories();
  });

  let touchStartX = 0;
  storiesStage.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  storiesStage.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (dx < -30) gotoNext();
    if (dx > 30 && current > 0) goToStory(current - 1);
  }, { passive: true });*/
})();

(function () {
  const getStartDate = () => window.globalStartDate;
  const burst = document.getElementById('centerBurst');
  const blockNames = document.getElementById('blockNames');
  const blockWrapped = document.getElementById('blockWrapped');
  const blockHours = document.getElementById('blockHours');
  const blockHearts = document.getElementById('blockHearts');
  const daysCountEl = document.getElementById('daysCount');
  const hoursCounterEl = document.getElementById('hoursCounter');
  const finalHoursEl = document.getElementById('finalHours');
  const heartsWrap = document.getElementById('heartsWrap');

  let heartsInterval = null; // controla os corações infinitos

  const t = {
    burstMs: 900,
    showTextMs: 4000,
    betweenMs: 350,
    hoursAnimMs: 2000
  };

  function calcDiff() {
    const now = new Date();
    let diffMs = now - getStartDate();
    if (diffMs < 0) diffMs = 0;
    const totalSeconds = Math.floor(diffMs / 1000);
    const totalHours = Math.floor(totalSeconds / 3600);
    const totalDays = Math.floor(totalHours / 24);
    return { totalHours, totalDays };
  }

  function animateBurst() {
    burst.classList.remove('expand', 'fade-out');
    void burst.offsetWidth;
    burst.classList.add('expand');

    return new Promise(res => {
      setTimeout(() => {
        burst.classList.add('fade-out');
        setTimeout(() => {
          burst.classList.remove('expand', 'fade-out');
          res();
        }, 600);
      }, 600);
    });
  }

  function showBlock(el, ms) {
    el.classList.add('show');
    el.setAttribute('aria-hidden', 'false');
    return new Promise(res => setTimeout(res, ms));
  }

  function hideBlock(el) {
    el.classList.remove('show');
    el.setAttribute('aria-hidden', 'true');
  }

  function animateNumber(el, from, to, duration) {
    const start = performance.now();
    return new Promise(res => {
      function step(now) {
        const p = Math.min(1, (now - start) / duration);
        const val = Math.floor(from + (to - from) * (1 - Math.pow(1 - p, 3)));
        el.textContent = val.toLocaleString('pt-BR');
        if (p < 1) requestAnimationFrame(step);
        else res();
      }
      requestAnimationFrame(step);
    });
  }

  // corações infinitos
  function startHearts() {
    if (heartsInterval) clearInterval(heartsInterval);
    heartsInterval = setInterval(() => {
      const heart = document.createElement('div');
      heart.className = 'heart';
      heart.style.left = Math.random() * 90 + '%';
      heart.style.width = Math.round(16 + Math.random() * 20) + 'px';
      heart.style.height = heart.style.width;
      heart.style.animationDuration = (3 + Math.random() * 2) + 's';
      heartsWrap.appendChild(heart);
      setTimeout(() => heart.remove(), 5000);
    }, 250);
  }

  function stopHearts() {
    clearInterval(heartsInterval);
    heartsWrap.innerHTML = '';
  }

  const cinematic = document.querySelector('.cinematic-effect-red');
  let seqId = 0;
  async function runSequence() {
    seqId++;
    const myId = seqId;

    cinematic.classList.add('active');
    await new Promise(res => setTimeout(res, 1500)); // tempo de fade-in
    if (seqId !== myId) return;

    cinematic.classList.remove('active');
    const diff = calcDiff();
    daysCountEl.textContent = diff.totalDays.toLocaleString('pt-BR');
    finalHoursEl.textContent = diff.totalHours.toLocaleString('pt-BR');

    await new Promise(res => setTimeout(res, 100));
    if (seqId !== myId) return;

    // 1 → nomes
    await showBlock(blockNames, t.showTextMs);
    if (seqId !== myId) return;
    hideBlock(blockNames);

    // 2 → wrapped
    await showBlock(blockWrapped, t.showTextMs);
    if (seqId !== myId) return;
    hideBlock(blockWrapped);

    // 3 → burst + contador
    await animateBurst();
    if (seqId !== myId) return;

    await showBlock(blockHours, 200);
    if (seqId !== myId) return;

    await animateNumber(hoursCounterEl, 0, diff.totalHours, t.hoursAnimMs);
    if (seqId !== myId) return;

    hideBlock(blockHours);

    // 4 → horas juntos + corações infinitos
    await showBlock(blockHearts);
    if (seqId !== myId) return;

    startHearts();
  }

  const storyNode = document.querySelector('.story[data-index="0"]');
  if (!storyNode) return;

  const mo = new MutationObserver(() => {
    if (storyNode.classList.contains('active')) {
      runSequence();
    } else {
      seqId++; // Cancela a sequência ativa
      // limpando ao trocar de seção
      [blockNames, blockWrapped, blockHours, blockHearts].forEach(hideBlock);
      burst.classList.remove('expand', 'fade-out');
      stopHearts();
      cinematic.classList.remove('active');
    }
  });
  mo.observe(storyNode, { attributes: true });

  if (storyNode.classList.contains('active')) runSequence();
})();
// URLs DOS ARQUIVOS LOTTIE (personalizáveis)
const MOON_LOTTIE_URL = 'assets/lottie/lua.json'; // Exemplo: Lottie de Lua
const SUN_LOTTIE_URL = 'assets/lottie/sol.json'; // Exemplo: Lottie de Sol

// Define a duração da animação da Lua (em ms)
const MOON_DURATION_MS = 7500;

let story2Timeout = null;
let moonLottieAnimation = null;
let sunLottieAnimation = null;

function loadLottieAnimation(containerId, pathUrl) {
  const container = document.getElementById(containerId);
  if (!container) return null;

  // Limpa o container antes de carregar
  container.innerHTML = '';

  const animation = lottie.loadAnimation({
    container: container,
    renderer: 'svg',
    loop: true,
    autoplay: true,
    path: pathUrl
  });
  return animation;
}


async function runStory2Sequence() {
  const moonBlock = document.getElementById('moonStoryBlock');
  const sunBlock = document.getElementById('sunStoryBlock');

  if (!moonBlock || !sunBlock) return;


  moonBlock.classList.add('active');
  sunBlock.classList.remove('active');

  // Carrega Lottie da Lua
  moonLottieAnimation = loadLottieAnimation('moonLottie', MOON_LOTTIE_URL);
  if (sunLottieAnimation) sunLottieAnimation.stop();

  // 2. Define o tempo de espera para a transição (6 segundos)
  story2Timeout = setTimeout(() => {
    // Transição: Esconde Lua e mostra Sol
    moonBlock.classList.remove('active');
    sunBlock.classList.add('active');

    // Para Lottie da Lua e carrega Lottie do Sol
    if (moonLottieAnimation) moonLottieAnimation.stop();
    sunLottieAnimation = loadLottieAnimation('sunLottie', SUN_LOTTIE_URL);

    // O bloco do Sol ficará ativo até o usuário clicar ou o timer da barra de progresso expirar.
    // O timer da barra de progresso é controlado pelo código principal do stories.
  }, MOON_DURATION_MS);
}


function stopStory2Sequence() {
  if (story2Timeout) clearTimeout(story2Timeout);
  if (moonLottieAnimation) moonLottieAnimation.destroy();
  if (sunLottieAnimation) sunLottieAnimation.destroy();
  moonLottieAnimation = null;
  sunLottieAnimation = null;

  // Garante que ambos os blocos fiquem invisíveis ao sair
  const moonBlock = document.getElementById('moonStoryBlock');
  const sunBlock = document.getElementById('sunStoryBlock');
  if (moonBlock) moonBlock.classList.remove('active');
  if (sunBlock) sunBlock.classList.remove('active');
}



// 1. Encontre a div da story 1
const storyNode1 = document.querySelector('.story[data-index="1"]');
if (storyNode1) {
  // 2. Use o MutationObserver para detectar quando a story 1 se torna ativa ou inativa
  const moStory2 = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.attributeName === 'class') {
        if (storyNode1.classList.contains('active')) {
          // Story 1 ativada
          stopStory2Sequence(); // <-- adiciona isto para evitar duplicação
          runStory2Sequence();
        } else {
          // Story 1 desativada
          stopStory2Sequence();
        }
      }
    });
  });


  moStory2.observe(storyNode1, { attributes: true });

  // Se já estiver ativa ao carregar
  if (storyNode1.classList.contains('active')) runStory2Sequence();
}
let container = document.querySelector(".container-spin");
let btn = document.getElementById("spin");
let options = ["Seu olhar", "Nossa conexão", "Seu sorriso", "Seu carinho", "Seu cuidado", "Seu cheiro"];
let spinning = false;

function spinWheel() {
  if (spinning) return;
  spinning = true;

  // Remove o botão ANTES de girar para evitar cliques duplos
  btn.style.visibility = "hidden";
  btn.style.pointerEvents = "none";

  // Gira a roleta entre 2000 e 5000 graus
  let randomDeg = Math.floor(Math.random() * 3000) + 2000;
  container.style.transition = "transform 5s cubic-bezier(0.33, 1, 0.68, 1)";
  container.style.transform = `rotate(${randomDeg}deg)`;

  // Adiciona a classe que trava o scroll (se necessário)
  document.body.classList.add('popup-ativo');

  // Calcula o vencedor
  setTimeout(() => {
    let actualDeg = randomDeg % 360;

    let index = Math.floor(((360 - actualDeg + 30) % 360) / 60);
    let winner = options[index];


    showPopup(winner);

    spinning = false;
  }, 5000);
}
// TRANSIÇÃO DA STORY 2 (ROLETA)
(function () {
  const storyNode2 = document.querySelector('.story[data-index="2"]');
  // Novos seletores baseados no HTML modificado
  const introScreen2 = document.querySelector('.story[data-index="2"] .intro-screen-2');
  const spinWrapper = document.querySelector('.story[data-index="2"] .spin-wrapper');

  // Tempos de transição (adaptados do seu código)
  const TRANSITION_DELAY_MS = 5000; // Tempo da introdução
  const FADE_DURATION_MS = 1000;    // Duração do fade

  if (!storyNode2 || !introScreen2 || !spinWrapper) return;

  let story2Timeout;

  function runStory2Sequence() {

    introScreen2.style.display = 'flex';
    introScreen2.style.opacity = '1';
    introScreen2.style.transition = `opacity ${FADE_DURATION_MS}ms ease-in-out`;
    spinWrapper.style.display = 'none';


    story2Timeout = setTimeout(() => {
      // 1. Faz o fade out da tela de introdução
      introScreen2.style.opacity = '0';

      // 2. Após o fade out, esconde a introdução e mostra a roleta
      setTimeout(() => {
        introScreen2.style.display = 'none';
        spinWrapper.style.display = 'flex'; // Exibe a roleta
      }, FADE_DURATION_MS);
    }, TRANSITION_DELAY_MS);
  }

  function stopStory2Sequence() {
    if (story2Timeout) clearTimeout(story2Timeout);

    // Reseta o estado
    introScreen2.style.display = 'flex';
    introScreen2.style.opacity = '1';
    introScreen2.style.transition = 'none';
    spinWrapper.style.display = 'none';
  }

  // Observador para detectar a mudança de story
  const moStory2Transition = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.attributeName === 'class') {
        if (storyNode2.classList.contains('active')) {
          runStory2Sequence();
        } else {
          stopStory2Sequence();
        }
      }
    });
  });

  moStory2Transition.observe(storyNode2, { attributes: true, attributeFilter: ['class'] });

  // Se já estiver ativa ao carregar
  if (storyNode2.classList.contains('active')) runStory2Sequence();
})();
function showPopup(winner) {

  let popup = document.createElement("div");
  popup.classList.add("popup-spin");
  popup.innerHTML = `<strong>${winner}</strong> venceu! 🎉`;
  document.body.appendChild(popup);

  // Confetes
  createConfetti();

  // Travar o scroll
  document.body.classList.add('popup-ativo');

  // Quando trocar de seção (story), remover popup automaticamente
  const observer = new MutationObserver(() => {
    const activeStory = document.querySelector('.story.active');
    if (!activeStory || !activeStory.contains(popup)) {
      popup.remove();
      document.body.classList.remove('popup-ativo');
      observer.disconnect();

      // Reexibir botão se quiser
      // btn.style.display = "block";
    }
  });

  // Observa mudanças de classe em todas as stories
  document.querySelectorAll('.story').forEach(story => {
    observer.observe(story, { attributes: true, attributeFilter: ['class'] });
  });
}

function createConfetti() {
  const colors = ["#ff0a54", "#ff477e", "#ff7096", "#ff85a1", "#fbb1b8", "#f9bec7"];
  for (let i = 0; i < 100; i++) {
    let confetti = document.createElement("div");
    confetti.classList.add("confetti");
    confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.left = Math.random() * window.innerWidth + "px";
    confetti.style.animationDuration = 1 + Math.random() * 3 + "s";
    confetti.style.opacity = Math.random();
    document.body.appendChild(confetti);

    setTimeout(() => {
      confetti.remove();
    }, 3000);
  }
}

btn.addEventListener("click", spinWheel);

// SINCRONIZAÇÃO DE CONTEÚDO DA MENSAGEM
function syncMessageContent() {
  const source = document.getElementById('sourceMessage');
  const destination = document.getElementById('fullMessage');


  if (source && destination) {

    destination.innerHTML = source.innerHTML;
    // Se você quiser apenas o texto sem HTML, use:
    // destination.textContent = source.textContent;
  }
}

// Executa a função logo que o DOM estiver carregado
document.addEventListener('DOMContentLoaded', syncMessageContent);

// Carregar as imagens antes para não bugar o álbum
function preloadAlbumImages() {
  const albumImages = Array.from(document.querySelectorAll('.album-container img'));
  let loadedCount = 0;
  const total = albumImages.length;

  return new Promise(resolve => {
    albumImages.forEach(img => {
      const image = new Image();
      image.src = img.src;
      image.onload = image.onerror = () => {
        loadedCount++;
        if (loadedCount === total) resolve();
      };
    });
  });
}

// Espera carregar todas as imagens antes de iniciar a galeria
window.addEventListener('load', async () => {
  await preloadAlbumImages();
  document.body.classList.add('album-ready');
});

syncMessageContent();


// SCRIPT DO STORY SKY

(function () {
  const storyNode = document.querySelector('.story[data-index="4"]');
  if (!storyNode) return;

  const cinematic = storyNode.querySelector('.sky-cinematic-effect');
  const intro = storyNode.querySelector('.sky-intro');
  const main = storyNode.querySelector('.sky-main-content');

  let skySeqId = 0;
  function runSkySequence() {
    if (!cinematic || !intro || !main) return;
    skySeqId++;
    const myId = skySeqId;

    intro.classList.remove('sky-show');
    main.classList.remove('sky-show');
    main.style.opacity = '0';
    intro.style.opacity = '0';

    // Pequeno atraso para garantir que o reset visual aplique antes da animação
    setTimeout(() => {
      if (skySeqId !== myId) return;
      // Mostra o intro após o efeito cinematográfico (~2.2s)
      setTimeout(() => {
        if (skySeqId !== myId) return;
        intro.classList.add('sky-show');
        intro.style.opacity = '1';

        // Mantém o intro visível por 2.5s
        setTimeout(() => {
          if (skySeqId !== myId) return;
          intro.classList.remove('sky-show');
          intro.style.opacity = '0';

          // Depois de sumir o intro, mostra o conteúdo principal
          setTimeout(() => {
            if (skySeqId !== myId) return;
            main.classList.add('sky-show');
            main.style.opacity = '1';
          }, 1000);

        }, 2500);

      }, 2200);
    }, 50);
  }

  // Observa quando a story 4 ficar ativa
  const mo = new MutationObserver(() => {
    if (storyNode.classList.contains('active')) {
      runSkySequence();
    } else {
      skySeqId++; // Aborta os tempos de espera pendentes
      intro.classList.remove('sky-show');
      main.classList.remove('sky-show');
      intro.style.opacity = '0';
      main.style.opacity = '0';
    }
  });

  mo.observe(storyNode, { attributes: true });

  // Se já estiver ativa ao carregar
  if (storyNode.classList.contains('active')) runSkySequence();
})();

// TROCA DE COR DE FUNDO NO MOBILE
const html = document.documentElement;

function checkScroll() {
  const scrollY = window.scrollY;
  const docHeight = document.documentElement.scrollHeight;
  const windowHeight = window.innerHeight;
  const halfPage = (docHeight - windowHeight) / 2;

  if (scrollY >= halfPage) {
    html.style.backgroundColor = "var(--bgcolor2)";
  } else {
    html.style.backgroundColor = "var(--bgcolor)";
  }
}

window.addEventListener("scroll", checkScroll);

// --- NOVAS FUNÇÕES AUXILIARES ---

function getSeason(date) {
  const month = date.getMonth(); // 0-11
  const day = date.getDate();

  // Converte para o valor MM.DD para facilitar a comparação
  const val = (month + 1) + (day / 100);

  if (val >= 12.21 || val < 3.20) return "Verão";
  if (val >= 3.20 && val < 6.21) return "Outono";
  if (val >= 6.21 && val < 9.23) return "Inverno";
  if (val >= 9.23 && val < 12.21) return "Primavera";
  return "Verão";
}

function getMoonPhase(date) {
  let year = date.getFullYear();
  let month = date.getMonth() + 1;
  let day = date.getDate();

  if (month < 3) {
    year--;
    month += 12;
  }

  ++month;
  let c = 365.25 * year;
  let e = 30.6 * month;
  let jd = c + e + day - 694039.09;
  jd /= 29.5305882;
  let b = parseInt(jd);
  jd -= b;
  b = Math.round(jd * 8);

  if (b >= 8) b = 0;

  switch (b) {
    case 0: return 'Nova';
    case 1: return 'Crescente';
    case 2: return 'Quarto Crescente';
    case 3: return 'Crescente Gibosa';
    case 4: return 'Cheia';
    case 5: return 'Minguante Gibosa';
    case 6: return 'Quarto Minguante';
    case 7: return 'Minguante';
  }
  return 'Cheia';
}

function updateSeasonsAndMoon() {
  if (!window.globalStartDate) return;
  const startDate = window.globalStartDate;

  // Atualização da LUA
  const phase = getMoonPhase(startDate);
  const moonTop = document.getElementById('moonTopText');
  if (moonTop) moonTop.innerText = "Nos conhecemos sob o brilho da lua";
  const moonText = document.getElementById('moonBottomText');
  if (moonText) moonText.innerText = phase;

  // Atualização da ESTAÇÃO (Story 2)
  const season = getSeason(startDate);
  const sunTop = document.getElementById('sunTopText');
  if (sunTop) sunTop.innerText = "Durante a estação de";
  const sunText = document.getElementById('sunBottomText');
  if (sunText) sunText.innerText = season;

  // Atualização da STORY 6 (Wrapped Final)
  const now = new Date();
  // Calcula as estações passadas: (Anos de diferença * 4) + (Diferença de estação)
  // Na verdade, é mais simples: Total de meses / 3 aproximadamente
  let monthsDiff = (now.getFullYear() - startDate.getFullYear()) * 12;
  monthsDiff -= startDate.getMonth();
  monthsDiff += now.getMonth();
  // Verificação de segurança para valores negativos
  if (monthsDiff < 0) monthsDiff = 0;

  const seasonsPassed = Math.floor(monthsDiff / 3);

  // Atualização do total de dias
  const diffTime = now - startDate;
  const days = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const wfinalDays = document.getElementById('wfinal-daysTogether');
  if (wfinalDays) wfinalDays.textContent = days;

  const wfinalSeasonText = document.getElementById('wfinal-seasonText');
  if (wfinalSeasonText) {
    wfinalSeasonText.innerHTML = `O nosso amor começou no <strong>${season}</strong> e já durou <strong>${seasonsPassed}</strong> estações`;
  }
}

// Carregar as imagens antes para não bugar o álbum
function preloadAlbumImages() {
  const albumImages = Array.from(document.querySelectorAll('.album-container img'));
  let loadedCount = 0;
  const total = albumImages.length;

  return new Promise(resolve => {
    if (total === 0) resolve();
    albumImages.forEach(img => {
      const image = new Image();
      image.src = img.src;
      image.onload = image.onerror = () => {
        loadedCount++;
        if (loadedCount === total) resolve();
      };
    });
  });
}

function initCarousel() {
  const items = document.querySelectorAll('.album-item');
  const btnNext = document.querySelector('.btn-next');
  const btnPrev = document.querySelector('.btn-prev');

  const albumTitle = document.querySelector('.album-header h2');
  const albumDesc = document.querySelector('.album-header p');
  const albContainer = document.querySelector('.album-container');

  let currentIndex = 0;

  function updateAlbuns() {
    items.forEach((item, i) => {
      item.classList.remove('active', 'prev', 'next');
      if (i === currentIndex) item.classList.add('active');
      else if (i === (currentIndex - 1 + items.length) % items.length)
        item.classList.add('prev');
      else if (i === (currentIndex + 1) % items.length)
        item.classList.add('next');
    });

    const activeItem = items[currentIndex];
    if (activeItem) {
      if (activeItem.dataset.title && albumTitle) albumTitle.innerText = activeItem.dataset.title;
      if (activeItem.dataset.desc && albumDesc) albumDesc.innerText = activeItem.dataset.desc;
    }
  }

  function nextAlbum() {
    currentIndex = (currentIndex + 1) % items.length;
    updateAlbuns();
  }

  function prevAlbum() {
    currentIndex = (currentIndex - 1 + items.length) % items.length;
    updateAlbuns();
  }

  // Configuração Inicial
  if (items.length > 0) {
    preloadAlbumImages().then(() => {
      const active = document.querySelector('.album-item.active');
      if (active) {
        currentIndex = parseInt(active.dataset.index) || 0;
      }
      updateAlbuns();
      document.body.classList.add('album-ready');
    });
  }

  // Botões
  if (btnNext) {
    const newBtn = btnNext.cloneNode(true);
    if (btnNext.parentNode) btnNext.parentNode.replaceChild(newBtn, btnNext);
    newBtn.addEventListener('click', nextAlbum);
  }

  if (btnPrev) {
    const newBtn = btnPrev.cloneNode(true);
    if (btnPrev.parentNode) btnPrev.parentNode.replaceChild(newBtn, btnPrev);
    newBtn.addEventListener('click', prevAlbum);
  }

  // Lógica de Deslizar (Swipe)
  if (albContainer) {
    let startX = 0;

    albContainer.addEventListener('touchstart', e => startX = e.touches[0].clientX);
    albContainer.addEventListener('touchend', e => {
      const endX = e.changedTouches[0].clientX;
      if (endX < startX - 50) nextAlbum();
      else if (endX > startX + 50) prevAlbum();
    });

    albContainer.addEventListener('mousedown', e => startX = e.clientX);
    albContainer.addEventListener('mouseup', e => {
      const endX = e.clientX;
      if (endX < startX - 50) nextAlbum();
      else if (endX > startX + 50) prevAlbum();
    });
  }
}

// TRANSIÇÃO DA STORY 3 (ÁLBUM) - Lógica Restaurada
const storyNode3 = document.querySelector('.story[data-index="3"]');
if (storyNode3) {
  const introScreen = storyNode3.querySelector('.intro-screen');
  const albumWrapper = storyNode3.querySelector('.album-wrapper');

  let s3Id = 0;
  function runStory3Sequence() {
    if (!introScreen || !albumWrapper) return;
    s3Id++;
    const myId = s3Id;

    introScreen.style.display = 'flex';
    introScreen.style.opacity = '1';
    albumWrapper.style.display = 'none';

    setTimeout(() => {
      if (s3Id !== myId) return;
      introScreen.style.opacity = '0';
      introScreen.style.transition = 'opacity 1s ease';

      setTimeout(() => {
        if (s3Id !== myId) return;
        introScreen.style.display = 'none';
        albumWrapper.style.display = 'block';
      }, 1000);
    }, 5000);
  }

  function stopStory3Sequence() {
    s3Id++; // Aborta os tempos de espera pendentes
    if (!introScreen || !albumWrapper) return;
    introScreen.style.display = 'flex';
    introScreen.style.opacity = '1';
    introScreen.style.transition = 'none';
    albumWrapper.style.display = 'none';
  }

  const moStory3 = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.attributeName === 'class') {
        if (storyNode3.classList.contains('active')) {
          runStory3Sequence();
        } else {
          stopStory3Sequence();
        }
      }
    });
  });

  moStory3.observe(storyNode3, { attributes: true });
  if (storyNode3.classList.contains('active')) runStory3Sequence();
}
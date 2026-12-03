/* Connect-Air — comportamento da página.
   Sem biblioteca. Nada aqui é necessário para ler a página nem para falar com
   a empresa: se o script falhar, todo o conteúdo continua visível e todos os
   links continuam funcionando. */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var quieter = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* --- Entradas discretas por parte de seção ----------------------------- */
  var risers = document.querySelectorAll('[data-rise]');
  if (!hasIO || quieter) {
    risers.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e, i) {
        if (!e.isIntersecting) return;
        var el = e.target;
        setTimeout(function () { el.classList.add('is-in'); }, i * 70);
        seen.unobserve(el);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
    risers.forEach(function (el) { seen.observe(el); });

    /* rede de segurança: nada de conteúdo preso em opacity 0.
       Se o observer não disparar para algum elemento (rolagem muito rápida,
       captura de tela de página inteira, impressão), tudo aparece assim mesmo. */
    window.setTimeout(function () {
      risers.forEach(function (el) { el.classList.add('is-in'); });
    }, 2500);
    window.addEventListener('beforeprint', function () {
      risers.forEach(function (el) { el.classList.add('is-in'); });
    });
  }

  /* --- A barra ganha um fio ao descolar do topo -------------------------- */
  var bar = document.getElementById('bar');
  if (bar) {
    var onScroll = function () {
      bar.classList.toggle('is-stuck', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* --- Navegação: marca a seção em que o visitante está ------------------ */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.bar__nav a'));
  if (navLinks.length && hasIO) {
    var byId = {};
    var watched = [];
    navLinks.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      var sec = document.getElementById(id);
      if (sec) { byId[id] = a; watched.push(sec); }
    });

    var visible = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { visible[e.target.id] = e.isIntersecting; });
      var current = null;
      for (var i = 0; i < watched.length; i++) {
        if (visible[watched[i].id]) { current = watched[i].id; break; }
      }
      navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
      if (current && byId[current]) byId[current].setAttribute('aria-current', 'true');
    }, { rootMargin: '-45% 0px -45% 0px' });

    watched.forEach(function (s) { spy.observe(s); });
  }

  /* --- Serviços: o nome apontado escreve na coluna vazia ----------------- */
  var echo = document.getElementById('svc-echo');
  if (echo) {
    var resting = echo.textContent;
    document.querySelectorAll('.svc__list button').forEach(function (b) {
      var show = function () { echo.textContent = b.dataset.echo; };
      var rest = function () { echo.textContent = resting; };
      b.addEventListener('mouseenter', show);
      b.addEventListener('focus', show);
      b.addEventListener('mouseleave', rest);
      b.addEventListener('blur', rest);
      b.addEventListener('click', show);
    });
  }

  /* --- Os sistemas: a lista ativa troca a fotografia fixa ---------------- */
  var list = document.getElementById('sys-list');
  var photo = document.getElementById('sys-photo');

  if (list && photo) {
    var rows = Array.prototype.slice.call(list.querySelectorAll('.sys__row'));

    /* com script, só o sistema ativo fica aberto */
    rows.forEach(function (row, i) {
      var panel = row.querySelector('.sys__panel');
      var btn = row.querySelector('button');
      if (panel) panel.hidden = i !== 0;
      if (btn) btn.setAttribute('aria-expanded', String(i === 0));
    });

    /* Rolagem sem solavanco.

       A lista só mantém um painel aberto. Quando o que fecha está ACIMA do que
       abre, todo o conteúdo sobe de uma vez — e, no celular, o dedo que acabou
       de tocar no nome do sistema fica em cima do que subiu para aquele ponto:
       o botão de WhatsApp do painel recém-aberto. O clique sai no lugar errado,
       e o visitante vai parar na conversa sem ter pedido.

       Guardo onde a linha estava na tela, deixo o layout mudar e devolvo o
       scroll pela diferença. A linha tocada não se move, e nada troca de lugar
       debaixo do dedo. O scroll-behavior: smooth da página é desligado durante
       a correção, senão ela vira uma animação visível. */
    var activate = function (row) {
      if (row.dataset.active === 'true') return;

      var antes = row.getBoundingClientRect().top;

      rows.forEach(function (r) {
        var on = r === row;
        r.dataset.active = on ? 'true' : 'false';
        var p = r.querySelector('.sys__panel');
        var b = r.querySelector('button');
        if (p) p.hidden = !on;
        if (b) b.setAttribute('aria-expanded', String(on));
      });

      var desvio = row.getBoundingClientRect().top - antes;
      if (desvio) {
        var raiz = document.documentElement;
        var guardado = raiz.style.scrollBehavior;
        raiz.style.scrollBehavior = 'auto';
        window.scrollBy(0, desvio);
        raiz.style.scrollBehavior = guardado;
      }

      var stem = row.dataset.photo;
      var w = (row.dataset.w || '').split(',');
      if (!stem || w.length !== 2) return;

      var swap = function () {
        photo.src = 'assets/img/' + stem + '-' + w[0] + '.webp';
        photo.srcset = 'assets/img/' + stem + '-' + w[0] + '.webp ' + w[0] + 'w, ' +
                       'assets/img/' + stem + '-' + w[1] + '.webp ' + w[1] + 'w';
        photo.alt = row.dataset.alt || '';
        photo.classList.remove('is-fading');
      };

      if (quieter) { swap(); return; }
      photo.classList.add('is-fading');
      window.setTimeout(swap, 280);
    };

    rows.forEach(function (row) {
      var btn = row.querySelector('button');
      if (!btn) return;
      btn.addEventListener('click', function () { activate(row); });
      btn.addEventListener('mouseenter', function () { activate(row); });
      btn.addEventListener('focus', function () { activate(row); });
    });
  }

  /* --- O flutuante recua onde o contato já oferece o WhatsApp ------------ */
  var float_ = document.getElementById('wa-flutuante');
  var contact = document.getElementById('contato');
  if (float_ && contact && hasIO) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { float_.classList.toggle('is-away', e.isIntersecting); });
    }, { threshold: 0.25 }).observe(contact);
  }

  /* --- Obras: as setas da tira -------------------------------------------
     A tira rola sozinha, pelo navegador. O que o script faz é só acender as
     setas QUANDO há o que rolar, e apagar a seta do lado em que a tira já
     chegou ao fim. Se nada disso rodar, a tira continua rolando com o dedo,
     com o trackpad e com as setas do teclado. */
  document.querySelectorAll('.rail').forEach(function (rail) {
    var nav = rail.parentNode.querySelector('.rail__nav');
    if (!nav) return;
    var btns = Array.prototype.slice.call(nav.querySelectorAll('.rail__btn'));

    var sobra = function () { return rail.scrollWidth - rail.clientWidth; };

    var pinta = function () {
      var folga = sobra();
      nav.hidden = folga < 8;
      if (nav.hidden) return;
      var x = rail.scrollLeft;
      btns.forEach(function (b) {
        var pra = Number(b.dataset.dir);
        b.disabled = pra < 0 ? x <= 4 : x >= folga - 4;
      });
    };

    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        /* um passo é quase uma tela de tira: o snap arremata no slide certo */
        rail.scrollBy({ left: Number(b.dataset.dir) * rail.clientWidth * 0.82,
                        behavior: quieter ? 'auto' : 'smooth' });
      });
    });

    rail.addEventListener('scroll', pinta, { passive: true });
    window.addEventListener('resize', pinta);
    /* as tiras das outras obras nascem dentro de um <details> fechado: no
       carregamento elas não têm largura nenhuma, então o estado das setas só
       faz sentido depois que a obra é aberta */
    var caixa = rail.closest('details');
    if (caixa) caixa.addEventListener('toggle', pinta);
    /* as fotos entram com loading="lazy": a largura da tira muda quando elas
       chegam, então o estado das setas é refeito a cada carregamento */
    rail.querySelectorAll('img').forEach(function (im) {
      if (!im.complete) im.addEventListener('load', pinta, { once: true });
    });
    pinta();
  });

  /* --- Credenciamentos: um nome aceso de cada vez ------------------------ */
  var names = document.querySelectorAll('.creds__name');
  if (names.length && !quieter) {
    var at = 0, timer = null;
    var creds = document.querySelector('.creds');

    var step = function () {
      names.forEach(function (n) { n.classList.remove('is-lit'); });
      names[at].classList.add('is-lit');
      at = (at + 1) % names.length;
    };

    if (hasIO && creds) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && !timer) { step(); timer = setInterval(step, 1800); }
          else if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
        });
      }, { threshold: 0.2 }).observe(creds);
    } else {
      step(); setInterval(step, 1800);
    }
  }

  /* --- Formulário de contato --------------------------------------------
     Com a chave de envio preenchida, a mensagem vai por e-mail. Sem ela, em
     vez de um formulário morto, a mensagem segue pelo WhatsApp — e o botão
     avisa isso antes do clique. Sem script, o POST nativo continua valendo. */
  var form = document.getElementById('form-contato');
  if (form) {
    var campoChave = form.querySelector('[name="access_key"]');
    var status = form.querySelector('.form__status');
    var send = form.querySelector('.form__send');
    var lead = form.querySelector('.form__lead');
    var chave = campoChave ? campoChave.value.trim() : '';
    var FONE = '5511912462998';

    var diz = function (texto, estado) {
      if (!status) return;
      status.textContent = texto;
      if (estado) status.setAttribute('data-state', estado);
      else status.removeAttribute('data-state');
    };

    var valores = function () {
      var d = {};
      ['nome', 'email', 'telefone', 'mensagem'].forEach(function (n) {
        var el = form.elements[n];
        d[n] = el ? el.value.trim() : '';
      });
      return d;
    };

    if (!chave) {
      form.removeAttribute('action');
      form.removeAttribute('method');
      if (send) send.textContent = 'Enviar pelo WhatsApp';
      if (lead) lead.textContent =
        'Conte o que você precisa: a mensagem abre no WhatsApp já escrita.';
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.reportValidity && !form.reportValidity()) return;
      var d = valores();

      if (!chave) {
        var txt = 'Olá! Vim pelo site da Connect-Air.\n\n' +
                  'Nome: ' + d.nome + '\nE-mail: ' + d.email +
                  '\nTelefone: ' + d.telefone + '\n\n' + d.mensagem;
        window.open('https://wa.me/' + FONE + '?text=' + encodeURIComponent(txt),
                    '_blank', 'noopener');
        diz('Pronto: sua mensagem foi aberta no WhatsApp.');
        return;
      }

      if (send) send.disabled = true;
      diz('Enviando\u2026');
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          access_key: chave,
          subject: 'Novo contato pelo site da Connect-Air',
          from_name: 'Site Connect-Air',
          nome: d.nome, email: d.email, telefone: d.telefone, mensagem: d.mensagem
        })
      }).then(function (r) { return r.json(); }).then(function (r) {
        if (!r || !r.success) throw new Error('recusado');
        form.reset();
        diz('Mensagem enviada. A Connect-Air retorna em breve.');
      }).catch(function () {
        diz('Não consegui enviar agora. Chame no WhatsApp: +55 11 91246-2998.', 'erro');
      }).then(function () { if (send) send.disabled = false; });
    });
  }
})();

(() => {
  'use strict';
  const eu = document.currentScript.dataset;
  const $ = (s, el = document) => el.querySelector(s);
  const wa = m => `https://wa.me/${eu.wa}?text=${encodeURIComponent(m)}`;

  // Menu no celular
  const botao = $('.menu-b'), menu = $('#menu');
  const abrir = v => { botao.setAttribute('aria-expanded', v); menu.classList.toggle('aberto', v); };
  botao.addEventListener('click', () => abrir(botao.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) abrir(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('aberto')) { abrir(false); botao.focus(); } });

  // Fases da empresa (início)
  const niveis = $('.niveis');
  if (niveis) niveis.addEventListener('change', e => {
    const d = e.target.dataset, a = $('.fase-d a');
    niveis.dataset.nivel = e.target.value;
    $('.fase-d h2').textContent = d.t; $('.fase-d p').textContent = d.p; a.textContent = d.r; a.href = wa(d.m);
  });

  // Links que já escolhem o assunto do formulário
  const form = $('#form'), assunto = $('#assunto');
  const escolher = v => { if (assunto && [...assunto.options].some(o => o.value === v)) assunto.value = v; };
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-assunto]'); if (!a) return;
    if (form) { fechar(); escolher(a.dataset.assunto); }
    else try { sessionStorage.setItem('assunto', a.dataset.assunto); } catch { /* sem armazenamento */ }
  });
  if (form) try { escolher(sessionStorage.getItem('assunto')); sessionStorage.removeItem('assunto'); } catch { /* sem armazenamento */ }

  // Formulário: valida, monta a mensagem e abre WhatsApp ou e-mail. Nada é enviado a este site.
  const pronto = $('#pronto');
  function fechar() { form.hidden = false; pronto.hidden = true; }
  const erro = (campo, texto) => {
    const p = $('#e-' + campo.id); p.textContent = texto; p.hidden = !texto;
    texto ? campo.setAttribute('aria-invalid', 'true') : campo.removeAttribute('aria-invalid');
    return !texto;
  };
  if (form) {
    const nome = $('#nome');
    const regras = [[nome, () => nome.value.trim().length >= 2 ? '' : 'Escreva seu nome, com pelo menos 2 letras.'], [assunto, () => assunto.value ? '' : 'Escolha um assunto na lista.']];
    regras.forEach(([c, r]) => c.addEventListener('input', () => { if (c.hasAttribute('aria-invalid')) erro(c, r()); }));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const ruins = regras.filter(([c, r]) => !erro(c, r()));
      if (ruins.length) return ruins[0][0].focus();
      const email = e.submitter && e.submitter.value === 'email';
      const tema = assunto.selectedOptions[0].text, sit = $('#situacao').value, msg = $('#mensagem').value.trim();
      const texto = [`Olá! Sou ${nome.value.trim()} e vim pelo site da JG Contabilidade.`, `Assunto: ${tema}`, sit && `Situação da empresa: ${sit}`, msg && `\n${msg}`].filter(Boolean).join('\n');
      const link = email ? `mailto:${eu.email}?subject=${encodeURIComponent('Site: ' + tema)}&body=${encodeURIComponent(texto)}` : wa(texto);
      $('#pronto-t').textContent = email ? 'Sua mensagem foi aberta no programa de e-mail. Confira e toque em enviar por lá para ela chegar à equipe.' : 'Sua mensagem foi aberta no WhatsApp. Confira e toque em enviar por lá para ela chegar à equipe.';
      $('#pronto-m').textContent = texto;
      const a = $('#pronto-a'); a.href = link; a.textContent = email ? 'Abrir o e-mail de novo' : 'Abrir o WhatsApp de novo';
      form.hidden = true; pronto.hidden = false; pronto.focus();
      if (email) location.href = link; else window.open(link, '_blank', 'noopener');
      if (window.gtag) gtag('event', 'generate_lead', { method: email ? 'email' : 'whatsapp', topic: assunto.value });
    });
    $('#voltar').addEventListener('click', () => { fechar(); $('#mensagem').focus(); });
  }

  // O botão flutuante sai de cena onde já existe contato na tela
  const flutua = $('.flutua'), vistos = new Set();
  const obs = new IntersectionObserver(es => { es.forEach(x => x.isIntersecting ? vistos.add(x.target) : vistos.delete(x.target)); flutua.classList.toggle('some', vistos.size > 0); });
  document.querySelectorAll('.hero-t .acoes, .contato, .fecho, .rodape').forEach(x => obs.observe(x));

  // Google Analytics só com ID configurado e depois da autorização
  if (eu.ga) {
    const ler = () => { try { return localStorage.getItem('cookies'); } catch { return null; } };
    const ligar = () => {
      window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
      gtag('js', new Date()); gtag('config', eu.ga);
      const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(eu.ga); document.head.append(s);
    };
    const perguntar = () => {
      if ($('.cookies')) return;
      const d = document.createElement('section'); d.className = 'cookies'; d.setAttribute('aria-label', 'Preferências de cookies');
      d.innerHTML = '<p>Podemos usar cookies do Google Analytics para medir o uso do site?</p><div class="acoes"><button type="button" class="bt bt-linha-e" value="nao">Recusar</button><button type="button" class="bt bt-linha-e" value="sim">Permitir</button></div>';
      d.addEventListener('click', e => {
        const v = e.target.value; if (!v) return;
        const antes = ler(); try { localStorage.setItem('cookies', v); } catch { /* sem armazenamento */ }
        d.remove();
        if (v === 'sim' && antes !== 'sim') ligar();
        if (v === 'nao' && antes === 'sim') {
          const dom = location.hostname.split('.').slice(-2).join('.');
          document.cookie.split('; ').map(k => k.split('=')[0]).filter(k => k.startsWith('_ga')).forEach(k => { for (const x of ['', ';domain=' + location.hostname, ';domain=.' + dom]) document.cookie = `${k}=;max-age=0;path=/${x}`; });
          location.reload();
        }
      });
      document.body.append(d);
    };
    const v = ler(); if (v === 'sim') ligar(); else if (v !== 'nao') perguntar();
    const b = $('[data-cookies]'); if (b) b.addEventListener('click', perguntar);
  }
})();

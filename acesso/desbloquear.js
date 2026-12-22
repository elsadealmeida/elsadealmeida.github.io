/**
 * Páginas reservadas: pede a senha e decifra o conteúdo no navegador.
 * O conteúdo publicado está cifrado (AES-256-GCM); a chave é calculada a partir da
 * senha (PBKDF2-SHA256). A senha nunca é enviada nem guardada: só a chave calculada
 * fica no navegador, até fechar o separador ou, se a pessoa quiser, de forma permanente.
 * Ver ferramentas/proteger-paginas.mjs.
 */
(function () {
  'use strict';
  var CHAVE = 'paginas-reservadas';
  var dados = document.getElementById('conteudo-reservado');
  var form = document.getElementById('form-acesso');
  if (!dados || !form) return;
  var campo = form.querySelector('input[name=senha]');
  var memorizar = form.querySelector('input[name=memorizar]');
  var botao = form.querySelector('button');
  var erro = document.getElementById('erro-acesso');

  function bytes(b64) { return Uint8Array.from(atob(b64), function (c) { return c.charCodeAt(0); }); }
  function texto64(buf) { return btoa(String.fromCharCode.apply(null, new Uint8Array(buf))); }
  function guardada() {
    try { return sessionStorage.getItem(CHAVE) || localStorage.getItem(CHAVE); } catch (e) { return null; }
  }
  function esquecer() {
    try { sessionStorage.removeItem(CHAVE); localStorage.removeItem(CHAVE); } catch (e) { /* sem armazenamento */ }
  }
  function guardar(valor) {
    try { (memorizar.checked ? localStorage : sessionStorage).setItem(CHAVE, valor); } catch (e) { /* sem armazenamento */ }
  }

  async function calcular(senha) {
    var base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha.normalize('NFC').trim()), 'PBKDF2', false, ['deriveBits']);
    return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(dados.dataset.sal), iterations: Number(dados.dataset.iteracoes) }, base, 256);
  }
  async function abrir(chave, iv, contexto, cifrado) {
    var k = await crypto.subtle.importKey('raw', chave, 'AES-GCM', false, ['decrypt']);
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(iv), additionalData: new TextEncoder().encode(contexto) }, k, bytes(cifrado));
  }
  // Cada senha da lista abre a mesma chave do conteúdo; experimentam-se todas.
  async function decifrar(chave) {
    var lista = dados.dataset.chaves.split(' ');
    for (var i = 0; i < lista.length; i++) {
      var p = lista[i].split('.');
      var conteudo;
      try { conteudo = await abrir(chave, p[0], 'chave', p[1]); } catch (e) { continue; }
      return new TextDecoder().decode(await abrir(conteudo, dados.dataset.iv, dados.dataset.pagina, dados.textContent.trim()));
    }
    throw new Error('senha');
  }

  function mostrar(html) {
    if (dados.dataset.modo === 'documento') {
      document.open(); document.write(html); document.close();
      return;
    }
    var main = document.getElementById('conteudo');
    main.innerHTML = html;
    // Scripts inseridos por innerHTML não correm: são recriados.
    main.querySelectorAll('script').forEach(function (s) {
      var n = document.createElement('script');
      for (var i = 0; i < s.attributes.length; i++) n.setAttribute(s.attributes[i].name, s.attributes[i].value);
      if (s.src) n.src = s.src + (s.src.indexOf('?') < 0 ? '?' : '&') + 'desbloqueada';
      n.textContent = s.textContent;
      s.replaceWith(n);
    });
    var barra = document.createElement('div');
    barra.className = 'contentor barra-acesso';
    barra.innerHTML = '<span>Conteúdo reservado, aberto com senha.</span> <button type="button" class="botao botao--pequeno">Bloquear novamente</button>';
    barra.querySelector('button').addEventListener('click', function () { esquecer(); location.reload(); });
    main.prepend(barra);
    main.focus({ preventScroll: true });
  }
  function avisar(msg) { erro.textContent = msg; erro.hidden = !msg; }

  if (!window.crypto || !crypto.subtle) {
    avisar('Este navegador não permite abrir conteúdo reservado. Atualize-o ou use outro.');
    botao.disabled = true;
    return;
  }

  form.addEventListener('submit', async function (ev) {
    ev.preventDefault();
    avisar('');
    if (!campo.value.trim()) { avisar('Escreva a senha.'); campo.focus(); return; }
    botao.disabled = true; botao.textContent = 'A abrir…';
    var html = null;
    var chave;
    try { chave = await calcular(campo.value); html = await decifrar(chave); } catch (e) { html = null; }
    botao.disabled = false; botao.textContent = 'Abrir página';
    if (html === null) {
      avisar('Senha incorreta. Verifique e tente de novo.');
      campo.setAttribute('aria-invalid', 'true');
      campo.select();
      return;
    }
    guardar(texto64(chave));
    mostrar(html);
  });

  var anterior = guardada();
  if (anterior) {
    (async function () {
      var html;
      try { html = await decifrar(bytes(anterior)); } catch (e) { esquecer(); return; } // a senha mudou
      mostrar(html);
    })();
  }
})();

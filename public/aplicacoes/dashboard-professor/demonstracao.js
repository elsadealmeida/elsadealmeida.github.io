/**
 * Demonstração da aplicação «Dashboard do Professor» no portefólio.
 *
 * Substitui o armazenamento do Claude por uma base de dados em memória, carregada a partir de
 * ./dados.json (dados FICTÍCIOS, criados apenas para mostrar o funcionamento da aplicação).
 * O visitante pode experimentar a aplicação, mas nada é guardado: ao recarregar a página,
 * a demonstração volta ao estado inicial. Não há ligação a nenhum servidor.
 * Deve ser carregado antes do script da aplicação.
 */
(function () {
  'use strict';
  var UTILIZADOR = 'demonstracao';
  var BASE = 'data/users/' + UTILIZADOR + '/app';
  var COLECOES = ['classes', 'students', 'instruments', 'finals', 'templates'];
  var gerar = /[?&]gerar=1\b/.test(location.search); // usado só para criar o ficheiro de dados

  var docs = new Map();      // caminho → objeto
  var ouvintes = new Set();  // { tipo: 'doc'|'col', caminho, cb }

  function copia(v) { return v == null ? v : JSON.parse(JSON.stringify(v)); }
  function fundir(a, b) {
    if (!a || typeof a !== 'object' || Array.isArray(a) || !b || typeof b !== 'object' || Array.isArray(b)) return copia(b);
    var r = copia(a);
    Object.keys(b).forEach(function (k) { r[k] = fundir(r[k], b[k]); });
    return r;
  }
  function pai(caminho) { return caminho.slice(0, caminho.lastIndexOf('/')); }
  function instDoc(caminho) {
    var v = docs.get(caminho);
    return { id: caminho.split('/').pop(), exists: v !== undefined, metadata: { fromCache: false },
      data: function () { return copia(v); } };
  }
  function instCol(caminho, ordem, limite) {
    var lista = [];
    docs.forEach(function (v, k) { if (pai(k) === caminho) lista.push(instDoc(k)); });
    if (ordem) lista.sort(function (a, b) {
      var x = a.data()[ordem.campo], y = b.data()[ordem.campo];
      var c = x < y ? -1 : x > y ? 1 : 0; return ordem.desc ? -c : c;
    });
    if (limite) lista = lista.slice(0, limite);
    return { docs: lista, empty: !lista.length, size: lista.length, metadata: { fromCache: false } };
  }
  function avisar(caminho) {
    setTimeout(function () {
      ouvintes.forEach(function (o) {
        if (o.tipo === 'doc' && o.caminho === caminho) o.cb(instDoc(caminho));
        if (o.tipo === 'col' && o.caminho === pai(caminho)) o.cb(instCol(o.caminho));
      });
    }, 0);
  }
  function ref(caminho) {
    return {
      id: caminho.split('/').pop(), path: caminho,
      get: function () { return Promise.resolve(instDoc(caminho)); },
      onSnapshot: function (cb) {
        var o = { tipo: 'doc', caminho: caminho, cb: cb }; ouvintes.add(o);
        setTimeout(function () { cb(instDoc(caminho)); }, 0);
        return function () { ouvintes.delete(o); };
      },
      set: function (v) { docs.set(caminho, copia(v)); avisar(caminho); return Promise.resolve(); },
      update: function (v) { docs.set(caminho, fundir(docs.get(caminho) || {}, v)); avisar(caminho); return Promise.resolve(); },
      delete: function () { docs.delete(caminho); avisar(caminho); return Promise.resolve(); },
      collection: function (nome) { return colecao(caminho + '/' + nome); }
    };
  }
  function colecao(caminho, ordem, limite) {
    var q = {
      doc: function (id) { return ref(caminho + '/' + id); },
      orderBy: function (campo, dir) { return colecao(caminho, { campo: campo, desc: dir === 'desc' }, limite); },
      limit: function (n) { return colecao(caminho, ordem, n); },
      where: function () { return q; },
      get: function () { return Promise.resolve(instCol(caminho, ordem, limite)); },
      onSnapshot: function (cb) {
        var o = { tipo: 'col', caminho: caminho, cb: cb }; ouvintes.add(o);
        setTimeout(function () { cb(instCol(caminho, ordem, limite)); }, 0);
        return function () { ouvintes.delete(o); };
      },
      add: function (v) { var id = 'x' + Math.random().toString(36).slice(2, 10); return ref(caminho + '/' + id).set(v).then(function () { return ref(caminho + '/' + id); }); }
    };
    return q;
  }
  var db = { doc: function (c) { return ref(c); }, collection: function (c) { return colecao(c); } };

  function carregar(o) {
    if (!o || o.app !== 'Dashboard do Professor') return;
    if (o.settings) docs.set(BASE, copia(o.settings));
    COLECOES.forEach(function (n) {
      (o[n] || []).forEach(function (d) { if (d && d.id) docs.set(BASE + '/' + n + '/' + d.id, copia(d)); });
    });
  }
  var pronto = gerar ? Promise.resolve() : fetch('./dados.json', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : null; }).then(carregar).catch(function () {});

  // Usado apenas para criar dados.json (abrir com ?gerar=1 e chamar esta função).
  window.__exportarDemonstracao = function () {
    var o = { app: 'Dashboard do Professor', schemaVersion: 2, exportedAt: new Date().toISOString(), settings: copia(docs.get(BASE)) };
    COLECOES.forEach(function (n) { o[n] = instCol(BASE + '/' + n).docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }); });
    return o;
  };

  var transferencias = {
    save: function (p) {
      var blob = p.data instanceof Blob ? p.data : new Blob([p.data]);
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = p.filename || 'ficheiro';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      return Promise.resolve();
    }
  };
  var utilizador = { id: function () { return Promise.resolve(UTILIZADOR); } };

  window.claude = {
    use: function (nome) {
      return pronto.then(function () {
        if (nome === 'db') return db;
        if (nome === 'user') return utilizador;
        if (nome === 'downloads') return transferencias;
        return null;
      });
    }
  };

  if (!gerar) {
    var faixa = function () {
      if (document.getElementById('faixa-demonstracao')) return;
      var d = document.createElement('div');
      d.id = 'faixa-demonstracao'; d.setAttribute('role', 'note');
      d.textContent = 'Demonstração com dados fictícios: pode experimentar à vontade, mas nada é guardado (ao recarregar, a demonstração recomeça).';
      d.style.cssText = 'position:sticky;top:0;z-index:2147483000;background:#f6e7a8;color:#1b1a17;font:600 13px/1.4 system-ui,sans-serif;padding:6px 12px;text-align:center;border-bottom:1px solid #1b1a17';
      document.body.insertBefore(d, document.body.firstChild);
    };
    if (document.body) faixa(); else document.addEventListener('DOMContentLoaded', faixa);
  }
})();

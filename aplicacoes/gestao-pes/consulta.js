/**
 * Versão de consulta da aplicação «Gestão da PES».
 *
 * Substitui a base de dados do Claude por uma leitura do ficheiro ./dados.json
 * (cópia de segurança exportada pela própria aplicação). Tudo é só de leitura:
 * qualquer tentativa de gravar é recusada, e um site estático não guarda nada
 * do que um visitante faça. Deve ser carregado antes dos scripts da aplicação.
 */
(function () {
  'use strict';
  var MSG_SO_LEITURA = 'Versão de consulta: os dados não podem ser alterados aqui.';

  // Na versão reservada, os dados vêm dentro da própria página, que é publicada cifrada.
  var origem = '__pesDados' in window
    ? Promise.resolve(window.__pesDados)
    : fetch('./dados.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; });
  var pedido = origem
    .then(function (o) {
      if (!o || o.formato !== 'pes-flup-backup' || !o.config) return null;
      window.__pesConsulta = { criadoEm: o.criadoEm || null };
      return o;
    })
    .catch(function () { return null; });

  function copia(v) { return v == null ? v : JSON.parse(JSON.stringify(v)); }
  function recusar() {
    var e = new Error(MSG_SO_LEITURA); e.code = 'read_only';
    return Promise.reject(e);
  }
  function agruparPorMes(lista) {
    var g = {};
    (lista || []).forEach(function (r) {
      if (!r || !r.id) return;
      var k = String(r.data || '0000-00').slice(0, 7);
      (g[k] = g[k] || {})[r.id] = r;
    });
    return g;
  }
  function instantaneoDoc(id, valor) {
    return { id: id, exists: valor != null, data: function () { return copia(valor) || undefined; } };
  }

  function criarDb(o) {
    var colecoes = {
      aulas: agruparPorMes(o.aulas),
      extras: agruparPorMes(o.extras),
      historico: { todo: { entries: o.historico || [] } },
      pes: { config: o.config }
    };
    function docsDe(nome) {
      var g = colecoes[nome] || {};
      return Object.keys(g).map(function (k) {
        var v = nome === 'aulas' || nome === 'extras' ? { items: g[k] } : g[k];
        return instantaneoDoc(k, v);
      });
    }
    function doc(caminho) {
      var p = String(caminho).split('/');
      var g = colecoes[p[0]] || {};
      var v = nomeValor(p[0], g[p[1]]);
      return {
        id: p[1],
        get: function () { return Promise.resolve(instantaneoDoc(p[1], v)); },
        onSnapshot: function (ok) { setTimeout(function () { ok(instantaneoDoc(p[1], v)); }, 0); return function () {}; },
        set: recusar, update: recusar, delete: recusar
      };
    }
    function nomeValor(col, v) { return v == null ? null : (col === 'aulas' || col === 'extras' ? { items: v } : v); }
    function collection(nome) {
      var consulta = {
        get: function () { var d = docsDe(nome); return Promise.resolve({ docs: d, empty: !d.length, size: d.length }); },
        onSnapshot: function (ok) { setTimeout(function () { var d = docsDe(nome); ok({ docs: d, empty: !d.length, size: d.length }); }, 0); return function () {}; },
        doc: function (id) { return doc(nome + '/' + id); },
        add: recusar,
        where: function () { return consulta; }, orderBy: function () { return consulta; }, limit: function () { return consulta; }
      };
      return consulta;
    }
    return Object.freeze({ doc: doc, collection: collection });
  }

  var utilizador = Object.freeze({
    canEdit: function () { return Promise.resolve(false); },
    id: function () { return Promise.resolve('visitante'); }
  });

  // Descargas (Excel, reflexões, cópia) feitas diretamente no navegador.
  var descargas = Object.freeze({
    save: function (o) {
      var blob = o.data instanceof Blob ? o.data : new Blob([o.data], { type: 'text/plain;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = o.filename || 'ficheiro';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      return Promise.resolve();
    }
  });

  window.claude = Object.freeze({
    use: function (nome) {
      if (nome === 'db') return pedido.then(function (o) { return o ? criarDb(o) : null; });
      if (nome === 'user') return Promise.resolve(utilizador);
      if (nome === 'downloads') return Promise.resolve(descargas);
      return Promise.resolve(null);
    }
  });

  // Sem dados publicados: mostrar uma mensagem em vez de uma aplicação vazia.
  pedido.then(function (o) {
    if (o) return;
    var aviso = document.createElement('div');
    aviso.setAttribute('role', 'status');
    aviso.style.cssText = 'position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:24px;background:#f2f4f7;color:#18212c;font:16px/1.5 "IBM Plex Sans",system-ui,sans-serif;text-align:center';
    aviso.innerHTML = '<div style="max-width:32rem"><h1 style="font-size:1.4rem;margin:0 0 .5rem">Dados ainda não publicados</h1>' +
      '<p style="margin:0 0 1rem">O painel da Gestão da PES será apresentado aqui depois de publicada a primeira cópia dos dados.</p>' +
      '<p style="margin:0"><a href="../../mestrado/2-ano/pes/gestao-e-registo/" style="color:#2f4f78">Voltar ao portefólio</a></p></div>';
    (document.body || document.documentElement).appendChild(aviso);
  });
})();

/* Pink Plume: a small runtime for the bubble home page.
   The home page was designed as a prototype whose markup uses {{bindings}}, <sc-for> lists, on… handlers and ref="{{…}}".
   This draws that markup once, then keeps every binding up to date whenever the page's state changes. */
(function () {
  'use strict';

  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; this.__q = false; }
    setState(p, cb) {
      Object.assign(this.state, typeof p === 'function' ? p(this.state, this.props) : p);
      if (cb) this.__cbs = (this.__cbs || []).concat(cb);
      if (!this.__q && this.__render) { this.__q = true; Promise.resolve().then(() => { this.__q = false; this.__render(); const c = this.__cbs; this.__cbs = null; if (c) c.forEach((f) => f()); }); }
    }
  }
  window.DCLogic = DCLogic;

  const RE = /\{\{\s*([^}]+?)\s*\}\}/g, HAS = /\{\{/;
  const get = (path, vals, scope) => { const ks = path.split('.'); let v = ks[0] in scope ? scope[ks[0]] : vals[ks[0]]; for (let i = 1; i < ks.length && v != null; i++) v = v[ks[i]]; return v; };
  const fill = (tpl, vals, scope) => { const m = tpl.match(/^\{\{\s*([^}]+?)\s*\}\}$/); if (m) return get(m[1], vals, scope); return tpl.replace(RE, (_, k) => { const v = get(k, vals, scope); return v == null ? '' : String(v); }); };
  const EV = (n) => n.slice(2).toLowerCase();   // onPointerDown → pointerdown

  // compile one node into a function that brings it up to date: (vals, scope) => void
  function compile(node, refs) {
    if (node.nodeType === 3) { const t = node.nodeValue; if (!HAS.test(t)) return null; return (vals, scope) => { const v = fill(t, vals, scope); const s = v == null ? '' : String(v); if (node.nodeValue !== s) node.nodeValue = s; }; }
    if (node.nodeType !== 1) return null;
    if (node.localName === 'sc-for') return compileFor(node, refs);
    const ups = [];
    for (const a of Array.from(node.attributes)) {
      const n = a.name, t = a.value; if (!HAS.test(t)) continue;
      if (/^on[a-z]/i.test(n) && n.length > 2) {   // a handler: always call the newest function that the bindings give
        node.removeAttribute(n); const box = { f: null }; node.addEventListener(EV(n), (e) => { if (typeof box.f === 'function') box.f(e); });
        ups.push((vals, scope) => { box.f = fill(t, vals, scope); });
      } else if (n === 'ref') {
        node.removeAttribute(n); let done = false; ups.push((vals, scope) => { if (done) return; done = true; const f = fill(t, vals, scope); if (typeof f === 'function') refs.push(() => f(node)); });
      } else {
        ups.push((vals, scope) => { const v = fill(t, vals, scope); const s = v == null ? '' : String(v); if (node.getAttribute(n) !== s) node.setAttribute(n, s);
          if (n === 'value' && 'value' in node && document.activeElement !== node && node.value !== s) node.value = s; });
      }
    }
    for (const ch of Array.from(node.childNodes)) { const u = compile(ch, refs); if (u) ups.push(u); }
    return ups.length ? (vals, scope) => { for (const u of ups) u(vals, scope); } : null;
  }

  // <sc-for list="{{items}}" as="x">…</sc-for>: one copy of its contents for each item, kept and updated in place
  function compileFor(node, refs) {
    const listT = node.getAttribute('list') || '', as = node.getAttribute('as') || 'item', tpl = Array.from(node.childNodes).map((c) => c.cloneNode(true));
    const start = document.createComment('for'), end = document.createComment('/for'); node.replaceWith(start, end);
    const rows = [];   // each: { nodes, up }
    return (vals, scope) => {
      const list = fill(listT, vals, scope) || [];
      while (rows.length > list.length) rows.pop().nodes.forEach((n) => n.remove());
      while (rows.length < list.length) { const nodes = tpl.map((c) => c.cloneNode(true)), ups = nodes.map((n) => compile(n, refs)).filter(Boolean); nodes.forEach((n) => end.parentNode.insertBefore(n, end)); rows.push({ nodes, up: (v, s) => ups.forEach((u) => u(v, s)) }); }
      rows.forEach((r, i) => r.up(vals, Object.assign({}, scope, { [as]: list[i] })));
    };
  }

  // draw a component from a <template> into a host element, and keep it up to date
  window.PPMount = function (host, tplEl, Comp) {
    const comp = new Comp({}); host.innerHTML = ''; host.appendChild(tplEl.content.cloneNode(true));
    const refs = [], ups = Array.from(host.childNodes).map((n) => compile(n, refs)).filter(Boolean);
    comp.__render = () => { const vals = comp.renderVals(); ups.forEach((u) => u(vals, {})); while (refs.length) refs.shift()(); };
    comp.__render();
    if (comp.componentDidMount) comp.componentDidMount();
    return comp;
  };
})();

const panel = document.querySelector("#panel");
const status = document.querySelector("#status");
const heading = document.querySelector("#view-title");
const titles = { dashboard: "Resumen de inventario", products: "Productos", movements: "Movimientos", categories: "Categorías" };
const format = new Intl.NumberFormat("es-CL");
const dates = new Intl.DateTimeFormat("es-CL", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
const state = { view: "", page: 1, q: "", active: "true", type: "", categoryId: "", categoryOptions: [] };
let controller;
let serial = 0;
function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = String(text);
  if (className) node.className = className;
  return node;
}
function append(parent, ...children) { parent.append(...children); return parent; }
function number(n) { return format.format(n); }
function date(value) { const d = new Date(value); return Number.isNaN(d.getTime()) ? "—" : dates.format(d) + " UTC"; }
function pill(text, type) { return el("span", text, "pill " + type); }
function button(label, fn, primary = false) {
  const b = el("button", label, primary ? "primary" : "");
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}
async function get(path, signal) {
  const response = await fetch("/api/" + path, { signal, headers: { Accept: "application/json" }, cache: "no-store" });
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response.json();
}
function section(title, subtitle) {
  const s = el("section", undefined, "section");
  const h = el("div", undefined, "section-head");
  append(h, el("h2", title), el("span", subtitle, "muted"));
  return append(s, h);
}
function table(headers, rows, emptyText) {
  if (!rows.length) return el("p", emptyText, "empty");
  const wrapper = el("div", undefined, "table-wrap");
  wrapper.tabIndex = 0;
  wrapper.setAttribute("role", "region");
  wrapper.setAttribute("aria-label", "Tabla desplazable horizontalmente");
  const t = el("table");
  const tr = el("tr");
  for (const h of headers) { const th = el("th", h); th.scope = "col"; tr.append(th); }
  t.append(append(el("thead"), tr));
  const body = el("tbody");
  for (const row of rows) {
    const line = el("tr");
    for (const value of row) {
      const td = el("td");
      if (value instanceof Node) td.append(value); else td.textContent = String(value);
      line.append(td);
    }
    body.append(line);
  }
  return append(wrapper, append(t, body));
}
function nameCell(name, detail) { return append(el("div"), el("strong", name), el("small", detail)); }
function movementRows(items) {
  return items.map(m => [nameCell(m.product.name, m.product.sku), pill(m.type === "IN" ? "Entrada" : "Salida", m.type === "IN" ? "ok" : "off"), (m.type === "IN" ? "+" : "−") + number(m.quantity), m.reason, date(m.createdAt)]);
}
function productRows(items) {
  return items.map(p => [nameCell(p.name, p.sku), p.category.name, number(p.stock), number(p.minStock), p.active ? p.stock <= p.minStock ? pill("Stock bajo", "low") : pill("Disponible", "ok") : pill("Inactivo", "off")]);
}
function dashboard(data) {
  const metrics = el("div", undefined, "metrics");
  for (const [label, value, alert] of [["Productos activos",data.activeProducts,false],["Unidades en stock",data.totalStock,false],["Stock bajo",data.lowStockProducts,true]]) {
    metrics.append(append(el("article", undefined, "metric" + (alert ? " alert" : "")), el("p", label), el("strong", number(value))));
  }
  const s = section("Movimientos recientes", "Últimos 10 · UTC");
  s.append(table(["Producto","Tipo","Unidades","Motivo","Fecha"], movementRows(data.recentMovements), "No hay movimientos registrados."));
  panel.replaceChildren(metrics, s);
}
function field(label, control) { const l = el("label", undefined, "field"); l.append(el("span", label), control); return l; }
function select(items, selected) {
  const s = el("select");
  for (const [value, title] of items) { const o = el("option", title); o.value = value; s.append(o); }
  s.value = selected; return s;
}
function filters(view) {
  const form = el("form", undefined, "filters");
  let search, active, type, category;
  if (view !== "movements") {
    search = el("input"); search.type = "search"; search.maxLength = 100; search.value = state.q; search.placeholder = view === "products" ? "Nombre o SKU" : "Nombre";
    form.append(field("Buscar", search));
  }
  if (view === "products") {
    active = select([["true","Activos"],["false","Inactivos"],["all","Todos"]], state.active);
    category = select([["","Todas"],...state.categoryOptions.map(c => [c.id,c.name])], state.categoryId);
    form.append(field("Estado", active), field("Categoría", category));
  }
  if (view === "movements") {
    type = select([["","Todos"],["IN","Entradas"],["OUT","Salidas"]], state.type);
    form.append(field("Tipo de movimiento", type));
  }
  const submit = el("button", "Aplicar filtros", "primary"); submit.type = "submit";
  form.append(submit, button("Limpiar", () => { state.q = ""; state.active = "true"; state.type = ""; state.categoryId = ""; state.page = 1; load(true); }));
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (search) state.q = search.value.trim();
    if (active) state.active = active.value;
    if (category) state.categoryId = category.value;
    if (type) state.type = type.value;
    state.page = 1;
    load(true);
  });
  return form;
}
function pager(p) {
  const root = el("div", undefined, "pager");
  const previous = button("Anterior", () => { state.page--; load(true); });
  const next = button("Siguiente", () => { state.page++; load(true); });
  previous.disabled = p.page <= 1; next.disabled = p.page >= p.pages;
  append(root, el("span", p.total ? "Página " + p.page + " de " + p.pages + " · " + number(p.total) + " registros" : "0 registros", "muted"), append(el("div"), previous, next));
  return root;
}
function listing(view, data) {
  const s = section(titles[view], "Consulta de solo lectura");
  s.append(filters(view));
  if (view === "products") s.append(table(["Producto","Categoría","Stock","Mínimo","Estado"], productRows(data.data), "No hay productos con estos filtros."));
  else if (view === "movements") s.append(table(["Producto","Tipo","Unidades","Motivo","Fecha (UTC)"], movementRows(data.data), "No hay movimientos con estos filtros."));
  else s.append(table(["Categoría","Fecha de creación"], data.data.map(c => [c.name,date(c.createdAt)]), "No hay categorías."));
  s.append(pager(data.pagination));
  panel.replaceChildren(s);
}
async function load(focus = false) {
  controller?.abort(); controller = new AbortController();
  const signal = controller.signal;
  const request = ++serial;
  const view = state.view;
  panel.setAttribute("aria-busy", "true");
  status.className = ""; status.textContent = "Cargando datos…";
  panel.replaceChildren();
  try {
    if (view === "dashboard") {
      const data = await get("dashboard", signal);
      if (request !== serial) return;
      dashboard(data);
    } else {
      const q = new URLSearchParams({ page: String(state.page), limit: "10" });
      if (state.q && view !== "movements") q.set("q",state.q);
      if (view === "products") {
        q.set("active",state.active);
        if (state.categoryId) q.set("categoryId",state.categoryId);
      }
      if (view === "movements" && state.type) q.set("type",state.type);
      const requests = [get(view + "?" + q, signal)];
      if (view === "products") requests.push(get("categories?limit=100", signal));
      const [data, categories] = await Promise.all(requests);
      if (request !== serial) return;
      if (categories) state.categoryOptions = categories.data;
      if (state.page > Math.max(1,data.pagination.pages)) { state.page = Math.max(1,data.pagination.pages); return load(focus); }
      listing(view,data);
    }
    status.textContent = "";
    if (focus) heading.focus();
  } catch (error) {
    if (signal.aborted || request !== serial) return;
    status.className = "error"; status.textContent = "No fue posible consultar la API. Verifica la conexión e inténtalo nuevamente.";
    panel.replaceChildren(button("Reintentar", () => load(true), true));
  } finally {
    if (request === serial) panel.setAttribute("aria-busy","false");
  }
}
function navigate() {
  const hash = location.hash.slice(1);
  if (hash === "content" && state.view) return;
  const view = Object.hasOwn(titles,hash) ? hash : "dashboard";
  Object.assign(state,{view,page:1,q:"",active:"true",type:"",categoryId:"",categoryOptions:[]});
  heading.textContent = titles[view];
  for (const a of document.querySelectorAll("nav a")) {
    if (a.dataset.view === view) a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current");
  }
  load(true);
}
window.addEventListener("hashchange",navigate);
navigate();

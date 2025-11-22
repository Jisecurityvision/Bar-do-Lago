/* BAR DO LAGO - Professional frontend app (localStorage) */
/* Data model:
  employees: [{id,name,pin,role}]
  items: [{id,name,unit,price,qty,threshold}]
  sales: [{id,idSale,itemId,qty,price,date,empId}]
  settings: {currentUserId}
*/
const LS_EMP = 'bdl_emp_v1';
const LS_ITEMS = 'bdl_items_v1';
const LS_SALES = 'bdl_sales_v1';
const LS_SETTINGS = 'bdl_settings_v1';

function uid(p='id'){return p+Math.random().toString(36).slice(2,9)}

function load(k){return JSON.parse(localStorage.getItem(k)||'null')}
function save(k,v){localStorage.setItem(k, JSON.stringify(v))}

function $(id){return document.getElementById(id)}
function q(sel){return document.querySelector(sel)}

function formatMoney(v){return Number(v).toFixed(2).replace('.',',')}

function ensureSeed(){
  if(!load(LS_EMP)){
    const emps = [
      {id:uid('emp_'), name:'Admin', pin:'0000', role:'admin'},
      {id:uid('emp_'), name:'Joao', pin:'1234', role:'garcom'}
    ];
    save(LS_EMP, emps);
  }
  if(!load(LS_ITEMS)){
    const items = [
      {id:uid('it_'), name:'Cerveja Pilsen 350ml', unit:'un', price:6.5, qty:50, threshold:6},
      {id:uid('it_'), name:'Refrigerante 2L', unit:'un', price:8.0, qty:20, threshold:5},
    ];
    save(LS_ITEMS, items);
  }
  if(!load(LS_SALES)) save(LS_SALES, []);
  if(!load(LS_SETTINGS)) save(LS_SETTINGS, {});
}

function showApp(){
  $('app').style.display='block';
  $('controls').style.display='none';
  renderUserInfo();
  refreshAll();
}

function renderUserInfo(){
  const settings = load(LS_SETTINGS)||{};
  if(settings.currentUserId){
    const emps = load(LS_EMP)||[];
    const u = emps.find(e=>e.id===settings.currentUserId);
    if(u){
      $('user-name').textContent = u.name;
      $('user-role').textContent = u.role;
      $('user-info').classList.remove('hidden');
      $('form-login').classList.add('hidden');
      $('btn-login').style.display='none';
    } else {
      $('user-info').classList.add('hidden');
      $('btn-login').style.display='block';
    }
  } else {
    $('user-info').classList.add('hidden');
    $('btn-login').style.display='block';
    $('form-login').classList.remove('hidden');
  }
}

// Employees
function saveEmployees(emps){ save(LS_EMP, emps); renderEmployees(); refreshSelects(); }
function renderEmployees(){
  const emps = load(LS_EMP)||[];
  const div = $('employees-list'); div.innerHTML='';
  emps.forEach(e=>{
    const el = document.createElement('div');
    el.className='small';
    el.innerHTML = `${e.name} (${e.role}) <button class="action-btn btn outline" onclick="editEmployee('${e.id}')">Editar</button> <button class="action-btn btn outline" onclick="removeEmployee('${e.id}')">Remover</button>`;
    div.appendChild(el);
  });
  // populate employee select
  const s = $('s-emp'); s.innerHTML='';
  emps.forEach(e=>{
    const opt=document.createElement('option'); opt.value=e.id; opt.text=e.name+' ('+e.role+')'; s.appendChild(opt);
  });
}

function editEmployee(id){
  const emps=load(LS_EMP)||[]; const e=emps.find(x=>x.id===id); if(!e) return;
  const name = prompt('Nome:', e.name); if(name===null) return;
  const pin = prompt('PIN:', e.pin || ''); if(pin===null) return;
  const role = prompt('Role (admin/garcom/caixa):', e.role) || e.role;
  e.name = name.trim() || e.name; e.pin = pin.trim() || e.pin; e.role=role;
  saveEmployees(emps);
}

function removeEmployee(id){
  if(!confirm('Remover funcionario?')) return;
  let emps = load(LS_EMP)||[]; emps = emps.filter(x=>x.id!==id); saveEmployees(emps);
}

// Products
function saveItems(items){ save(LS_ITEMS, items); populateInventoryTable(); refreshSelects(); }
function populateInventoryTable(filter=''){
  const items = (load(LS_ITEMS)||[]).filter(i=> i.name.toLowerCase().includes(filter.toLowerCase()));
  const tbody = q('#table-inventory tbody'); tbody.innerHTML='';
  items.forEach(it=>{
    const tr = document.createElement('tr');
    const alert = (it.threshold && it.qty<=it.threshold) ? '<span class="stock-low">Baixo</span>' : '';
    tr.innerHTML = `<td>${it.name}</td><td>${it.unit||''}</td><td>${it.price? 'R$ '+formatMoney(it.price): '-'}</td><td>${it.qty}</td><td>${alert}</td><td>
      <button class="action-btn btn outline" onclick="editItem('${it.id}')">Editar</button>
      <button class="action-btn btn outline" onclick="deleteItem('${it.id}')">Remover</button>
    </td>`;
    tbody.appendChild(tr);
  });
}

// Sales
function saveSales(sales){ save(LS_SALES, sales); populateSalesTable(); populateSummary(); }
function populateSalesTable(){
  const sales = (load(LS_SALES)||[]).slice().sort((a,b)=> new Date(b.date)-new Date(a.date));
  const tbody = q('#table-sales tbody'); tbody.innerHTML='';
  const items = load(LS_ITEMS)||[]; const emps = load(LS_EMP)||[];
  sales.forEach(s=>{
    const it = items.find(i=>i.id===s.itemId) || {name:s.name||'Produto removido'};
    const emp = emps.find(e=>e.id===s.empId) || {name:'-'};
    const val = Number(s.qty)*Number(s.price||0);
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${new Date(s.date).toLocaleString()}</td><td>${it.name}</td><td>${s.qty}</td><td>${s.price? 'R$ '+formatMoney(s.price): '-'}</td><td>R$ ${formatMoney(val)}</td><td>${emp.name}</td>`;
    tbody.appendChild(tr);
  });
  populateSummary();
}

function populateSummary(){
  const sales = load(LS_SALES)||[];
  const map = {};
  sales.forEach(s=>{
    const day = new Date(s.date).toISOString().slice(0,10);
    map[day] = map[day] || 0;
    map[day] += Number(s.qty)*Number(s.price||0);
  });
  const container = $('sales-summary'); container.innerHTML='';
  Object.keys(map).sort((a,b)=>b.localeCompare(a)).slice(0,30).forEach(d=>{
    const card=document.createElement('div'); card.className='card';
    card.innerHTML = `<div class="small">${d}</div><div><strong>R$ ${formatMoney(map[d])}</strong></div>`;
    container.appendChild(card);
  });
}

function refreshSelects(){
  const items = load(LS_ITEMS)||[];
  const e = $('e-item'); const s = $('s-item');
  e.innerHTML=''; s.innerHTML='';
  if(!items.length){
    const o=document.createElement('option'); o.text='- nenhum produto -'; e.appendChild(o); s.appendChild(o.cloneNode(true)); return;
  }
  items.forEach(it=>{
    const opt=document.createElement('option'); opt.value=it.id; opt.text=it.name+' ('+it.qty+')'; e.appendChild(opt);
    s.appendChild(opt.cloneNode(true));
  });
  populateInventoryTable();
  renderEmployees();
  populateSalesTable();
}

// CRUD handlers
function addItemForm(ev){
  ev.preventDefault();
  const name = $('p-name').value.trim(); const unit=$('p-unit').value.trim();
  const price=parseFloat(($('p-price').value||'').replace(',','.'))||0;
  const qty=parseInt($('p-qty').value||'0')||0; const threshold=parseInt($('p-threshold').value||'0')||0;
  if(!name) return alert('Nome obrigatorio');
  const items = load(LS_ITEMS)||[];
  const existing = items.find(i=>i.name.toLowerCase()===name.toLowerCase());
  if(existing){
    existing.unit=unit; existing.price=price; existing.qty=qty; existing.threshold=threshold;
  } else {
    items.push({id:uid('it_'), name, unit, price, qty, threshold});
  }
  saveItems(items);
  $('form-add').reset();
}

function editItem(id){
  const items = load(LS_ITEMS)||[]; const it = items.find(x=>x.id===id); if(!it) return;
  const n = prompt('Nome:', it.name); if(n===null) return;
  const p = prompt('Preco:', it.price||'0'); if(p===null) return;
  const u = prompt('Unidade:', it.unit||''); if(u===null) return;
  const q = prompt('Quantidade:', it.qty||'0'); if(q===null) return;
  const t = prompt('Threshold:', it.threshold||'0'); if(t===null) return;
  it.name = n.trim()||it.name; it.price = parseFloat((p||'').replace(',','.'))||it.price; it.unit = (u||'').trim(); it.qty = parseInt(q||'0')||it.qty; it.threshold = parseInt(t||'0')||it.threshold;
  saveItems(items);
}

function deleteItem(id){
  if(!confirm('Remover produto?')) return;
  let items = load(LS_ITEMS)||[]; items = items.filter(x=>x.id!==id); saveItems(items);
}

// Entries and Sales
function registerEntry(ev){
  ev.preventDefault();
  const id = $('e-item').value; const qty = parseInt($('e-qty').value||'0')||0; if(!id||qty<=0) return alert('Escolha produto e quantidade valida');
  const items = load(LS_ITEMS)||[]; const it = items.find(x=>x.id===id); if(!it) return alert('Produto nao encontrado');
  it.qty = Number(it.qty) + Number(qty); saveItems(items); $('form-entry').reset();
}

function registerSale(ev){
  ev.preventDefault();
  const id = $('s-item').value; const qty = parseInt($('s-qty').value||'0')||0; const price = parseFloat(($('s-price').value||'').replace(',','.'))||0; const empId = $('s-emp').value;
  if(!id||qty<=0) return alert('Escolha produto e quantidade valida');
  const items = load(LS_ITEMS)||[]; const it = items.find(x=>x.id===id); if(!it) return alert('Produto nao encontrado');
  if(it.qty < qty) return alert('Estoque insuficiente');
  it.qty = Number(it.qty) - Number(qty); saveItems(items);
  const sales = load(LS_SALES)||[]; const s = {id:uid('s_'), itemId:id, qty, price: price || it.price || 0, date: new Date().toISOString(), empId};
  sales.push(s); saveSales(sales);
  $('form-sale').reset();
}

// Undo last sale
function undoLastSale(){
  const sales = load(LS_SALES)||[]; if(!sales.length) return alert('Sem vendas para desfazer');
  const last = sales.pop(); // remove last
  const items = load(LS_ITEMS)||[]; const it = items.find(x=>x.id===last.itemId);
  if(it) it.qty = Number(it.qty) + Number(last.qty);
  saveItems(items); saveSales(sales); alert('Ultima venda desfeita');
}

// Export / import / csv
function exportJSON(){
  const payload = {employees: load(LS_EMP)||[], items: load(LS_ITEMS)||[], sales: load(LS_SALES)||[]};
  const blob = new Blob([JSON.stringify(payload, null, 2)], {type:'application/json'});
  const a = document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='bdl-export.json'; document.body.appendChild(a); a.click(); a.remove();
}

function exportCSV(){
  const sales = load(LS_SALES)||[]; const items = load(LS_ITEMS)||[]; const emps = load(LS_EMP)||[];
  let csv = 'date,product,qty,price,value,employee\\n';
  sales.forEach(s=>{
    const it = items.find(i=>i.id===s.itemId) || {name:'-'}; const emp = emps.find(e=>e.id===s.empId) || {name:'-'};
    csv += `${s.date},\"${it.name}\",${s.qty},${s.price},${Number(s.qty)*Number(s.price||0)},\"${emp.name}\"\\n`;
  });
  const blob = new Blob([csv], {type:'text/csv'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='bdl-sales.csv'; document.body.appendChild(a); a.click(); a.remove();
}

// Simple auth by PIN
function loginByPin(ev){
  ev.preventDefault();
  const pin = $('u-pin').value.trim(); if(!pin) return alert('Informe PIN');
  const emps = load(LS_EMP)||[]; const user = emps.find(e=>e.pin===pin);
  if(!user) return alert('PIN invalido');
  const settings = load(LS_SETTINGS)||{}; settings.currentUserId = user.id; save(LS_SETTINGS, settings);
  renderUserInfo();
  showApp();
}

function logout(){
  const settings = load(LS_SETTINGS)||{}; delete settings.currentUserId; save(LS_SETTINGS, settings); location.reload();
}

// Reset data
function resetData(){
  if(!confirm('Resetar todos os dados?')) return;
  localStorage.clear(); ensureSeed(); location.reload();
}

// Chart generation: uses a helper endpoint (we will create a simple PNG generator call handled by user via saved CSV + external charting)
// For now, will create a client-side request to backend is not possible in static site. We'll instead trigger CSV export so user can open in Excel or upload to a chart tool.
function generateChart(){
  // As placeholder: trigger CSV export and inform user about external generation
  exportCSV();
  alert('CSV de vendas gerado. Para grafico: abra o CSV no Excel ou Google Sheets e crie o grafico diario.');
}

// Search filter
function attachSearch(){
  $('search').addEventListener('input', (e)=> populateInventoryTable(e.target.value));
}

function init(){
  ensureSeed();
  // handlers
  $('form-add').addEventListener('submit', addItemForm);
  $('btn-clear').addEventListener('click', ()=> $('form-add').reset());
  $('form-entry').addEventListener('submit', registerEntry);
  $('form-sale').addEventListener('submit', registerSale);
  $('btn-undo').addEventListener('click', undoLastSale);
  $('btn-export-json').addEventListener('click', exportJSON);
  $('btn-export-csv').addEventListener('click', exportCSV);
  $('btn-download-chart').addEventListener('click', generateChart);
  $('btn-reset').addEventListener('click', resetData);
  $('form-employee').addEventListener('submit', (ev)=>{
    ev.preventDefault();
    const name=$('emp-name').value.trim(); const pin=$('emp-pin').value.trim(); const role=$('emp-role').value;
    if(!name||!pin) return alert('Nome e PIN obrigatorios');
    const emps = load(LS_EMP)||[]; const existing = emps.find(x=>x.pin===pin || x.name.toLowerCase()===name.toLowerCase());
    if(existing){
      existing.name=name; existing.pin=pin; existing.role=role;
    } else {
      emps.push({id:uid('emp_'), name, pin, role});
    }
    saveEmployees(emps);
    $('form-employee').reset();
  });
  $('btn-login').addEventListener('click', ()=> {
    $('form-login').classList.toggle('hidden');
    $('btn-login').style.display='none';
  });
  $('form-login').addEventListener('submit', loginByPin);
  $('btn-logout').addEventListener('click', logout);
  $('btn-emp-clear').addEventListener('click', ()=> $('form-employee').reset());
  attachSearch();
  refreshSelects();
  renderUserInfo();
  // if user not logged, show login UI
  const settings = load(LS_SETTINGS)||{};
  if(settings.currentUserId){
    showApp();
  } else {
    // show controls so user can click Entrar
    $('controls').style.display='block';
    $('form-login').classList.remove('hidden');
  }
}

window.addEventListener('DOMContentLoaded', init);

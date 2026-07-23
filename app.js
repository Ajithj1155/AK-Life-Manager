function refreshIcons(){setTimeout(()=>{if(window.lucide)window.lucide.createIcons();},0)}
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];

const AUTH_KEY='lifeManagerAuthV3';
const SESSION_KEY='lifeManagerSessionV3';

function getAuthProfile(){
  try{return JSON.parse(localStorage.getItem(AUTH_KEY)||'null')}catch{return null}
}
function saveAuthProfile(profile){
  localStorage.setItem(AUTH_KEY,JSON.stringify(profile));
}
function validMobile(value){
  return /^\d{10}$/.test(String(value||'').replace(/\D/g,''));
}
function validPin(value){
  return /^(\d{4}|\d{6})$/.test(String(value||''));
}
function isLoggedIn(){
  return sessionStorage.getItem(SESSION_KEY)==='1';
}
function setLoggedIn(flag){
  if(flag)sessionStorage.setItem(SESSION_KEY,'1');
  else sessionStorage.removeItem(SESSION_KEY);
}
function showLoginView(view){
  ['loginForm','registrationForm','resetPinForm'].forEach(id=>$('#'+id)?.classList.add('hidden'));
  $('#'+view)?.classList.remove('hidden');
}
function refreshUserUi(){
  const profile=getAuthProfile();
  if($('#welcomeUser'))$('#welcomeUser').textContent=profile?`Welcome, ${profile.name}`:'';
  if(profile){
    if($('#profileName'))$('#profileName').value=profile.name||'';
    if($('#profileMobile'))$('#profileMobile').value=profile.mobile||'';
    if($('#profileEmail'))$('#profileEmail').value=profile.email||'';
    if($('#loginMobile'))$('#loginMobile').value=profile.mobile||'';
  }
}
function openApp(){
  $('#loginScreen')?.classList.add('hidden');
  document.body.classList.remove('auth-locked');
  refreshUserUi();
}
function closeApp(){
  $('#loginScreen')?.classList.remove('hidden');
  document.body.classList.add('auth-locked');
  showLoginView(getAuthProfile()?'loginForm':'registrationForm');
  refreshUserUi();
}
const KEY='life_manager_pwa_v3';
const OLD_KEYS=['life_manager_pwa_v2','life_manager_data_v1'];
const defaults={transactions:[],clients:[],investments:[],reminders:[],settings:{pin:'',lastCheck:'',accountOpening:{Cash:0,Bank:0,UPI:0,'Credit Card':0},senderName:'',senderEmail:'',completionSubject:'Completion of work - {work}',completionMessage:'Dear {client},\n\nWe are pleased to inform you that the work relating to {work} has been completed.\n\nRegards,\n{senderName}\n{senderEmail}'}};
let data=load(),deferredPrompt=null;

function load(){
  try{
    let raw=localStorage.getItem(KEY);
    if(!raw){
      for(const oldKey of OLD_KEYS){
        raw=localStorage.getItem(oldKey);
        if(raw) break;
      }
    }
    const parsed=raw?JSON.parse(raw):{};
    return {
      ...defaults,
      ...parsed,
      transactions:Array.isArray(parsed.transactions)?parsed.transactions:[],
      clients:Array.isArray(parsed.clients)?parsed.clients:[],
      investments:Array.isArray(parsed.investments)?parsed.investments:[],
      reminders:Array.isArray(parsed.reminders)?parsed.reminders:[],
      settings:{...defaults.settings,...(parsed.settings||{}),accountOpening:{...defaults.settings.accountOpening,...((parsed.settings||{}).accountOpening||{})}}
    };
  }catch{
    return JSON.parse(JSON.stringify(defaults));
  }
}
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}
function uid(){return crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)}
function fmt(n){return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(n||0))}
function esc(s=''){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
function obj(f){return Object.fromEntries(new FormData(f).entries())}
function localDateTimeValue(value){
  const d=value?new Date(value):new Date();
  if(Number.isNaN(d.getTime())) return '';
  return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
}

const TRANSACTION_CATEGORIES={
  Income:[
    'Professional Fees',
    'Client Fees',
    'Salary',
    'Business Income',
    'Interest Income',
    'Dividend Income',
    'Rental Income',
    'Refund Received',
    'Loan Received',
    'Capital Introduced',
    'Investment Redemption',
    'Sale Proceeds',
    'Other Income'
  ],
  Expense:[
    'Office Expenses',
    'Salary & Wages',
    'Rent',
    'Electricity',
    'Internet & Mobile',
    'Travel',
    'Fuel',
    'Food & Refreshments',
    'Professional Charges',
    'Bank Charges',
    'Loan EMI',
    'Credit Card Payment',
    'GST Payment',
    'TDS Payment',
    'Income Tax',
    'ROC / MCA Fees',
    'Insurance',
    'Medical',
    'Household',
    'Education',
    'Investment',
    'Asset Purchase',
    'Repairs & Maintenance',
    'Subscription',
    'Donation',
    'Personal Expense',
    'Other Expense'
  ]
};
function updateTransactionFormOptions(){
  const type=$('#transactionType')?.value||'Income';
  const accountSelect=$('#transactionAccount');
  const categorySelect=$('#transactionCategory');
  const label=$('#accountLabel');
  if(label)label.childNodes[0].nodeValue=type==='Income'?'Received in ':'Paid from ';
  if(accountSelect){
    const current=accountSelect.value;
    accountSelect.innerHTML='<option value="Cash">Cash</option><option value="Bank">Bank</option>';
    if(['Cash','Bank'].includes(current))accountSelect.value=current;
  }
  if(categorySelect){
    const current=categorySelect.value;
    categorySelect.innerHTML=TRANSACTION_CATEGORIES[type].map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('');
    if(TRANSACTION_CATEGORIES[type].includes(current))categorySelect.value=current;
  }
  const details=$('#categoryDetails');
  if(details)details.placeholder=type==='Income'?'Example: ROC filing fees received from ABC Pvt Ltd':'Example: Office stationery / July electricity bill';
}
function setDates(){
  const v=localDateTimeValue();
  document.querySelectorAll('input[type=datetime-local]').forEach(x=>{if(!x.value)x.value=v});
  const x=$('#transactionForm [name=date]');if(x&&!x.value)x.value=v.slice(0,10);
}
function label(d){
  if(!d)return'Not set';
  const x=new Date(d),n=new Date(),diff=x-n;
  if(diff<0)return'Overdue';
  if(diff<86400000)return'Due today';
  if(diff<172800000)return'Due tomorrow';
  return x.toLocaleString();
}
function nextRepeat(r){
  const d=new Date(r.dueAt);
  if(r.repeat==='Daily')d.setDate(d.getDate()+1);
  else if(r.repeat==='Weekly')d.setDate(d.getDate()+7);
  else if(r.repeat==='Monthly')d.setMonth(d.getMonth()+1);
  else if(r.repeat==='Yearly')d.setFullYear(d.getFullYear()+1);
  return localDateTimeValue(d);
}
function reminderForClient(clientId){
  return data.reminders.find(r=>r.clientId===clientId);
}
function syncClientReminder(client){
  data.reminders=data.reminders.filter(r=>r.clientId!==client.id);
  if(client.reminderEnabled && client.dueDate && client.status!=='Completed'){
    data.reminders.push({
      id:uid(),
      clientId:client.id,
      title:`${client.name}: ${client.work}`,
      category:'Client Work',
      dueAt:client.dueDate,
      repeat:client.reminderRepeat||'Once',
      notes:`Pending fee ${Math.max(0,Number(client.fee||0)-Number(client.paid||0))}`
    });
  }
}
function resetClientForm(){
  const form=$('#clientForm');
  form.reset();
  form.elements.editId.value='';
  form.elements.reminderEnabled.checked=true;
  form.elements.completionEmailEnabled.checked=true;
  form.elements.reminderRepeat.value='Once';
  $('#clientFormTitle').textContent='Add client work';
  $('#saveClientBtn').textContent='Save client work';
  $('#cancelClientEditBtn').classList.add('hidden');
  setDates();
}

function startOfDay(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate())}
function sameDate(dateStr,d){
  if(!dateStr)return false;
  const x=new Date(dateStr+'T00:00:00');
  return x.getFullYear()===d.getFullYear()&&x.getMonth()===d.getMonth()&&x.getDate()===d.getDate();
}
function monthTotals(year,month){
  return data.transactions.reduce((a,x)=>{
    const d=new Date(x.date+'T00:00:00');
    if(d.getFullYear()===year&&d.getMonth()===month){
      if(x.type==='Income')a.income+=Number(x.amount||0);
      if(x.type==='Expense')a.expense+=Number(x.amount||0);
    }
    return a;
  },{income:0,expense:0});
}
function dayTotals(d){
  return data.transactions.reduce((a,x)=>{
    if(sameDate(x.date,d)){
      if(x.type==='Income')a.income+=Number(x.amount||0);
      if(x.type==='Expense')a.expense+=Number(x.amount||0);
    }
    return a;
  },{income:0,expense:0});
}
function deltaText(current,previous,inverse=false){
  const diff=current-previous;
  if(previous===0){
    if(current===0)return {text:'No change',cls:'neutral'};
    return {text:'New activity',cls:'positive'};
  }
  const pct=Math.abs(diff/previous*100).toFixed(1);
  const good=inverse?diff<=0:diff>=0;
  return {text:`${diff>=0?'▲':'▼'} ${pct}% vs previous`,cls:good?'positive':'negative'};
}
function accountBalance(account){
  const opening=Number(data.settings.accountOpening?.[account]||0);
  return data.transactions.reduce((bal,x)=>{
    if(x.account!==account)return bal;
    return bal+(x.type==='Income'?Number(x.amount||0):-Number(x.amount||0));
  },opening);
}
function renderComparisons(){
  const today=new Date(),yesterday=new Date(today);yesterday.setDate(today.getDate()-1);
  const td=dayTotals(today),yd=dayTotals(yesterday);
  const tSur=td.income-td.expense,ySur=yd.income-yd.expense;
  $('#todayIncome').textContent=fmt(td.income);$('#todayExpense').textContent=fmt(td.expense);$('#todaySurplus').textContent=fmt(tSur);
  const di=deltaText(td.income,yd.income),de=deltaText(td.expense,yd.expense,true),ds=deltaText(tSur,ySur);
  [['#todayIncomeDelta',di],['#todayExpenseDelta',de],['#todaySurplusDelta',ds]].forEach(([s,v])=>{$(s).textContent=v.text;$(s).className=v.cls});
  $('#dayCompareDate').textContent=`${today.toLocaleDateString('en-IN',{day:'2-digit',month:'short'})} vs ${yesterday.toLocaleDateString('en-IN',{day:'2-digit',month:'short'})}`;
  $('#dayCompareNote').textContent=`Yesterday: Income ${fmt(yd.income)}, Expense ${fmt(yd.expense)}, Surplus ${fmt(ySur)}.`;

  const cy=today.getFullYear(),cm=today.getMonth();
  const prev=new Date(cy,cm-1,1),ct=monthTotals(cy,cm),pt=monthTotals(prev.getFullYear(),prev.getMonth());
  const cSur=ct.income-ct.expense,pSur=pt.income-pt.expense;
  $('#monthIncome').textContent=fmt(ct.income);$('#monthExpense').textContent=fmt(ct.expense);$('#monthSurplus').textContent=fmt(cSur);
  const mi=deltaText(ct.income,pt.income),me=deltaText(ct.expense,pt.expense,true),ms=deltaText(cSur,pSur);
  [['#monthIncomeDelta',mi],['#monthExpenseDelta',me],['#monthSurplusDelta',ms]].forEach(([s,v])=>{$(s).textContent=v.text;$(s).className=v.cls});
  $('#monthCompareDate').textContent=`${today.toLocaleDateString('en-IN',{month:'short',year:'numeric'})} vs ${prev.toLocaleDateString('en-IN',{month:'short',year:'numeric'})}`;
  $('#monthCompareNote').textContent=`Previous month: Income ${fmt(pt.income)}, Expense ${fmt(pt.expense)}, Surplus ${fmt(pSur)}.`;
}
function renderMiniTally(){
  const balances={
    Cash:accountBalance('Cash'),Bank:accountBalance('Bank'),UPI:accountBalance('UPI'),'Credit Card':accountBalance('Credit Card')
  };
  $('#tallyCash').textContent=fmt(balances.Cash);
  $('#tallyBank').textContent=fmt(balances.Bank);
  $('#tallyUPI').textContent=fmt(balances.UPI);
  $('#tallyCreditCard').textContent=fmt(Math.max(0,-balances['Credit Card']));
  const receivables=data.clients.reduce((a,x)=>a+Math.max(0,Number(x.fee||0)-Number(x.paid||0)),0);
  $('#tallyReceivables').textContent=fmt(receivables);
  const n=new Date(),mt=monthTotals(n.getFullYear(),n.getMonth());
  $('#tallyProfit').textContent=fmt(mt.income-mt.expense);

  const form=$('#openingBalanceForm');
  if(form){
    ['Cash','Bank','UPI','Credit Card'].forEach(k=>{form.elements[k].value=Number(data.settings.accountOpening?.[k]||0)});
  }

  const selected=$('#dayBookDate')?.value||localDateTimeValue().slice(0,10);
  const entries=data.transactions.filter(x=>x.date===selected).sort((a,b)=>String(a.category).localeCompare(String(b.category)));
  $('#dayBookList').innerHTML=entries.map(x=>`<tr><td data-label="Date">${esc(x.date)}</td><td data-label="Particulars">${esc(x.category)}${x.categoryDetails?`<div class="item-meta">${esc(x.categoryDetails)}</div>`:''}${x.notes?`<div class="item-meta">${esc(x.notes)}</div>`:''}</td><td data-label="Account">${esc(x.account)}</td><td data-label="Receipt">${x.type==='Income'?fmt(x.amount):'-'}</td><td data-label="Payment">${x.type==='Expense'?fmt(x.amount):'-'}</td></tr>`).join('')||'<tr><td colspan="5" class="muted empty-cell">No entries for this date.</td></tr>';
  const dt=dayTotals(new Date(selected+'T00:00:00'));
  $('#dayBookTotal').innerHTML=`Receipts: <strong>${fmt(dt.income)}</strong> &nbsp; Payments: <strong>${fmt(dt.expense)}</strong> &nbsp; Net: <strong>${fmt(dt.income-dt.expense)}</strong>`;

  $('#accountLedger').innerHTML=Object.entries(balances).map(([name,balance])=>{
    const tx=data.transactions.filter(x=>x.account===name);
    const receipts=tx.filter(x=>x.type==='Income').reduce((a,x)=>a+Number(x.amount||0),0);
    const payments=tx.filter(x=>x.type==='Expense').reduce((a,x)=>a+Number(x.amount||0),0);
    return `<div class="ledger-row"><div><strong>${esc(name)}</strong><div class="item-meta">Opening ${fmt(data.settings.accountOpening?.[name]||0)} · Receipts ${fmt(receipts)} · Payments ${fmt(payments)}</div></div><strong>${fmt(balance)}</strong></div>`;
  }).join('');

  const categories={};
  data.transactions.forEach(x=>{
    const key=x.category||'Uncategorised';
    categories[key]??={income:0,expense:0};
    categories[key][x.type==='Income'?'income':'expense']+=Number(x.amount||0);
  });
  $('#categoryLedger').innerHTML=Object.entries(categories).sort((a,b)=>(b[1].income+b[1].expense)-(a[1].income+a[1].expense)).map(([cat,v])=>`<tr><td data-label="Category">${esc(cat)}</td><td data-label="Income">${fmt(v.income)}</td><td data-label="Expense">${fmt(v.expense)}</td><td data-label="Net">${fmt(v.income-v.expense)}</td></tr>`).join('')||'<tr><td colspan="4" class="muted empty-cell">No ledger entries yet.</td></tr>';

  const currentMonthTx=data.transactions.filter(x=>{const d=new Date(x.date+'T00:00:00');return d.getFullYear()===n.getFullYear()&&d.getMonth()===n.getMonth()});
  const incCats={},expCats={};
  currentMonthTx.forEach(x=>{
    const target=x.type==='Income'?incCats:expCats;
    target[x.category]=(target[x.category]||0)+Number(x.amount||0);
  });
  const lines=(o)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="statement-row"><span>${esc(k)}</span><strong>${fmt(v)}</strong></div>`).join('')||'<p class="muted">No entries.</p>';
  $('#profitLossStatement').innerHTML=`<h3>Income</h3>${lines(incCats)}<div class="statement-total"><span>Total income</span><strong>${fmt(mt.income)}</strong></div><h3>Expenses</h3>${lines(expCats)}<div class="statement-total"><span>Total expenses</span><strong>${fmt(mt.expense)}</strong></div><div class="statement-net"><span>Net profit / loss</span><strong>${fmt(mt.income-mt.expense)}</strong></div>`;

  const rec=data.clients.map(x=>({...x,pending:Math.max(0,Number(x.fee||0)-Number(x.paid||0))})).filter(x=>x.pending>0).sort((a,b)=>b.pending-a.pending);
  $('#receivablesList').innerHTML=rec.map(x=>`<div class="item"><div><div class="item-title">${esc(x.name)} — ${esc(x.work)}</div><div class="item-meta">Fee ${fmt(x.fee)} · Paid ${fmt(x.paid)} · Due ${esc(label(x.dueDate))}</div></div><strong>${fmt(x.pending)}</strong></div>`).join('')||'<p class="muted">No pending receivables.</p>';
}

function fillTemplate(template,client){
  return String(template||'')
    .replaceAll('{client}',client.name||'Client')
    .replaceAll('{work}',client.work||'Work')
    .replaceAll('{senderName}',data.settings.senderName||'')
    .replaceAll('{senderEmail}',data.settings.senderEmail||'');
}
function openCompletionEmail(client){
  if(!client.email){
    alert('Client email ID is not available. Please edit the client and add the email address.');
    return;
  }
  const subject=fillTemplate(data.settings.completionSubject||'Completion of work - {work}',client);
  const body=fillTemplate(data.settings.completionMessage||'',client);
  const mailto=`mailto:${encodeURIComponent(client.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.href=mailto;
}
function render(){
  const income=data.transactions.filter(x=>x.type==='Income').reduce((a,x)=>a+Number(x.amount),0);
  const expense=data.transactions.filter(x=>x.type==='Expense').reduce((a,x)=>a+Number(x.amount),0);
  const fees=data.clients.reduce((a,x)=>a+Math.max(0,Number(x.fee||0)-Number(x.paid||0)),0);
  const inv=data.investments.reduce((a,x)=>a+Number(x.current||0),0);
  $('#mIncome').textContent=fmt(income);$('#mExpense').textContent=fmt(expense);$('#mBalance').textContent=fmt(income-expense);
  $('#mFees').textContent=fmt(fees);$('#mInvestments').textContent=fmt(inv);$('#mNetWorth').textContent=fmt(income-expense+inv-fees);

  const q=($('#financeSearch')?.value||'').toLowerCase();
  const txRows=data.transactions.filter(x=>JSON.stringify(x).toLowerCase().includes(q)).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  $('#transactionList').innerHTML=txRows.map(x=>`<tr>
    <td data-label="Date">${esc(x.date||'')}</td>
    <td data-label="Type"><span class="badge ${x.type==='Income'?'done':''}">${esc(x.type||'')}</span></td>
    <td data-label="Category">${esc(x.category||'')}</td>
    <td data-label="Details">${esc(x.categoryDetails||x.notes||'')}</td>
    <td data-label="Account">${esc(x.account||'')}</td>
    <td data-label="Account details">${esc(x.accountDetails||'-')}</td>
    <td data-label="Reference">${esc(x.reference||'-')}</td>
    <td data-label="Amount"><strong>${fmt(x.amount)}</strong></td>
    <td data-label="Action"><button class="danger" onclick="delItem('transactions','${x.id}')">Delete</button></td>
  </tr>`).join('')||'<tr><td colspan="9" class="muted empty-cell">No transactions yet.</td></tr>';

  const clientQ=($('#clientSearch')?.value||'').toLowerCase();
  const clients=data.clients.filter(x=>JSON.stringify(x).toLowerCase().includes(clientQ));
  $('#clientList').innerHTML=clients.map(x=>{
    const pending=Math.max(0,Number(x.fee||0)-Number(x.paid||0));
    const reminder=reminderForClient(x.id);
    const reminderOn=Boolean(x.reminderEnabled && reminder);
    return `<tr>
      <td data-label="Client"><strong>${esc(x.name)}</strong></td>
      <td data-label="Email">${esc(x.email||"-")}</td>
      <td data-label="Work">${esc(x.work)}</td>
      <td data-label="Fee">${fmt(x.fee)}</td>
      <td data-label="Paid">${fmt(x.paid)}</td>
      <td data-label="Pending"><strong>${fmt(pending)}</strong></td>
      <td data-label="Due date">${esc(label(x.dueDate))}</td>
      <td data-label="Reminder"><button class="${reminderOn?'toggle-on':'toggle-off'}" onclick="toggleClientReminder('${x.id}')">${reminderOn?'Enabled':'Disabled'}</button></td>
      <td data-label="Status"><span class="badge ${x.status==='Completed'?'done':''}">${esc(x.status)}</span></td>
      <td data-label="Actions"><div class="item-actions"><button onclick="editClient('${x.id}')">Edit</button><button onclick="clientDone('${x.id}')">Complete</button><button class="danger" onclick="deleteClient('${x.id}')">Delete</button></div></td>
    </tr>`;
  }).join('')||'<tr><td colspan="10" class="muted empty-cell">No client work yet.</td></tr>';

  $('#investmentList').innerHTML=data.investments.map(x=>{
    const p=Math.min(100,Number(x.target)>0?Number(x.current)/Number(x.target)*100:0);
    return `<div class="item"><div><div class="item-title">${esc(x.name)}</div><div class="item-meta">${fmt(x.current)} of ${fmt(x.target)} · Monthly ${fmt(x.monthly)}</div><div class="progress"><span style="width:${p}%"></span></div></div><div class="item-actions"><button onclick="addContribution('${x.id}')">Add</button><button class="danger" onclick="delItem('investments','${x.id}')">Delete</button></div></div>`;
  }).join('')||'<p class="muted">No investments yet.</p>';

  const sorted=[...data.reminders].sort((a,b)=>a.dueAt.localeCompare(b.dueAt));
  const n=new Date(),w=new Date(Date.now()+7*86400000);
  const mini=a=>a.map(x=>`<div class="item"><div><div class="item-title">${esc(x.title)}</div><div class="item-meta">${new Date(x.dueAt).toLocaleString()} · ${esc(x.category)}</div></div></div>`).join('')||'<p class="muted">Nothing here.</p>';
  $('#todayList').innerHTML=mini(sorted.filter(x=>new Date(x.dueAt)<=n));
  $('#weekList').innerHTML=mini(sorted.filter(x=>new Date(x.dueAt)>n&&new Date(x.dueAt)<=w));
  $('#financeReport').innerHTML=`<p>Income: <strong>${fmt(income)}</strong></p><p>Expenses: <strong>${fmt(expense)}</strong></p><p>Surplus: <strong>${fmt(income-expense)}</strong></p>`;
  $('#clientReport').innerHTML=`<p>Work items: <strong>${data.clients.length}</strong></p><p>Pending fees: <strong>${fmt(fees)}</strong></p><p>Notifications enabled: <strong>${data.clients.filter(c=>c.reminderEnabled&&c.status!=='Completed').length}</strong></p>`;
  $('#investmentReport').innerHTML=`<p>Goals: <strong>${data.investments.length}</strong></p><p>Current value: <strong>${fmt(inv)}</strong></p>`;
  $('#storageText').textContent=(new Blob([JSON.stringify(data)]).size/1024).toFixed(1)+' KB stored locally';
  if($('#senderName'))$('#senderName').value=data.settings.senderName||'';
  if($('#senderEmail'))$('#senderEmail').value=data.settings.senderEmail||'';
  if($('#completionSubject'))$('#completionSubject').value=data.settings.completionSubject||'Completion of work - {work}';
  if($('#completionMessage'))$('#completionMessage').value=data.settings.completionMessage||'';

  renderComparisons();
  renderMiniTally();
}

window.delItem=(t,id)=>{
  if(confirm('Delete this item?')){
    data[t]=data[t].filter(x=>x.id!==id);
    save();
  }
};
window.deleteClient=id=>{
  if(!confirm('Delete this client work and its reminder?'))return;
  data.clients=data.clients.filter(x=>x.id!==id);
  data.reminders=data.reminders.filter(r=>r.clientId!==id);
  save();
};
window.clientDone=id=>{
  const x=data.clients.find(x=>x.id===id);
  if(x){
    x.status='Completed';
    x.reminderEnabled=false;
    data.reminders=data.reminders.filter(r=>r.clientId!==id);
    save();
    if(x.completionEmailEnabled!==false){
      setTimeout(()=>openCompletionEmail(x),150);
    }
  }
};
window.editClient=id=>{
  const x=data.clients.find(x=>x.id===id);
  if(!x)return;
  const f=$('#clientForm');
  f.elements.editId.value=x.id;
  f.elements.name.value=x.name||'';
  f.elements.work.value=x.work||'';
  f.elements.email.value=x.email||'';
  f.elements.fee.value=x.fee||'';
  f.elements.paid.value=x.paid||'';
  f.elements.dueDate.value=x.dueDate?localDateTimeValue(x.dueDate):'';
  f.elements.status.value=x.status||'Pending';
  f.elements.reminderEnabled.checked=Boolean(x.reminderEnabled);
  f.elements.completionEmailEnabled.checked=x.completionEmailEnabled!==false;
  f.elements.reminderRepeat.value=x.reminderRepeat||'Once';
  f.elements.notes.value=x.notes||'';
  $('#clientFormTitle').textContent='Edit client work';
  $('#saveClientBtn').textContent='Update client work';
  $('#cancelClientEditBtn').classList.remove('hidden');
  f.scrollIntoView({behavior:'smooth',block:'start'});
};
window.toggleClientReminder=id=>{
  const x=data.clients.find(x=>x.id===id);
  if(!x)return;
  if(x.status==='Completed')return alert('Completed work cannot have an active reminder.');
  if(!x.dueDate)return alert('Please edit the client and set a due date first.');
  x.reminderEnabled=!x.reminderEnabled;
  syncClientReminder(x);
  save();
};
window.addContribution=id=>{
  const x=data.investments.find(x=>x.id===id),v=prompt('Contribution amount');
  if(x&&Number(v)>0){x.current=Number(x.current||0)+Number(v);save()}
};

$('#transactionForm').addEventListener('submit',e=>{
  e.preventDefault();
  const x=obj(e.target);
  x.id=uid();
  data.transactions.push(x);
  e.target.reset();
  updateTransactionFormOptions();
  save();
  setDates();
});
$('#clientForm').addEventListener('submit',e=>{
  e.preventDefault();
  const x=obj(e.target);
  const editId=x.editId;
  x.reminderEnabled=e.target.elements.reminderEnabled.checked;
  x.completionEmailEnabled=e.target.elements.completionEmailEnabled.checked;
  delete x.editId;
  if(editId){
    const existing=data.clients.find(c=>c.id===editId);
    if(!existing)return;
    Object.assign(existing,x,{id:editId});
    syncClientReminder(existing);
  }else{
    x.id=uid();
    data.clients.push(x);
    syncClientReminder(x);
  }
  save();
  resetClientForm();
});
$('#cancelClientEditBtn').addEventListener('click',resetClientForm);
$('#investmentForm').addEventListener('submit',e=>{
  e.preventDefault();const x=obj(e.target);x.id=uid();data.investments.push(x);
  if(x.reminderDate)data.reminders.push({id:uid(),title:`Investment: ${x.name}`,category:'SIP',dueAt:x.reminderDate,repeat:'Monthly',notes:`Contribution ${x.monthly||0}`});
  e.target.reset();save();setDates();
});
$('#transactionType').addEventListener('change',updateTransactionFormOptions);
$('#transactionAccount').addEventListener('change',()=>{
  const details=$('#accountDetails');
  if(details)details.placeholder=$('#transactionAccount').value==='Bank'?'Bank name / account number / UPI reference':'Cash counter / cash box details';
});
$('#financeSearch').addEventListener('input',render);
$('#clientSearch').addEventListener('input',render);

$('#dayBookDate').value=localDateTimeValue().slice(0,10);
$('#dayBookDate').addEventListener('change',render);
$('#openingBalanceForm').addEventListener('submit',e=>{
  e.preventDefault();
  const values=obj(e.target);
  data.settings.accountOpening={
    Cash:Number(values.Cash||0),
    Bank:Number(values.Bank||0),
    UPI:Number(values.UPI||0),
    'Credit Card':Number(values['Credit Card']||0)
  };
  save();
  alert('Opening balances saved.');
});


$$('.tabs button').forEach(b=>b.addEventListener('click',()=>{
  $$('.tabs button').forEach(x=>x.classList.remove('active'));
  $$('.panel').forEach(x=>x.classList.remove('active'));
  b.classList.add('active');
  $('#'+b.dataset.tab).classList.add('active');
}));

async function permission(){
  if(!('Notification'in window))return alert('Notifications are unavailable in this browser.');
  const p=await Notification.requestPermission();
  alert(p==='granted'?'Notifications enabled.':'Notification permission was not granted.');
}
async function notify(title,body){
  if(Notification.permission!=='granted')return;
  const reg=await navigator.serviceWorker.ready;
  reg.showNotification(title,{body,icon:'/assets/icon-192.png',badge:'/assets/icon-192.png',data:{url:'./'}});
}
$('#notifyBtn').addEventListener('click',permission);
$('#testNotifyBtn').addEventListener('click',async()=>{
  await permission();
  await notify('Life Manager','Client reminder notification is working.');
});
function checkDue(){
  if(Notification.permission!=='granted')return;
  const last=new Date(data.settings.lastCheck||0),n=new Date();
  data.reminders.forEach(r=>{
    const d=new Date(r.dueAt);
    if(d<=n&&d>last)notify(r.title,`${r.category} due ${d.toLocaleString()}`);
  });
  data.settings.lastCheck=n.toISOString();
  localStorage.setItem(KEY,JSON.stringify(data));
}
setInterval(checkDue,60000);

$('#exportBtn').addEventListener('click',()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download='life-manager-backup-'+new Date().toISOString().slice(0,10)+'.json';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
});
$('#restoreBtn').addEventListener('click',async()=>{
  const f=$('#restoreFile').files[0];
  if(!f)return alert('Select a backup file.');
  try{
    const parsed=JSON.parse(await f.text());
    data={...defaults,...parsed,settings:{...defaults.settings,...(parsed.settings||{}),accountOpening:{...defaults.settings.accountOpening,...((parsed.settings||{}).accountOpening||{})}}};
    save();alert('Backup restored.');
  }catch{alert('Invalid backup file.')}
});

function setPin(){
  const p=prompt('Enter a new 4–6 digit PIN');
  if(!/^\d{4,6}$/.test(p||''))return alert('PIN must contain 4–6 digits.');
  data.settings.pin=p;save();alert('PIN saved.');
}
$('#saveEmailSettingsBtn').addEventListener('click',()=>{
  data.settings.senderName=$('#senderName').value.trim();
  data.settings.senderEmail=$('#senderEmail').value.trim();
  data.settings.completionSubject=$('#completionSubject').value.trim()||'Completion of work - {work}';
  data.settings.completionMessage=$('#completionMessage').value;
  save();
  alert('Email settings saved.');
});
$('#changePinBtn').addEventListener('click',setPin);
$('#lockBtn').addEventListener('click',()=>$('#lockGate').classList.remove('hidden'));
$('#unlockBtn').addEventListener('click',()=>{
  if(!data.settings.pin||$('#pinInput').value===data.settings.pin){
    $('#lockGate').classList.add('hidden');$('#pinInput').value='';$('#pinMsg').textContent='';
  }else $('#pinMsg').textContent='Incorrect PIN';
});
if(data.settings.pin)$('#lockGate').classList.remove('hidden');

let waitingWorker=null;
const isStandalone=()=>window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent);
const isAndroid=()=>/android/i.test(navigator.userAgent);
const isSecurePwa=()=>location.protocol==='https:'||['localhost','127.0.0.1'].includes(location.hostname);

function updatePwaStatus(){
  if($('#networkStatus')){
    $('#networkStatus').textContent=navigator.onLine?'Online':'Offline — saved data remains available';
    $('#networkStatus').classList.toggle('offline',!navigator.onLine);
  }
  if($('#installStatus')){
    $('#installStatus').textContent=isStandalone()?'Installed app mode':deferredPrompt?'Ready to install':!isSecurePwa()?'HTTPS required':'Use Chrome install menu';
  }
  if($('#installBtn')){
    $('#installBtn').textContent=isStandalone()?'Installed':deferredPrompt?'Install App':'Install Help';
    $('#installBtn').disabled=isStandalone();
  }
}
function installHelpHtml(){
  if(location.protocol==='file:')return '<p>Upload the complete extracted folder to Netlify and open the HTTPS site URL. Local files cannot be installed.</p>';
  if(!isSecurePwa())return '<p>Installation requires an HTTPS website.</p>';
  if(isStandalone())return '<p>Life Manager is already installed.</p>';
  if(isIOS())return '<p>Open this site in Safari, tap <strong>Share</strong>, then choose <strong>Add to Home Screen</strong>.</p>';
  if(isAndroid())return '<p>In Chrome, tap <strong>⋮</strong> and select <strong>Install app</strong> or <strong>Add to Home screen</strong>.</p>';
  return '<p>In desktop Chrome, use the address-bar install icon or open <strong>⋮ → Cast, save and share → Install Life Manager</strong>.</p>';
}
function showInstallHelp(){
  $('#installHelpText').innerHTML=installHelpHtml();
  $('#installHelpModal').classList.remove('hidden');
}

window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();
  deferredPrompt=e;
  updatePwaStatus();
});
window.addEventListener('appinstalled',()=>{
  deferredPrompt=null;
  updatePwaStatus();
  alert('Life Manager installed successfully.');
});
window.addEventListener('online',updatePwaStatus);
window.addEventListener('offline',updatePwaStatus);

$('#installBtn').addEventListener('click',async()=>{
  if(isStandalone())return alert('Life Manager is already installed.');
  if(!deferredPrompt)return showInstallHelp();
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt=null;
  updatePwaStatus();
});
$('#checkInstallBtn').addEventListener('click',showInstallHelp);
$('#closeInstallHelp').addEventListener('click',()=>$('#installHelpModal').classList.add('hidden'));
$('#installHelpModal').addEventListener('click',e=>{if(e.target.id==='installHelpModal')$('#installHelpModal').classList.add('hidden')});
$('#updateAppBtn').addEventListener('click',()=>{if(waitingWorker)waitingWorker.postMessage({type:'SKIP_WAITING'})});

if('serviceWorker'in navigator){
  window.addEventListener('load',async()=>{
    try{
      const reg=await navigator.serviceWorker.register('/service-worker.js',{scope:'/'});
      if(reg.waiting){
        waitingWorker=reg.waiting;
        $('#updateAppBtn').classList.remove('hidden');
      }
      reg.addEventListener('updatefound',()=>{
        const worker=reg.installing;
        if(!worker)return;
        worker.addEventListener('statechange',()=>{
          if(worker.state==='installed'&&navigator.serviceWorker.controller){
            waitingWorker=worker;
            $('#updateAppBtn').classList.remove('hidden');
          }
        });
      });
    }catch(err){console.error('Service worker registration failed',err)}
    updatePwaStatus();
  });
  navigator.serviceWorker.addEventListener('controllerchange',()=>window.location.reload());
}
$('#todayText').textContent=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
updateTransactionFormOptions();setDates();render();setTimeout(checkDue,2500);


$('#showRegistrationBtn')?.addEventListener('click',()=>showLoginView('registrationForm'));
$('#backToLoginBtn')?.addEventListener('click',()=>showLoginView('loginForm'));
$('#forgotPinBtn')?.addEventListener('click',()=>showLoginView('resetPinForm'));
$('#cancelResetBtn')?.addEventListener('click',()=>showLoginView('loginForm'));

$('#registrationForm')?.addEventListener('submit',e=>{
  e.preventDefault();
  const name=$('#registerName').value.trim();
  const mobile=$('#registerMobile').value.replace(/\D/g,'');
  const email=$('#registerEmail').value.trim();
  const pin=$('#registerPin').value;
  const confirm=$('#confirmPin').value;
  if(!name)return alert('Please enter your name.');
  if(!validMobile(mobile))return alert('Please enter a valid 10-digit mobile number.');
  if(!validPin(pin))return alert('PIN must be 4 or 6 digits.');
  if(pin!==confirm)return alert('PIN and confirmation do not match.');
  saveAuthProfile({name,mobile,email,pin,createdAt:new Date().toISOString()});
  setLoggedIn(true);
  openApp();
  alert('Profile created successfully.');
});

$('#loginForm')?.addEventListener('submit',e=>{
  e.preventDefault();
  const profile=getAuthProfile();
  if(!profile)return showLoginView('registrationForm');
  const mobile=$('#loginMobile').value.replace(/\D/g,'');
  const pin=$('#loginPin').value;
  if(mobile===profile.mobile && pin===profile.pin){
    setLoggedIn(true);
    $('#loginPin').value='';
    openApp();
  }else{
    alert('Invalid mobile number or PIN.');
  }
});

$('#resetPinForm')?.addEventListener('submit',e=>{
  e.preventDefault();
  const profile=getAuthProfile();
  if(!profile)return alert('No profile is registered yet.');
  const mobile=$('#resetMobile').value.replace(/\D/g,'');
  const pin=$('#resetPin').value;
  const confirm=$('#resetPinConfirm').value;
  if(mobile!==profile.mobile)return alert('Registered mobile number does not match.');
  if(!validPin(pin))return alert('PIN must be 4 or 6 digits.');
  if(pin!==confirm)return alert('PIN and confirmation do not match.');
  profile.pin=pin;
  saveAuthProfile(profile);
  alert('PIN reset successfully.');
  showLoginView('loginForm');
});

$('#logoutBtn')?.addEventListener('click',()=>{
  setLoggedIn(false);
  closeApp();
});
$('#profileBtn')?.addEventListener('click',()=>{
  refreshUserUi();
  $('#profileModal')?.classList.remove('hidden');
});
$('#closeProfileModal')?.addEventListener('click',()=>$('#profileModal')?.classList.add('hidden'));
$('#profileModal')?.addEventListener('click',e=>{if(e.target.id==='profileModal')e.currentTarget.classList.add('hidden')});
$('#profileForm')?.addEventListener('submit',e=>{
  e.preventDefault();
  const profile=getAuthProfile();
  if(!profile)return;
  const name=$('#profileName').value.trim();
  const mobile=$('#profileMobile').value.replace(/\D/g,'');
  const email=$('#profileEmail').value.trim();
  if(!name)return alert('Please enter your name.');
  if(!validMobile(mobile))return alert('Please enter a valid 10-digit mobile number.');
  saveAuthProfile({...profile,name,mobile,email});
  refreshUserUi();
  $('#profileModal').classList.add('hidden');
  alert('Profile updated successfully.');
});

const launchParams=new URLSearchParams(location.search);
const openSection=launchParams.get('open');
if(openSection){
  const btn=document.querySelector(`[data-tab="${openSection}"]`);
  if(btn)setTimeout(()=>btn.click(),100);
}

document.addEventListener('DOMContentLoaded',()=>{
  const profile=getAuthProfile();
  if(profile && isLoggedIn())openApp();
  else closeApp();
});

window.addEventListener('load',refreshIcons);

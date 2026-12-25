/* panel.html અને broadcast.html બંને માટે */
(() => {
const addCSS = css => {
const style = document.createElement('style');
style.textContent = css;
document.head.append(style);
};

/* ---------- Broadcast overlay ---------- */
if (!document.getElementById('titleSize')) {
addCSS(`
#watermark{max-width:70vw;overflow-wrap:anywhere}
body:has(#bar.top:not([hidden])) :is(#head,#clock){top:12vmin}
body:has(#bar.top:not([hidden])) #donorBox{top:25%}
@media (orientation:portrait){
#head{max-width:68%}
#title{overflow-wrap:break-word}
#clockTime{font-size:3.4vmin}
#clockDate{font-size:2vmin;max-width:28vw}
#donorBox{width:44vmin;top:20%}
#name{max-width:94vw}
#quickMsgText{max-width:92vw;font-size:8vmin}
#breakScreen{padding:6vmin}
#breakScreen p{max-width:90vw}
}
`);
addCSS(`
#quickMsgBox{inset:auto 0 1.6vmin 0}
#quickMsgText{width:100%;max-width:none;font-size:4.1vmin;line-height:1.28;
padding:.8vmin 3vmin;border-radius:0;border-width:.45vmin 0;
overflow-wrap:anywhere;animation:fade .4s ease}
body:has(#bar.top) #quickMsgBox{inset:1.6vmin 0 auto 0}
body:has(#quickMsgBox:not([hidden])) #bar{visibility:hidden}
`);
return;
}

/* ---------- Control panel ---------- */
addCSS(`
.val{margin-left:auto;padding:0 8px;border-radius:6px;background:var(--surface-2);
color:var(--gold);font-variant-numeric:tabular-nums;white-space:nowrap}
label{gap:6px;flex-wrap:wrap}
img,iframe{max-width:none}
.studio-top>*,.grid>*{min-width:0}
header h1,.hero-box h2{overflow-wrap:anywhere}
.row{flex-wrap:wrap}
.row>.field{flex:1 1 130px}
.row>input{flex:1 1 180px}
button:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
body{padding-bottom:calc(var(--dock,90px) + 16px)}
#message{bottom:calc(var(--dock,80px) + 10px);left:auto;max-width:calc(100vw - 24px);right:12px}
.dock{padding-bottom:calc(12px + env(safe-area-inset-bottom,0px))}
@media (max-width:600px){
header{padding:10px 12px;position:static}
.header-right{width:100%;justify-content:space-between}
.card,.hero-box{padding:14px}
input,select,textarea{font-size:16px}
.row>.btn{flex:1 1 100%!important;margin-top:0!important}
.quick-btns{grid-template-columns:1fr}
.dock{padding:8px 10px}
.dock-inner{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.dock-inner .btn{min-width:0;padding:9px 6px;font-size:13px}
}
`);

const controls = document.querySelectorAll('input[type=range],input[type=color]');
const badges = [];

controls.forEach(el => {
if (el.id === 'slideSpeed') return;
const label = el.closest('.field')?.querySelector('label');
if (!label) return;
const badge = document.createElement('span');
badge.className = 'val';
label.append(badge);
const show = () => {
badge.textContent = el.type === 'color'
? el.value.toUpperCase()
: Number(el.value).toFixed(el.step === '.1' ? 1 : 0);
};
el.addEventListener('input', show);
el.addEventListener('change', show);
badges.push(show);
show();
});

document.addEventListener('click', () => {
badges.forEach(show => show());
document.getElementById('speedValue').textContent =
document.getElementById('slideSpeed').value + 's';
});

const dock = document.querySelector('.dock');
new ResizeObserver(() => {
document.documentElement.style.setProperty('--dock', dock.offsetHeight + 'px');
}).observe(dock);

/* ---------- ટેબ, ઑન-એર સૂચક, બધું છુપાવો ---------- */
addCSS(`
[hidden]{display:none!important}
.tabs{max-width:1240px;margin:0 auto 8px;display:grid;grid-template-columns:repeat(5,1fr);gap:4px}
.tabs .btn{padding:8px 2px;font-size:13px;min-width:0}
.tabs .btn.active{border-color:var(--gold);color:var(--gold)}
.tabs .btn.live::after{content:'●';color:var(--red)}
.btn.onair{outline:3px solid var(--red);outline-offset:-3px}
.btn.onair::before{content:'● ON'}
.dock-inner .hide-all{background:#b91c1c;color:#fff;border:0}
@media (max-width:600px){
.dock-inner{grid-template-columns:repeat(3,1fr)}
.dock-inner .hide-all{grid-column:1/-1}
.dock-inner .btn[onclick="openBroadcast()"]{display:none}
}
`);

const cards = document.querySelectorAll('.grid > .card');
// 🆕 નવા કાર્ડ્સ સાથે અપડેટેડ groups
const groups = [
['વક્તા', [2, 7], ['nameOn']], // Speaker + Presets
['ટિકર', [3], ['tickOn']], // Ticker
['ફોટા', [4], ['slideOn']], // Photos
['દાતા', [5, 6, 9, 10], ['donorOn', 'breakScreenOn', 'donationOn', 'advertiserOn']], // Donors + Effects + Donation + Advertisers
['સેટિંગ', [0, 1, 8, 11], []] // Stream + Header + Scenes + Settings
];

const tabs = document.createElement('div');
tabs.className = 'tabs';
const openTab = n => {
cards.forEach((card, i) => card.hidden = !groups[n][1].includes(i));
[...tabs.children].forEach((b, i) => b.classList.toggle('active', i === n));
};
groups.forEach(([text], n) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'btn';
b.textContent = text;
b.onclick = () => {
openTab(n);
document.querySelector('.grid').scrollIntoView({block: 'start'});
};
tabs.append(b);
});
dock.prepend(tabs);
openTab(0);

const hideAll = document.createElement('button');
hideAll.type = 'button';
hideAll.className = 'btn hide-all';
hideAll.textContent = '✖ બધું છુપાવો';
hideAll.onclick = () => update({
nameOn: false, tickOn: false, slideOn: false,
donorOn: false, breakScreenOn: false, quickMsgOn: false,
donationOn: false, advertiserOn: false
});
document.querySelector('.dock-inner').prepend(hideAll);

const showButtons = {
nameOn: 'nameOn:true', tickOn: 'tickOn:true', slideOn: 'slideOn:true',
donorOn: 'donorOn:true', breakScreenOn: 'breakScreenOn: true'
};
const markOnAir = () => {
Object.entries(showButtons).forEach(([key, code]) => {
document.querySelector(`button[onclick*="${code}"]`)
?.classList.toggle('onair', !!s[key]);
});
groups.forEach(([, , keys], n) => {
tabs.children[n].classList.toggle('live', keys.some(k => s[k]));
});
};
document.addEventListener('click', markOnAir);
markOnAir();
})();

/* ---------- પોતાના ઝડપી મેસેજ (ફક્ત પેનલ) ---------- */
(() => {
const box = document.querySelector('.quick-btns');
if (!box) return;

let list = [];
try {
const saved = JSON.parse(localStorage.getItem('myQuickMsgs'));
if (Array.isArray(saved)) list = saved;
} catch (e) {}

const row = document.createElement('div');
row.className = 'row';
row.style.marginTop = '12px';
row.innerHTML = '<input maxlength="80" placeholder="તમારો મેસેજ લખો">' +
'<button type="button" class="btn gold" style="flex:0 0 auto">+ ઉમેરો</button>';
const mine = document.createElement('div');
mine.className = 'quick-btns';
box.after(row, mine);
const [input, addBtn] = row.children;

const save = () => {
try { localStorage.setItem('myQuickMsgs', JSON.stringify(list)); }
catch (e) { notify('Storage full. Message save nathi thayo.'); }
};

const render = () => {
mine.replaceChildren(...list.map((msg, i) => {
const item = document.createElement('div');
item.style.cssText = 'display:flex;gap:4px;min-width:0';
const send = document.createElement('button');
send.type = 'button';
send.className = 'btn gold';
send.style.cssText = 'flex:1;min-width:0;overflow-wrap:anywhere';
send.textContent = msg;
send.onclick = () => triggerQuickMsg(msg);
const del = document.createElement('button');
del.type = 'button';
del.className = 'btn red small';
del.textContent = '×';
del.setAttribute('aria-label', 'મેસેજ કાઢો');
del.onclick = () => {
if (!confirm('આ મેસેજ કાઢવો છે?\n' + msg)) return;
list.splice(i, 1);
save();
render();
};
item.append(send, del);
return item;
}));
};

addBtn.onclick = () => {
const msg = input.value.trim();
if (!msg) { notify('પહેલાં મેસેજ લખો'); return; }
list.push(msg);
input.value = '';
save();
render();
};
input.onkeydown = e => { if (e.key === 'Enter') addBtn.onclick(); };

let timer;
window.triggerQuickMsg = msg => {
clearTimeout(timer);
update({quickMsg: msg, quickMsgOn: true, quickMsgTime: Date.now()});
timer = setTimeout(() => update({quickMsgOn: false}), 5000);
};

render();
})();

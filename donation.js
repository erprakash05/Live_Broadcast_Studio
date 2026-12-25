/* donation.js — panel.html અને broadcast.html બંને માટે (ui-upgrade.js પછી લોડ કરો) */
(() => {
const addCSS = css => {
	const style = document.createElement('style');
	style.textContent = css;
	document.head.append(style);
};
const money = a => a ? '₹ ' + a : '';

/* ================= BROADCAST ================= */
if (!document.getElementById('titleSize')) {
	addCSS(`
	#donationCard{display:none!important}
	#donationBox{position:absolute;top:16%;right:3%;width:28vmin;z-index:25;
		animation:headIn .75s cubic-bezier(0.16,1,0.3,1)}
	#donationBox .donor-inner>div:not(.donor-title){overflow-wrap:anywhere}
	#dbName{font-size:2.8vmin;font-weight:700;color:#fff;line-height:1.3}
	#dbAmount{font-family:'Baloo Bhai 2',sans-serif;font-size:3.6vmin;font-weight:800;color:var(--gold);line-height:1.3}
	#dbCity{font-size:2.2vmin;color:#e5e7eb;font-weight:600}
	#dbBody{transition:opacity .5s ease;min-height:4vmin}
	body:has(#bar.top:not([hidden])) #donationBox{top:25%}
	@media (orientation:portrait){#donationBox{width:44vmin;top:20%}}
	`);

	const box = document.createElement('div');
	box.id = 'donationBox';
	box.hidden = true;
	box.innerHTML = '<div class="donor-inner"><div class="donor-title">🎊 દાતાશ્રીનું સન્માન 🎊</div>' +
		'<div id="dbBody"><div id="dbName"></div><div id="dbAmount"></div><div id="dbCity"></div></div></div>';
	document.body.append(box);
	const el = id => document.getElementById(id);

	let timer, fade, last = '';
	const render = () => {
		let list = Array.isArray(s.donationList) ? s.donationList : [];
		if (s.donationSolo) list = list.filter(d => d.id === s.donationSolo);
		const on = s.donationOn && list.length;
		const sign = JSON.stringify([!!on, list, s.donationSec]);
		if (sign === last) return;
		last = sign;
		clearInterval(timer);
		clearTimeout(fade);
		box.hidden = !on;
		if (!on) return;

		let i = 0;
		const next = () => {
			el('dbBody').style.opacity = 0;
			fade = setTimeout(() => {
				const d = list[i++ % list.length];
				el('dbName').textContent = d.name;
				el('dbAmount').textContent = money(d.amount);
				el('dbCity').textContent = d.city || '';
				el('dbBody').style.opacity = 1;
			}, 500);
		};
		next();
		if (list.length > 1) timer = setInterval(next, Math.max(2, s.donationSec || 4) * 1000);
	};

	window.showDonation = () => {};
	const oldState = state;
	window.state = next => {
		oldState(next);
		render();
	};
	return;
}

/* ================= CONTROL PANEL ================= */
const nameInput = document.getElementById('donationName');
const card = nameInput.closest('.card');
const amountInput = document.getElementById('donationAmount');
const cityInput = document.getElementById('donationCity');
const newId = () => Date.now() + Math.random();

let list = [];
try {
	const saved = JSON.parse(localStorage.getItem('donationList'));
	if (Array.isArray(saved)) list = saved;
} catch (e) {}

let editId = 0;      // એક દાતા edit થાય છે
let bulkEdit = false; // આખી યાદી edit થાય છે

card.querySelector('h3 .card-title').lastChild.textContent = ' દાન જાહેરાત યાદી';
card.querySelector('.actions').remove();
card.querySelector('.help').remove();
card.insertAdjacentHTML('beforeend', `
	<div class="actions">
		<button type="button" class="btn gold" id="dnSave">➕ યાદીમાં ઉમેરો</button>
		<button type="button" class="btn gray" id="dnCancel" hidden>રદ કરો</button>
	</div>
	<div class="field" style="margin-top:16px">
		<label>એકસાથે ઘણા નામ (એક લાઈનમાં એક: નામ, રકમ, ગામ)</label>
		<textarea id="dnBulk" rows="5" placeholder="શ્રી અમિતભાઈ પટેલ, 11,000, અમદાવાદ&#10;શ્રી સુરેશભાઈ શાહ, 5100, સુરત"></textarea>
	</div>
	<div class="actions">
		<button type="button" class="btn gold" id="dnBulkSave">➕ બધા ઉમેરો</button>
		<button type="button" class="btn" id="dnBulkEdit">✎ આખી યાદી Edit</button>
	</div>
	<div class="preset-list" id="dnList"></div>
	<div class="field" style="margin-top:12px">
		<label>દરેક નામ કેટલી સેકન્ડ દેખાય</label>
		<input id="dnSec" type="number" min="2" max="30">
	</div>
	<div class="actions">
		<button type="button" class="btn green" id="dnShow">🎉 બધા બતાવો</button>
		<button type="button" class="btn gray" id="dnHide">છુપાવો</button>
		<button type="button" class="btn red" id="dnClear">બધું કાઢો</button>
	</div>
`);
const el = id => document.getElementById(id);
el('dnSec').value = s.donationSec || 4;

/* યાદી સેવ કરીને broadcast ને મોકલો */
const sync = () => {
	try { localStorage.setItem('donationList', JSON.stringify(list)); }
	catch (e) { notify('Storage full. યાદી સેવ નથી થઈ.'); }
	s.donationList = list;
	s.donationSec = Number(el('dnSec').value) || 4;
	if (!list.length || (s.donationSolo && !list.some(d => d.id === s.donationSolo))) s.donationOn = false;
	send('s', s);
	render();
};

/* "નામ, 11,000, ગામ" / "નામ | રકમ | ગામ" / Excel માંથી paste */
const parseLine = line => {
	let parts;
	if (/[|\t]/.test(line)) {
		parts = line.split(/[|\t]/);
	} else {
		const m = line.match(/^(.*?),\s*(?:₹\s*)?([0-9૦-૯][0-9૦-૯,]*(?:\/-)?)\s*(?:,\s*(.*))?$/);
		if (m) parts = [m[1], m[2], m[3]];
		else {
			const [n, ...rest] = line.split(',');
			parts = [n, '', rest.join(',')];
		}
	}
	const [name = '', amount = '', city = ''] = parts.map(p => (p || '').trim());
	return { name, amount: amount.replace(/^₹\s*/, ''), city };
};

const resetForm = () => {
	editId = 0;
	nameInput.value = amountInput.value = cityInput.value = '';
	el('dnSave').textContent = '➕ યાદીમાં ઉમેરો';
	el('dnCancel').hidden = true;
};

const resetBulk = () => {
	bulkEdit = false;
	el('dnBulk').value = '';
	el('dnBulkSave').textContent = '➕ બધા ઉમેરો';
	el('dnBulkEdit').textContent = '✎ આખી યાદી Edit';
};

const show = solo => {
	if (!list.length) return notify('પહેલાં દાતા ઉમેરો');
	s.donationSolo = solo;
	s.donationOn = true;
	s.donorOn = false; // બંને બોક્સ એક જ જગ્યાએ છે
	$('donorOn').value = false;
	s.confettiTrigger = Date.now();
	sync();
	notify('🎉 દાન બતાવ્યું');
};

const button = (text, cls, onclick) => {
	const b = document.createElement('button');
	b.type = 'button';
	b.className = 'btn small ' + cls;
	b.textContent = text;
	b.onclick = onclick;
	return b;
};

function render() {
	if (!list.length) {
		el('dnList').innerHTML = '<div class="help" style="text-align:center;padding:10px">હજુ કોઈ દાતા નથી. ઉપરથી ઉમેરો.</div>';
		return;
	}
	el('dnList').replaceChildren(...list.map(d => {
		const item = document.createElement('div');
		item.className = 'preset-item';
		const info = document.createElement('div');
		info.className = 'preset-info';
		const title = document.createElement('strong');
		title.textContent = d.name;
		const sub = document.createElement('small');
		sub.textContent = [money(d.amount), d.city].filter(Boolean).join(' — ') || '—';
		info.append(title, sub);
		const actions = document.createElement('div');
		actions.className = 'preset-actions';
		actions.append(
			button('▶', 'green', () => show(d.id)),
			button('✎', '', () => {
				editId = d.id;
				nameInput.value = d.name;
				amountInput.value = d.amount;
				cityInput.value = d.city;
				el('dnSave').textContent = '💾 ફેરફાર સેવ કરો';
				el('dnCancel').hidden = false;
				nameInput.focus();
			}),
			button('×', 'red', () => {
				if (!confirm('આ દાતા કાઢવા છે?\n' + d.name)) return;
				list = list.filter(x => x.id !== d.id);
				if (editId === d.id) resetForm();
				sync();
			})
		);
		item.append(info, actions);
		return item;
	}));
}

el('dnSave').onclick = () => {
	const d = {
		name: nameInput.value.trim(),
		amount: amountInput.value.trim(),
		city: cityInput.value.trim()
	};
	if (!d.name) return notify('દાતાનું નામ લખો');
	if (bulkEdit) resetBulk();
	if (editId) list = list.map(x => x.id === editId ? { ...x, ...d } : x);
	else list.push({ id: newId(), ...d });
	resetForm();
	sync();
	notify('✅ સેવ થયું');
};

el('dnCancel').onclick = resetForm;

el('dnBulkSave').onclick = () => {
	const rows = el('dnBulk').value.split('\n').map(parseLine).filter(d => d.name);
	if (!rows.length && !bulkEdit) return notify('નામ લખો');
	if (bulkEdit) {
		if (!rows.length && !confirm('આખી યાદી ખાલી કરવી છે?')) return;
		list = rows.map((d, i) => ({ id: list[i]?.id || newId(), ...d }));
	} else {
		list.push(...rows.map(d => ({ id: newId(), ...d })));
	}
	resetBulk();
	resetForm();
	sync();
	notify('✅ યાદી સેવ થઈ');
};

el('dnBulkEdit').onclick = () => {
	if (bulkEdit) return resetBulk();
	if (!list.length) return notify('યાદી ખાલી છે');
	bulkEdit = true;
	el('dnBulk').value = list.map(d => [d.name, d.amount, d.city].join(' | ')).join('\n');
	el('dnBulkSave').textContent = '💾 ફેરફાર સેવ કરો';
	el('dnBulkEdit').textContent = 'રદ કરો';
	el('dnBulk').focus();
};

el('dnSec').onchange = sync;
el('dnShow').onclick = () => show(0);
el('dnHide').onclick = () => update({ donationOn: false });
el('dnClear').onclick = () => {
	if (!confirm('આખી દાન યાદી કાઢવી છે?')) return;
	list = [];
	resetBulk();
	resetForm();
	sync();
};

/* "Show Donors" દબાવો ત્યારે દાન બોક્સ બંધ થાય */
const oldUpdate = update;
window.update = (change = {}) => {
	if (change.donorOn) change.donationOn = false;
	oldUpdate(change);
};

s.donationList = list;
render();
})();

// Configuration
const WHATSAPP_PHONE = "+905307302998"; // Düzenleyin: 905xxxxxxxxx formatında

// Dummy products (örnek)
const PRODUCTS = [
	{ id: "t1", title: "Mısır Tohumu 10kg", price: 950, cat: "tohum", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR3r8lOlSDeGjXt3OtO2DbfgyVZm2iP1ekDQg&s" },
	{ id: "g1", title: "Azotlu Gübre 25kg", price: 780, cat: "gubre", img: "https://www.topraq.ai/wp-content/uploads/2025/01/gubre-cesitleri-1.png" },
	{ id: "i1", title: "Bitki Koruma İlacı 1L", price: 620, cat: "ilac", img: "https://d25tea7qfcsjlw.cloudfront.net/15607/modul/335400/397779.jpg" },
	{ id: "s1", title: "Damla Sulama Hortumu 100m", price: 1150, cat: "sulama", img: "https://aciyapi.com/images/otomatik-sulama.jpg" },
	{ id: "e1", title: "Budama Makası Çelik", price: 340, cat: "ekipman", img: "https://m.media-amazon.com/images/I/91vurB9tFoL._UF1000,1000_QL80_.jpg" },
	{ id: "g2", title: "Kompoze Gübre 50kg", price: 1450, cat: "gubre", img: "https://productimages.hepsiburada.net/s/156/375/110000113260963.jpg/format:webp" },
	{ id: "t2", title: "Buğday Tohumu 25kg", price: 1320, cat: "tohum", img: "https://www.egegubre.com.tr/images/15.15.15-big.jpg" },
	{ id: "s2", title: "Zaman Ayarlı Sulama Kontrol", price: 980, cat: "sulama", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR3r8lOlSDeGjXt3OtO2DbfgyVZm2iP1ekDQg&s" }
];

// State
let state = {
	filter: "all",
	query: "",
	cart: loadCart()
};

// Elements
const els = {
	grid: document.getElementById("productGrid"),
	count: document.getElementById("cartCount"),
	cartBtn: document.getElementById("cartButton"),
	cartDrawer: document.getElementById("cartDrawer"),
	closeCart: document.getElementById("closeCart"),
	backdrop: document.getElementById("backdrop"),
	items: document.getElementById("cartItems"),
	total: document.getElementById("cartTotal"),
	checkout: document.getElementById("checkoutBtn"),
	search: document.getElementById("searchInput"),
	year: document.getElementById("year")
};

document.addEventListener("DOMContentLoaded", () => {
	setupFilters();
	renderProducts();
	renderCart();
	setupCartDrawer();
	setupSearch();
	setupCheckout();
	setupFooterCategoryLinks();
	showWelcomeIfLoggedIn();
	if (els.year) els.year.textContent = new Date().getFullYear();
});

function setupFilters() {
	const chips = document.querySelectorAll('.chip');
	chips.forEach(ch => {
		ch.addEventListener('click', () => {
			chips.forEach(c => c.classList.remove('active'));
			ch.classList.add('active');
			state.filter = ch.dataset.cat || 'all';
			renderProducts();
		});
	});
}

function setupFooterCategoryLinks() {
	const links = document.querySelectorAll('.cat-link');
	links.forEach(a => a.addEventListener('click', (e) => {
		e.preventDefault();
		const cat = a.getAttribute('data-cat') || 'all';
		state.filter = cat;
		// Highlight navbar chip
		document.querySelectorAll('.chip').forEach(c => {
			c.classList.toggle('active', c.dataset.cat === cat);
		});
		renderProducts();
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}));
}

function setupSearch() {
	if (!els.search) return;
	els.search.addEventListener('input', () => {
		state.query = els.search.value.toLowerCase();
		renderProducts();
	});
}

function setupCartDrawer() {
	const open = () => openDrawer(true);
	const close = () => openDrawer(false);
	els.cartBtn.addEventListener('click', open);
	els.closeCart.addEventListener('click', close);
	els.backdrop.addEventListener('click', close);
}

function openDrawer(v) {
	els.cartDrawer.classList.toggle('open', v);
	const hidden = !v;
	els.backdrop.hidden = hidden;
	els.cartDrawer.setAttribute('aria-hidden', String(hidden));
}

function renderProducts() {
	const list = PRODUCTS.filter(p => {
		const passCat = state.filter === 'all' || p.cat === state.filter;
		const passQ = !state.query || p.title.toLowerCase().includes(state.query);
		return passCat && passQ;
	});
	els.grid.innerHTML = list.map(p => cardTemplate(p)).join('');
	els.grid.querySelectorAll('[data-add]')
		.forEach(btn => btn.addEventListener('click', () => addToCart(btn.dataset.add)));
}

function cardTemplate(p) {
	return `
		<div class="card">
			<img src="${p.img}" alt="${p.title}">
			<div class="content">
				<h3 class="title">${p.title}</h3>
				<div class="price-row">
					<span class="price">₺${formatPrice(p.price)}</span>
					<span class="muted">${labelOf(p.cat)}</span>
				</div>
				<button class="btn add-btn" data-add="${p.id}">Sepete Ekle</button>
			</div>
		</div>
	`;
}

function labelOf(cat) {
	return { tohum: 'Tohum', gubre: 'Gübre', ilac: 'Bitki Koruma', sulama: 'Sulama', ekipman: 'Ekipman' }[cat] || '';
}

// Cart logic
function addToCart(id) {
	const product = PRODUCTS.find(p => p.id === id);
	if (!product) return;
	const existing = state.cart.items.find(i => i.id === id);
	if (existing) existing.qty += 1; else state.cart.items.push({ id, qty: 1 });
	saveCart();
	renderCart();
}

function decItem(id) {
	const it = state.cart.items.find(i => i.id === id);
	if (!it) return;
	it.qty -= 1;
	if (it.qty <= 0) state.cart.items = state.cart.items.filter(i => i.id !== id);
	saveCart();
	renderCart();
}

function removeItem(id) {
	state.cart.items = state.cart.items.filter(i => i.id !== id);
	saveCart();
	renderCart();
}

function renderCart() {
	const enriched = state.cart.items.map(it => ({ ...it, product: PRODUCTS.find(p => p.id === it.id) })).filter(x => x.product);
	const total = enriched.reduce((sum, x) => sum + x.product.price * x.qty, 0);
	els.items.innerHTML = enriched.map(x => cartItemTemplate(x)).join('') || emptyCartTemplate();
	els.total.textContent = `₺${formatPrice(total)}`;
	const count = enriched.reduce((s, x) => s + x.qty, 0);
	els.count.textContent = String(count);
	// wire actions
	els.items.querySelectorAll('[data-inc]').forEach(b => b.addEventListener('click', () => addToCart(b.dataset.inc)));
	els.items.querySelectorAll('[data-dec]').forEach(b => b.addEventListener('click', () => decItem(b.dataset.dec)));
	els.items.querySelectorAll('[data-rem]').forEach(b => b.addEventListener('click', () => removeItem(b.dataset.rem)));
}

function cartItemTemplate(x) {
	const p = x.product;
	return `
		<div class="cart-item">
			<img src="${p.img}" alt="${p.title}">
			<div>
				<div>${p.title}</div>
				<div class="muted">Birim: ₺${formatPrice(p.price)}</div>
			</div>
			<div style="text-align:right;">
				<div class="qty">
					<button data-dec="${p.id}">-</button>
					<span>${x.qty}</span>
					<button data-inc="${p.id}">+</button>
				</div>
				<div>₺${formatPrice(p.price * x.qty)}</div>
				<button class="remove" data-rem="${p.id}">Kaldır</button>
			</div>
		</div>
	`;
}

function emptyCartTemplate() {
	return `<div class="muted">Sepetiniz boş.</div>`;
}

function setupCheckout() {
	els.checkout.addEventListener('click', () => {
		if (!state.cart.items.length) { alert('Sepetiniz boş.'); return; }
		if (!WHATSAPP_PHONE || !/^[0-9+]+$/.test(WHATSAPP_PHONE.replace(/\s/g,''))) {
			alert('Lütfen app.js içindeki WHATSAPP_PHONE numarasını 905xxxxxxxxx formatında ayarlayın.');
			return;
		}
		const orderId = generateOrderId();
		const lines = state.cart.items.map(it => {
			const p = PRODUCTS.find(pr => pr.id === it.id);
			return `• ${p.title} x${it.qty} = ₺${formatPrice(p.price * it.qty)}`;
		});
		const total = state.cart.items.reduce((s,it)=>{
			const p = PRODUCTS.find(pr => pr.id === it.id); return s + (p?p.price*it.qty:0);
		},0);
		saveOrder({ id: orderId, items: state.cart.items.map(it=>({ id: it.id, qty: it.qty })), total, createdAt: Date.now(), status: 'Oluşturuldu' });
		const msg = encodeURIComponent(`Sipariş Talebi\nSipariş No: ${orderId}\n\n${lines.join('\n')}\n\nToplam: ₺${formatPrice(total)}\n\nAdınız Soyadınız: \nAdres: `);
		const url = `https://wa.me/${WHATSAPP_PHONE.replace(/\D/g,'')}?text=${msg}`;
		// WhatsApp'ı yeni sekmede açalım ve anasayfaya dönelim
		window.open(url, '_blank');
		window.location.href = 'index.html';
	});
}

// Storage helpers
function loadCart() {
	try {
		const raw = localStorage.getItem('cart');
		if (!raw) return { items: [] };
		const parsed = JSON.parse(raw);
		return parsed && Array.isArray(parsed.items) ? parsed : { items: [] };
	} catch { return { items: [] }; }
}
function saveCart() { localStorage.setItem('cart', JSON.stringify(state.cart)); }

// utils
function formatPrice(n) { return n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
async function showWelcomeIfLoggedIn(){
	try{
		if (!window.DB || !DB.supabase) return;
		const { data } = await DB.supabase.auth.getUser();
		const name = data?.user?.user_metadata?.name;
		if (name) {
			const el = document.getElementById('welcome');
			if (el) el.textContent = `Hoşgeldin ${name}!`;
		}
	}catch(e){ /* ignore */ }
}
function generateOrderId(){
	const d = new Date();
	const ymd = `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
	const seq = (Number(localStorage.getItem('orderSeq')||'0') + 1);
	localStorage.setItem('orderSeq', String(seq));
	return `TM-${ymd}-${String(seq).padStart(4,'0')}`;
}
function saveOrder(order){
	try{
		const productsById = Object.fromEntries(PRODUCTS.map(p=>[p.id,p]));
		const fullItems = order.items.map(it=>({ id: it.id, qty: it.qty, title: productsById[it.id]?.title || '', price: productsById[it.id]?.price || 0 }));
		const orders = JSON.parse(localStorage.getItem('orders')) || [];
		orders.push({ ...order, items: fullItems });
		localStorage.setItem('orders', JSON.stringify(orders));
		state.cart.items = [];
		saveCart();
	}catch(e){ console.error('saveOrder failed', e); }
}


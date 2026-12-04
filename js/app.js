let CONFIG = null;
let cart = [];
let activeCategory = "Todos";

async function initDemo() {
    try {
        CONFIG = window.__DEMO_CONFIG__ || null;
        try {
            const res = await fetch("config.json?v=" + Date.now());
            if (res.ok) CONFIG = await res.json();
        } catch (e) {}
        if (!CONFIG) throw new Error("sin config");
        renderDemoBadge();
        applyTheme();
        renderHeaderAndHero();
        renderCategories();
        renderProducts();
        renderB2B();
        renderLocationAndZones();
        renderFAQ();
        renderCart();
    } catch (err) {
        console.error("Error cargando config.json:", err);
    }
}


function renderDemoBadge() {
    const el = document.getElementById("demo-badge");
    if (!el) return;
    if (!CONFIG.demoBadge) { el.style.display = "none"; return; }
    el.style.display = "block";
    el.href = CONFIG.demoUrl || "https://www.sebastianjimenez.cl/#demos";
    el.textContent = CONFIG.demoBadgeText || "Demo en vivo · así se vería una web de este rubro. Quiero una para mi negocio →";
}

function applyTheme() {
    const r = document.documentElement;
    if (CONFIG.theme) {
        r.style.setProperty("--primary-color", CONFIG.theme.primary || "#143627");
        r.style.setProperty("--accent-color", CONFIG.theme.accent || "#c5a059");
        r.style.setProperty("--bg-cream", CONFIG.theme.background || "#fcfaf7");
        r.style.setProperty("--text-dark", CONFIG.theme.text || "#143627");
    }
    document.title = CONFIG.seo?.title || CONFIG.brand.name;
    document.getElementById("meta-desc").content = CONFIG.seo?.description || "";
}

function renderHeaderAndHero() {
    document.getElementById("brand-name").textContent = CONFIG.brand.name;
    document.getElementById("brand-badge").textContent = CONFIG.brand.name.charAt(0).toUpperCase();
    document.getElementById("brand-tagline").textContent = CONFIG.brand.tagline;
    document.getElementById("footer-brand").textContent = CONFIG.brand.name;
    document.getElementById("footer-copy").textContent = `© ${new Date().getFullYear()} ${CONFIG.brand.name} · ${CONFIG.brand.city}`;

    const marqueeItems = [...CONFIG.announcements, ...CONFIG.announcements];
    document.getElementById("top-marquee").innerHTML = marqueeItems.map(t => `<span>✦ ${t}</span>`).join("");

    document.getElementById("hero-bg").src = CONFIG.hero.image;
    document.getElementById("hero-kicker").textContent = CONFIG.hero.kicker;
    document.getElementById("hero-title").textContent = CONFIG.hero.title;
    document.getElementById("hero-subtitle").textContent = CONFIG.hero.subtitle;
    document.getElementById("hero-cta-primary").textContent = CONFIG.hero.ctaPrimary || "Ver Catálogo";

    const waUrl = `https://wa.me/${CONFIG.contact.whatsapp}?text=${encodeURIComponent("Hola " + CONFIG.brand.name + ", vi su catálogo web y quiero hacer una consulta.")}`;
    document.getElementById("hero-cta-wa").href = waUrl;

    document.getElementById("trust-bar").innerHTML = CONFIG.trustBadges.map(b => `
        <div class="border-l-2 border-accent pl-4">
            <p class="text-[11px] font-bold uppercase tracking-widest text-primary">${b.title}</p>
            <p class="text-xs text-zinc-500 mt-0.5">${b.desc}</p>
        </div>
    `).join("");

    document.getElementById("catalog-title").textContent = CONFIG.catalogTitle || "Nuestra Selección";
    document.getElementById("live-status").textContent = CONFIG.liveStatus || "Disponible hoy";
    if (CONFIG.mode === "service") {
        document.getElementById("cart-btn-label").textContent = "Cotización";
        document.getElementById("drawer-title").textContent = "Servicios Seleccionados";
    }
}

function renderCategories() {
    const cats = ["Todos", ...new Set(CONFIG.products.map(p => p.category))];
    const container = document.getElementById("category-tabs");
    container.innerHTML = cats.map(c => `
        <button onclick="setCategory('${c}')" class="pb-1.5 border-b-2 transition-all whitespace-nowrap ${activeCategory === c ? 'border-primary text-primary' : 'border-transparent text-zinc-400 hover:text-primary'}">
            ${c}
        </button>
    `).join("");
}

function setCategory(cat) {
    activeCategory = cat;
    renderCategories();
    renderProducts();
}

function renderProducts() {
    const grid = document.getElementById("product-grid");
    const filtered = activeCategory === "Todos"
        ? CONFIG.products
        : CONFIG.products.filter(p => p.category === activeCategory);

    const btnLabel = CONFIG.mode === "service" ? "Agendar / Cotizar" : "Añadir";

    grid.innerHTML = filtered.map(p => `
        <div class="group flex flex-col h-full">
            <div class="aspect-square mb-4 relative bg-zinc-100 rounded-xl overflow-hidden">
                <img src="${p.img}" alt="${p.name}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy">
                ${p.badge ? `<div class="absolute top-3 right-3 bg-white/95 backdrop-blur-md px-3 py-1 text-[9px] font-bold uppercase tracking-widest text-primary shadow-sm rounded">${p.badge}</div>` : ""}
                ${p.unit ? `<div class="absolute bottom-3 left-3 bg-primary/90 text-white px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider rounded">${p.unit}</div>` : ""}
            </div>
            <div class="flex flex-col flex-grow mb-3">
                <span class="text-[9px] uppercase tracking-widest text-accent font-bold">${p.category}</span>
                <h3 class="font-serif text-lg md:text-2xl italic text-primary leading-tight mt-0.5">${p.name}</h3>
                <p class="text-[11px] text-zinc-500 mt-1 line-clamp-2">${p.desc}</p>
            </div>
            <div class="mt-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pt-2 border-t border-zinc-100">
                <span class="font-serif text-lg md:text-xl font-semibold text-primary">$${p.price.toLocaleString("es-CL")}</span>
                <button onclick="addToCart(${p.id})" class="w-full sm:w-auto px-4 py-2.5 border border-primary text-primary text-[10px] font-bold uppercase tracking-widest hover:bg-primary hover:text-accent transition-colors rounded">
                    ${btnLabel}
                </button>
            </div>
        </div>
    `).join("");
}

function renderB2B() {
    if (!CONFIG.b2b) return;
    document.getElementById("nav-b2b-label").textContent = CONFIG.b2b.navLabel;
    document.getElementById("b2b-kicker").textContent = CONFIG.b2b.kicker;
    document.getElementById("b2b-title").textContent = CONFIG.b2b.title;
    document.getElementById("b2b-desc").textContent = CONFIG.b2b.description;
    document.getElementById("b2b-img").src = CONFIG.b2b.image;
    document.getElementById("b2b-cards").innerHTML = CONFIG.b2b.items.map(i => `
        <div class="border-l border-accent/40 pl-5">
            <h3 class="text-accent font-bold uppercase text-[10px] tracking-widest mb-1.5">${i.title}</h3>
            <p class="text-xs text-white/70 leading-relaxed">${i.desc}</p>
        </div>
    `).join("");
}

function renderLocationAndZones() {
    document.getElementById("location-address").textContent = "📍 " + CONFIG.contact.address;
    document.getElementById("location-hours").textContent = "🕒 " + CONFIG.contact.hours;

    document.getElementById("delivery-zones-list").innerHTML = CONFIG.deliveryZones.map(z => `
        <div class="py-2.5 flex justify-between items-center">
            <span class="font-medium text-zinc-700">${z.name}</span>
            <span class="font-bold text-primary">${z.cost === 0 ? "Gratis" : "$" + z.cost.toLocaleString("es-CL")}</span>
        </div>
    `).join("");

    document.getElementById("checkout-zone").innerHTML = CONFIG.deliveryZones.map((z, idx) => `
        <option value="${idx}">${z.name} (${z.cost === 0 ? "Gratis" : "$" + z.cost.toLocaleString("es-CL")})</option>
    `).join("");
}

function renderFAQ() {
    document.getElementById("faq-list").innerHTML = CONFIG.faqs.map(f => `
        <details class="group border border-zinc-200 rounded-xl p-5 bg-[#fcfaf7]">
            <summary class="font-semibold text-sm text-primary cursor-pointer list-none flex justify-between items-center">
                <span>${f.q}</span>
                <span class="text-accent font-bold text-lg group-open:rotate-45 transition-transform">+</span>
            </summary>
            <p class="text-xs text-zinc-600 mt-3 leading-relaxed">${f.a}</p>
        </details>
    `).join("");
}

function toggleCart() {
    document.getElementById("cart-drawer").classList.toggle("hidden");
}

function addToCart(id) {
    const item = [...CONFIG.products, ...(CONFIG.upsells || [])].find(p => p.id === id);
    if (!item) return;
    const existing = cart.find(c => c.id === id);
    if (existing) existing.qty += 1;
    else cart.push({ ...item, qty: 1 });
    renderCart();
    if (document.getElementById("cart-drawer").classList.contains("hidden")) toggleCart();
}

function changeQty(id, delta) {
    const idx = cart.findIndex(c => c.id === id);
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    renderCart();
}

function renderCart() {
    const totalQty = cart.reduce((acc, i) => acc + i.qty, 0);
    document.getElementById("cart-count").textContent = totalQty;

    const list = document.getElementById("cart-items");
    if (cart.length === 0) {
        list.innerHTML = `<p class="text-xs text-zinc-400 py-8 text-center">Tu bolsa está vacía. Selecciona productos del catálogo.</p>`;
    } else {
        list.innerHTML = cart.map(i => `
            <div class="py-3 flex items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                    <img src="${i.img}" class="w-12 h-12 rounded object-cover bg-zinc-100">
                    <div>
                        <p class="text-xs font-bold text-primary">${i.name}</p>
                        <p class="text-[11px] text-zinc-500">$${i.price.toLocaleString("es-CL")} c/u</p>
                    </div>
                </div>
                <div class="flex items-center gap-2">
                    <button onclick="changeQty(${i.id}, -1)" class="w-6 h-6 rounded border border-zinc-300 text-xs font-bold">-</button>
                    <span class="text-xs font-bold w-4 text-center">${i.qty}</span>
                    <button onclick="changeQty(${i.id}, 1)" class="w-6 h-6 rounded border border-zinc-300 text-xs font-bold">+</button>
                </div>
            </div>
        `).join("");
    }

    if (CONFIG.upsells && CONFIG.upsells.length > 0) {
        document.getElementById("upsells-box").classList.remove("hidden");
        document.getElementById("upsells-list").innerHTML = CONFIG.upsells.map(u => `
            <div class="flex items-center justify-between bg-zinc-50 p-2 rounded border border-zinc-200/70">
                <span class="text-[11px] text-zinc-700">${u.name} (+$${u.price.toLocaleString("es-CL")})</span>
                <button onclick="addToCart(${u.id})" class="text-[10px] font-bold uppercase tracking-wider text-primary hover:text-accent px-2 py-1">+ Sumar</button>
            </div>
        `).join("");
    }

    const subtotal = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
    const zoneIdx = parseInt(document.getElementById("checkout-zone").value || "0", 10);
    const shipping = subtotal > 0 ? (CONFIG.deliveryZones[zoneIdx]?.cost || 0) : 0;
    const total = subtotal + shipping;

    document.getElementById("cart-subtotal").textContent = "$" + subtotal.toLocaleString("es-CL");
    document.getElementById("cart-shipping").textContent = shipping === 0 ? "Gratis" : "$" + shipping.toLocaleString("es-CL");
    document.getElementById("cart-total").textContent = "$" + total.toLocaleString("es-CL");
}

function sendWhatsAppOrder() {
    if (cart.length === 0) return alert("Agrega al menos un producto antes de enviar.");
    const zoneIdx = parseInt(document.getElementById("checkout-zone").value || "0", 10);
    const zone = CONFIG.deliveryZones[zoneIdx];
    const subtotal = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
    const total = subtotal + (zone?.cost || 0);

    const lines = cart.map(i => `• ${i.qty}x ${i.name} ($${(i.price * i.qty).toLocaleString("es-CL")})`).join("\n");
    const msg = `Hola *${CONFIG.brand.name}*, quiero realizar el siguiente pedido (Demo Web):\n\n${lines}\n\n*Entrega:* ${zone.name}\n*Total:* $${total.toLocaleString("es-CL")}`;
    window.open(`https://wa.me/${CONFIG.contact.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank");
}

initDemo();

(() => {
  "use strict";
  const products = [
    {id:"gayo",name:"Gayo Wine",origin:"Aceh · Arabika",category:"Arabika",price:95000,weight:"200 gram",notes:"Buah merah, winey, dan manis lembut.",tone:"terra",tag:"Favorit"},
    {id:"toraja",name:"Toraja Sapan",origin:"Sulawesi · Arabika",category:"Arabika",price:88000,weight:"200 gram",notes:"Rempah hangat, cokelat, dan body tebal.",tone:"olive",tag:"Single Origin"},
    {id:"java",name:"Java Preanger",origin:"Jawa Barat · Arabika",category:"Arabika",price:82000,weight:"200 gram",notes:"Floral ringan dengan sentuhan karamel.",tone:"gold",tag:"Light Roast"},
    {id:"temanggung",name:"Robusta Temanggung",origin:"Jawa Tengah · Robusta",category:"Robusta",price:68000,weight:"200 gram",notes:"Cokelat pekat, earthy, dan crema mantap.",tone:"dark",tag:"Bold"},
    {id:"flores",name:"Flores Bajawa",origin:"Nusa Tenggara · Arabika",category:"Arabika",price:90000,weight:"200 gram",notes:"Kacang panggang, gula aren, dan rempah.",tone:"rose",tag:"Medium Roast"},
    {id:"house",name:"Nusantara House Blend",origin:"Pilihan roastery · Blend",category:"House Blend",price:75000,weight:"200 gram",notes:"Seimbang, nyaman untuk kopi harian.",tone:"olive",tag:"Daily Brew"}
  ];
  const storageKey = "knr-cart-v1";
  const $ = (selector) => document.querySelector(selector);
  const rupiah = (value) => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(value);
  let cart = loadCart();
  let activeCategory = "Semua";
  let toastTimer;

  function loadCart() {
    try {
      const raw = localStorage.getItem(storageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(item => item && typeof item.id === "string" && Number.isInteger(item.qty) && item.qty > 0 && products.some(p => p.id === item.id));
    } catch { return []; }
  }
  function saveCart() {
    try { localStorage.setItem(storageKey, JSON.stringify(cart)); }
    catch { showToast("Penyimpanan browser tidak tersedia. Keranjang hanya sementara."); }
  }
  function makeElement(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function renderProducts() {
    const grid = $("#productGrid");
    const query = $("#searchInput").value.trim().toLocaleLowerCase("id-ID");
    grid.replaceChildren();
    const visible = products.filter(p => (activeCategory === "Semua" || p.category === activeCategory) &&
      [p.name,p.origin,p.category,p.notes].some(v => v.toLocaleLowerCase("id-ID").includes(query)));
    visible.forEach(product => {
      const card = makeElement("article","product-card");
      const art = makeElement("div",`product-art ${product.tone}`);
      const badge = makeElement("span","product-badge",product.tag);
      const pack = makeElement("div","pack");
      pack.append(makeElement("small","","KOPI NUSANTARA"),makeElement("strong","",product.name.split(" ")[0].toUpperCase()),makeElement("span","","FRESH ROASTED"));
      art.append(badge,pack);
      const info = makeElement("div","product-info");
      const meta = makeElement("div","product-meta");
      meta.append(makeElement("span","",product.origin),makeElement("span","",product.weight));
      const title = makeElement("h3","",product.name);
      const notes = makeElement("p","",product.notes);
      const bottom = makeElement("div","product-bottom");
      bottom.append(makeElement("span","price",rupiah(product.price)));
      const add = makeElement("button","add-button","+");
      add.type = "button";
      add.setAttribute("aria-label",`Tambah ${product.name} ke keranjang`);
      add.addEventListener("click",() => updateCart(product.id,1));
      bottom.append(add);
      info.append(meta,title,notes,bottom);
      card.append(art,info);
      grid.append(card);
    });
    $("#emptyState").hidden = visible.length !== 0;
  }
  function updateCart(id,delta) {
    const item = cart.find(row => row.id === id);
    if (item) item.qty += delta;
    else if (delta > 0) cart.push({id,qty:delta});
    cart = cart.filter(row => row.qty > 0);
    saveCart();
    renderCart();
    const product = products.find(p => p.id === id);
    showToast(delta > 0 ? `${product.name} ditambahkan ke keranjang.` : "Keranjang diperbarui.");
  }
  function renderCart() {
    const list = $("#cartItems");
    list.replaceChildren();
    let total = 0, count = 0;
    if (!cart.length) list.append(makeElement("p","cart-empty","Keranjang masih kosong. Yuk, temukan kopi favorit Anda."));
    cart.forEach(item => {
      const product = products.find(p => p.id === item.id);
      if (!product) return;
      total += product.price * item.qty;
      count += item.qty;
      const row = makeElement("div","cart-row");
      const details = makeElement("div","");
      details.append(makeElement("strong","",product.name),makeElement("small","",`${product.weight} · ${rupiah(product.price)}`));
      const controls = makeElement("div","quantity");
      const minus = makeElement("button","","−"); minus.type = "button"; minus.setAttribute("aria-label",`Kurangi ${product.name}`);
      minus.addEventListener("click",() => updateCart(product.id,-1));
      const qty = makeElement("span","",String(item.qty));
      const plus = makeElement("button","","+"); plus.type = "button"; plus.setAttribute("aria-label",`Tambah ${product.name}`);
      plus.addEventListener("click",() => updateCart(product.id,1));
      controls.append(minus,qty,plus);
      row.append(details,controls);
      list.append(row);
    });
    $("#cartCount").textContent = String(count);
    $("#cartTotal").textContent = rupiah(total);
    $("#checkoutButton").disabled = cart.length === 0;
  }
  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"),2600);
  }
  function openCart() {
    $("#cartDrawer").classList.add("open");
    $("#cartDrawer").setAttribute("aria-hidden","false");
    $("#drawerBackdrop").hidden = false;
    $("#closeCart").focus();
    document.body.style.overflow = "hidden";
  }
  function closeCart() {
    $("#cartDrawer").classList.remove("open");
    $("#cartDrawer").setAttribute("aria-hidden","true");
    $("#drawerBackdrop").hidden = true;
    document.body.style.overflow = "";
    $("#openCart").focus();
  }
  function whatsappUrl(message) {
    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  }
  function checkout() {
    if (!cart.length) return;
    const lines = cart.map(item => {
      const p = products.find(product => product.id === item.id);
      return `• ${p.name} (${p.weight}) x${item.qty} — ${rupiah(p.price * item.qty)}`;
    });
    const total = cart.reduce((sum,item) => sum + products.find(p => p.id === item.id).price * item.qty,0);
    const message = `Halo Kopi Nusantara Roastery, saya ingin memesan:\n${lines.join("\n")}\n\nTotal produk: ${rupiah(total)}\nMohon info ongkir dan langkah pembayaran. Terima kasih.`;
    window.open(whatsappUrl(message),"_blank","noopener,noreferrer");
  }

  $("#categoryFilters").addEventListener("click",event => {
    const button = event.target.closest("button[data-category]");
    if (!button) return;
    activeCategory = button.dataset.category;
    $("#categoryFilters").querySelectorAll("button").forEach(chip => chip.classList.toggle("active",chip === button));
    renderProducts();
  });
  $("#searchInput").addEventListener("input",renderProducts);
  $("#openCart").addEventListener("click",openCart);
  $("#closeCart").addEventListener("click",closeCart);
  $("#drawerBackdrop").addEventListener("click",closeCart);
  $("#checkoutButton").addEventListener("click",checkout);
  $("#contactWhatsApp").addEventListener("click",() => window.open(whatsappUrl("Halo Kopi Nusantara Roastery, saya ingin bertanya tentang produk kopi."),"_blank","noopener,noreferrer"));
  $("#menuToggle").addEventListener("click",() => {
    const open = $("#navLinks").classList.toggle("open");
    $("#menuToggle").setAttribute("aria-expanded",String(open));
    $("#menuToggle").textContent = open ? "×" : "☰";
  });
  $("#navLinks").addEventListener("click",event => {
    if (event.target.closest("a")) {
      $("#navLinks").classList.remove("open");
      $("#menuToggle").setAttribute("aria-expanded","false");
      $("#menuToggle").textContent = "☰";
    }
  });
  document.addEventListener("keydown",event => { if (event.key === "Escape" && $("#cartDrawer").classList.contains("open")) closeCart(); });
  $("#year").textContent = String(new Date().getFullYear());
  renderProducts();
  renderCart();
})();
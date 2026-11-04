const PRODUCTS = [
  // 1. Promo Harga Rupiah (Ada badge Hemat)
  { barcode: "8992770094050", sku: "PLU-10293847", name: "Popok Merries GS Pants XL 26", image: "assets/popok.jpg", normalPrice: 71144, promoPrice: 56204, allocation: 15, promoPeriod: "01 – 31 Agustus 2026", discountPct: null, promoType: "promo_price", scenario: "Harga Promo (Rp)" },
  
  // 2. Promo Diskon Persentase % (Dengan Foto)
  { barcode: "8992770094050", sku: "PLU-10293847", name: "Pringles Original 102 Gr", image: "assets/snack.png", normalPrice: 22286, promoPrice: null, allocation: null, promoPeriod: "01 – 31 Agustus 2026", discountPct: 20, promoType: "standard_pct", scenario: "Diskon % + Foto" },
  
  // 3. Promo Alokasi Habis
  { barcode: "8992770094050", sku: "PLU-10293847", name: "Hilo School Choco 250gr", image: "assets/susu.jpeg", normalPrice: 44628, promoPrice: 40000, allocation: 0, promoPeriod: "01 – 31 Agustus 2026", discountPct: null, promoType: "promo_price", scenario: "Alokasi Habis (0)" },
  
  // 4. Harga Reguler / Normal
  { barcode: "8886007100047", sku: "PLU-20485930", name: "Sedaap Mie Goreng", image: "assets/mie.jpeg", normalPrice: 2920, promoPrice: null, allocation: null, promoPeriod: null, discountPct: null, promoType: null, scenario: "Reguler (Tanpa Promo)" },
  
  // 5. Promo Diskon % (Tanpa Foto Produk, Pakai Banner Lebar)
  { barcode: "8997010301004", sku: "PLU-30192847", name: "Pop Mie Tori Miso 77Gr", image: null, normalPrice: 5140, promoPrice: null, allocation: null, promoPeriod: "01 – 31 Agustus 2026", discountPct: 15, promoType: "percentage", scenario: "Diskon % + Banner Lebar" }
];

let timer = null, idleSliderTimer = null, buffer = "", lastKey = 0;

const money = n => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

function updateClock() {
  const n = new Date();
  const dateStr = n.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const timeStr = n.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  document.querySelectorAll('.date-text').forEach(el => el.textContent = dateStr);
  document.querySelectorAll('.time-text').forEach(el => el.textContent = timeStr);
}

function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const screen = document.getElementById(screenId);
  screen.classList.add('active');

  const progressBars = screen.querySelectorAll('.progress i');
  progressBars.forEach(prog => {
    prog.style.animation = 'none';
    prog.offsetHeight; 
    prog.style.animation = 'shrink-x 60s linear forwards';
  });
}

function startIdle() {
  clearTimeout(timer);
  clearInterval(idleSliderTimer);
  showScreen('screen-idle');

  const slides = document.querySelectorAll('#idle-slider .idle-slide');
  let current = 0;
  slides.forEach((slide, index) => slide.classList.toggle('active', index === 0));

  if (slides.length > 1) {
    idleSliderTimer = setInterval(() => {
      slides[current].classList.remove('active');
      current = (current + 1) % slides.length;
      slides[current].classList.add('active');
    }, 7000);
  }
}

function startActive(p) {
  clearTimeout(timer);

  // --- JIKA PROMO PERSENTASE BANNER LEBAR (TANPA FOTO) ---
  if (p.promoType === "percentage") {
    document.getElementById('pct-name').textContent = p.name;
    document.getElementById('pct-sku').textContent = p.sku;
    document.getElementById('pct-barcode').textContent = p.barcode;
    document.getElementById('pct-period').textContent = p.promoPeriod;
    document.getElementById('pct-normal').textContent = money(p.normalPrice);
    document.getElementById('pct-discount').textContent = p.discountPct + '%';

    const screen = document.getElementById('screen-percent');
    if (!p.image) screen.classList.add('no-product-image');
    else screen.classList.remove('no-product-image');

    showScreen('screen-percent');
  } 
  // --- JIKA HALAMAN STANDARD (ADA FOTO) ---
  else {
    document.getElementById('std-name').textContent = p.name;
    document.getElementById('std-sku').textContent = p.sku;
    document.getElementById('std-barcode').textContent = p.barcode;
    document.getElementById('std-img').src = p.image || '';

    // Cek jenis data promo
    const isPromoPrice = p.promoType === "promo_price" && !!p.promoPrice && (p.allocation === null || p.allocation > 0);
    const isPromoPct = p.promoType === "standard_pct" && p.discountPct !== null;
    
    // Fungsi bantuan untuk set alokasi
    const setAllocationBox = () => {
      const allocBox = document.getElementById('std-alloc-box');
      if (p.allocation !== null) {
        allocBox.style.display = 'block';
        document.getElementById('std-alloc').textContent = p.allocation;
        if (p.allocation > 0) allocBox.classList.add('has-stock');
        else allocBox.classList.remove('has-stock');
      } else {
        allocBox.style.display = 'none';
      }
    };

    // 1. Kondisi: Promo Harga Rupiah
    if (isPromoPrice) {
      document.getElementById('std-promo-box').style.display = 'block';
      document.getElementById('std-pct-box').style.display = 'none';
      document.getElementById('std-normal-box').style.display = 'none';
      document.getElementById('std-info-row').style.display = 'grid';
      
      const badgeEl = document.getElementById('std-badge');
      if (badgeEl) badgeEl.style.display = 'inline-block';

      const savings = p.normalPrice - p.promoPrice;
      const pctBadge = Math.round(savings / p.normalPrice * 100);

      document.getElementById('std-promo-price').textContent = money(p.promoPrice);
      document.getElementById('std-promo-normal').textContent = money(p.normalPrice);
      document.getElementById('std-period').textContent = p.promoPeriod;
      
      setAllocationBox();
    } 
    // 2. Kondisi: Promo Diskon Persentase (%)
    else if (isPromoPct) {
      document.getElementById('std-promo-box').style.display = 'none';
      document.getElementById('std-pct-box').style.display = 'block';
      document.getElementById('std-normal-box').style.display = 'none';
      document.getElementById('std-info-row').style.display = 'grid';
      
      const badgeEl = document.getElementById('std-badge');
      if (badgeEl) badgeEl.style.display = 'none'; // Sembunyikan badge melayang

      document.getElementById('std-pct-value').textContent = p.discountPct + '%';
      document.getElementById('std-pct-normal').textContent = money(p.normalPrice);
      document.getElementById('std-period').textContent = p.promoPeriod;

      setAllocationBox();
    } 
    // 3. Kondisi: Harga Normal (Tanpa Promo)
    else {
      document.getElementById('std-promo-box').style.display = 'none';
      document.getElementById('std-pct-box').style.display = 'none';
      document.getElementById('std-normal-box').style.display = 'block';
      document.getElementById('std-info-row').style.display = 'none';
      
      const badgeEl = document.getElementById('std-badge');
      if (badgeEl) badgeEl.style.display = 'none';
      
      document.getElementById('std-normal-only').textContent = money(p.normalPrice);
    }

    showScreen('screen-standard');
  }

  timer = setTimeout(startIdle, 60000);
}

document.addEventListener("keydown", e => {
  if (e.key === "Enter" && buffer) {
    const p = PRODUCTS.find(x => x.barcode === buffer) || PRODUCTS[4];
    startActive(p);
    buffer = "";
  } else if (/^\d$/.test(e.key)) {
    let n = Date.now();
    if (n - lastKey > 700) buffer = ""; 
    buffer += e.key;
    lastKey = n;
  }
});

const simButtons = document.getElementById('sim-buttons');
PRODUCTS.forEach(p => {
  const btn = document.createElement('button');
  btn.textContent = p.scenario;
  btn.onclick = () => startActive(p);
  simButtons.appendChild(btn);
});

setInterval(updateClock, 1000);
updateClock();
startIdle();

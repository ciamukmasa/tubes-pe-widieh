let products = [];
let cart = [];
let currentGender = 'Semua';
let currentCategory = 'Semua';
let selectedSizes = {};
let authMode = 'login';
let currentUser = JSON.parse(localStorage.getItem('youcy_user')) || null;

// Jalankan saat halaman dimuat
document.addEventListener('DOMContentLoaded', () => {
    updateAuthUI();
    fetchProducts();
});

// ========================
// 1. AUTENTIKASI (SIGN IN / LOG OUT)
// ========================
function updateAuthUI() {
    const authArea = document.getElementById('authArea');
    const adminControls = document.getElementById('adminControls');

    if (currentUser) {
        authArea.innerHTML = `
            <div class="user-badge">
                <span>Halo, <b>${currentUser.nama}</b></span>
                <span class="role-tag">${currentUser.role}</span>
                <button class="icon-btn" onclick="logout()">Log Out</button>
            </div>
        `;
        if (currentUser.role === 'admin') {
            adminControls.classList.remove('hidden');
        } else {
            adminControls.classList.add('hidden');
        }
    } else {
        authArea.innerHTML = `<button class="btn-primary" onclick="openAuthModal()">Sign In</button>`;
        adminControls.classList.add('hidden');
    }
    renderProducts();
}

function openAuthModal() {
    document.getElementById('authModal').classList.remove('hidden');
}

function closeAuthModal() {
    document.getElementById('authModal').classList.add('hidden');
}

function switchAuthMode(mode) {
    authMode = mode;
    document.getElementById('tabLogin').classList.toggle('active', mode === 'login');
    document.getElementById('tabRegister').classList.toggle('active', mode === 'register');
    document.getElementById('registerFields').classList.toggle('hidden', mode === 'login');
    document.getElementById('authTitle').innerText = mode === 'login' ? 'Sign In ke YOUCY' : 'Daftar Akun Baru';
    document.getElementById('authSubmitBtn').innerText = mode === 'login' ? 'Sign In' : 'Daftar Sekarang';
}

async function handleAuth(e) {
    e.preventDefault();
    const payload = {
        nama: document.getElementById('authNama').value,
        role: document.getElementById('authRole').value,
        email: document.getElementById('authEmail').value,
        password: document.getElementById('authPassword').value
    };

    const res = await fetch(`api.php?action=${authMode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    const data = await res.json();

    if (data.status === 'success') {
        currentUser = data.user;
        localStorage.setItem('youcy_user', JSON.stringify(currentUser));
        closeAuthModal();
        updateAuthUI();
    } else {
        alert(data.message);
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('youcy_user');
    updateAuthUI();
}

// ========================
// 2. CRUD PRODUK KE MYSQL (PHP)
// ========================
async function fetchProducts() {
    const res = await fetch('api.php?action=read');
    products = await res.json();
    products.forEach(p => {
        if (!selectedSizes[p.id] && p.ukuran.length > 0) {
            selectedSizes[p.id] = p.ukuran[0];
        }
    });
    renderProducts();
}

function setGender(gender) {
    currentGender = gender;
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.gender === gender);
    });
    renderProducts();
}

function setCategory(cat, el) {
    currentCategory = cat;
    document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
    el.classList.add('active');
    renderProducts();
}

function selectSize(productId, size) {
    selectedSizes[productId] = size;
    renderProducts();
}

function renderProducts() {
    const grid = document.getElementById('productGrid');
    const keyword = document.getElementById('searchInput').value.toLowerCase();
    const isAdmin = currentUser && currentUser.role === 'admin';

    const filtered = products.filter(p => {
        const matchGender = currentGender === 'Semua' || p.gender === currentGender;
        const matchCat = currentCategory === 'Semua' || p.kategori === currentCategory;
        const matchSearch = p.nama.toLowerCase().includes(keyword);
        return matchGender && matchCat && matchSearch;
    });

    grid.innerHTML = filtered.map(p => `
        <div class="card">
            <div class="card-img-wrap">
                <span class="gender-badge">${p.gender}</span>${isAdmin ? `
                <div class="admin-card-actions">
                    <button class="mini-btn" onclick="editProduct(${p.id})">Edit</button>
                    <button class="mini-btn del" onclick="deleteProduct(${p.id})">Hapus</button>
                </div>` : ''}
                <img src="${p.gambar}" alt="${p.nama}">
            </div>
            <div class="card-body">
                <span class="card-meta">${p.kategori} • Stok: ${p.stok}</span>
                <h3 class="card-title">${p.nama}</h3>
                <div class="card-price">Rp ${p.harga.toLocaleString('id-ID')}</div>
                
                <div class="size-selector">
                    ${p.ukuran.map(sz => `
                        <button class="size-btn ${selectedSizes[p.id] === sz ? 'selected' : ''}" 
                                onclick="selectSize(${p.id}, '${sz}')">${sz}</button>
                    `).join('')}
                </div>

                <button class="btn-primary full-width" 
                        ${p.stok <= 0 ? 'disabled' : ''} 
                        onclick="addToCart(${p.id})">
                    ${p.stok > 0 ? '+ Tambah ke Tas' : 'Stok Habis'}
                </button>
            </div>
        </div>
    `).join('');
}

// Buka Modal Create
function openProductModal() {
    document.getElementById('productForm').reset();
    document.getElementById('prodId').value = '';
    document.getElementById('modalTitle').innerText = 'Tambah Pakaian Baru';
    document.getElementById('productModal').classList.remove('hidden');
}

// Buka Modal Update
function editProduct(id) {
    const p = products.find(item => item.id === id);
    document.getElementById('prodId').value = p.id;
    document.getElementById('prodNama').value = p.nama;
    document.getElementById('prodGender').value = p.gender;
    document.getElementById('prodKategori').value = p.kategori;
    document.getElementById('prodHarga').value = p.harga;
    document.getElementById('prodStok').value = p.stok;
    document.getElementById('prodGambar').value = p.gambar;

    document.querySelectorAll('input[name="ukuran"]').forEach(cb => {
        cb.checked = p.ukuran.includes(cb.value);
    });

    document.getElementById('modalTitle').innerText = 'Edit Data Pakaian';
    document.getElementById('productModal').classList.remove('hidden');
}

function closeProductModal() {
    document.getElementById('productModal').classList.add('hidden');
}

// Simpan Create / Update ke Database
async function saveProduct(e) {
    e.preventDefault();
    const id = document.getElementById('prodId').value;
    const ukuran = Array.from(document.querySelectorAll('input[name="ukuran"]:checked')).map(cb => cb.value);
    const fileInput = document.getElementById('prodGambarFile').files[0];
    const gambarLama = document.getElementById('prodGambarLama').value;

    const formData = new FormData();
    formData.append('id', id);
    formData.append('nama', document.getElementById('prodNama').value);
    formData.append('gender', document.getElementById('prodGender').value);
    formData.append('kategori', document.getElementById('prodKategori').value);
    formData.append('harga', document.getElementById('prodHarga').value);
    formData.append('stok', document.getElementById('prodStok').value);
    formData.append('ukuran', ukuran.length ? ukuran.join(',') : 'M');
    formData.append('gambarLama', gambarLama);

    if (fileInput) {
        formData.append('gambar', fileInput);
    }

    const action = id ? 'update' : 'create';
    await fetch(`api.php?action=${action}`, {
        method: 'POST',
        body: formData // Menggunakan FormData agar file terkirim dengan baik
    });

    closeProductModal();
    fetchProducts();
}

function editProduct(id) {
    const p = products.find(item => item.id === id);
    document.getElementById('prodId').value = p.id;
    document.getElementById('prodNama').value = p.nama;
    document.getElementById('prodGender').value = p.gender;
    document.getElementById('prodKategori').value = p.kategori;
    document.getElementById('prodHarga').value = p.harga;
    document.getElementById('prodStok').value = p.stok;
    
    // Simpan nama file gambar lama untuk jaga-jaga jika gambar tidak diganti saat diedit
    let namaFileAsli = p.gambar.includes('uploads/') ? p.gambar.replace('uploads/', '') : p.gambar;
    document.getElementById('prodGambarLama').value = namaFileAsli;
    document.getElementById('prodGambarFile').value = ''; // Reset input file

    document.querySelectorAll('input[name="ukuran"]').forEach(cb => {
        cb.checked = p.ukuran.includes(cb.value);
    });

    document.getElementById('modalTitle').innerText = 'Edit Data Pakaian';
    document.getElementById('productModal').classList.remove('hidden');
}

// ========================
// 3. KERANJANG & CHECKOUT
// ========================
function addToCart(id) {
    const p = products.find(item => item.id === id);
    const size = selectedSizes[id] || p.ukuran[0];
    const existing = cart.find(c => c.id === id && c.size === size);

    if (existing) {
        if (existing.qty < p.stok) existing.qty++;
    } else {
        cart.push({ id: p.id, nama: p.nama, harga: p.harga, size: size, qty: 1 });
    }
    updateCartUI();
}

function updateCartUI() {
    const container = document.getElementById('cartItems');
    const countEl = document.getElementById('cartCount');
    const totalEl = document.getElementById('cartTotal');

    let totalQty = 0;
    let totalPrice = 0;

    container.innerHTML = cart.map((item, idx) => {
        totalQty += item.qty;
        totalPrice += item.harga * item.qty;
        return `
            <div class="cart-item">
                <div>
                    <b>${item.nama}</b> (Ukuran:${item.size})<br>
                    <span>Rp ${item.harga.toLocaleString('id-ID')} x${item.qty}</span>
                </div>
                <button class="mini-btn del" onclick="removeCartItem(${idx})">Hapus</button>
            </div>
        `;
    }).join('');

    countEl.innerText = totalQty;
    totalEl.innerText = 'Rp ' + totalPrice.toLocaleString('id-ID');
}

function removeCartItem(index) {
    cart.splice(index, 1);
    updateCartUI();
}

function toggleCart() {
    document.getElementById('cartDrawer').classList.toggle('hidden');
}

async function checkout() {
    if (!currentUser) {
        alert('Silakan Sign In terlebih dahulu untuk melakukan checkout!');
        toggleCart();
        openAuthModal();
        return;
    }
    if (cart.length === 0) return alert('Tas belanja masih kosong.');

    await fetch('api.php?action=checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cart })
    });

    alert(`Terima kasih ${currentUser.nama}! Pesanan Anda berhasil diproses.`);
    cart = [];
    updateCartUI();
    toggleCart();
    fetchProducts();
}
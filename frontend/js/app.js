const API_BASE = 'http://localhost:5000/api';
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let isLoginMode = true;

// Run script according to which file is active
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('product-grid')) {
        loadProducts();
        updateCartUI();
        checkLoginStatus();
    }
    if (document.getElementById('auth-form')) {
        setupAuthForm();
    }
});

// --- SHOP LOGIC ---
async function loadProducts() {
    try {
        const res = await fetch(`${API_BASE}/products`);
        const products = await res.json();
        const grid = document.getElementById('product-grid');
        grid.innerHTML = '';

        products.forEach(p => {
            grid.innerHTML += `
                <div class="product-card">
                    <img src="${p.image}" alt="${p.name}">
                    <h3>${p.name}</h3>
                    <p>${p.description}</p>
                    <p><strong>$${p.price.toFixed(2)}</strong></p>
                    <button onclick="addToCart('${p._id}', '${p.name}', ${p.price})">Add to Cart</button>
                </div>
            `;
        });
    } catch (err) {
        console.error("Failed to load products:", err);
    }
}

function addToCart(id, name, price) {
    const existing = cart.find(item => item.id === id);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ id, name, price, qty: 1 });
    }
    saveCart();
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
}

function updateCartUI() {
    const cartItemsDiv = document.getElementById('cart-items');
    const totalSpan = document.getElementById('cart-total-val');
    if (!cartItemsDiv) return;

    if (cart.length === 0) {
        cartItemsDiv.innerHTML = '<p class="empty-msg">Your cart is empty.</p>';
        totalSpan.innerText = '0.00';
        return;
    }

    cartItemsDiv.innerHTML = '';
    let total = 0;
    cart.forEach(item => {
        total += item.price * item.qty;
        cartItemsDiv.innerHTML += `
            <div class="cart-item">
                <span>${item.name} (x${item.qty})</span>
                <span>$${(item.price * item.qty).toFixed(2)}</span>
            </div>
        `;
    });
    totalSpan.innerText = total.toFixed(2);
}

async function checkout() {
    if (cart.length === 0) return alert("Your cart is empty!");
    
    try {
        const res = await fetch(`${API_BASE}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cartItems: cart })
        });
        const data = await res.json();
        if (res.ok) {
            alert(`${data.message} Order Reference ID: ${data.orderId}`);
            cart = [];
            saveCart();
        } else {
            alert(data.error);
        }
    } catch (err) {
        alert("Checkout failed connection processing.");
    }
}

function checkLoginStatus() {
    const token = localStorage.getItem('token');
    const userStatus = document.getElementById('user-status');
    if (token) {
        userStatus.innerHTML = `<button onclick="logout()" style="background:none; border:1px solid white; color:white; padding:0.5rem; cursor:pointer; border-radius:4px;">Logout</button>`;
    }
}

function logout() {
    localStorage.removeItem('token');
    window.location.reload();
}

// --- AUTHENTICATION LOGIC ---
function toggleAuthMode() {
    isLoginMode = !isLoginMode;
    document.getElementById('auth-title').innerText = isLoginMode ? 'Login' : 'Register';
    document.getElementById('auth-submit-btn').innerText = isLoginMode ? 'Login' : 'Register';
    document.getElementById('auth-toggle').innerHTML = isLoginMode 
        ? `Don't have an account? <span onclick="toggleAuthMode()">Register here</span>`
        : `Already have an account? <span onclick="toggleAuthMode()">Login here</span>`;
}

function setupAuthForm() {
    document.getElementById('auth-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('auth-email').value;
        const password = document.getElementById('auth-password').value;
        const endpoint = isLoginMode ? '/auth/login' : '/auth/register';

        try {
            const res = await fetch(`${API_BASE}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();

            if (res.ok) {
                if (isLoginMode) {
                    localStorage.setItem('token', data.token);
                    alert("Logged in successfully!");
                    window.location.href = 'index.html';
                } else {
                    alert("Registration successful! Proceeding to Login.");
                    toggleAuthMode();
                }
            } else {
                alert(data.error || "An error occurred");
            }
        } catch (err) {
            alert("Authentication server interaction failed.");
        }
    });
}
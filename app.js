// =====================================
// 📱 HMS - HARIS MOBILE STOCK
// Complete: Stock + Categories + Edit + Sales + Profit/Loss + Reports + Dark Mode + Images + PWA
// =====================================

let products = [];
let categories = [];
let sales = [];
let editingId = null;
let sellingId = null;

// =====================================
// DATA STORAGE
// =====================================

function loadFromStorage() {
    const saved = localStorage.getItem('hmsProducts');
    if (saved) {
        products = JSON.parse(saved);
        products = products.map(p => {
            if (p.price && !p.salePrice) {
                p.salePrice = p.price;
                p.purchasePrice = p.price * 0.7;
                p.profitPerItem = p.salePrice - p.purchasePrice;
            }
            return p;
        });
        saveToStorage();
    }
}

function saveToStorage() {
    localStorage.setItem('hmsProducts', JSON.stringify(products));
}

function loadCategories() {
    const saved = localStorage.getItem('hmsCategories');
    if (saved) {
        categories = JSON.parse(saved);
    } else {
        categories = ['Mobile', 'Accessories', 'Charger'];
        saveCategories();
    }
}

function saveCategories() {
    localStorage.setItem('hmsCategories', JSON.stringify(categories));
}

function loadSales() {
    const saved = localStorage.getItem('hmsSales');
    if (saved) {
        sales = JSON.parse(saved);
    }
}

function saveSales() {
    localStorage.setItem('hmsSales', JSON.stringify(sales));
}

// =====================================
// 📸 IMAGE PREVIEW
// =====================================

document.getElementById('productImage')?.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            const preview = document.getElementById('imagePreview');
            const img = document.getElementById('previewImg');
            img.src = event.target.result;
            preview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
});

// =====================================
// CATEGORY MANAGEMENT
// =====================================

function addCategory() {
    const input = document.getElementById('newCategory');
    const name = input.value.trim();
    
    if (!name) {
        alert('❌ Category ka naam likhein!');
        return;
    }
    
    if (categories.includes(name)) {
        alert('❌ Yeh category pehle se maujood hai!');
        return;
    }
    
    categories.push(name);
    saveCategories();
    renderCategories();
    updateCategoryDropdown();
    updateDashboard();
    input.value = '';
    alert('✅ Category shamil ho gayi!');
}

function deleteCategory(name) {
    if (confirm(`Kya aap "${name}" category delete karna chahte hain?`)) {
        categories = categories.filter(c => c !== name);
        saveCategories();
        renderCategories();
        updateCategoryDropdown();
        updateDashboard();
    }
}

function renderCategories() {
    const ul = document.getElementById('categoryList');
    ul.innerHTML = '';
    
    if (categories.length === 0) {
        ul.innerHTML = '<li class="empty-msg">📭 Koi category nahi hai</li>';
        return;
    }
    
    categories.forEach(c => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>🏷️ ${c}</span>
            <button class="delete-btn" onclick="deleteCategory('${c}')">🗑️ Delete</button>
        `;
        ul.appendChild(li);
    });
}

function updateCategoryDropdown() {
    const select = document.getElementById('productCategory');
    select.innerHTML = '<option value="">-- Category choose karein --</option>';
    categories.forEach(c => {
        const option = document.createElement('option');
        option.value = c;
        option.textContent = c;
        select.appendChild(option);
    });
}

// =====================================
// PRODUCT MANAGEMENT
// =====================================

function addProduct() {
    const name = document.getElementById('productName').value.trim();
    const category = document.getElementById('productCategory').value;
    const purchasePrice = document.getElementById('productPurchasePrice').value.trim();
    const salePrice = document.getElementById('productSalePrice').value.trim();
    const quantity = document.getElementById('productQuantity').value.trim();
    const imageFile = document.getElementById('productImage').files[0];

    if (!name || !category || !purchasePrice || !salePrice || !quantity) {
        alert('❌ Baraye meharbani tamam fields pur karein!');
        return;
    }

    if (isNaN(purchasePrice) || isNaN(salePrice) || isNaN(quantity) || 
        Number(purchasePrice) <= 0 || Number(salePrice) <= 0 || Number(quantity) <= 0) {
        alert('❌ Sahi number daalein!');
        return;
    }

    // Agar image hai toh base64 mein convert karein
    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(event) {
            const imageData = event.target.result;
            
            const product = {
                id: Date.now(),
                name: name,
                category: category,
                purchasePrice: Number(purchasePrice),
                salePrice: Number(salePrice),
                quantity: Number(quantity),
                profitPerItem: Number(salePrice) - Number(purchasePrice),
                image: imageData
            };

            products.push(product);
            saveToStorage();
            renderProducts();
            clearForm();
            updateDashboard();
            document.getElementById('imagePreview').style.display = 'none';
            document.getElementById('productImage').value = '';

            alert('✅ Item kamiyabi se shamil ho gaya!');
        };
        reader.readAsDataURL(imageFile);
    } else {
        // Agar image nahi hai toh direct save karein
        const product = {
            id: Date.now(),
            name: name,
            category: category,
            purchasePrice: Number(purchasePrice),
            salePrice: Number(salePrice),
            quantity: Number(quantity),
            profitPerItem: Number(salePrice) - Number(purchasePrice),
            image: null
        };
        products.push(product);
        saveToStorage();
        renderProducts();
        clearForm();
        updateDashboard();
        document.getElementById('imagePreview').style.display = 'none';
        document.getElementById('productImage').value = '';
        alert('✅ Item kamiyabi se shamil ho gaya!');
    }
}

function clearForm() {
    document.getElementById('productName').value = '';
    document.getElementById('productCategory').value = '';
    document.getElementById('productPurchasePrice').value = '';
    document.getElementById('productSalePrice').value = '';
    document.getElementById('productQuantity').value = '';
    document.getElementById('productImage').value = '';
    document.getElementById('imagePreview').style.display = 'none';
}

function deleteProduct(id) {
    if (confirm('Kya aap waqai yeh item delete karna chahte hain?')) {
        products = products.filter(p => p.id !== id);
        saveToStorage();
        renderProducts();
        updateDashboard();
    }
}

// =====================================
// EDIT PRODUCT
// =====================================

function editProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    editingId = id;
    document.getElementById('editQuantity').value = product.quantity || 0;
    document.getElementById('editPurchasePrice').value = product.purchasePrice || product.price || 0;
    document.getElementById('editSalePrice').value = product.salePrice || product.price || 0;
    document.getElementById('editProductImage').value = '';
    
    // Edit popup mein image preview
    const editImagePreview = document.getElementById('editImagePreview');
    if (editImagePreview && product.image) {
        editImagePreview.src = product.image;
        editImagePreview.style.display = 'block';
    } else if (editImagePreview) {
        editImagePreview.style.display = 'none';
    }
    
    document.getElementById('editPopup').classList.add('show');
}

function closeEditPopup() {
    document.getElementById('editPopup').classList.remove('show');
    editingId = null;
}

function saveEdit() {
    const newQuantity = document.getElementById('editQuantity').value.trim();
    const newPurchasePrice = document.getElementById('editPurchasePrice').value.trim();
    const newSalePrice = document.getElementById('editSalePrice').value.trim();
    const newImageFile = document.getElementById('editProductImage').files[0];

    if (!newQuantity || !newPurchasePrice || !newSalePrice) {
        alert('❌ Baraye meharbani tamam fields pur karein!');
        return;
    }

    if (isNaN(newQuantity) || isNaN(newPurchasePrice) || isNaN(newSalePrice) ||
        Number(newQuantity) <= 0 || Number(newPurchasePrice) <= 0 || Number(newSalePrice) <= 0) {
        alert('❌ Sahi number daalein!');
        return;
    }

    const product = products.find(p => p.id === editingId);
    if (!product) return;

    // Agar nayi image hai toh update karein
    if (newImageFile) {
        const reader = new FileReader();
        reader.onload = function(event) {
            product.image = event.target.result;
            updateProductData(product, newQuantity, newPurchasePrice, newSalePrice);
        };
        reader.readAsDataURL(newImageFile);
    } else {
        updateProductData(product, newQuantity, newPurchasePrice, newSalePrice);
    }
}

function updateProductData(product, quantity, purchasePrice, salePrice) {
    product.quantity = Number(quantity);
    product.purchasePrice = Number(purchasePrice);
    product.salePrice = Number(salePrice);
    product.profitPerItem = Number(salePrice) - Number(purchasePrice);
    
    saveToStorage();
    renderProducts();
    updateDashboard();
    closeEditPopup();
    alert('✅ Item update ho gaya!');
}

// =====================================
// SEARCH PRODUCT
// =====================================

function searchProduct() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
    );
    renderProductList(filtered);
}

// =====================================
// RENDER PRODUCTS
// =====================================

function renderProducts() {
    renderProductList(products);
}

function renderProductList(list) {
    const ul = document.getElementById('productList');
    ul.innerHTML = '';

    if (list.length === 0) {
        ul.innerHTML = '<li class="empty-msg">📭 Koi item nahi hai</li>';
        return;
    }

    list.forEach(p => {
        const li = document.createElement('li');
        const qty = p.quantity || 0;
        if (qty <= 5) {
            li.classList.add('low-stock');
        }

        const purchase = p.purchasePrice || p.price || 0;
        const sale = p.salePrice || p.price || 0;
        const profit = sale - purchase;
        const profitColor = profit >= 0 ? '#27ae60' : '#e74c3c';
        const margin = purchase > 0 ? ((profit / purchase) * 100).toFixed(1) : 0;

        li.innerHTML = `
            <span class="product-info">
                ${p.image ? `<img src="${p.image}" alt="${p.name}">` : '📱'}
                <strong>${p.name}</strong> (${p.category})
            </span>
            <span class="product-meta">
                🛒 ${purchase} | 💰 ${sale} | 📦 ${qty}
                <span style="color:${profitColor}; font-weight:600; display:block; font-size:12px;">
                    ${profit >= 0 ? '📈' : '📉'} ${profit} profit/item (${margin}% margin)
                </span>
            </span>
            <span>
                <button class="sell-btn" onclick="openSellPopup(${p.id})">💰 Sell</button>
                <button class="edit-btn" onclick="editProduct(${p.id})">✏️ Edit</button>
                <button class="delete-btn" onclick="deleteProduct(${p.id})">🗑️ Delete</button>
            </span>
        `;
        ul.appendChild(li);
    });
}

// =====================================
// DASHBOARD
// =====================================

function updateDashboard() {
    const total = products.length;
    
    const totalValue = products.reduce((sum, p) => {
        const price = p.salePrice || p.price || 0;
        const qty = p.quantity || 0;
        return sum + (price * qty);
    }, 0);
    
    const lowStock = products.filter(p => (p.quantity || 0) <= 5).length;
    const categoryCount = categories.length;
    
    const totalProfit = products.reduce((sum, p) => {
        const sale = p.salePrice || p.price || 0;
        const purchase = p.purchasePrice || p.price || 0;
        const qty = p.quantity || 0;
        return sum + ((sale - purchase) * qty);
    }, 0);

    document.getElementById('totalItems').textContent = total;
    document.getElementById('totalValue').textContent = totalValue.toLocaleString();
    document.getElementById('lowStockCount').textContent = lowStock;
    document.getElementById('categoryCount').textContent = categoryCount;
    
    const profitEl = document.getElementById('totalProfit');
    profitEl.textContent = totalProfit.toLocaleString();
    profitEl.style.color = totalProfit >= 0 ? '#27ae60' : '#e74c3c';
}

// =====================================
// LOW STOCK ALERT
// =====================================

function checkLowStock() {
    const low = products.filter(p => (p.quantity || 0) <= 5);
    if (low.length > 0) {
        let msg = '⚠️ HMS - Haris Mobile Stock\n\n';
        msg += 'In items ki miqdaar kam hai:\n\n';
        low.forEach(p => {
            msg += `- ${p.name} (sirf ${p.quantity || 0} adad baqi)\n`;
        });
        alert(msg);
    }
}

// =====================================
// NAVIGATION
// =====================================

function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
    document.querySelectorAll('.nav-links li').forEach(l => l.classList.remove('active'));
    
    document.querySelectorAll('.nav-links li').forEach(li => {
        if (li.getAttribute('onclick') && li.getAttribute('onclick').includes(sectionId)) {
            li.classList.add('active');
        }
    });
}

// =====================================
// SALES MODULE
// =====================================

function openSellPopup(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    
    if ((product.quantity || 0) <= 0) {
        alert('❌ Yeh item stock mein nahi hai!');
        return;
    }
    
    sellingId = id;
    document.getElementById('customerName').value = '';
    document.getElementById('sellQuantity').value = '';
    document.getElementById('sellPrice').value = product.salePrice || product.price || 0;
    document.getElementById('sellPopup').classList.add('show');
}

function closeSellPopup() {
    document.getElementById('sellPopup').classList.remove('show');
    sellingId = null;
}

function confirmSell() {
    const customer = document.getElementById('customerName').value.trim();
    const quantity = document.getElementById('sellQuantity').value.trim();
    const salePrice = document.getElementById('sellPrice').value.trim();

    if (!customer || !quantity || !salePrice) {
        alert('❌ Baraye meharbani tamam fields pur karein!');
        return;
    }

    if (isNaN(quantity) || isNaN(salePrice) || Number(quantity) <= 0 || Number(salePrice) <= 0) {
        alert('❌ Sahi number daalein!');
        return;
    }

    const product = products.find(p => p.id === sellingId);
    if (!product) return;

    const currentQty = product.quantity || 0;
    if (Number(quantity) > currentQty) {
        alert(`❌ Itni miqdaar maujood nahi! Sirf ${currentQty} adad hain.`);
        return;
    }

    const purchasePrice = product.purchasePrice || product.price || 0;
    const profitPerItem = Number(salePrice) - purchasePrice;
    const totalProfit = profitPerItem * Number(quantity);

    const sale = {
        id: Date.now(),
        productId: product.id,
        productName: product.name,
        category: product.category,
        customer: customer,
        quantity: Number(quantity),
        purchasePrice: purchasePrice,
        salePrice: Number(salePrice),
        totalAmount: Number(quantity) * Number(salePrice),
        profitPerItem: profitPerItem,
        totalProfit: totalProfit,
        date: new Date().toLocaleString()
    };

    product.quantity = currentQty - Number(quantity);

    sales.push(sale);
    saveSales();
    saveToStorage();
    
    renderProducts();
    renderSales();
    updateDashboard();
    closeSellPopup();
    
    alert(`✅ Sale complete! ${sale.quantity} adad ${sale.productName} bech diye.\n💰 Profit: ${totalProfit} PKR`);
}

// =====================================
// DELETE SALE RECORD
// =====================================

function deleteSale(id) {
    const sale = sales.find(s => s.id === id);
    if (!sale) return;
    
    if (confirm(`Kya aap "${sale.productName}" ki sale record delete karna chahte hain?\n\n⚠️ Note: Stock wapas nahi aayega!`)) {
        sales = sales.filter(s => s.id !== id);
        saveSales();
        renderSales();
        updateDashboard();
        alert('✅ Sale record delete ho gayi!');
    }
}

// =====================================
// RENDER SALES
// =====================================

function renderSales() {
    renderSalesList(sales);
}

function renderSalesList(list) {
    const ul = document.getElementById('salesList');
    ul.innerHTML = '';

    if (list.length === 0) {
        ul.innerHTML = '<li class="empty-msg">📭 Koi sale nahi hai</li>';
        updateSalesSummary();
        return;
    }

    list.forEach(s => {
        const li = document.createElement('li');
        const profitColor = s.totalProfit >= 0 ? '#27ae60' : '#e74c3c';
        
        li.innerHTML = `
            <span>
                <span class="sale-customer">👤 ${s.customer}</span>
                <span style="font-weight:600;">${s.productName}</span>
                <span style="font-size:13px; color:#888;">(${s.category})</span>
            </span>
            <span>
                💰 ${s.salePrice} x ${s.quantity} = ${s.totalAmount}
                <span style="color:${profitColor}; font-weight:600; display:block; font-size:13px;">
                    ${s.totalProfit >= 0 ? '📈' : '📉'} Profit: ${s.totalProfit} PKR 
                    (${s.salePrice - s.purchasePrice}/item)
                </span>
                <span style="font-size:11px; color:#888; display:block;">
                    🕐 ${s.date}
                </span>
            </span>
            <span>
                <button class="delete-btn" onclick="deleteSale(${s.id})">🗑️ Delete</button>
            </span>
        `;
        ul.appendChild(li);
    });
    
    updateSalesSummary();
}

// =====================================
// SALES SUMMARY
// =====================================

function updateSalesSummary() {
    const totalSales = sales.length;
    const totalRevenue = sales.reduce((sum, s) => sum + (s.totalAmount || 0), 0);
    const totalProfit = sales.reduce((sum, s) => sum + (s.totalProfit || 0), 0);
    const uniqueCustomers = new Set(sales.map(s => s.customer)).size;
    
    document.getElementById('totalSalesCount').textContent = totalSales;
    document.getElementById('totalSalesRevenue').textContent = totalRevenue.toLocaleString();
    document.getElementById('totalCustomers').textContent = uniqueCustomers;
    
    const profitEl = document.getElementById('totalSalesProfit');
    if (profitEl) {
        profitEl.textContent = totalProfit.toLocaleString();
        profitEl.style.color = totalProfit >= 0 ? '#27ae60' : '#e74c3c';
    }
}

// =====================================
// SEARCH SALES
// =====================================

function searchSales() {
    const query = document.getElementById('salesSearch').value.toLowerCase();
    const filtered = sales.filter(s =>
        s.productName.toLowerCase().includes(query) ||
        s.customer.toLowerCase().includes(query) ||
        s.category.toLowerCase().includes(query)
    );
    renderSalesList(filtered);
}

// =====================================
// 📄 GENERATE STOCK REPORT
// =====================================

function generateStockReport() {
    if (products.length === 0) {
        alert('❌ Koi item nahi hai! Pehle items add karein.');
        return;
    }

    let report = '📱 HMS - Haris Mobile Stock\n';
    report += '='.repeat(50) + '\n';
    report += '📊 STOCK REPORT\n';
    report += `📅 Date: ${new Date().toLocaleString()}\n`;
    report += '='.repeat(50) + '\n\n';
    
    report += '| # | Item | Category | Purchase | Sale | Qty | Profit | Total Value |\n';
    report += '-'.repeat(80) + '\n';
    
    let totalValue = 0;
    let totalProfit = 0;
    
    products.forEach((p, i) => {
        const purchase = p.purchasePrice || p.price || 0;
        const sale = p.salePrice || p.price || 0;
        const qty = p.quantity || 0;
        const profit = (sale - purchase) * qty;
        const value = sale * qty;
        
        totalValue += value;
        totalProfit += profit;
        
        report += `| ${i+1} | ${p.name} | ${p.category} | ${purchase} | ${sale} | ${qty} | ${profit} | ${value} |\n`;
    });
    
    report += '-'.repeat(80) + '\n';
    report += `📊 TOTAL VALUE: ${totalValue.toLocaleString()} PKR\n`;
    report += `💰 TOTAL PROFIT: ${totalProfit.toLocaleString()} PKR\n`;
    report += '='.repeat(50) + '\n';
    report += '✅ Report generated by HMS - Haris Mobile Stock';

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `HMS_Stock_Report_${new Date().toISOString().slice(0,10)}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
    
    alert('✅ Stock report download ho gayi!');
}

// =====================================
// 📄 GENERATE SALES REPORT
// =====================================

function generateSalesReport() {
    if (sales.length === 0) {
        alert('❌ Koi sale nahi hai! Pehle sales karein.');
        return;
    }

    let report = '📱 HMS - Haris Mobile Stock\n';
    report += '='.repeat(50) + '\n';
    report += '📊 SALES REPORT\n';
    report += `📅 Date: ${new Date().toLocaleString()}\n`;
    report += '='.repeat(50) + '\n\n';
    
    report += '| # | Customer | Item | Category | Qty | Sale Price | Total | Profit |\n';
    report += '-'.repeat(85) + '\n';
    
    let totalRevenue = 0;
    let totalProfit = 0;
    
    sales.forEach((s, i) => {
        totalRevenue += s.totalAmount || 0;
        totalProfit += s.totalProfit || 0;
        
        report += `| ${i+1} | ${s.customer} | ${s.productName} | ${s.category} | ${s.quantity} | ${s.salePrice} | ${s.totalAmount} | ${s.totalProfit} |\n`;
    });
    
    report += '-'.repeat(85) + '\n';
    report += `📊 TOTAL REVENUE: ${totalRevenue.toLocaleString()} PKR\n`;
    report += `💰 TOTAL PROFIT: ${totalProfit.toLocaleString()} PKR\n`;
    report += `👥 TOTAL CUSTOMERS: ${new Set(sales.map(s => s.customer)).size}\n`;
    report += '='.repeat(50) + '\n';
    report += '✅ Report generated by HMS - Haris Mobile Stock';

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `HMS_Sales_Report_${new Date().toISOString().slice(0,10)}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
    
    alert('✅ Sales report download ho gayi!');
}

// =====================================
// 🌙 DARK MODE
// =====================================

function toggleDarkMode() {
    const body = document.body;
    const toggle = document.getElementById('darkModeToggle');
    
    body.classList.toggle('dark-mode');
    
    if (body.classList.contains('dark-mode')) {
        toggle.textContent = '☀️';
        localStorage.setItem('hmsDarkMode', 'enabled');
    } else {
        toggle.textContent = '🌙';
        localStorage.setItem('hmsDarkMode', 'disabled');
    }
}

function loadDarkModePreference() {
    const saved = localStorage.getItem('hmsDarkMode');
    const toggle = document.getElementById('darkModeToggle');
    
    if (saved === 'enabled') {
        document.body.classList.add('dark-mode');
        toggle.textContent = '☀️';
    } else {
        document.body.classList.remove('dark-mode');
        toggle.textContent = '🌙';
    }
}

// =====================================
// INITIALIZE
// =====================================

loadFromStorage();
loadCategories();
loadSales();
renderProducts();
renderCategories();
renderSales();
updateCategoryDropdown();
updateDashboard();
loadDarkModePreference();

setInterval(checkLowStock, 30000);
setTimeout(checkLowStock, 1000);
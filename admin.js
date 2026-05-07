/* ============================================
   ADMIN.JS — Скрипты админ-панели
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // НАВИГАЦИЯ ПО СТРАНИЦАМ АДМИНКИ
    // ==========================================
    const sidebarLinks = document.querySelectorAll('.admin-sidebar nav a[data-page]');
    const adminPages = document.querySelectorAll('.admin-page');

    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();

            const pageName = link.dataset.page;

            // Обновляем активную ссылку
            sidebarLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Показываем нужную страницу
            adminPages.forEach(page => {
                page.style.display = 'none';
            });

            const targetPage = document.getElementById(`page-${pageName}`);
            if (targetPage) {
                targetPage.style.display = 'block';
            }
        });
    });

    // ==========================================
    // БУРГЕР ДЛЯ МОБИЛЬНОГО САЙДБАРА
    // ==========================================
    const sidebar = document.getElementById('adminSidebar');

    // Создаём кнопку гамбургера для мобильной версии
    const mobileToggle = document.createElement('button');
    mobileToggle.innerHTML = '☰';
    mobileToggle.style.cssText = `
        display: none;
        position: fixed;
        bottom: 20px;
        left: 20px;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background: #2C1A0E;
        color: white;
        border: none;
        font-size: 1.5rem;
        cursor: pointer;
        z-index: 500;
        box-shadow: 0 4px 20px rgba(0,0,0,0.3);
    `;
    document.body.appendChild(mobileToggle);

    mobileToggle.addEventListener('click', () => {
        sidebar?.classList.toggle('open');
    });

    // Закрываем сайдбар при клике вне его
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768 &&
            sidebar &&
            !sidebar.contains(e.target) &&
            e.target !== mobileToggle) {
            sidebar.classList.remove('open');
        }
    });

    // Показываем кнопку только на мобильных
    const checkMobile = () => {
        if (window.innerWidth <= 768) {
            mobileToggle.style.display = 'block';
        } else {
            mobileToggle.style.display = 'none';
            sidebar?.classList.remove('open');
        }
    };

    checkMobile();
    window.addEventListener('resize', debounce(checkMobile, 200));

    // ==========================================
    // УПРАВЛЕНИЕ ТОВАРАМИ (CRUD - заглушка)
    // ==========================================
    let products = [
        { id: 1, name: "De'Longhi Inissia", category: 'Капсульная', price: '9 990 ₽', stock: '23 шт.' },
        { id: 2, name: 'Philips Series 2200', category: 'Для дома', price: '24 990 ₽', stock: '15 шт.' },
        { id: 3, name: 'Jura WE8 Professional', category: 'Профессиональная', price: '59 990 ₽', stock: '8 шт.' }
    ];

    let editingProductId = null;

    function renderProductsTable() {
        const tbody = document.getElementById('productsTableBody');
        if (!tbody) return;

        tbody.innerHTML = products.map(p => `
            <tr>
                <td>${p.id}</td>
                <td>${p.name}</td>
                <td>${p.category}</td>
                <td>${p.price}</td>
                <td>✅ ${p.stock}</td>
                <td>
                    <button class="btn btn-sm btn-outline" onclick="editProduct(${p.id})">✏️</button>
                    <button class="btn btn-sm btn-outline" onclick="deleteProduct(${p.id})" style="color:#c62828;border-color:#c62828;">🗑️</button>
                </td>
            </tr>
        `).join('');
    }

    window.editProduct = function(id) {
        editingProductId = id;
        const product = products.find(p => p.id === id);
        if (!product) return;

        const modal = document.getElementById('productModal');
        const inputs = modal.querySelectorAll('input, select, textarea');

        // Заполняем форму (упрощённо)
        if (inputs[0]) inputs[0].value = product.name;
        if (inputs[2]) inputs[2].value = parseInt(product.price);
        if (inputs[3]) inputs[3].value = parseInt(product.stock);

        modal.querySelector('h3').textContent = 'Редактировать товар';
        openModal('productModal');
    };

    window.deleteProduct = function(id) {
        if (confirm('Вы уверены, что хотите удалить этот товар?')) {
            products = products.filter(p => p.id !== id);
            renderProductsTable();
            showToast('Товар удалён!', 'success');
        }
    };

    window.saveProduct = function() {
        const modal = document.getElementById('productModal');
        const inputs = modal.querySelectorAll('input, select, textarea');
        const name = inputs[0]?.value || 'Новый товар';
        const price = (inputs[2]?.value || '0') + ' ₽';
        const stock = (inputs[3]?.value || '0') + ' шт.';

        if (editingProductId) {
            // Редактирование
            const product = products.find(p => p.id === editingProductId);
            if (product) {
                product.name = name;
                product.price = price;
                product.stock = stock;
            }
            editingProductId = null;
            showToast('Товар обновлён!', 'success');
        } else {
            // Добавление
            const newProduct = {
                id: products.length + 1,
                name: name,
                category: inputs[1]?.value || 'Без категории',
                price: price,
                stock: stock
            };
            products.push(newProduct);
            showToast('Товар добавлен!', 'success');
        }

        renderProductsTable();
        closeModal('productModal');
        modal.querySelector('h3').textContent = 'Добавить товар';
        inputs.forEach(inp => { if (inp.tagName === 'INPUT' || inp.tagName === 'TEXTAREA') inp.value = ''; });
    };
});

// ==========================================
// ГЛОБАЛЬНЫЕ ФУНКЦИИ
// ==========================================

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Закрытие модалок по клику на оверлей
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
        e.target.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// Закрытие по Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.active').forEach(modal => {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }
});

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
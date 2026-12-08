(() => {
    const key = 'lumiCart';
    const money = value => Number(value).toLocaleString('vi-VN') + 'đ';
    const priceNumber = text => Number(String(text).replace(/\D/g, '')) || 0;

    function read() {
        const raw = localStorage.getItem(key);
        let items;
        try { items = JSON.parse(raw || '[]'); } catch { return []; }
        if (!Array.isArray(items)) return [];
        return items.filter(item => item && typeof item.ten === 'string').map(item => ({
            ...item,
            gia: typeof item.gia === 'number' ? item.gia : priceNumber(item.gia),
            soLuong: Number(item.soLuong),
            drink: typeof item.drink === 'string' ? item.drink.trim() : '',
            toppings: Array.isArray(item.toppings) ? item.toppings.filter(t => typeof t === 'string') : []
        })).filter(item => Number.isFinite(item.gia) && item.gia >= 0 &&
            Number.isSafeInteger(item.soLuong) && item.soLuong > 0);
    }

    function save(items) {
        localStorage.setItem(key, JSON.stringify(items));
        window.dispatchEvent(new Event('cartchange'));
    }

    function lineKey(item) {
        const fields = [item.id, item.gia, [...item.toppings].sort()];
        if (item.drink) fields.push(item.drink);
        return JSON.stringify(fields);
    }

    function mergeQuantity(existing, added) {
        const total = existing + added;
        if (!Number.isSafeInteger(total)) throw new Error('Số lượng vượt giới hạn.');
        return total;
    }

    function add(item) {
        const items = read();
        const itemKey = lineKey(item);
        const existing = items.find(entry => lineKey(entry) === itemKey);
        if (existing) existing.soLuong = mergeQuantity(existing.soLuong, item.soLuong);
        else items.push(item);
        save(items);
    }

    function replaceLine(original, item) {
        const items = read();
        const originalKey = lineKey(original);
        const index = items.findIndex(entry => lineKey(entry) === originalKey);
        if (index === -1 || items[index].soLuong !== original.soLuong) return false;

        const updatedKey = lineKey(item);
        const match = items.findIndex((entry, position) => position !== index && lineKey(entry) === updatedKey);
        if (match === -1) {
            items[index] = item;
        } else {
            items[match].soLuong = mergeQuantity(items[match].soLuong, item.soLuong);
            items.splice(index, 1);
        }
        save(items);
        return true;
    }

    const toppingLabel = input => input.closest('label').textContent.replace(/\s+/g, ' ').trim();

    window.LumiCart = { read, save, add, money, priceNumber, lineKey };

    document.addEventListener('DOMContentLoaded', () => {
        const status = document.createElement('p');
        status.className = 'cart-notice';
        status.setAttribute('role', 'status');
        status.setAttribute('aria-live', 'polite');
        status.hidden = true;
        document.body.appendChild(status);
        const menuCart = document.querySelector('[data-menu-cart]');
        const menuSubtotal = menuCart?.querySelector('[data-menu-cart-subtotal]');
        let noticeTimer;
        function notify(message) {
            clearTimeout(noticeTimer);
            status.textContent = message;
            status.hidden = false;
            noticeTimer = setTimeout(() => { status.hidden = true; }, 4500);
        }
        function updateCount() {
            try {
                const items = read();
                const count = items.reduce((sum, item) => sum + item.soLuong, 0);
                document.querySelectorAll('[data-cart-count]').forEach(el => { el.textContent = count; });
                if (menuCart) {
                    const subtotal = items.reduce((sum, item) => sum + item.gia * item.soLuong, 0);
                    menuSubtotal.textContent = money(subtotal);
                    menuCart.hidden = count === 0;
                }
            } catch {
                if (menuCart) menuCart.hidden = true;
                notify('Không thể đọc giỏ hàng. Hãy cho phép trình duyệt lưu dữ liệu.');
            }
        }
        window.addEventListener('cartchange', updateCount);
        window.addEventListener('pageshow', event => {
            if (event.persisted) updateCount();
        });
        window.addEventListener('storage', event => {
            if (event.key === key || event.key === null) window.dispatchEvent(new Event('cartchange'));
        });
        updateCount();

        document.querySelectorAll('.products-page .product-card:not([data-requires-choice])').forEach(card => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'btn btn-red add-cart-button';
            button.textContent = 'Thêm vào giỏ';
            card.querySelector('.product-bottom').appendChild(button);
            button.addEventListener('click', () => {
                const detail = new URL(card.querySelector('.detail-button').href);
                const item = {
                    id: detail.searchParams.get('id'),
                    ten: card.querySelector('h3').textContent.trim(),
                    anh: card.querySelector('img').getAttribute('src'),
                    gia: priceNumber(card.querySelector('.price').textContent),
                    soLuong: 1,
                    toppings: []
                };
                try { add(item); notify(`Đã thêm ${item.ten} vào giỏ hàng.`); }
                catch { notify('Chưa lưu được giỏ hàng. Hãy cho phép trình duyệt lưu dữ liệu và thử lại.'); }
            });
        });

        const detailProducts = document.querySelectorAll('.product-detail-page .product');
        if (!detailProducts.length) return;
        const params = new URLSearchParams(window.location.search);
        const editKey = params.get('edit');

        detailProducts.forEach(product => {
            const button = product.querySelector('.buy-button');
            const quantity = product.querySelector('.quantity input');
            const drink = product.querySelector('[data-combo-drink]');
            const editMode = editKey !== null && product.id === params.get('id');
            let original;
            quantity.required = true;
            if (editMode) {
                button.textContent = 'Lưu thay đổi';
                document.querySelector('.page-title p').textContent = 'Sửa món trong giỏ hàng';
                const back = document.createElement('a');
                back.href = 'giohang.html';
                back.className = 'cart-edit-cancel';
                back.textContent = 'Quay lại giỏ hàng';
                button.after(back);
                try {
                    original = read().find(entry => entry.id === product.id && lineKey(entry) === editKey);
                } catch { /* Hiển thị hướng dẫn bên dưới nếu không đọc được giỏ. */ }
                if (!original) {
                    button.disabled = true;
                    notify('Không tìm thấy món cần sửa. Hãy quay lại giỏ hàng.');
                    return;
                }
                quantity.value = original.soLuong;
                if (drink) drink.value = original.drink;
                product.querySelectorAll('.topping input').forEach(input => {
                    input.checked = original.toppings.includes(toppingLabel(input));
                });
            }

            button.addEventListener('click', () => {
                if (drink && !drink.reportValidity()) return;
                if (!quantity.reportValidity()) return;
                const amount = Number(quantity.value);
                if (!Number.isSafeInteger(amount) || amount < 1) return;
                const toppings = [...product.querySelectorAll('.topping input:checked')].map(input => {
                    const label = toppingLabel(input);
                    const match = label.match(/\+\s*([\d.,]+)/);
                    return { label, price: match ? priceNumber(match[1]) : 0 };
                });
                const item = {
                    id: product.id,
                    ten: product.querySelector('.product-info h2').textContent.trim(),
                    anh: product.querySelector('.product-image img').getAttribute('src'),
                    gia: priceNumber(product.querySelector('.price').textContent) + toppings.reduce((sum, t) => sum + t.price, 0),
                    soLuong: amount,
                    toppings: toppings.map(t => t.label).sort()
                };
                if (drink) item.drink = drink.value;
                try {
                    if (editMode) {
                        if (replaceLine(original, item)) window.location.replace('giohang.html');
                        else {
                            button.disabled = true;
                            notify('Món trong giỏ đã thay đổi. Hãy quay lại giỏ hàng và mở lại món để sửa.');
                        }
                    } else {
                        add(item);
                        notify(`Đã thêm ${amount} ${item.ten} vào giỏ. Chọn Giỏ hàng để đặt hàng.`);
                    }
                } catch (error) {
                    notify(error instanceof Error && error.message === 'Số lượng vượt giới hạn.'
                        ? error.message : 'Chưa lưu được giỏ hàng. Vui lòng thử lại.');
                }
            });
        });
    });
})();

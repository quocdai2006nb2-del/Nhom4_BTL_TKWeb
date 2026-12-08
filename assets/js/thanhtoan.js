document.addEventListener('DOMContentLoaded', () => {
    if (!document.body.classList.contains('cart-page') && !window.LumiAuth?.requireLogin()) return;
    const cart = window.LumiCart;
    const itemsContainer = document.getElementById('checkoutItemsList');
    const checkoutForm = document.getElementById('checkoutForm');
    const orderButton = document.querySelector('.btn-place-order-coolmate');
    const voucherForm = document.getElementById('voucherForm');
    const voucherInput = document.getElementById('voucherInput');
    const applyVoucherButton = document.getElementById('applyVoucherBtn');
    const removeVoucherButton = document.getElementById('removeVoucherBtn');
    const voucherMessage = document.getElementById('voucherMessage');
    const voucherKey = 'lumiCheckoutVoucher';
    const vouchers = new Map([
        ['LUMI30', subtotal => Math.round(subtotal * 0.3)],
        ['LUMI10', subtotal => Math.min(50000, Math.round(subtotal * 0.1))]
    ]);
    const isCartPage = document.body.classList.contains('cart-page');
    let items = [];
    let activeVoucher = readVoucher();
    let completed = false;
    const initialOwnerId = window.LumiAuth?.current()?.id || null;

    // Giữ các liên kết giỏ hàng cũ hoạt động sau khi tách trang.
    if (!isCartPage && window.location.hash === '#cart') {
        window.location.replace('giohang.html');
        return;
    }

    const paymentDemoInfo = document.getElementById('paymentDemoInfo');
    const selectedPayment = () => document.querySelector('input[name="payment"]:checked')?.value || 'cod';
    if (paymentDemoInfo) {
        const updatePaymentInfo = () => { paymentDemoInfo.hidden = selectedPayment() !== 'vnpay'; };
        document.querySelectorAll('input[name="payment"]').forEach(radio => radio.addEventListener('change', updatePaymentInfo));
        window.addEventListener('pageshow', updatePaymentInfo);
        updatePaymentInfo();
    }

    function readVoucher() {
        try {
            const code = sessionStorage.getItem(voucherKey);
            return vouchers.has(code) ? code : '';
        } catch { return ''; }
    }

    function saveVoucher(code) {
        activeVoucher = code;
        try {
            if (code) sessionStorage.setItem(voucherKey, code);
            else sessionStorage.removeItem(voucherKey);
        } catch { /* Mã vẫn áp dụng trên trang hiện tại nếu không lưu được phiên. */ }
    }

    function showVoucherMessage(message, state = '') {
        voucherMessage.textContent = message;
        voucherMessage.dataset.state = state;
    }

    function resetVoucherForm() {
        if (!voucherForm) return;
        voucherInput.value = activeVoucher;
        voucherInput.removeAttribute('aria-invalid');
        showVoucherMessage('');
    }

    function calculateTotals() {
        const subtotal = items.reduce((sum, item) => sum + item.gia * item.soLuong, 0);
        const shipping = items.length && subtotal < 200000 ? 30000 : 0;
        const discount = vouchers.get(activeVoucher)?.(subtotal) ?? 0;
        return { subtotal, shipping, discount, total: subtotal + shipping - discount };
    }

    function totals() {
        const { subtotal, shipping, discount, total } = calculateTotals();
        document.getElementById('subtotalPrice').textContent = cart.money(subtotal);
        document.getElementById('shippingFee').textContent = cart.money(shipping);
        document.getElementById('discountRow').hidden = !discount;
        document.getElementById('discountLabel').textContent = activeVoucher ? `Giảm giá (${activeVoucher})` : 'Giảm giá';
        document.getElementById('discountAmount').textContent = '-' + cart.money(discount);
        document.getElementById('finalTotalPrice').textContent = cart.money(total);
        document.getElementById('barTotalPrice').textContent = cart.money(total);
        const savings = document.querySelector('.saving-text');
        savings.textContent = 'Tiết kiệm ' + cart.money(discount);
        savings.hidden = !discount;
        orderButton.disabled = completed || !items.length;
        window.LumiBudget?.renderNotice(total);
        if (!voucherForm) return;

        voucherInput.disabled = completed || !items.length;
        voucherInput.readOnly = Boolean(activeVoucher);
        applyVoucherButton.disabled = voucherInput.disabled;
        applyVoucherButton.hidden = Boolean(activeVoucher);
        removeVoucherButton.disabled = voucherInput.disabled;
        removeVoucherButton.hidden = !activeVoucher;
        if (activeVoucher) {
            voucherInput.value = activeVoucher;
            showVoucherMessage(`Đã áp dụng ${activeVoucher}. Bạn tiết kiệm ${cart.money(discount)}.`, 'success');
        }
    }

    function persist(nextItems) {
        try { cart.save(nextItems); }
        catch { alert('Chưa lưu được thay đổi giỏ hàng. Vui lòng thử lại.'); render(); }
    }

    function render() {
        try { items = cart.read(); }
        catch {
            itemsContainer.textContent = 'Không thể đọc giỏ hàng. Hãy cho phép trình duyệt lưu dữ liệu rồi tải lại trang.';
            orderButton.disabled = true;
            if (voucherForm) {
                voucherInput.disabled = true;
                applyVoucherButton.disabled = true;
                removeVoucherButton.disabled = true;
            }
            document.querySelector('.checkout-wrapper').hidden = false;
            return;
        }
        if (!items.length && !completed) {
            saveVoucher('');
            resetVoucherForm();
        }
        if (!isCartPage && !items.length && !completed) {
            window.location.replace('giohang.html');
            return;
        }
        document.querySelector('.checkout-wrapper').hidden = false;
        document.querySelector('.checkout-bottom-bar').hidden = false;
        itemsContainer.replaceChildren();
        if (!items.length) {
            const empty = document.createElement('p');
            empty.textContent = 'Giỏ hàng đang trống. Hãy chọn món trong thực đơn để đặt hàng.';
            itemsContainer.appendChild(empty);
        }
        items.forEach((item, index) => {
            const row = document.createElement('div');
            row.className = 'checkout-item-card';
            const image = document.createElement('img');
            image.className = 'item-thumb-cool';
            image.src = item.anh || '../assets/images/com-tam.jpg';
            image.alt = item.ten;
            const info = document.createElement('div');
            info.className = 'item-info-cool';
            const name = document.createElement('h4');
            name.textContent = item.ten;
            const unitPrice = document.createElement('p');
            unitPrice.textContent = 'Đơn giá: ' + cart.money(item.gia);
            const controls = document.createElement('div');
            controls.className = 'cart-item-controls';
            const quantity = document.createElement('input');
            quantity.type = 'number';
            quantity.min = '1';
            quantity.step = '1';
            quantity.required = true;
            quantity.value = item.soLuong;
            quantity.setAttribute('aria-label', 'Số lượng ' + item.ten);
            quantity.addEventListener('change', () => {
                const value = Number(quantity.value);
                if (!quantity.reportValidity() || !Number.isSafeInteger(value) || value < 1) {
                    quantity.value = item.soLuong;
                    return;
                }
                persist(items.map((entry, i) => i === index ? { ...entry, soLuong: value } : entry));
            });
            const remove = document.createElement('button');
            remove.type = 'button';
            remove.className = 'cart-remove';
            remove.textContent = 'Xóa';
            remove.setAttribute('aria-label', 'Xóa ' + item.ten);
            remove.addEventListener('click', () => {
                persist(items.filter((_, i) => i !== index));
            });
            controls.append(quantity);
            if (isCartPage && typeof item.id === 'string' && item.id) {
                const edit = document.createElement('a');
                const params = new URLSearchParams({ id: item.id, edit: cart.lineKey(item) });
                edit.href = 'product_detail.html?' + params.toString();
                edit.className = 'cart-edit';
                edit.textContent = 'Sửa món';
                edit.setAttribute('aria-label', 'Sửa món ' + item.ten);
                controls.append(edit);
            }
            controls.append(remove);
            info.append(name);
            if (item.drink) {
                const drink = document.createElement('p');
                drink.textContent = 'Đồ uống: ' + item.drink;
                info.append(drink);
            }
            if (!item.drink || item.toppings.length) {
                const topping = document.createElement('p');
                topping.textContent = item.toppings.length ? 'Topping: ' + item.toppings.join(', ') : 'Không thêm topping';
                info.append(topping);
            }
            info.append(unitPrice, controls);
            const price = document.createElement('div');
            price.className = 'item-price-cool';
            price.textContent = cart.money(item.gia * item.soLuong);
            row.append(image, info, price);
            itemsContainer.appendChild(row);
        });
        totals();
    }

    if (!isCartPage) {
        const u = window.LumiAuth?.current();
        if (u) {
            [['fullname',u.name],['email',u.email],['phone',u.phone],['address',u.address]].forEach(([id,value]) => {
                const el = document.getElementById(id);
                if (el && !el.value) el.value = value || '';
            });
        }
    }
    window.addEventListener('lumiauthchange', () => {
        if (!isCartPage && window.LumiAuth?.current()?.id !== initialOwnerId) location.reload();
    });
    window.addEventListener('cartchange', render);
    window.addEventListener('pageshow', event => {
        if (!event.persisted) return;
        if (!isCartPage && window.LumiAuth?.current()?.id !== initialOwnerId) {
            window.location.reload();
            return;
        }
        activeVoucher = readVoucher();
        resetVoucherForm();
        render();
    });
    render();

    if (isCartPage) {
        orderButton.addEventListener('click', () => {
            render();
            if (items.length && !orderButton.disabled) {
                if (!window.LumiAuth?.current()) window.location.href = 'login.html?next=thanhtoan.html';
                else window.location.href = 'thanhtoan.html';
            }
        });
        return;
    }

    voucherForm.addEventListener('submit', event => {
        event.preventDefault();
        if (completed || !items.length || activeVoucher) return;
        const code = voucherInput.value.trim().toUpperCase();
        if (!vouchers.has(code)) {
            showVoucherMessage(code ? 'Mã giảm giá không hợp lệ.' : 'Vui lòng nhập mã giảm giá.', 'error');
            voucherInput.setAttribute('aria-invalid', 'true');
            voucherInput.focus();
            return;
        }
        voucherInput.removeAttribute('aria-invalid');
        saveVoucher(code);
        totals();
        removeVoucherButton.focus();
    });

    voucherInput.addEventListener('input', () => {
        voucherInput.removeAttribute('aria-invalid');
        showVoucherMessage('');
    });

    removeVoucherButton.addEventListener('click', () => {
        saveVoucher('');
        voucherInput.value = '';
        showVoucherMessage('Đã bỏ mã giảm giá.');
        totals();
        voucherInput.focus();
    });

    checkoutForm?.addEventListener('submit', event => {
        event.preventDefault();
        if (completed || !checkoutForm.reportValidity()) return;
        const owner = window.LumiAuth?.current();
        if (!owner || owner.id !== initialOwnerId) { window.location.replace('login.html?next=thanhtoan.html'); return; }
        // Đọc lại trước khi đặt để không dùng giỏ cũ nếu tab khác vừa chỉnh sửa.
        render();
        if (!items.length || orderButton.disabled) return;
        const createdAt = Date.now();
        const order = {
            ownerId: owner.id,
            id: 'LUMI-' + createdAt.toString(36).toUpperCase() + '-' + crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase(),
            createdAt,
            items: items.map(item => ({ ...item, toppings: [...item.toppings] })),
            customer: {
                name: document.getElementById('fullname').value.trim(),
                phone: document.getElementById('phone').value.trim(),
                email: document.getElementById('email').value.trim(),
                address: [document.getElementById('address').value.trim(),
                    ...[...document.querySelectorAll('.form-row-3 input')].map(input => input.value.trim())
                ].filter(Boolean).join(', ')
            },
            payment: selectedPayment(),
            voucher: activeVoucher,
            ...calculateTotals(),
            budgetId: window.LumiBudget?.read()?.id || null
        };
        completed = true;
        orderButton.disabled = true;
        const orderKey = window.LumiAuth.key('orders');
        let previousOrders;
        let savedOrder = false;
        try {
            if (window.LumiAuth.current()?.id !== owner.id) throw new Error('Phiên đăng nhập đã thay đổi.');
            previousOrders = localStorage.getItem(orderKey);
            const orders = JSON.parse(previousOrders || '[]');
            if (!Array.isArray(orders)) throw new Error('Danh sách đơn không hợp lệ.');
            localStorage.setItem(orderKey, JSON.stringify([...orders,order]));
            savedOrder = true;
            cart.save([]);
        } catch {
            // Nếu xóa giỏ thất bại, trả bản ghi đơn về trước khi đặt để có thể thử lại.
            if (savedOrder) {
                try {
                    if (previousOrders === null) localStorage.removeItem(orderKey);
                    else localStorage.setItem(orderKey, previousOrders);
                } catch {}
            }
            completed = false;
            render();
            alert('Chưa lưu được đơn hàng. Vui lòng thử lại.');
            return;
        }
        saveVoucher('');
        // Đơn đã lưu và giỏ đã xóa thành công: mới ghi nhận chi tiêu.
        try {
            if (order.budgetId) window.LumiBudget.charge(order);
        } catch (error) {
            console.warn('Ngân sách chưa đồng bộ; trang Đơn hàng sẽ thử lại.', error);
        }
        window.location.replace('donhang.html?id=' + encodeURIComponent(order.id));
    });
});
document.addEventListener("DOMContentLoaded", function () {

    const paymentMethods = document.querySelectorAll(
        'input[name="payment"]'
    );

    const bankInfoBox = document.getElementById("bankInfoBox");

    function updatePaymentInfo() {

        const selectedPayment = document.querySelector(
            'input[name="payment"]:checked'
        );

        if (selectedPayment && selectedPayment.value === "vnpay") {
            bankInfoBox.style.display = "block";
        } else {
            bankInfoBox.style.display = "none";
        }
    }

    paymentMethods.forEach(function (method) {
        method.addEventListener("change", updatePaymentInfo);
    });

    // Kiểm tra phương thức thanh toán ban đầu
    updatePaymentInfo();

});

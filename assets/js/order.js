document.addEventListener('DOMContentLoaded', () => {
    if (!window.LumiAuth?.requireLogin()) return;
    const money = window.LumiCart.money;
    const content = document.getElementById('order-content');
    const empty = document.getElementById('order-empty');
    const stages = ['Chờ xác nhận', 'Đang chuẩn bị', 'Đang giao', 'Đã giao'];
    // Thời gian mô phỏng tính từ lúc đặt; tải lại trang không làm trạng thái chạy lại.
    const stageTimes = [0, 15000, 30000, 60000];
    let statusTimer;

    function create(tag, className, text) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;
        return element;
    }

    function validOrder(order) {
        return order && typeof order.id === 'string' && Number.isFinite(order.createdAt) &&
            Number.isFinite(new Date(order.createdAt).getTime()) &&
            order.customer && ['name', 'phone', 'address'].every(key => typeof order.customer[key] === 'string') &&
            ['subtotal', 'shipping', 'discount', 'total'].every(key => Number.isFinite(order[key]) && order[key] >= 0) &&
            Array.isArray(order.items) && order.items.length > 0 && order.items.every(item =>
                item && typeof item.ten === 'string' && Number.isFinite(item.gia) && item.gia >= 0 &&
                Number.isSafeInteger(item.soLuong) && item.soLuong > 0 && Array.isArray(item.toppings) &&
                item.toppings.every(topping => typeof topping === 'string'));
    }

    function renderOrder(order) {
        document.getElementById('order-id').textContent = order.id;
        document.getElementById('order-date').textContent = new Intl.DateTimeFormat('vi-VN', {
            dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Bangkok'
        }).format(new Date(order.createdAt));

        const list = document.getElementById('order-items');
        list.replaceChildren();
        order.items.forEach(item => {
            const row = create('article', 'order-item');
            const image = create('img');
            image.src = item.anh || '../assets/images/com-tam.jpg';
            image.alt = item.ten;
            const info = create('div', 'order-item-info');
            info.append(create('h3', '', item.ten));
            if (typeof item.drink === 'string' && item.drink) info.append(create('p', '', 'Đồ uống: ' + item.drink));
            if (item.toppings.length) info.append(create('p', '', 'Topping: ' + item.toppings.join(', ')));
            info.append(create('p', '', `${money(item.gia)} × ${item.soLuong}`));
            row.append(image, info, create('span', 'order-item-price', money(item.gia * item.soLuong)));
            list.appendChild(row);
        });

        ['subtotal', 'shipping', 'total'].forEach(key => {
            document.getElementById('order-' + key).textContent = money(order[key]);
        });
        document.getElementById('order-discount-row').hidden = !order.discount;
        document.getElementById('order-discount').textContent = '-' + money(order.discount);
        document.getElementById('order-voucher').textContent = order.voucher ? `Giảm giá (${order.voucher})` : 'Giảm giá';
        ['name', 'phone', 'address'].forEach(key => {
            document.getElementById('customer-' + key).textContent = order.customer[key];
        });
        document.getElementById('customer-email-row').hidden = !order.customer.email;
        document.getElementById('customer-email').textContent = order.customer.email || '';
        document.getElementById('order-payment').textContent = order.payment === 'vnpay'
            ? 'VNPAY (mô phỏng)' : 'Thanh toán khi nhận hàng';

        let currentStage = -1;
        function updateStatus() {
            const elapsed = Math.max(0, Date.now() - order.createdAt);
            const index = stageTimes.filter(time => elapsed >= time).length - 1;
            if (index !== currentStage) {
                currentStage = index;
                document.getElementById('order-status').textContent = stages[index];
                document.querySelectorAll('.order-timeline li').forEach((step, i) => {
                    step.classList.toggle('done', i < index);
                    step.classList.toggle('current', i === index);
                    if (i === index) step.setAttribute('aria-current', 'step');
                    else step.removeAttribute('aria-current');
                });
            }
            if (index === stages.length - 1) clearInterval(statusTimer);
        }
        updateStatus();
        if (currentStage < stages.length - 1) statusTimer = setInterval(updateStatus, 1000);
    }

    function loadOrder() {
        clearInterval(statusTimer);
        let order;
        try {
            const records = JSON.parse(localStorage.getItem(window.LumiAuth.key('orders')) || '[]');
            const requested = new URLSearchParams(location.search).get('id');
            order = Array.isArray(records) ? (requested ? records.find(o => o.id === requested) : records[records.length - 1]) : null;
            if (order && order.ownerId !== window.LumiAuth.current()?.id) order = null;
        } catch { order = null; }
        const valid = validOrder(order);
        content.hidden = !valid;
        empty.hidden = Boolean(valid);
        if (valid) renderOrder(order);
    }

    window.addEventListener('storage', event => {
        if (!window.LumiAuth.current()) { location.replace('login.html'); return; }
        if (event.key === window.LumiAuth.key('orders') || event.key === null) loadOrder();
    });
    window.addEventListener('lumiauthchange', () => {
        if (!window.LumiAuth.current()) location.replace('login.html');
        else loadOrder();
    });
    window.addEventListener('pageshow', event => {
        if (!event.persisted) return;
        if (!window.LumiAuth.current()) { location.replace('login.html'); return; }
        loadOrder();
    });
    loadOrder();
});

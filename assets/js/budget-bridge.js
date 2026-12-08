// Kết nối ngân sách cá nhân với giỏ hàng và đơn đặt hàng demo.
// Dữ liệu chỉ tồn tại trên trình duyệt; đây không phải ví tiền hay thanh toán thực.
(() => {
    'use strict';
    const KEY = () => window.LumiAuth?.key('budget') || 'lumiGuestBudgetV1';
    const LEGACY = {
        current: 'lumifood_current_budget',
        days: 'lumifood_days_left',
        meals: 'lumifood_meals_per_day',
        limit: 'lumifood_max_per_meal'
    };
    const money = value => Number(value).toLocaleString('vi-VN') + 'đ';
    const validInt = value => Number.isSafeInteger(value) && value >= 0;

    function validBudget(data) {
        return data && typeof data.id === 'string' && data.id.length > 0 &&
            validInt(data.initial) && data.initial > 0 &&
            validInt(data.current) && data.current <= data.initial &&
            validInt(data.days) && data.days > 0 &&
            validInt(data.meals) && data.meals > 0 &&
            Array.isArray(data.chargedOrders) &&
            data.chargedOrders.every(id => typeof id === 'string');
    }

    function read() {
        let saved;
        try { saved = localStorage.getItem(KEY()); }
        catch { return null; }
        if (saved !== null) {
            try {
                const data = JSON.parse(saved);
                return validBudget(data) ? data : null;
            } catch { return null; }
        }
        // Không tự gán ngân sách cũ không rõ chủ sở hữu cho tài khoản mới.
        return null;
    }

    function mirrorLegacy(data) {
        // Các khóa cũ được giữ cho các phiên bản giao diện vẫn đang đọc chúng.
        if (window.LumiAuth?.current()) return;
        try {
            localStorage.setItem(LEGACY.current, String(data.current));
            localStorage.setItem(LEGACY.days, String(data.days));
            localStorage.setItem(LEGACY.meals, String(data.meals));
            localStorage.setItem(LEGACY.limit, String(Math.floor(data.current / (data.days * data.meals))));
        } catch { /* Bản ghi JSON chính vẫn là nguồn dữ liệu chuẩn. */ }
    }

    function write(data) {
        localStorage.setItem(KEY(), JSON.stringify(data));
        mirrorLegacy(data);
        window.dispatchEvent(new Event('lumibudgetchange'));
    }

    function save({initial, current, days, meals}) {
        const budget = {
            id: 'B-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
            initial, current, days, meals, chargedOrders: []
        };
        if (!validBudget(budget)) throw new Error('Ngân sách không hợp lệ');
        write(budget);
        return budget;
    }

    function charge(order) {
        if (!order || (window.LumiAuth?.current() && order.ownerId !== window.LumiAuth.current().id) ||
            typeof order.id !== 'string' || !order.budgetId ||
            !validInt(order.total)) return false;
        const budget = read();
        if (!budget || budget.id !== order.budgetId) return false;
        if (budget.chargedOrders.includes(order.id)) return true;
        const updated = {
            ...budget,
            current: Math.max(0, budget.current - order.total),
            chargedOrders: [...budget.chargedOrders, order.id]
        };
        // Ghi số dư và mã đơn đã trừ cùng lúc vào một khóa JSON.
        write(updated);
        return true;
    }

    function renderNotice(total) {
        const notice = document.getElementById('budgetNotice');
        if (!notice) return;
        const budget = read();
        if (!budget || !validInt(total) || total === 0) {
            notice.hidden = true;
            return;
        }
        const limit = Math.floor(budget.current / (budget.days * budget.meals));
        const messages = [];
        if (total > limit) messages.push(`Đơn hàng vượt hạn mức mỗi bữa ${money(total - limit)}.`);
        if (total > budget.current) messages.push(`Đơn hàng vượt số dư ngân sách hiện có ${money(total - budget.current)}.`);
        if (!messages.length) messages.push(`Đơn hàng trong hạn mức ${money(limit)}/bữa.`);
        else messages.push('Bạn vẫn có thể đặt hàng.');
        notice.dataset.status = total > limit || total > budget.current ? 'warning' : 'ok';
        notice.textContent = messages.join(' ');
        notice.hidden = false;
    }

    window.LumiBudget = {read, save, charge, renderNotice};

    // Nếu lần cập nhật sau đặt hàng bị gián đoạn, trang Đơn hàng sẽ thử đồng bộ lại.
    document.addEventListener('DOMContentLoaded', () => {
        if (!document.body.classList.contains('order-page')) return;
        try {
            const key = window.LumiAuth?.key('orders');
            if (!key) return;
            const records = JSON.parse(localStorage.getItem(key) || '[]');
            const order = Array.isArray(records) ? records[records.length - 1] : null;
            if (order && order.ownerId === window.LumiAuth?.current()?.id && order.budgetId) charge(order);
        } catch (error) {
            console.warn('Chưa đồng bộ được ngân sách đơn hàng:', error);
        }
    });
})();

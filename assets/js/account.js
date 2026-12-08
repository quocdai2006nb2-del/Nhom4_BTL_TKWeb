document.addEventListener('DOMContentLoaded', () => {
    const auth = window.LumiAuth;
    if (!auth.requireLogin()) return;
    const box = document.getElementById('profile-box');
    const form = document.getElementById('profile-form');
    const message = document.getElementById('account-message');
    function render() {
        const u = auth.current();
        if (!u) { location.replace('login.html'); return; }
        box.hidden = false;
        document.getElementById('profile-email').textContent = 'Email: ' + u.email;
        form.elements.name.value = u.name;
        form.elements.phone.value = u.phone;
        form.elements.address.value = u.address;
        const orders = document.getElementById('account-orders');
        orders.replaceChildren();
        let list = [];
        try { list = JSON.parse(localStorage.getItem(auth.key('orders')) || '[]'); } catch {}
        const recent = Array.isArray(list) ? list.filter(order => order?.ownerId === u.id && typeof order.id === 'string') : [];
        if (!recent.length) { orders.textContent = 'Bạn chưa có đơn hàng nào.'; return; }
        recent.reverse().slice(0, 10).forEach(order => {
            const p = document.createElement('p');
            const a = document.createElement('a');
            a.href = 'donhang.html?id=' + encodeURIComponent(order.id);
            a.textContent = order.id;
            p.append(a, ' — ' + new Date(order.createdAt).toLocaleDateString('vi-VN') + ' — ' + Number(order.total).toLocaleString('vi-VN') + 'đ');
            orders.append(p);
        });
    }
    form.addEventListener('submit', e => {
        e.preventDefault();
        if (!form.reportValidity()) return;
        try { auth.updateProfile({name:form.elements.name.value,phone:form.elements.phone.value,address:form.elements.address.value});message.textContent='Đã lưu thông tin.'; }
        catch(err) { message.textContent=err.message; }
    });
    document.getElementById('profile-close').addEventListener('click', () => auth.logout());
    window.addEventListener('lumiauthchange',render);
    window.addEventListener('storage', event => {
        const u = auth.current();
        if (u && (event.key === auth.key('orders') || event.key === null)) render();
    });
    window.addEventListener('pageshow', event => { if (event.persisted) render(); });
    render();
});

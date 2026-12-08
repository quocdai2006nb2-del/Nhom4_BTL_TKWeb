(() => {
    const KEY = () => window.LumiAuth?.key('favorites') || 'lumiGuestFavoritesV1';
    function get() {
        try { const x = JSON.parse(localStorage.getItem(KEY()) || '[]'); return Array.isArray(x) ? x.filter(id => typeof id === 'string') : []; }
        catch { return []; }
    }
    function set(ids) {
        try { localStorage.setItem(KEY(), JSON.stringify(ids)); }
        catch { alert('Không thể lưu món yêu thích trên trình duyệt này.'); return false; }
        window.dispatchEvent(new Event('lumifavoriteschange'));
        return true;
    }
    function isFavorite(id) { return get().includes(id); }
    function sync() {
        document.querySelectorAll('[data-favorite-id]').forEach(button => {
            const saved = isFavorite(button.dataset.favoriteId);
            button.classList.toggle('is-favorite', saved);
            button.setAttribute('aria-pressed', String(saved));
            button.setAttribute('aria-label', saved ? 'Bỏ yêu thích' : 'Thêm vào yêu thích');
            button.title = saved ? 'Bỏ yêu thích' : 'Thêm vào yêu thích';
            button.textContent = saved ? '♥' : '♡';
        });
    }
    function button(id) {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'favorite-button';
        el.dataset.favoriteId = id;
        el.addEventListener('click', () => {
            const list = get();
            const next = list.includes(id) ? list.filter(x=>x!==id) : [...list,id];
            if (set(next)) sync();
        });
        return el;
    }
    window.LumiFavorites = { get, isFavorite, only: () => Boolean(document.getElementById('favorites-only')?.checked) };
    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('.products-page .product-card').forEach(card => {
            const link = card.querySelector('a[href*="product_detail.html?id="]');
            if (!link) return;
            const id = new URL(link.href, location.href).searchParams.get('id');
            if (!id) return;
            card.classList.add('favorite-host');
            card.append(button(id));
        });
        document.querySelectorAll('.product-detail-page .product[id]').forEach(section => {
            const info = section.querySelector('.product-info');
            if (info) info.prepend(button(section.id));
        });
        const filters = document.getElementById('menu-filters');
        if (filters) {
            const label = document.createElement('label');
            label.className = 'favorites-filter';
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox'; checkbox.id = 'favorites-only';
            label.append(checkbox, ' Chỉ xem món yêu thích');
            filters.insertAdjacentElement('afterend',label);
            checkbox.addEventListener('change', () => window.dispatchEvent(new Event('lumifavoriteschange')));
        }
        sync();
        window.addEventListener('lumiauthchange', () => window.dispatchEvent(new Event('lumifavoriteschange')));
        window.addEventListener('lumifavoriteschange', sync);
        window.addEventListener('storage', e => { if (e.key === KEY()) { sync(); window.dispatchEvent(new Event('lumifavoriteschange')); } });
    });
})();

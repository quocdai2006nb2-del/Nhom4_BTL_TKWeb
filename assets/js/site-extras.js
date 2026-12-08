(() => {
    function showPromotionPopup(menuUrl, imageUrl) {
        const storageKey = 'lumiFoodPromotion30Shown';
        try {
            if (sessionStorage.getItem(storageKey)) return;
        } catch {
            // Vẫn hiển thị popup nếu trình duyệt chặn lưu trữ phiên.
        }

        const dialog = document.createElement('dialog');
        if (typeof dialog.showModal !== 'function') return;

        dialog.className = 'promotion-popup';
        dialog.setAttribute('aria-labelledby', 'promotion-popup-title');
        dialog.setAttribute('aria-describedby', 'promotion-popup-description');
        dialog.innerHTML = `
            <div class="promotion-popup-layout">
                <form method="dialog" class="promotion-popup-dismiss">
                    <button class="promotion-popup-close" type="submit" aria-label="Đóng khuyến mãi" autofocus>×</button>
                </form>
                <figure class="promotion-popup-photo">
                    <img src="${imageUrl}" alt="">
                    <figcaption>Cơm tấm sườn bì chả</figcaption>
                </figure>
                <div class="promotion-popup-content">
                    <p class="promotion-popup-label">Khuyến mãi LumiFood</p>
                    <h2 id="promotion-popup-title">Giảm đến <strong>30%</strong></h2>
                    <p id="promotion-popup-description">Dùng mã dưới đây khi thanh toán để giảm trên tiền món.</p>
                    <div class="promotion-popup-ticket">
                        <label for="promotion-popup-code">Mã ưu đãi</label>
                        <input id="promotion-popup-code" value="LUMI30" readonly spellcheck="false">
                        <button type="button" class="promotion-popup-copy">Sao chép</button>
                    </div>
                    <p class="promotion-popup-status" role="status"></p>
                    <a class="promotion-popup-menu" href="${menuUrl}">Chọn món ngay</a>
                </div>
            </div>
        `;

        const code = dialog.querySelector('#promotion-popup-code');
        const copy = dialog.querySelector('.promotion-popup-copy');
        const status = dialog.querySelector('.promotion-popup-status');
        copy.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(code.value);
                copy.textContent = 'Đã chép';
                status.textContent = 'Đã sao chép mã ưu đãi.';
            } catch {
                code.focus();
                code.select();
                status.textContent = 'Mã đã được chọn. Hãy sao chép thủ công.';
            }
        });
        dialog.querySelector('.promotion-popup-menu').addEventListener('click', () => dialog.close());
        dialog.addEventListener('click', event => {
            if (event.target === dialog) dialog.close();
        });
        dialog.addEventListener('close', () => dialog.remove(), { once: true });
        document.body.append(dialog);
        dialog.showModal();

        try {
            sessionStorage.setItem(storageKey, '1');
        } catch {
            // Popup vẫn có thể đóng khi trình duyệt chặn lưu trữ phiên.
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const header = document.querySelector('.site-header');
        const nav = header?.querySelector('.site-navigation');
        if (!nav) return;
        const inPages = location.pathname.includes('/pages/');
        const url = name => (inPages ? '' : 'pages/') + name;
        const menuButton = header.querySelector('.site-menu-button');
        const account = header.querySelector('[data-site-account]');
        const accountName = account.querySelector('.site-account-name');
        const category = nav.querySelector('[data-category-menu]');
        const categoryButton = document.createElement('button');
        const categoryList = document.createElement('ul');
        const mobile = window.matchMedia('(max-width: 64rem)');

        category.className = 'site-nav-category';
        categoryButton.type = 'button';
        categoryButton.className = 'site-category-toggle';
        categoryButton.setAttribute('aria-controls', 'site-menu-categories');
        categoryList.id = 'site-menu-categories';
        categoryList.className = 'site-category-list';
        const categories = [
            ['Tất cả món', 'all'], ['Cơm', 'com'], ['Bún / Phở / Mì', 'bun-pho-mi'], ['Đồ uống', 'do-uong'],
            ['Ăn vặt', 'an-vat'], ['Combo', 'combo'], ['Tráng miệng', 'trang-mieng']
        ];
        categories.forEach(([label, hash]) => {
            const item = document.createElement('li');
            const link = document.createElement('a');
            link.href = url('products.html') + '#' + hash;
            link.textContent = label;
            item.append(link);
            categoryList.append(item);
        });
        category.append(categoryButton, categoryList);

        function setCategoriesOpen(open) {
            categoryList.hidden = !open;
            categoryButton.setAttribute('aria-expanded', String(open));
            categoryButton.setAttribute('aria-label', open ? 'Đóng danh mục món ăn' : 'Mở danh mục món ăn');
        }

        function setMenuOpen(open) {
            header.toggleAttribute('data-menu-open', open);
            menuButton.setAttribute('aria-expanded', String(open));
            menuButton.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
            if (!open) setCategoriesOpen(false);
        }

        function renderAccountLink() {
            const user = window.LumiAuth?.current?.();
            account.href = url(user ? 'account.html' : 'login.html');
            accountName.textContent = user ? (user.name || 'Tài khoản') : 'Đăng ký/Đăng nhập';
            if (user && location.pathname.endsWith('/account.html')) {
                account.setAttribute('aria-current', 'page');
            } else {
                account.removeAttribute('aria-current');
            }
        }

        setMenuOpen(false);
        header.setAttribute('data-menu-ready', '');
        menuButton.hidden = false;
        menuButton.addEventListener('click', () => {
            const open = !header.hasAttribute('data-menu-open');
            setMenuOpen(open);
            if (open) nav.querySelector('a').focus();
        });
        categoryButton.addEventListener('click', () => setCategoriesOpen(categoryList.hidden));
        nav.addEventListener('click', event => {
            if (event.target.closest('a')) setMenuOpen(false);
        });
        document.addEventListener('click', event => {
            if (!header.contains(event.target)) setMenuOpen(false);
            else if (!category.contains(event.target)) setCategoriesOpen(false);
        });
        document.addEventListener('keydown', event => {
            if (event.key !== 'Escape' || !header.contains(document.activeElement)) return;
            if (!categoryList.hidden) {
                setCategoriesOpen(false);
                categoryButton.focus();
            } else if (header.hasAttribute('data-menu-open')) {
                setMenuOpen(false);
                menuButton.focus();
            }
        });
        mobile.addEventListener('change', () => setMenuOpen(false));
        renderAccountLink();
        window.addEventListener('lumiauthchange', renderAccountLink);
        window.addEventListener('pageshow', event => { if (event.persisted) renderAccountLink(); });

        if (header.hasAttribute('data-header-promotion')) {
            const imageUrl = (inPages ? '../' : '') + 'assets/images/com-tam.jpg';
            showPromotionPopup(url('products.html') + '#all', imageUrl);
        }
    });
})();

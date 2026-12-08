(() => {
    const form = document.getElementById('menu-filters');
    if (!form) return;

    const search = form.querySelector('.search-input');
    const category = document.getElementById('category-filter');
    const sort = document.getElementById('sort-filter');
    const results = document.getElementById('menu-results');
    const sorted = document.getElementById('menu-sorted');
    const sortedGrid = sorted.querySelector('.product-grid');
    const budget = document.getElementById('menu-budget-filter');
    const budgetLimit = document.getElementById('menu-budget-limit');
    const params = new URLSearchParams(location.search);
    const rawLimit = params.get('maxPrice');
    let maxPrice = /^\d+$/.test(rawLimit || '') && Number.isSafeInteger(Number(rawLimit)) ? Number(rawLimit) : null;
    const links = [...document.querySelectorAll('.category-menu a')];
    const normalize = (text) => text.toLocaleLowerCase('vi')
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();

    const sections = [...document.querySelectorAll('.menu-category')].map((section) => ({
        element: section,
        grid: section.querySelector('.product-grid'),
        count: section.querySelector('.category-header > p'),
        dishes: [...section.querySelectorAll('.product-card')].map(card => ({
            element: card,
            category: section.id,
            id: new URL(card.querySelector('.detail-button').href).searchParams.get('id'),
            name: normalize(card.querySelector('h3').textContent),
            price: Number(card.querySelector('.price').textContent.replace(/\D/g, '')),
            bestSelling: [...card.querySelectorAll('.badge')]
                .some((badge) => normalize(badge.textContent) === 'ban chay')
        }))
    }));
    const dishes = sections.flatMap(section => section.dishes);
    const compare = {
        'price-asc': (a, b) => a.price - b.price,
        'price-desc': (a, b) => b.price - a.price,
        'best-selling': (a, b) => Number(b.bestSelling) - Number(a.bestSelling)
    };

    function filterMenu() {
        const words = normalize(search.value).split(' ').filter(Boolean);
        const favorites = window.LumiFavorites?.only() ? new Set(window.LumiFavorites.get()) : null;
        const comparison = compare[sort.value];
        const ordered = comparison ? [...dishes].sort(comparison) : dishes;
        const showCombined = Boolean(comparison && !category.value);
        const visibleDishes = ordered.filter(dish => (!category.value || dish.category === category.value) &&
            (maxPrice === null || dish.price <= maxPrice) && (!favorites || favorites.has(dish.id)) &&
            words.every(word => dish.name.includes(word)));
        const visibleSet = new Set(visibleDishes);
        ordered.forEach(dish => { dish.element.hidden = !visibleSet.has(dish); });

        sorted.hidden = !showCombined || !visibleDishes.length;
        if (showCombined) sortedGrid.append(...ordered.map(dish => dish.element));
        sections.forEach(({ element, grid, count }) => {
            const group = ordered.filter(dish => dish.category === element.id);
            if (!showCombined) grid.append(...group.map(dish => dish.element));
            const visible = group.filter(dish => visibleSet.has(dish)).length;
            element.hidden = showCombined || visible === 0;
            count.textContent = `${visible} món`;
        });

        budget.hidden = maxPrice === null;
        if (maxPrice !== null) budgetLimit.textContent = maxPrice.toLocaleString('vi-VN') + 'đ';
        results.textContent = visibleDishes.length
            ? `Tìm thấy ${visibleDishes.length} món ăn.`
            : 'Không tìm thấy món ăn phù hợp với bộ lọc hiện tại.';

        links.forEach((link) => {
            const selected = link.hash === `#${category.value || 'all'}`;
            if (selected) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
        });
    }

    function selectHashCategory() {
        const id = window.location.hash.slice(1);
        category.value = sections.some(({ element }) => element.id === id) ? id : '';
        filterMenu();
    }

    document.getElementById('clear-menu-budget').addEventListener('click', () => {
        const next = new URL(location.href);
        next.searchParams.delete('maxPrice');
        history.replaceState(history.state, '', next);
        maxPrice = null;
        filterMenu();
        search.focus();
    });

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        filterMenu();
    });
    search.addEventListener('input', filterMenu);
    category.addEventListener('change', filterMenu);
    sort.addEventListener('change', filterMenu);
    links.forEach((link) => link.addEventListener('click', (event) => {
        event.preventDefault();
        category.value = link.hash === '#all' ? '' : link.hash.slice(1);
        filterMenu();
    }));
    window.addEventListener('lumifavoriteschange', filterMenu);
    window.addEventListener('hashchange', selectHashCategory);
    selectHashCategory();
})();

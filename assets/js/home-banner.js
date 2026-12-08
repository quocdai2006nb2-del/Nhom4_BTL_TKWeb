// Banner trượt ngang. Mỗi ảnh dẫn tới đúng trang chi tiết món ăn.
document.addEventListener('DOMContentLoaded', () => {
    const original = document.querySelector('.home-hero > img');
    if (!original) return;

    const slides = [
        { src: 'assets/images/com-tam.jpg', alt: 'Cơm Tấm Sườn Bì Chả', id: 'com-tam' },
        { src: 'assets/images/pho-bo.jpg', alt: 'Phở Bò Tái', id: 'pho-bo' },
        { src: 'assets/images/tra-sua.jpg', alt: 'Trà Sữa Trân Châu Đen', id: 'tra-sua' }
    ];
    const frame = document.createElement('div');
    frame.className = 'home-banner';
    frame.setAttribute('aria-label', 'Món ăn nổi bật');
    const track = document.createElement('div');
    track.className = 'home-banner-track';
    slides.forEach(({src, alt, id}) => {
        const link = document.createElement('a');
        link.className = 'home-banner-slide';
        link.href = `pages/product_detail.html?id=${encodeURIComponent(id)}`;
        link.setAttribute('aria-label', `Xem chi tiết ${alt}`);
        const img = document.createElement('img');
        img.src = src;
        img.alt = alt;
        img.width = 540;
        img.height = 320;
        link.append(img);
        track.append(link);
    });
    original.replaceWith(frame);
    frame.append(track);

    let index = 0;
    let timer = null;
    const dots = document.createElement('div');
    dots.className = 'home-banner-dots';
    const dotButtons = slides.map((slide, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', `Chuyển tới ảnh ${i + 1}: ${slide.alt}`);
        dot.addEventListener('click', () => { show(i); stop(); });
        dots.append(dot);
        return dot;
    });

    function arrow(text, className, label, direction) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = className;
        button.textContent = text;
        button.setAttribute('aria-label', label);
        button.addEventListener('click', () => { show(index + direction); stop(); });
        return button;
    }
    frame.append(
        arrow('‹', 'home-banner-prev', 'Ảnh trước', -1),
        arrow('›', 'home-banner-next', 'Ảnh tiếp theo', 1),
        dots
    );

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    function show(nextIndex) {
        index = (nextIndex + slides.length) % slides.length;
        track.style.transform = `translateX(-${index * 100}%)`;
        [...track.children].forEach((link, i) => {
            // Chỉ ảnh hiện tại có thể được chọn bằng phím Tab.
            link.tabIndex = i === index ? 0 : -1;
        });
        dotButtons.forEach((button, i) => {
            button.setAttribute('aria-current', String(index === i));
        });
    }
    function stop() {
        if (timer !== null) clearInterval(timer);
        timer = null;
    }
    function start() {
        if (timer !== null || document.hidden || reducedMotion.matches) return;
        timer = setInterval(() => show(index + 1), 4500);
    }
    frame.addEventListener('mouseenter', stop);
    frame.addEventListener('mouseleave', start);
    frame.addEventListener('focusin', stop);
    frame.addEventListener('focusout', event => {
        if (!frame.contains(event.relatedTarget)) start();
    });
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
    if (reducedMotion.addEventListener) {
        reducedMotion.addEventListener('change', event => event.matches ? stop() : start());
    }
    show(0);
    start();
});

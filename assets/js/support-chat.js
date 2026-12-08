(() => {
    const scriptUrl = document.currentScript.src;
    const pages = new URL('../../pages/', scriptUrl);
    const logo = new URL('../images/lumifood-logo.png', scriptUrl);
    const contact = ['Trang Liên hệ', 'contact.html'];
    const orders = ['Xem đơn hàng', 'donhang.html'];
    const topics = [
        {
            match: /\b(huy|hoan tien|doi don|sua don|thay doi don)\b/,
            reply: 'Nếu cần sửa, hủy đơn hoặc hỏi về hoàn tiền, hãy liên hệ LumiFood sớm và chuẩn bị mã đơn hàng. Việc xử lý tùy tình trạng của đơn.',
            links: [['Chính sách hủy và hoàn tiền', 'chinh-sach.html#hoan-tien'], contact]
        },
        {
            match: /\b(giam gia|ma giam|ma km|voucher|coupon|khuyen mai|uu dai|lumi30)\b/,
            reply: 'Nhập mã LUMI30 ở bước Thanh toán để giảm 30% tiền món. Phí giao hàng tính riêng và mỗi đơn dùng được một mã.',
            links: [['Xem chính sách ưu đãi', 'chinh-sach.html#uu-dai'], ['Mở giỏ hàng', 'giohang.html']]
        },
        {
            match: /\b(giao|ship|don)\b.*\b(bao lau|khi nao|may phut|chua den|chua toi)\b|\b(bao lau|khi nao)\b.*\b(giao|ship|don)\b/,
            reply: 'Bạn có thể xem tiến độ ở trang Đơn hàng. Để hỏi thời gian giao cụ thể, hãy liên hệ LumiFood và cho biết mã đơn.',
            links: [orders, contact]
        },
        {
            match: /\b(giao hang|van chuyen|phi ship|phi giao|mien phi ship|freeship|ship)\b/,
            reply: 'Phí giao hàng là 30.000đ khi tiền món dưới 200.000đ. Từ 200.000đ tiền món trở lên, đơn được miễn phí giao hàng. Mốc này tính trước khi áp dụng mã giảm giá.',
            links: [['Xem chính sách giao hàng', 'chinh-sach.html#giao-hang']]
        },
        {
            match: /\b(don hang|don cua toi|don dau|ma don|trang thai|tra cuu|theo doi|kiem tra don|lich su don)\b/,
            reply: 'Đăng nhập bằng tài khoản đã đặt món, rồi mở Đơn hàng để xem đơn gần nhất. Các đơn trước đó nằm trong mục Đơn hàng gần đây ở trang Tài khoản.',
            links: [orders, ['Mở tài khoản', 'account.html']]
        },
        {
            match: /\b(thanh toan|cod|vnpay|tra tien|chuyen khoan)\b/,
            reply: 'Bạn có thể chọn thanh toán khi nhận hàng ở bước Thanh toán. VNPAY trên website hiện là lựa chọn mô phỏng.',
            links: [['Mở giỏ hàng', 'giohang.html']]
        },
        {
            match: /\b(lien he|hotline|so dien thoai|goi|nhan vien|dia chi|o dau|tu van|cua hang)\b/,
            reply: 'Bạn có thể gọi LumiFood qua số 0963 554 772 để hỏi về món ăn hoặc đơn hàng. Khu vực liên hệ là Chùa Bộc, Hà Nội.',
            links: [['Gọi 0963 554 772', 'tel:0963554772'], contact]
        },
        {
            match: /\b(tai khoan|dang nhap|dang ky|mat khau)\b/,
            reply: 'Bạn có thể đăng nhập hoặc tạo tài khoản trước khi đặt hàng. Nếu đã mua món, hãy dùng đúng tài khoản để xem lại đơn.',
            links: [['Đăng nhập', 'login.html'], ['Đăng ký', 'register.html']]
        },
        {
            match: /\b(ngan sach|han muc|chia tien|chia bill)\b/,
            reply: 'Trang Tính ngân sách giúp bạn tính hạn mức mỗi bữa, lọc món theo hạn mức và chia tiền đơn nhóm.',
            links: [['Tính ngân sách', 'calculator.html']]
        },
        {
            match: /\b(gio hang|sua mon|them vao gio)\b/,
            reply: 'Trong Giỏ hàng, bạn có thể đổi số lượng, dùng nút Sửa món để đổi tùy chọn hoặc xóa món trước khi thanh toán.',
            links: [['Mở giỏ hàng', 'giohang.html']]
        },
        {
            match: /\b(thuc don|dat mon|dat hang|mua|mon an|topping|combo)\b/,
            reply: 'Chọn món trong Thực đơn, xem các tùy chọn rồi thêm vào giỏ. Khi đã chọn xong, vào Giỏ hàng và bấm Tiến hành thanh toán.',
            links: [['Xem thực đơn', 'products.html'], ['Mở giỏ hàng', 'giohang.html']]
        },
        {
            match: /^(chao|xin chao|hello|hi)( ban)?$/,
            reply: 'Chào bạn! Mình có thể giúp bạn tìm hiểu phí giao hàng, mã giảm giá hoặc cách xem đơn đã đặt.'
        },
        {
            match: /\b(cam on|thanks|thank you)\b/,
            reply: 'Rất vui được hỗ trợ bạn! Bạn có thể hỏi thêm bất cứ lúc nào.'
        }
    ];

    function findAnswer(question) {
        const normalized = question.toLowerCase().normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
            .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
        return topics.find(topic => topic.match.test(normalized)) || {
            reply: 'Mình chưa tìm được câu trả lời cho câu này. Bạn có thể chọn một chủ đề bên dưới hoặc liên hệ LumiFood để được hỗ trợ thêm.',
            links: [contact]
        };
    }

    document.addEventListener('DOMContentLoaded', () => {
        const widget = document.createElement('div');
        widget.className = 'support-chat';
        widget.innerHTML = `
            <button class="support-chat-launcher" type="button" aria-controls="support-chat-panel" aria-expanded="false">
                <span class="support-chat-icon" aria-hidden="true"></span> Hỗ trợ
            </button>
            <section class="support-chat-panel" id="support-chat-panel" aria-labelledby="support-chat-title" hidden>
                <div class="support-chat-header">
                    <img class="support-chat-avatar" width="42" height="42" alt="">
                    <div>
                        <h2 id="support-chat-title" tabindex="-1">Hỗ trợ LumiFood</h2>
                        <p>Trợ lý tự động</p>
                    </div>
                    <button class="support-chat-close" type="button" aria-label="Đóng khung chat">×</button>
                </div>
                <div class="support-chat-log" role="log" aria-label="Cuộc trò chuyện" aria-live="polite" tabindex="0"></div>
                <div class="support-chat-topics" aria-label="Câu hỏi nhanh" role="group">
                    <button type="button">Giao hàng</button>
                    <button type="button">Mã giảm giá</button>
                    <button type="button">Đơn hàng</button>
                    <button type="button">Liên hệ</button>
                </div>
                <form class="support-chat-form">
                    <input type="text" aria-label="Câu hỏi của bạn" placeholder="Nhập câu hỏi…" maxlength="300" autocomplete="off" required>
                    <button type="submit">Gửi</button>
                </form>
            </section>
        `;

        const launcher = widget.querySelector('.support-chat-launcher');
        const panel = widget.querySelector('.support-chat-panel');
        const title = widget.querySelector('#support-chat-title');
        const log = widget.querySelector('.support-chat-log');
        const form = widget.querySelector('.support-chat-form');
        const input = form.querySelector('input');
        widget.querySelector('.support-chat-avatar').src = logo.href;

        function appendMessage(text, speaker, links = []) {
            const bubble = document.createElement('div');
            bubble.className = `support-chat-message support-chat-message-${speaker}`;
            const paragraph = document.createElement('p');
            paragraph.textContent = text;
            const label = document.createElement('span');
            label.className = 'support-chat-sr';
            label.textContent = speaker === 'customer' ? 'Bạn: ' : 'LumiFood: ';
            bubble.append(label, paragraph);
            if (links.length) {
                const actions = document.createElement('div');
                actions.className = 'support-chat-links';
                links.forEach(([label, path]) => {
                    const link = document.createElement('a');
                    link.href = new URL(path, pages).href;
                    link.textContent = label;
                    actions.append(link);
                });
                bubble.append(actions);
            }
            log.append(bubble);
            log.scrollTop = log.scrollHeight;
        }

        function send(question) {
            appendMessage(question, 'customer');
            const answer = findAnswer(question);
            appendMessage(answer.reply, 'bot', answer.links);
        }

        function setOpen(open) {
            panel.hidden = !open;
            launcher.setAttribute('aria-expanded', String(open));
            if (open) title.focus();
            else launcher.focus();
        }

        launcher.addEventListener('click', () => setOpen(panel.hidden));
        widget.querySelector('.support-chat-close').addEventListener('click', () => setOpen(false));
        widget.addEventListener('keydown', event => {
            if (event.key !== 'Escape' || panel.hidden) return;
            event.preventDefault();
            event.stopPropagation();
            setOpen(false);
        });
        widget.querySelectorAll('.support-chat-topics button').forEach(button => {
            button.addEventListener('click', () => send(button.textContent));
        });
        form.addEventListener('submit', event => {
            event.preventDefault();
            const question = input.value.trim();
            if (!question) return;
            send(question);
            form.reset();
            input.focus();
        });

        appendMessage('Chào bạn! Bạn muốn hỏi về phí giao hàng, mã giảm giá hay cách xem đơn đã đặt?', 'bot');
        document.body.append(widget);
    });
})();

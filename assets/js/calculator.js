
document.addEventListener('DOMContentLoaded', () => {
    const budgetForm = document.getElementById('budgetForm');
    const budgetMsg = document.getElementById('budgetMessage');
    const budgetResult = document.getElementById('budgetResult');
    const budgetMenuLink = document.getElementById('budgetMenuLink');
    const billMsg = document.getElementById('billMessage');
    const billResult = document.getElementById('billResult');
    const memberList = document.getElementById('memberList');
    let memberCounter = 2;
    let lastBudget = null;
    let lastBillText = '';

    function showMessage(el, text, isError = true) {
        el.textContent = text;
        el.className = 'calc-msg ' + (isError ? 'error' : 'success');
        el.hidden = false;
    }

    function hideMessage(el) { el.hidden = true; }

    function allocate(amount, weights) {
        const totalWeight = weights.reduce((sum, weight) => sum + BigInt(weight), 0n);
        const denominator = totalWeight || BigInt(weights.length);
        const shares = weights.map((weight, index) => {
            const numerator = BigInt(amount) * (totalWeight ? BigInt(weight) : 1n);
            return { index, value: Number(numerator / denominator), remainder: numerator % denominator };
        });
        const remaining = amount - shares.reduce((sum, share) => sum + share.value, 0);
        const byRemainder = [...shares].sort((a, b) => {
            if (a.remainder === b.remainder) return a.index - b.index;
            return a.remainder > b.remainder ? -1 : 1;
        });
        byRemainder.slice(0, remaining).forEach(share => { share.value += 1; });
        return shares.map(share => share.value);
    }

    function readMoney(id) {
        const raw = document.getElementById(id).value.trim();
        if (raw === '') return NaN;
        const value = Number(raw);
        return Number.isSafeInteger(value) && value >= 0 ? value : NaN;
    }

    function getBudgetInputs() {
        const initial = readMoney('initialBudget');
        const current = readMoney('currentBudget');
        const days = readMoney('daysLeft');
        const meals = readMoney('mealsPerDay');
        if (initial <= 0 || current > initial || days <= 0 || meals <= 0 ||
            ![initial, current, days, meals].every(Number.isFinite)) return null;
        return { initial, current, days, meals, limit: Math.floor(current / (days * meals)) };
    }

    budgetForm.addEventListener('submit', e => {
        e.preventDefault();
        const data = getBudgetInputs();
        if (!data) {
            budgetResult.hidden = true;
            lastBudget = null;
            showMessage(budgetMsg, 'Vui lòng nhập số tiền hợp lệ, số ngày và số bữa là số nguyên dương; tiền còn lại không vượt ngân sách ban đầu.');
            return;
        }
        lastBudget = data;
        hideMessage(budgetMsg);
        const percent = (data.initial - data.current) / data.initial * 100;
        document.getElementById('mealLimit').textContent = data.limit.toLocaleString('vi-VN') + ' VNĐ';
        document.getElementById('remainingMoney').textContent = data.current.toLocaleString('vi-VN') + ' VNĐ';
        document.getElementById('progressBar').style.width = percent + '%';
        document.querySelector('.progress-container').setAttribute('aria-valuenow', String(Math.round(percent)));
        document.getElementById('progressText').textContent = `Bạn đã sử dụng ${percent.toFixed(1)}% ngân sách ban đầu.`;
        budgetMenuLink.href = `products.html?maxPrice=${data.limit}`;
        budgetResult.hidden = false;
    });

    budgetForm.addEventListener('input', () => {
        lastBudget = null;
        budgetResult.hidden = true;
    });

    document.getElementById('saveBudgetBtn').addEventListener('click', () => {
        const data = getBudgetInputs();
        if (!data || !lastBudget || Object.keys(data).some(key => data[key] !== lastBudget[key])) {
            showMessage(budgetMsg, 'Vui lòng tính lại hạn mức trước khi lưu.');
            return;
        }
        try {
            window.LumiBudget.save(data);
            showMessage(budgetMsg, 'Đã lưu hạn mức ' + data.limit.toLocaleString('vi-VN') + 'đ/bữa vào trình duyệt!', false);
        } catch {
            showMessage(budgetMsg, 'Không thể lưu dữ liệu trên trình duyệt.');
        }
    });

    window.addEventListener('lumiauthchange', () => location.reload());
    // Khôi phục số dư cập nhật sau khi đặt hàng.
    try {
        const saved = window.LumiBudget.read();
        if (saved) {
            document.getElementById('initialBudget').value = saved.initial;
            document.getElementById('currentBudget').value = saved.current;
            document.getElementById('daysLeft').value = saved.days;
            document.getElementById('mealsPerDay').value = saved.meals;
            budgetForm.requestSubmit();
        }
    } catch { /* Không có dữ liệu lưu trữ, người dùng vẫn có thể nhập mới. */ }

    document.getElementById('addMemberBtn').addEventListener('click', () => {
        memberCounter += 1;
        const row = document.createElement('div');
        row.className = 'member-row';
        row.innerHTML = `
            <div class="calc-form-group">
                <label for="memberName${memberCounter}">Tên thành viên ${memberCounter}</label>
                <input type="text" id="memberName${memberCounter}" class="member-name" placeholder="Tên người ${memberCounter}">
            </div>
            <div class="calc-form-group">
                <label for="memberPrice${memberCounter}">Tiền món ăn (VNĐ)</label>
                <input type="number" id="memberPrice${memberCounter}" class="member-price" placeholder="Nhập số tiền" min="0" step="1">
            </div>
            <button type="button" class="calc-btn remove-member-btn">Xóa</button>`;
        memberList.appendChild(row);
        billResult.hidden = true;
        lastBillText = '';
    });

    memberList.addEventListener('click', e => {
        const button = e.target.closest('.remove-member-btn');
        if (!button) return;
        if (memberList.querySelectorAll('.member-row').length <= 1) {
            showMessage(billMsg, 'Phải có ít nhất một thành viên trong hóa đơn.');
            return;
        }
        button.closest('.member-row').remove();
        billResult.hidden = true;
        lastBillText = '';
    });

    document.getElementById('calculateBillBtn').addEventListener('click', () => {
        const shipping = readMoney('shippingFee');
        const voucher = readMoney('voucher');
        if (![shipping, voucher].every(Number.isFinite)) {
            billResult.hidden = true;
            showMessage(billMsg, 'Phí vận chuyển và voucher phải là số nguyên không âm.');
            return;
        }
        const members = [];
        let totalItems = 0;
        for (const [i, row] of [...memberList.querySelectorAll('.member-row')].entries()) {
            const name = row.querySelector('.member-name').value.trim();
            const priceInput = row.querySelector('.member-price');
            const price = Number(priceInput.value);
            if (!name || priceInput.value.trim() === '' || !Number.isSafeInteger(price) || price < 0) {
                billResult.hidden = true;
                showMessage(billMsg, `Vui lòng nhập tên và tiền món hợp lệ cho thành viên thứ ${i + 1}.`);
                return;
            }
            members.push({ name, price });
            totalItems += price;
        }
        const totalBeforeDiscount = totalItems + shipping;
        if (!Number.isSafeInteger(totalBeforeDiscount) || voucher > totalBeforeDiscount) {
            billResult.hidden = true;
            showMessage(billMsg, 'Tổng hóa đơn không hợp lệ hoặc voucher lớn hơn tổng hóa đơn.');
            return;
        }
        hideMessage(billMsg);
        const totalAfterDiscount = totalBeforeDiscount - voucher;
        const shipShares = allocate(shipping, members.map(member => member.price));
        const beforeDiscount = members.map((member, index) => member.price + shipShares[index]);
        const discountShares = allocate(voucher, beforeDiscount);
        const tbody = document.getElementById('billTable');
        tbody.replaceChildren();
        const lines = ['KẾT QUẢ CHIA TIỀN LUMIFOOD'];

        members.forEach((member, idx) => {
            const due = beforeDiscount[idx] - discountShares[idx];
            const tr = document.createElement('tr');
            const cells = [member.name, member.price, shipShares[idx], discountShares[idx], due];
            cells.forEach((value, colIdx) => {
                const td = document.createElement('td');
                td.textContent = colIdx === 0 ? value : value.toLocaleString('vi-VN') + 'đ';
                if (colIdx === 4) { const strong = document.createElement('strong'); strong.textContent = td.textContent; td.replaceChildren(strong); }
                tr.appendChild(td);
            });
            tbody.appendChild(tr);
            lines.push(`${member.name}: ${due.toLocaleString('vi-VN')}đ`);
        });

        const totalLabel = 'Tổng hóa đơn cần thanh toán: ' + totalAfterDiscount.toLocaleString('vi-VN') + ' VNĐ';
        document.getElementById('totalBill').textContent = totalLabel;
        lines.push(totalLabel);
        lastBillText = lines.join('\n');
        billResult.hidden = false;
    });

    document.getElementById('copyBillBtn').addEventListener('click', async () => {
        if (!lastBillText || billResult.hidden) return;
        try {
            await navigator.clipboard.writeText(lastBillText);
            showMessage(billMsg, 'Đã sao chép kết quả chia tiền!', false);
        } catch {
            showMessage(billMsg, 'Không thể sao chép tự động. Hãy dùng trình duyệt hỗ trợ HTTPS hoặc localhost.');
        }
    });
});

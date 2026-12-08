/* Frontend-only account flow. Browser storage is NOT secure server authentication. */
(() => {
    'use strict';
    const USERS = 'lumiAuthUsersV1';
    const CURRENT = 'lumiAuthCurrentV1';
    const safeRead = (key, fallback) => {
        try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; }
        catch { return fallback; }
    };
    const users = () => { const x = safeRead(USERS, []); return Array.isArray(x) ? x : []; };
    const activeId = () => { try { return localStorage.getItem(CURRENT); } catch { return null; } };
    const current = () => users().find(u => u.id === activeId()) || null;
    const profile = () => {
        const u = current();
        return u ? { id:u.id, name:u.name, email:u.email, phone:u.phone || '', address:u.address || '' } : null;
    };
    const key = suffix => { const u = current(); return u ? `lumiUser:${u.id}:${suffix}` : null; };
    const nextUrl = () => {
        const target = new URLSearchParams(location.search).get('next');
        return target === 'thanhtoan.html' ? '../pages/thanhtoan.html' : '../pages/account.html';
    };
    function requireLogin() {
        if (current()) return true;
        const next = location.pathname.endsWith('thanhtoan.html') ? '?next=thanhtoan.html' : '';
        location.replace('login.html' + next);
        return false;
    }
    const bytesToHex = bytes => [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');
    const hexToBytes = hex => new Uint8Array(hex.match(/.{2}/g).map(v => parseInt(v, 16)));
    async function passwordHash(password, salt) {
        if (!crypto?.subtle) throw new Error('Hãy mở website qua Live Server (localhost).');
        const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
        const bits = await crypto.subtle.deriveBits({name:'PBKDF2',salt:hexToBytes(salt),iterations:120000,hash:'SHA-256'}, material, 256);
        return bytesToHex(new Uint8Array(bits));
    }
    async function register({name,email,password}) {
        const cleanName = String(name || '').trim();
        const cleanEmail = String(email || '').trim().toLowerCase();
        if (!cleanName || cleanName.length > 80 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error('Họ tên hoặc email không hợp lệ.');
        if (typeof password !== 'string' || password.length < 8) throw new Error('Mật khẩu cần ít nhất 8 ký tự.');
        if (users().some(u => u.email === cleanEmail)) throw new Error('Email này đã được đăng ký trên trình duyệt.');
        const salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
        const verifier = await passwordHash(password, salt);
        // Re-check after async work, so simultaneous registration cannot silently overwrite.
        const list = users();
        if (list.some(u => u.email === cleanEmail)) throw new Error('Email này đã được đăng ký.');
        const id = bytesToHex(crypto.getRandomValues(new Uint8Array(12)));
        list.push({id,name:cleanName,email:cleanEmail,phone:'',address:'',salt,verifier});
        localStorage.setItem(USERS,JSON.stringify(list));
        localStorage.setItem(CURRENT,id);
        window.dispatchEvent(new Event('lumiauthchange'));
        return profile();
    }
    async function login(email,password) {
        const clean = String(email || '').trim().toLowerCase();
        const u = users().find(item => item.email === clean);
        if (!u || await passwordHash(password, u.salt) !== u.verifier) throw new Error('Email hoặc mật khẩu chưa đúng.');
        localStorage.setItem(CURRENT,u.id);
        window.dispatchEvent(new Event('lumiauthchange'));
        return profile();
    }
    function updateProfile({name,phone,address}) {
        const list = users(); const index = list.findIndex(u => u.id === activeId());
        if (index < 0) throw new Error('Bạn cần đăng nhập lại.');
        const cleanName = String(name || '').trim();
        const cleanPhone = String(phone || '').trim();
        const cleanAddress = String(address || '').trim();
        if (!cleanName || cleanName.length > 80 || (cleanPhone && !/^0\d{9}$/.test(cleanPhone)) || cleanAddress.length > 300)
            throw new Error('Vui lòng kiểm tra họ tên, số điện thoại và địa chỉ.');
        list[index] = {...list[index],name:cleanName,phone:cleanPhone,address:cleanAddress};
        localStorage.setItem(USERS,JSON.stringify(list));
        window.dispatchEvent(new Event('lumiauthchange'));
        return profile();
    }
    function logout() { localStorage.removeItem(CURRENT); window.dispatchEvent(new Event('lumiauthchange')); }
    window.LumiAuth = {current:profile,key,requireLogin,register,login,logout,updateProfile,nextUrl};
    document.addEventListener('DOMContentLoaded', () => {
        const loginForm = document.getElementById('auth-login');
        const registerForm = document.getElementById('auth-register');
        const msg = document.getElementById('auth-message');
        const form = loginForm || registerForm;
        if (!form) return;
        form.addEventListener('submit', async event => {
            event.preventDefault();
            if (!form.reportValidity()) return;
            const button = form.querySelector('button[type=submit]');
            button.disabled = true; msg.textContent = '';
            const data = new FormData(form);
            try {
                if (registerForm) {
                    if (data.get('password') !== data.get('confirm')) throw new Error('Mật khẩu xác nhận không trùng khớp.');
                    await register({name:data.get('name'),email:data.get('email'),password:data.get('password')});
                } else await login(data.get('email'),data.get('password'));
                location.replace(nextUrl());
            } catch(error) { msg.textContent = error.message || 'Không thể thực hiện. Vui lòng thử lại.'; }
            finally { button.disabled = false; }
        });
        document.querySelectorAll('[data-password-toggle]').forEach(toggle => {
            const input = toggle.parentElement?.querySelector('input');
            if (!input) return;
            toggle.addEventListener('click', () => {
                const visible = input.type === 'password';
                input.type = visible ? 'text' : 'password';
                toggle.textContent = visible ? 'Ẩn' : 'Xem';
                toggle.setAttribute('aria-pressed', String(visible));
                toggle.setAttribute('aria-label', visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
            });
        });
        const other = document.getElementById('auth-other');
        if (other) {
            const next = new URLSearchParams(location.search).get('next');
            if (next === 'thanhtoan.html') other.href += '?next=thanhtoan.html';
        }
    });
    window.addEventListener('storage', event => {
        if (event.key === CURRENT || event.key === USERS || event.key === null) window.dispatchEvent(new Event('lumiauthchange'));
    });
})();

/* =============================================
   EduAI "script.js" v16.1
   Register page handler — synced with v16.1 system
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('registerForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const name  = (document.getElementById('regName')?.value  || '').trim();
        const phone = (document.getElementById('regPhone')?.value  || '').trim();
        const email = (document.getElementById('regEmail')?.value  || '').trim();
        const pass  = (document.getElementById('regPass')?.value   || '');
        const role  = document.querySelector('input[name="role"]:checked')?.value || 'student';

        // Validation
        if (!name) {
            showFormError('Iltimos, to\'liq ismingizni kiriting.');
            return;
        }
        if (pass.length < 8) {
            showFormError('Parol kamida 8 ta belgidan iborat bo\'lishi kerak.');
            return;
        }

        // Save to localStorage
        localStorage.setItem('eduai_user',  name);
        localStorage.setItem('eduai_role',  role);
        localStorage.setItem('eduai_phone', phone);
        localStorage.setItem('eduai_email', email);

        const btn = form.querySelector('button[type="submit"]');
        if (btn) {
            btn.textContent = 'Redirecting...';
            btn.disabled = true;
        }

        // Redirect by role
        const routes = {
            student: 'dashboard.html',
            teacher: 'dashboard-teacher.html',
            parent:  'dashboard-parent.html'
        };
        setTimeout(() => {
            window.location.href = routes[role] || 'dashboard.html';
        }, 400);
    });

    function showFormError(msg) {
        let errDiv = document.getElementById('formError');
        if (!errDiv) {
            errDiv = document.createElement('div');
            errDiv.id = 'formError';
            errDiv.style.cssText = 'font-size:13px; color:#ef4444; margin-top:12px; text-align:center;';
            form.appendChild(errDiv);
        }
        errDiv.textContent = msg;
        setTimeout(() => { errDiv.textContent = ''; }, 3000);
    }
});

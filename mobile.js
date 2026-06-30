/* =============================================
   EduAI Mobile App — Global Interactivity (v1.0.2)
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

    const navItems = document.querySelectorAll('.bottom-nav .nav-item');
    const mobileViews = document.querySelectorAll('.mobile-view');
    const mobileBody = document.getElementById('mobileBody');

    function switchView(target) {
        navItems.forEach(item => item.classList.remove('active'));
        const activeNav = document.querySelector(`.bottom-nav .nav-item[data-target="${target}"]`);
        if (activeNav) activeNav.classList.add('active');

        mobileViews.forEach(view => view.classList.remove('active'));
        const targetView = document.getElementById(`view-${target}`);
        
        if (targetView) {
            targetView.classList.add('active');
            if (mobileBody) mobileBody.scrollTop = 0;
            // Haptic feedback simulation
            if (window.navigator.vibrate) window.navigator.vibrate(15);
        }
    }

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const target = item.getAttribute('data-target');
            if (target) switchView(target);
        });
    });

    // Mobile Focus Timer
    let timer;
    let timeLeft = 25 * 60;
    let isRunning = false;

    const display = document.getElementById('mTimerDisplay');
    const toggle = document.getElementById('mTimerToggle');
    const reset = document.getElementById('mTimerReset');

    function updateTimer() {
        if (!display) return;
        const m = Math.floor(timeLeft / 60);
        const s = timeLeft % 60;
        display.textContent = `${m}:${s < 10 ? '0' : ''}${s}`;
    }

    if (toggle) {
        toggle.addEventListener('click', () => {
            if (isRunning) {
                clearInterval(timer);
                toggle.textContent = 'Boshlash';
                isRunning = false;
            } else {
                isRunning = true;
                toggle.textContent = 'To\'xtatish';
                timer = setInterval(() => {
                    timeLeft--;
                    updateTimer();
                    if (timeLeft <= 0) {
                        clearInterval(timer);
                        alert('Fokus tugadi!');
                        timeLeft = 25 * 60;
                        updateTimer();
                        toggle.textContent = 'Boshlash';
                        isRunning = false;
                    }
                }, 1000);
            }
        });
    }

    if (reset) {
        reset.addEventListener('click', () => {
             clearInterval(timer);
             isRunning = false;
             timeLeft = 25 * 60;
             updateTimer();
             if (toggle) toggle.textContent = 'Boshlash';
        });
    }
});

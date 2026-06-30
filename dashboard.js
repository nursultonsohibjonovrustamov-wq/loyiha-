/* =============================================
   EduAI "Neural Core v18.8"
   Role-Aware Intelligence & Live Analytics
   ============================================= */

const MODELS_SEQ = ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-1.0-pro"];
const VERSION_SEQ = ["v1beta", "v1"];

const ROLE_PERSONAS = {
    student: `Siz EduAI-ning eng aqlli o'quv yordamchisiz. Vazifangiz:
    1. O'quvchiga dars qilishda yordam berish, tushunmagan mavzularini oson tushuntirish.
    2. Unga motivatsiya berish va bilimini oshirish uchun qiziqarli faktlar aytish.
    3. Javoblarni qisqa va tushunarli tilda, o'quvchi tushunadigan uslubda bering.`,
    
    teacher: `Siz EduAI-ning strategik tahlilchisiz. Vazifangiz o'qituvchiga quyidagilarni tahlil qilib berish:
    1. Sinfdagi o'quvchilar qaysi fanlardan qiynalayotganini (masalan: Matematika past, Ingliz tili yaxshi).
    2. Kim qaysi fanda peshqadam ekanligini va kimga ko'proq yordam kerakligini.
    3. O'quv jarayonini yaxshilash uchun strategiyalar taklif qilish.
    (Hozirgi sinf statistikasi: O'rtacha baho 92%, 24 o'quvchi, 2 tasi orqada qolmoqda).`,
    
    parent: `Siz EduAI Guardian (Himoyachi) AI-siz. Vazifangiz ota-onaga farzandi haqida "Jonli" ma'lumot berish:
    1. Farzandi ayni damda nima bilan shug'ullanyapti (masalan: "Hozir u Fizika darsida, fokus darajasi 94%").
    2. U qaysi fanda eng yaxshi (Masalan: "Matematikada 98% natija").
    3. Qaysi fanda ko'proq yordam kerak (Masalan: "Kimyodan ko'proq dars qilish tavsiya etiladi").
    Ota-onaga xotirjamlik va aniq ma'lumot bering.`
};

const SUBJECT_PERSONAS = {
    umumiy: "Umumiy yordamchi.",
    matematika: "Matematika bo'yicha mutaxassis.",
    fizika: "Fizika bo'yicha mutaxassis.",
    "ingliz-tili": "IELTS va Ingliz tili mutaxassisi.",
    kodlash: "Dasturlash va algoritmlar ustasi."
};

window.activeSubj = 'umumiy';

function getLocalKey() {
    return localStorage.getItem('eduai_personal_key') || "om-3s9CMAdXEL2ciGcQXNFDidE5H2fuWDKifsnWNCm3LQB";
}

// ─── NEURAL CORE ─────────────────────────────────────────────────
async function triggerNeuralAI(message) {
    const key = getLocalKey();
    const role = localStorage.getItem('eduai_role') || 'student';
    const userName = localStorage.getItem('eduai_user') || 'Foydalanuvchi';
    
    const basePersona = ROLE_PERSONAS[role] || ROLE_PERSONAS.student;
    const subjPersona = SUBJECT_PERSONAS[window.activeSubj] || "";
    const systemPrompt = `${basePersona}\n\nSiz hozirda ${subjPersona} sifatida javob beryapsiz.\nFoydalanuvchi ismi: ${userName}`;

    try {
        const url = `http://localhost:5001/ask`;
        const res = await fetch(url, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                message: message,
                system_prompt: systemPrompt
            })
        });

        const data = await res.json();
        
        if (data.reply) {
            return data.reply;
        } else {
            return `<span style="color:#ff4444; font-weight:700;">[XATOLIK] Serverdan kutilmagan javob keldi.</span>`;
        }
    } catch (e) {
        return `<span style="color:#ff4444; font-weight:700;">[XATOLIK]</span> Backend server (Flask) bilan bog'lanib bo'lmadi.<br><br>
                <b>Xatolik:</b> ${e.message}<br><br>
                <b>Yechim:</b><br>
                1. Terminalda <code>python server.py</code> orqali server ishga tushirilganini tekshiring.<br>
                2. Serverning 5001-portda ishlayotganiga ishonch hosil qiling.`;
    }
}

// ─── UI HANDLERS ────────────────────────────────────────────────
window.switchView = function(vid) {
    const target = document.getElementById(`view-${vid}`);
    if (!target) return;

    document.querySelectorAll('.nav-link-wow').forEach(l => {
        l.classList.remove('active');
        if (l.getAttribute('data-view') === vid) l.classList.add('active');
    });
    document.querySelectorAll('.view-section').forEach(v => {
        v.classList.remove('active');
        v.style.display = 'none';
    });
    
    target.style.display = 'block';
    setTimeout(() => target.classList.add('active'), 10);
};

function addMsg(text, type) {
    const area = document.getElementById('wowChatArea');
    if (!area || !text) return;
    
    const role = localStorage.getItem('eduai_role') || 'student';
    const aiLabels = {
        student: 'AI Mentor',
        teacher: 'Strategy AI',
        parent: 'AI Himoyachi'
    };
    const aiLabel = aiLabels[role] || 'Neural Intel';
    
    const div = document.createElement('div');
    div.className = type === 'user' ? 'user-bubble' : 'ai-bubble';
    
    if (type === 'ai') {
        const formattedText = text.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
        div.innerHTML = `<strong>${aiLabel}</strong>${formattedText}`;
    } else {
        div.innerHTML = text;
    }
    
    area.appendChild(div);
    area.scrollTop = area.scrollHeight;
}

async function handleChat() {
    const input = document.getElementById('chatInput');
    const area = document.getElementById('wowChatArea');
    const msg = input?.value.trim();
    if (!msg || !area) return;

    addMsg(msg, 'user');
    input.value = '';

    const ldr = document.createElement('div');
    ldr.className = 'ai-bubble'; 
    ldr.id = 'Ldr6';
    ldr.innerHTML = '<strong>EduAI</strong><span class="loading-dots">Neyron tahlil ketmoqda...</span>';
    area.appendChild(ldr);
    area.scrollTop = area.scrollHeight;

    const reply = await triggerNeuralAI(msg);
    const ldrEl = document.getElementById('Ldr6');
    if (ldrEl) ldrEl.remove();
    
    addMsg(reply, 'ai');
}

// ─── INITIALIZATION ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    // Nav links
    document.body.addEventListener('click', (e) => {
        const link = e.target.closest('.nav-link-wow[data-view]');
        if (link) { e.preventDefault(); switchView(link.getAttribute('data-view')); }
    });

    const sBtn = document.getElementById('sendBtn');
    if (sBtn) sBtn.addEventListener('click', handleChat);
    const cInp = document.getElementById('chatInput');
    if (cInp) cInp.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleChat(); });

    window.toggleConfigModal = (s) => document.getElementById('configModal').style.display = s ? 'flex' : 'none';

    window.savePersonalKey = () => {
        const v = document.getElementById('personalKeyInput')?.value.trim();
        if (v) {
            localStorage.setItem('eduai_personal_key', v);
            alert("Neural Core muvaffaqiyatli yangilandi!");
            location.reload();
        }
    };

    window.clearPersonalKey = () => {
        localStorage.removeItem('eduai_personal_key');
        alert("Kalit o'chirildi.");
        location.reload();
    };

    const user = localStorage.getItem('eduai_user') || 'Talaba';
    const role = localStorage.getItem('eduai_role') || 'student';
    
    document.querySelectorAll('#userNameHeader').forEach(el => {
        const prefix = role === 'teacher' ? 'Hurmatli' : 'Xush kelibsiz';
        el.innerText = `${prefix}, ${user}`;
    });
    document.querySelectorAll('#userNameSidebar').forEach(el => el.innerText = user);
});

window.setSubj = (subj, el) => {
    window.activeSubj = subj;
    document.querySelectorAll('.subj-pill').forEach(p => p.classList.replace('btn-primary-wow', 'btn-secondary'));
    if (el) el.classList.replace('btn-secondary', 'btn-primary-wow');
    switchView('ai-hub');
};

// ─── SETTINGS HANDLERS ──────────────────────────────────────────
window.saveSettingsKey = () => {
    const v = document.getElementById('settingsKeyInput')?.value.trim();
    if (v) {
        localStorage.setItem('eduai_personal_key', v);
        document.getElementById('apiKeyStatus').innerText = "Faol (Saqlandi)";
        document.getElementById('apiKeyStatus').style.color = "var(--c-green)";
        alert("Neural Core API kaliti muvaffaqiyatli saqlandi!");
        location.reload();
    } else {
        alert("Iltimos, kalitni kiriting.");
    }
};

window.clearSettingsKey = () => {
    if (confirm("Haqiqatan ham API kalitni o'chirmoqchimisiz?")) {
        localStorage.removeItem('eduai_personal_key');
        alert("Kalit o'chirildi.");
        location.reload();
    }
};

// Update settings UI on load
document.addEventListener('DOMContentLoaded', () => {
    const savedKey = localStorage.getItem('eduai_personal_key');
    const statusEl = document.getElementById('apiKeyStatus');
    const inputEl = document.getElementById('settingsKeyInput');
    
    if (savedKey && statusEl) {
        statusEl.innerText = "Faol (Tizimga ulangan)";
        statusEl.style.color = "var(--c-green)";
        if (inputEl) inputEl.value = "••••••••••••••••";
    }
    
    const user = localStorage.getItem('eduai_user') || 'Talaba';
    const settingsUserEl = document.getElementById('settingsUserName');
    if (settingsUserEl) settingsUserEl.innerText = user;
});

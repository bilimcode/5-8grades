const SECRET_SALT = "MySchoolSecretKey2026";
const MAX_PC_COUNT = 24;

let selectedSubject = '';
let selectedClass = '';

const MULTI_FORM_LESSONS = {
    "5 Класс_7": [
        'https://forms.gle/sHtMLWSe6PqvdEeGA',
        'https://forms.gle/HDoTYvLLjvRbnNEy6',
        'https://forms.gle/PudgMmAbyh147hHy6'
    ],
    "5 Класс_15": [
        'https://forms.gle/zJAF1x415TiZuaq79',
        'https://forms.gle/TR5t31NzfETZZ7Fw6',
        'https://forms.gle/KnSpTkRcruvMpCby8'
    ],
    "6 Класс_7": [
        'https://forms.gle/qhFHbqBBfK9FgVsi7',
        'https://forms.gle/CbP22ZSttDGz5snHA',
        'https://forms.gle/TWWC5ai7mqn6CzrN6'
    ],
    "6 Класс_15": [
        'https://forms.gle/9Y1RyNwKngJB1xfx6',
        'https://forms.gle/pawzibxa3JCgLRK26',
        'https://forms.gle/egm2dVh3fiWVgGym7'
    ],
    "7 Класс_7": [],
    "7 Класс_15": [],
    "8 Класс_7": [],
    "8 Класс_15": []
};

function generatePasswordForHour(hourTimestamp) {
    const str = SECRET_SALT + hourTimestamp;
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = (hash << 5) - hash + str.charCodeAt(i);
        hash |= 0;
    }
    const code = Math.abs(hash % 900000) + 100000;
    return code.toString();
}

function generateCurrentPassword() {
    const hourTimestamp = Math.floor(Date.now() / 3600000);
    return generatePasswordForHour(hourTimestamp);
}

function updateTimer() {
    const now = new Date();
    const minutesLeft = 59 - now.getMinutes();
    const secondsLeft = 59 - now.getSeconds();

    const timerElement = document.getElementById('seconds-left');
    if (timerElement) {
        timerElement.innerText = `${String(minutesLeft).padStart(2, '0')}:${String(secondsLeft).padStart(2, '0')}`;
    }
}
setInterval(updateTimer, 1000);
updateTimer();

function goToStep(step) {
    document.querySelectorAll('.step-page').forEach(page => page.classList.remove('active'));
    document.getElementById(`step-${step}`).classList.add('active');

    document.getElementById('bc-subject').className = step >= 1 ? 'active' : '';
    document.getElementById('bc-class').className = step >= 2 ? 'active' : '';
    document.getElementById('bc-pass').className = step >= 3 ? 'active' : '';
    document.getElementById('bc-lessons').className = step >= 4 ? 'active' : '';
}

function selectSubject(subjectName, iconClass) {
    selectedSubject = subjectName;
    document.getElementById('bc-subject').innerHTML = `<i class="fa-solid ${iconClass}"></i> ${subjectName}`;
    goToStep(2);
}

function selectClass(className) {
    selectedClass = className;
    document.getElementById('bc-class').innerHTML = `<i class="fa-solid fa-users"></i> ${className}`;
    goToStep(3);
}

function verifyPassword() {
    const inputVal = document.getElementById('pass-input').value.trim();
    const currentHour = Math.floor(Date.now() / 3600000);
    const validPasswords = [
        generatePasswordForHour(currentHour),
        generatePasswordForHour(currentHour - 1)
    ];

    if (validPasswords.includes(inputVal)) {
        document.getElementById('error-msg').style.display = 'none';
        document.getElementById('pass-input').value = '';
        loadLessons();
        goToStep(4);
    } else {
        document.getElementById('error-msg').style.display = 'block';
    }
}

function parseValidPcNumber(raw) {
    if (raw === null || raw === undefined) return null;
    const cleaned = String(raw).trim();
    if (!/^\d+$/.test(cleaned)) return null;
    const num = Number(cleaned);
    if (!Number.isInteger(num) || num < 1 || num > MAX_PC_COUNT) return null;
    return num;
}

function getPcNumber(forcePrompt = false) {
    if (!forcePrompt) {
        const saved = parseValidPcNumber(localStorage.getItem('pc_no'));
        if (saved !== null) return saved;
    }

    localStorage.removeItem('pc_no');

    while (true) {
        const answer = prompt(`Введите номер вашего компьютера (от 1 до ${MAX_PC_COUNT}):`);
        if (answer === null) return null;

        const parsed = parseValidPcNumber(answer);
        if (parsed !== null) {
            localStorage.setItem('pc_no', String(parsed));
            return parsed;
        }
        alert(`Введите целое число от 1 до ${MAX_PC_COUNT}.`);
    }
}

function resetPcNumber() {
    getPcNumber(true);
}

function loadLessons() {
    document.getElementById('lessons-heading').innerText = `${selectedSubject} — ${selectedClass}`;
    const container = document.getElementById('lessons-container');
    container.innerHTML = '';

    const list = getLessonsFor(selectedSubject, selectedClass);

    list.forEach(lesson => {
        const card = document.createElement('div');
        card.className = 'lesson-card';

        const configKey = `${selectedClass}_${lesson.id}`;
        const formsArray = (MULTI_FORM_LESSONS[configKey] || []).filter(Boolean);

        if (formsArray.length > 0) {
            card.innerHTML = `
                <div class="lesson-title"><i class="fa-solid fa-book-open"></i> ${lesson.title}</div>
                <button type="button" class="lesson-btn multi-form-btn">
                    Открыть задание <i class="fa-solid fa-arrow-up-right-from-square"></i>
                </button>
            `;

            const btn = card.querySelector('.multi-form-btn');
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();

                if (formsArray.length === 1) {
                    window.open(formsArray[0], '_blank', 'noopener,noreferrer');
                    return;
                }

                const pcNum = getPcNumber(false);
                if (pcNum === null) return;

                const index = (pcNum - 1) % formsArray.length;
                window.open(formsArray[index], '_blank', 'noopener,noreferrer');
            });
        } else {
            const isPlaceholder = !lesson.url || lesson.url === '#' || lesson.url.includes('example.com');
            card.innerHTML = `
                <div class="lesson-title"><i class="fa-solid fa-book-open"></i> ${lesson.title}</div>
                ${isPlaceholder
                    ? `<span class="lesson-btn" style="opacity: 0.55; cursor: default;">Задание не добавлено</span>`
                    : `<a href="${lesson.url}" target="_blank" rel="noopener noreferrer" class="lesson-btn">
                        Открыть задание <i class="fa-solid fa-arrow-up-right-from-square"></i>
                       </a>`
                }
            `;
        }

        container.appendChild(card);
    });
}

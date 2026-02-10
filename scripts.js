// Estado da aplicação
let currentDate = new Date();
let selectedDate = new Date();
let events = JSON.parse(localStorage.getItem('agendaEvents')) || [];

// Elementos do DOM
const monthYearEl = document.getElementById('monthYear');
const calendarDaysEl = document.getElementById('calendarDays');
const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');
const addEventForm = document.getElementById('addEventForm');
const eventsListEl = document.getElementById('eventsList');
const selectedDateEl = document.getElementById('selectedDate');
const eventTitleEl = document.getElementById('eventTitle');
const eventTimeEl = document.getElementById('eventTime');
const eventCategoryEl = document.getElementById('eventCategory');
const eventDescriptionEl = document.getElementById('eventDescription');

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    renderCalendar();
    renderEventsList();
    setupEventListeners();
});

// Setup de Event Listeners
function setupEventListeners() {
    prevMonthBtn.addEventListener('click', () => previousMonth());
    nextMonthBtn.addEventListener('click', () => nextMonth());
    addEventForm.addEventListener('submit', (e) => handleAddEvent(e));
}

// Renderizar Calendário
function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // Atualizar header
    const monthNames = [
        'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    monthYearEl.textContent = `${monthNames[month]} ${year}`;

    // Limpar dias anteriores
    calendarDaysEl.innerHTML = '';

    // Primeiro dia do mês
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    // Dias do mês anterior
    for (let i = firstDay - 1; i >= 0; i--) {
        const dayEl = createDayElement(daysInPrevMonth - i, true, new Date(year, month - 1, daysInPrevMonth - i));
        calendarDaysEl.appendChild(dayEl);
    }

    // Dias do mês atual
    for (let i = 1; i <= daysInMonth; i++) {
        const dayEl = createDayElement(i, false, new Date(year, month, i));
        calendarDaysEl.appendChild(dayEl);
    }

    // Dias do próximo mês
    const totalCells = calendarDaysEl.children.length;
    const remainingCells = 42 - totalCells;
    for (let i = 1; i <= remainingCells; i++) {
        const dayEl = createDayElement(i, true, new Date(year, month + 1, i));
        calendarDaysEl.appendChild(dayEl);
    }
}

// Criar elemento de dia
function createDayElement(day, isOtherMonth, date) {
    const dayEl = document.createElement('div');
    dayEl.className = 'day';
    dayEl.textContent = day;

    if (isOtherMonth) {
        dayEl.classList.add('other-month');
    } else {
        // Verificar se é hoje
        const today = new Date();
        if (
            date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear()
        ) {
            dayEl.classList.add('today');
        }

        // Verificar se tem eventos
        if (hasEventsOnDate(date)) {
            dayEl.style.position = 'relative';
        }

        // Verificar se é o dia selecionado
        if (
            date.getDate() === selectedDate.getDate() &&
            date.getMonth() === selectedDate.getMonth() &&
            date.getFullYear() === selectedDate.getFullYear()
        ) {
            dayEl.classList.add('selected');
        }

        dayEl.addEventListener('click', () => selectDate(date));
    }

    return dayEl;
}

// Próximo mês
function nextMonth() {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
}

// Mês anterior
function previousMonth() {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
}

// Selecionar data
function selectDate(date) {
    selectedDate = new Date(date);
    renderCalendar();
    renderEventsList();
    updateSelectedDateDisplay();
}

// Atualizar exibição da data selecionada
function updateSelectedDateDisplay() {
    const today = new Date();
    const isToday =
        selectedDate.getDate() === today.getDate() &&
        selectedDate.getMonth() === today.getMonth() &&
        selectedDate.getFullYear() === today.getFullYear();

    const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const months = [
        'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];

    if (isToday) {
        selectedDateEl.textContent = 'Hoje';
    } else {
        const dayName = days[selectedDate.getDay()];
        const monthName = months[selectedDate.getMonth()];
        selectedDateEl.textContent = `${dayName}, ${selectedDate.getDate()} de ${monthName}`;
    }
}

// Adicionar evento
function handleAddEvent(e) {
    e.preventDefault();

    const title = eventTitleEl.value.trim();
    const time = eventTimeEl.value;
    const category = eventCategoryEl.value;
    const description = eventDescriptionEl.value.trim();

    if (!title || !time || !category) {
        alert('Por favor, preencha todos os campos obrigatórios!');
        return;
    }

    const event = {
        id: Date.now(),
        date: formatDate(selectedDate),
        title,
        time,
        category,
        description
    };

    events.push(event);
    saveEvents();
    renderEventsList();
    addEventForm.reset();
}

// Renderizar lista de eventos
function renderEventsList() {
    const dateStr = formatDate(selectedDate);
    const dayEvents = events
        .filter(event => event.date === dateStr)
        .sort((a, b) => a.time.localeCompare(b.time));

    eventsListEl.innerHTML = '';

    if (dayEvents.length === 0) {
        eventsListEl.innerHTML = '<p class="no-events">Nenhum evento para este dia</p>';
        return;
    }

    dayEvents.forEach(event => {
        const eventEl = document.createElement('div');
        eventEl.className = `event-item ${event.category}`;

        const timeFormatted = formatTime(event.time);
        const categoryEmoji = getCategoryEmoji(event.category);
        const categoryLabel = getCategoryLabel(event.category);

        eventEl.innerHTML = `
            <div class="event-time">${timeFormatted}</div>
            <div class="event-title">${escapeHtml(event.title)}</div>
            ${event.description ? `<div class="event-description">${escapeHtml(event.description)}</div>` : ''}
            <div class="event-category">${categoryEmoji} ${categoryLabel}</div>
            <div class="event-actions">
                <button class="btn-delete" onclick="deleteEvent(${event.id})">🗑️ Deletar</button>
            </div>
        `;

        eventsListEl.appendChild(eventEl);
    });
}

// Deletar evento
function deleteEvent(id) {
    if (confirm('Tem certeza que deseja deletar este evento?')) {
        events = events.filter(event => event.id !== id);
        saveEvents();
        renderEventsList();
        renderCalendar();
    }
}

// Verificar se há eventos em uma data
function hasEventsOnDate(date) {
    const dateStr = formatDate(date);
    return events.some(event => event.date === dateStr);
}

// Formatar data para string
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Formatar hora
function formatTime(time) {
    const [hours, minutes] = time.split(':');
    return `${hours}:${minutes}`;
}

// Obter emoji da categoria
function getCategoryEmoji(category) {
    const emojis = {
        trabalho: '💼',
        pessoal: '👤',
        saude: '🏥',
        diversao: '🎉',
        educacao: '📚'
    };
    return emojis[category] || '📌';
}

// Obter label da categoria
function getCategoryLabel(category) {
    const labels = {
        trabalho: 'Trabalho',
        pessoal: 'Pessoal',
        saude: 'Saúde',
        diversao: 'Diversão',
        educacao: 'Educação'
    };
    return labels[category] || 'Geral';
}

// Escapar HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Salvar eventos no localStorage
function saveEvents() {
    localStorage.setItem('agendaEvents', JSON.stringify(events));
}

// Inicializar exibição da data
updateSelectedDateDisplay();




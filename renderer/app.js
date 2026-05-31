let currentDate = getTodayStr();
let allTasks = {};
let calYear, calMonth; // 日历当前显示的月份

const dateDisplay = document.getElementById('date-display');
const taskInput = document.getElementById('task-input');
const activeList = document.getElementById('active-list');
const completedList = document.getElementById('completed-list');
const emptyState = document.getElementById('empty-state');
const statsText = document.getElementById('stats-text');
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('sidebar-overlay');
const calendarGrid = document.getElementById('calendar-grid');
const calTitle = document.getElementById('cal-title');

function getTodayStr() {
  const d = new Date();
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
}

function dateStr(y, m, d) {
  return y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
}

function formatDate(dateStr) {
  const [y, m, d] = dateStr.split('-');
  return `${y}年${parseInt(m)}月${parseInt(d)}日`;
}

function isToday(dateStr) {
  return dateStr === getTodayStr();
}

function getTasks(date) {
  return allTasks[date] || [];
}

function setTasks(date, tasks) {
  if (tasks.length === 0) {
    delete allTasks[date];
  } else {
    allTasks[date] = tasks;
  }
}

function sortTasks(tasks) {
  const active = tasks.filter(t => !t.completed);
  const completed = tasks.filter(t => t.completed);
  // 按 order 升序 —— 新任务/拖拽后的任务排在末尾
  active.sort((a, b) => (a.order || 0) - (b.order || 0));
  // 按完成时间升序 —— 新完成的任务排到已完成列表末尾
  completed.sort((a, b) => new Date(a.completedAt) - new Date(b.completedAt));
  return [...active, ...completed];
}

function hasTasksOnDate(dateStr) {
  const tasks = allTasks[dateStr];
  return tasks && tasks.length > 0;
}

// ========== 日历 ==========

function renderCalendar() {
  calTitle.textContent = `${calYear}年${calMonth + 1}月`;

  const firstDay = new Date(calYear, calMonth, 1).getDay(); // 0=Sunday
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(calYear, calMonth, 0).getDate();
  const todayStr = getTodayStr();

  calendarGrid.innerHTML = '';
  const frag = document.createDocumentFragment();

  // 上月尾
  for (let i = firstDay - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i;
    const m = calMonth === 0 ? 11 : calMonth - 1;
    const y = calMonth === 0 ? calYear - 1 : calYear;
    const ds = dateStr(y, m, d);
    frag.appendChild(createCalDay(d, 'other-month', ds));
  }

  // 本月
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = dateStr(calYear, calMonth, d);
    let cls = '';
    if (ds === currentDate) cls += 'selected ';
    if (ds === todayStr) cls += 'today ';
    if (hasTasksOnDate(ds)) cls += 'has-tasks';
    frag.appendChild(createCalDay(d, cls.trim(), ds));
  }

  // 填补下月头
  const totalCells = firstDay + daysInMonth;
  const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
  for (let d = 1; d <= remaining; d++) {
    const m = calMonth === 11 ? 0 : calMonth + 1;
    const y = calMonth === 11 ? calYear + 1 : calYear;
    const ds = dateStr(y, m, d);
    frag.appendChild(createCalDay(d, 'other-month', ds));
  }

  calendarGrid.appendChild(frag);
}

function createCalDay(dayNum, className, dateStr) {
  const el = document.createElement('div');
  el.className = 'cal-day ' + className;
  el.textContent = dayNum;
  el.dataset.date = dateStr;
  el.addEventListener('click', () => {
    if (el.classList.contains('other-month')) return;
    switchDate(dateStr);
    closeSidebar();
  });
  return el;
}

// ========== 侧边栏 ==========

function openSidebar() {
  sidebar.classList.remove('closed');
  overlay.classList.remove('hidden');
  calYear = parseInt(currentDate.split('-')[0]);
  calMonth = parseInt(currentDate.split('-')[1]) - 1;
  renderCalendar();
}

function closeSidebar() {
  sidebar.classList.add('closed');
  overlay.classList.add('hidden');
}

function toggleSidebar() {
  if (sidebar.classList.contains('closed')) {
    openSidebar();
  } else {
    closeSidebar();
  }
}

// ========== 任务视图 ==========

function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = 'task-item';
  li.dataset.id = task.id;

  // 未完成任务可拖拽排序
  if (!task.completed) {
    li.draggable = true;
    li.addEventListener('dragstart', onDragStart);
    li.addEventListener('dragend', onDragEnd);
  }
  li.addEventListener('dragover', onDragOver);
  li.addEventListener('dragleave', onDragLeave);
  li.addEventListener('drop', onDrop);

  const circle = document.createElement('span');
  circle.className = 'task-circle' + (task.completed ? ' checked' : '');
  circle.dataset.action = 'toggle';
  circle.dataset.id = task.id;

  const text = document.createElement('span');
  text.className = 'task-text' + (task.completed ? ' completed' : '');
  text.textContent = task.text;
  text.dataset.action = 'toggle';
  text.dataset.id = task.id;

  const del = document.createElement('button');
  del.className = 'task-delete';
  del.textContent = '🗑';
  del.dataset.action = 'delete';
  del.dataset.id = task.id;
  del.title = '删除';

  const handle = document.createElement('span');
  handle.className = 'drag-handle';
  handle.textContent = '⋮⋮';

  li.appendChild(handle);
  li.appendChild(circle);
  li.appendChild(text);
  li.appendChild(del);
  return li;
}

function render() {
  const tasks = getTasks(currentDate);
  const sorted = sortTasks(tasks);
  const active = sorted.filter(t => !t.completed);
  const completed = sorted.filter(t => t.completed);

  activeList.innerHTML = '';
  completedList.innerHTML = '';

  const fragA = document.createDocumentFragment();
  active.forEach(t => fragA.appendChild(createTaskElement(t)));
  activeList.appendChild(fragA);

  const fragC = document.createDocumentFragment();
  completed.forEach(t => fragC.appendChild(createTaskElement(t)));
  completedList.appendChild(fragC);

  const hasTasks = tasks.length > 0;
  emptyState.hidden = hasTasks;
  statsText.textContent = `共 ${tasks.length} 项，已完成 ${completed.length} 项`;

  dateDisplay.textContent = formatDate(currentDate);
  if (!sidebar.classList.contains('closed')) {
    renderCalendar();
  }
}

async function switchDate(dateStr) {
  currentDate = dateStr;
  taskInput.focus();
  taskInput.placeholder = isToday(currentDate)
    ? '输入新任务...'
    : `为 ${formatDate(currentDate)} 添加任务...`;
  render();
}

async function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  const task = {
    id: String(Date.now()),
    text: trimmed,
    completed: false,
    createdAt: new Date().toISOString(),
    completedAt: null,
    order: Date.now(),  // 用于拖拽排序
  };

  const tasks = getTasks(currentDate);
  tasks.push(task);
  setTasks(currentDate, tasks);
  await window.electronAPI.saveTasks(currentDate, tasks);
  taskInput.value = '';
  render();
}

async function toggleTask(id) {
  const tasks = getTasks(currentDate);
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  task.completed = !task.completed;
  task.completedAt = task.completed ? new Date().toISOString() : null;
  setTasks(currentDate, tasks);
  await window.electronAPI.saveTasks(currentDate, tasks);
  render();
}

async function deleteTask(id) {
  const tasks = getTasks(currentDate).filter(t => t.id !== id);
  setTasks(currentDate, tasks);
  await window.electronAPI.saveTasks(currentDate, tasks);
  render();
}

// ========== 拖拽排序 ==========

let draggedId = null;

function onDragStart(e) {
  draggedId = e.currentTarget.dataset.id;
  e.currentTarget.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', draggedId);
}

function onDragEnd(e) {
  e.currentTarget.classList.remove('dragging');
  document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
  draggedId = null;
}

function onDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  const target = e.currentTarget;
  if (target.dataset.id !== draggedId && !target.querySelector('.task-circle.checked')) {
    target.classList.add('drag-over');
  }
}

function onDragLeave(e) {
  e.currentTarget.classList.remove('drag-over');
}

async function onDrop(e) {
  e.preventDefault();
  e.currentTarget.classList.remove('drag-over');

  const targetId = e.currentTarget.dataset.id;
  if (!draggedId || draggedId === targetId) return;

  const tasks = getTasks(currentDate);
  const dragIdx = tasks.findIndex(t => t.id === draggedId);
  const dropIdx = tasks.findIndex(t => t.id === targetId);
  if (dragIdx === -1 || dropIdx === -1) return;

  // 重新排序
  const [moved] = tasks.splice(dragIdx, 1);
  tasks.splice(dropIdx, 0, moved);

  // 更新所有活跃任务的 order
  let order = 0;
  tasks.forEach(t => {
    if (!t.completed) {
      t.order = order++;
    }
  });

  setTasks(currentDate, tasks);
  await window.electronAPI.saveTasks(currentDate, tasks);
  render();
}

// ========== 事件绑定 ==========

document.querySelector('.task-lists').addEventListener('click', (e) => {
  const action = e.target.dataset.action;
  const id = e.target.dataset.id;
  if (!action || !id) return;

  if (action === 'toggle') toggleTask(id);
  if (action === 'delete') deleteTask(id);
});

document.getElementById('btn-add').addEventListener('click', () => {
  addTask(taskInput.value);
});

taskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    addTask(taskInput.value);
  } else if (e.key === 'Escape') {
    taskInput.value = '';
  }
});

document.getElementById('btn-menu').addEventListener('click', toggleSidebar);

overlay.addEventListener('click', closeSidebar);

document.getElementById('cal-prev').addEventListener('click', () => {
  calMonth--;
  if (calMonth < 0) { calMonth = 11; calYear--; }
  renderCalendar();
});

document.getElementById('cal-next').addEventListener('click', () => {
  calMonth++;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  renderCalendar();
});

document.getElementById('btn-today-sidebar').addEventListener('click', () => {
  switchDate(getTodayStr());
  closeSidebar();
});

// ESC 关闭侧边栏
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !sidebar.classList.contains('closed')) {
    closeSidebar();
    taskInput.focus();
  }
});

// ========== 窗口等比缩放 ==========

const BASE_WIDTH = 560;

function updateZoom() {
  const scale = Math.max(0.25, window.innerWidth / BASE_WIDTH);
  const app = document.getElementById('app');
  app.style.transform = `scale(${scale})`;
  app.style.transformOrigin = 'top left';
  // 容器反向补偿：放大了 N 倍再 scale 缩回来，正好填满窗口
  app.style.width = (100 / scale) + '%';
  app.style.height = (100 / scale) + 'vh';
}

window.addEventListener('resize', updateZoom);

// ========== 初始化 ==========

async function init() {
  allTasks = await window.electronAPI.loadTasks();
  currentDate = getTodayStr();
  calYear = parseInt(currentDate.split('-')[0]);
  calMonth = parseInt(currentDate.split('-')[1]) - 1;
  updateZoom();
  render();
  taskInput.focus();
}

document.addEventListener('DOMContentLoaded', init);

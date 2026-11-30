import React, { useState, useEffect } from 'react';

/* =====================================================================
   SECTION 1: STUDY CONFIG  (easy-to-edit constants)
   ===================================================================== */
const MINUTE_STEP = 5;            // time picker moves in 5-minute steps
const MAX_DATETIME_EDITS = 1;     // ADHD interfaces: day/time of a task can be changed only once
const DEFAULT_TIME = { h: 9, m: 0, p: 'AM' };

const AGE_GROUPS = [
  { value: '10-15', label: '10–15 years' },
  { value: '15+', label: '15+ years' },
];
const INTERFACES = [
  { value: 'Standard', label: 'Standard' },
  { value: 'ADHD', label: 'ADHD' },
];

// Reminder choices (offset before the due time)
const REMINDER_OPTIONS = [
  { id: 'at', label: 'At the due time', kidsLabel: 'Right on time' },
  { id: '10m', label: '10 minutes before', kidsLabel: '10 min before' },
  { id: '30m', label: '30 minutes before', kidsLabel: '30 min before' },
  { id: '1h', label: '1 hour before', kidsLabel: '1 hour before' },
];

const INITIAL_DATA = {
  lists: ['Work', 'Personal', 'Errands'],
  tasks: [
    { id: 1, title: 'Review quarterly metrics', list: 'Work', dueDate: 'Thursday', dueTime: { h: 5, m: 0, p: 'PM' }, reminders: ['at'], dtEdits: 0, completed: false },
    { id: 2, title: 'Renew library books', list: 'Work', dueDate: 'Monday', dueTime: { h: 10, m: 0, p: 'AM' }, reminders: ['30m'], dtEdits: 0, completed: false },
    { id: 3, title: 'Buy groceries', list: 'Errands', dueDate: 'Saturday', dueTime: { h: 11, m: 0, p: 'AM' }, reminders: [], dtEdits: 0, completed: true },
  ],
};

/* =====================================================================
   SECTION 2: WORDING  (Interface 2 = ADHD 15+, Interface 1 = ADHD 10-15 kids)
   ===================================================================== */
const COPY = {
  // ---- Interface 2: ADHD, 15+ (existing wording) - also used for banner/completion in Standard ----
  standard: {
    bannerLabel: 'Active Task Instruction:',
    bannerText: 'Complete Tasks T1, T2, and T3 using this interface variant.',
    finish: 'Finish Study Session ✓',
    completeTitle: 'Session Completed Successfully!',
    completeText: 'Thank you for participating. Your performance telemetry and task inputs have been securely logged in the background.',
    subtitle: 'ADHD-Adapted Mode • Single-focus steps',
    badge: (d, t) => `✓ ${d} of ${t} Done`,
    newList: '+ New List',
    addTask: (l) => `+ Add a New Task to "${l}"`,
    due: 'Due',
    reminderLine: (txt) => (txt ? `Reminder: ${txt}` : 'Reminder: OFF'),
    locked: '🔒 Day/time locked',
    edit: 'Edit Task',
    list: { step: 'STEP 1 OF 1', title: 'What would you like to name your new list?', placeholder: 'e.g., Trip', cancel: 'Cancel', create: 'Create List →' },
    namePlaceholder: 'e.g., Submit report',
    today: 'Today',
    tomorrow: 'Tomorrow',
    otherDay: 'Or choose another day',
    timeHint: 'Use the arrows to set the time.',
    pickOne: 'Choose 1 reminder (optional).',
    pickedCount: (n, max) => `${n} of ${max} reminders chosen.`,
    noReminder: 'No reminder',
    limitMsg: (max) => `Only ${max} reminder is allowed. Tap it again to remove it.`,
    lockedNote: 'Day and time can only be changed once per task. This task has already used its change.',
    cancel: 'Cancel',
    next: 'Next →',
    back: '← Back',
    saveTask: '✓ Save Task',
    saveEdit: '✓ Save Corrections',
    editingLabel: (t) => `Editing "${t}"`,
    prefix: { add: (n) => `${n}. `, edit: (n) => `Step ${n}: ` },
    headings: {
      add: { name: 'What is the task name?', day: 'When is it due?', time: 'What time is it due?', reminders: 'Would you like a reminder?' },
      edit: { list: 'Select List', day: 'Choose Due Date', time: 'Choose Due Time', reminders: 'Reminder Setting' },
    },
  },

  // ---- Interface 1: ADHD, 10-15 (kid-friendly) ----
  kids: {
    bannerLabel: 'Your Mission:',
    bannerText: 'do tasks 1, 2 and 3',
    finish: "I'm Done! ✓",
    completeTitle: 'You did it! 🎉',
    completeText: 'Thanks for helping us! You did great.',
    subtitle: 'One small step at a time',
    badge: (d, t) => `⭐ ${d} of ${t} done!`,
    newList: '+ Make a New List',
    addTask: () => '+ Add a Task',
    due: 'Do by',
    reminderLine: (txt) => (txt ? `🔔 Remind me: ${txt}` : '🔕 No reminder'),
    locked: "🔒 Day & time locked",
    edit: 'Change It',
    list: { step: 'Just 1 step!', title: 'What should we call your new list?', placeholder: 'like: Homework', cancel: 'Cancel', create: 'Make My List!' },
    namePlaceholder: 'like: Finish homework',
    today: '☀️ Today',
    tomorrow: '🌙 Tomorrow',
    otherDay: 'Or pick another day',
    timeHint: 'Tap ▲ ▼ to set the time!',
    pickOne: 'Pick 1 reminder.',
    pickedCount: (n, max) => `${n} of ${max} picked (you can pick up to ${max})`,
    noReminder: 'No thanks',
    limitMsg: (max) => `You can only pick ${max}. Tap one to un-pick it.`,
    lockedNote: "You already changed the day and time for this one. It's locked now!",
    cancel: 'Cancel',
    next: 'Next!',
    back: '← Go back',
    saveTask: '✓ Add it!',
    saveEdit: '✓ Save My Changes',
    editingLabel: (t) => `Changing "${t}"`,
    prefix: { add: () => '', edit: () => '' },
    headings: {
      add: { name: 'What do you need to do?', day: 'When do you need to do it?', time: 'What time?', reminders: 'Want us to remind you?' },
      edit: { list: 'Which list does it go in?', day: 'Which day should it be done?', time: 'What time should it be done?', reminders: 'Want a reminder?' },
    },
  },
};

/* =====================================================================
   SECTION 3: SMALL HELPERS & SHARED STYLES
   ===================================================================== */
const formatTime = (t) => (t ? `${t.h}:${String(t.m).padStart(2, '0')} ${t.p}` : '');
const isLocked = (task) => (task?.dtEdits || 0) >= MAX_DATETIME_EDITS;

// ---- Clock helpers: dates are computed from the real clock every time ----
const pad2 = (n) => String(n).padStart(2, '0');
const addDays = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
const toISO = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const fromISO = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const dayName = (d) => d.toLocaleDateString('en-US', { weekday: 'long' });
const shortDate = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
// Both interfaces store due dates as ISO strings (YYYY-MM-DD)
const dateLabel = (v) => {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return v || '';
  const d = fromISO(v);
  if (v === toISO(addDays(0))) return `Today (${shortDate(d)})`;
  if (v === toISO(addDays(1))) return `Tomorrow (${shortDate(d)})`;
  return `${dayName(d)}, ${shortDate(d)}`;
};
// Next occurrence (today included) of a weekday name, as ISO
const nextWeekdayISO = (name) => {
  for (let n = 0; n < 7; n++) if (dayName(addDays(n)) === name) return toISO(addDays(n));
  return toISO(addDays(0));
};
const seedTasks = () =>
  INITIAL_DATA.tasks.map((t) => ({ ...t, dueDate: nextWeekdayISO(t.dueDate) }));

// Standard interface: plain, conventional date ("Thu, Dec 3") and native time inputs
const dateLabelPlain = (v) => {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return v || '';
  const d = fromISO(v);
  return `${d.toLocaleDateString('en-US', { weekday: 'short' })}, ${shortDate(d)}`;
};
const timeToInput = (t) => (t ? `${pad2((t.h % 12) + (t.p === 'PM' ? 12 : 0))}:${pad2(t.m)}` : '');
const inputToTime = (str) => {
  if (!str) return null;
  const [H, M] = str.split(':').map(Number);
  return { h: H % 12 === 0 ? 12 : H % 12, m: M, p: H >= 12 ? 'PM' : 'AM' };
};

const formatReminders = (ids, kids) =>
  ids.map((id) => {
    const o = REMINDER_OPTIONS.find((r) => r.id === id);
    return o ? (kids ? o.kidsLabel : o.label) : id;
  }).join(', ');
const dueText = (task, kids) =>
  `${dateLabel(task.dueDate)}${task.dueTime ? (kids ? ' at ' : ', ') + formatTime(task.dueTime) : ''}`;

const S = {
  choice: (active) => ({
    padding: '12px', borderRadius: '8px', fontWeight: 600, cursor: 'pointer',
    border: active ? '2px solid #2563EB' : '1px solid #CBD5E1',
    background: active ? '#EFF6FF' : '#FFF',
  }),
  input: { width: '100%', padding: '12px', fontSize: '15px', borderRadius: '8px', border: '2px solid #2563EB', marginBottom: '20px', boxSizing: 'border-box' },
  card: { backgroundColor: '#FFF', padding: '28px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' },
  field: { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #CBD5E1', boxSizing: 'border-box', backgroundColor: '#FFF' },
};

/* =====================================================================
   SECTION 4: REUSABLE ADHD-INTERFACE PIECES
   ===================================================================== */
function NavRow({ onBack, backLabel, onNext, nextLabel, final }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <button onClick={onBack} style={{ padding: '10px 18px', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#FFF', cursor: 'pointer' }}>{backLabel}</button>
      <button onClick={onNext} style={{ padding: final ? '12px 28px' : '10px 24px', borderRadius: '8px', border: 'none', backgroundColor: final ? '#16A34A' : '#2563EB', color: '#FFF', fontWeight: 700, cursor: 'pointer' }}>{nextLabel}</button>
    </div>
  );
}

// Today / Tomorrow (real dates), then the 5 days after tomorrow, each with its date
function DayPicker({ value, onPick, copy }) {
  const dayBtn = (d, title, sub, big) => {
    const iso = toISO(d);
    return (
      <button key={iso} onClick={() => onPick(iso)} style={{ ...S.choice(value === iso), padding: big ? '16px' : '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
        <span style={{ fontSize: big ? '16px' : '14px' }}>{title}</span>
        <span style={{ fontSize: '12px', fontWeight: 500, color: '#64748B' }}>{sub}</span>
      </button>
    );
  };
  const today = addDays(0);
  const tomorrow = addDays(1);
  return (
    <div style={{ marginBottom: '20px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginBottom: '16px' }}>
        {dayBtn(today, copy.today, `${dayName(today)}, ${shortDate(today)}`, true)}
        {dayBtn(tomorrow, copy.tomorrow, `${dayName(tomorrow)}, ${shortDate(tomorrow)}`, true)}
      </div>
      <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', marginBottom: '8px' }}>{copy.otherDay}</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
        {[2, 3, 4, 5, 6].map((n) => { const d = addDays(n); return dayBtn(d, dayName(d), shortDate(d), false); })}
      </div>
    </div>
  );
}

// Standard interface: ordinary checkboxes, any number of reminders
function ReminderChecklist({ selected, onChange, onTouch }) {
  const toggle = (id) => { onTouch(); onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]); };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {REMINDER_OPTIONS.map((o) => (
        <label key={o.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', cursor: 'pointer' }}>
          <input type="checkbox" checked={selected.includes(o.id)} onChange={() => toggle(o.id)} />
          {o.label}
        </label>
      ))}
    </div>
  );
}

// Mobile-alarm style picker: no typing, just ▲ ▼ on hour, minute and AM/PM
function TimePicker({ value, onChange, onTouch, hint }) {
  const bump = (field, dir) => {
    onTouch();
    if (field === 'h') onChange({ ...value, h: ((value.h - 1 + dir + 12) % 12) + 1 });
    else if (field === 'm') onChange({ ...value, m: (value.m + dir * MINUTE_STEP + 60) % 60 });
    else onChange({ ...value, p: value.p === 'AM' ? 'PM' : 'AM' });
  };
  const arrow = { width: '64px', height: '44px', fontSize: '18px', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#FFF', cursor: 'pointer' };
  const column = (field, label, display) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
      <button type="button" aria-label={`Increase ${label}`} onClick={() => bump(field, 1)} style={arrow}>▲</button>
      <div style={{ fontSize: '40px', fontWeight: 700, textAlign: 'center', padding: '8px 0', minWidth: '64px' }}>{display}</div>
      <button type="button" aria-label={`Decrease ${label}`} onClick={() => bump(field, -1)} style={arrow}>▼</button>
    </div>
  );
  return (
    <div style={{ marginBottom: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', backgroundColor: '#F8FAFC', borderRadius: '12px', padding: '16px' }}>
        {column('h', 'hour', value.h)}
        <span style={{ fontSize: '40px', fontWeight: 700 }}>:</span>
        {column('m', 'minutes', String(value.m).padStart(2, '0'))}
        {column('p', 'AM or PM', value.p)}
      </div>
      <p style={{ textAlign: 'center', fontSize: '13px', color: '#64748B', margin: '10px 0 0' }}>{hint}</p>
    </div>
  );
}

// max = 1 (15+) -> pick one or none. max = 3 (10-15) -> pick up to three.
function ReminderPicker({ selected, max, kids, copy, onChange, onTouch, onLimit }) {
  const [limitHit, setLimitHit] = useState(false);

  const toggle = (id) => {
    setLimitHit(false);
    if (max === 1) { onTouch(); onChange(selected[0] === id ? [] : [id]); return; }
    if (selected.includes(id)) { onTouch(); onChange(selected.filter((x) => x !== id)); return; }
    if (selected.length >= max) { onLimit(); setLimitHit(true); return; }
    onTouch();
    onChange([...selected, id]);
  };

  return (
    <div style={{ marginBottom: '20px' }}>
      <div style={{ fontSize: '13px', color: '#64748B', marginBottom: '10px' }}>
        {max > 1 ? copy.pickedCount(selected.length, max) : copy.pickOne}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {REMINDER_OPTIONS.map((o) => {
          const on = selected.includes(o.id);
          return (
            <button key={o.id} onClick={() => toggle(o.id)} style={{ ...S.choice(on), display: 'flex', justifyContent: 'space-between', textAlign: 'left' }}>
              <span>🔔 {kids ? o.kidsLabel : o.label}</span>
              {on && <span>✓</span>}
            </button>
          );
        })}
        <button onClick={() => { setLimitHit(false); onTouch(); onChange([]); }} style={{ ...S.choice(selected.length === 0), textAlign: 'left' }}>
          🔕 {copy.noReminder}
        </button>
      </div>
      {limitHit && (
        <div role="alert" style={{ marginTop: '10px', padding: '10px', backgroundColor: '#FEF3C7', borderRadius: '8px', fontSize: '13px' }}>
          {copy.limitMsg(max)}
        </div>
      )}
    </div>
  );
}

/* =====================================================================
   SECTION 5: MAIN APP
   ===================================================================== */
export default function App() {
  // App Navigation: 'screening' | 'tasks' | 'completion' | 'researcher'
  const [screen, setScreen] = useState('screening');

  // Participant details (screening)
  const [participantId, setParticipantId] = useState('');
  const [ageGroup, setAgeGroup] = useState('');            // '10-15' | '15+'
  const [interfaceChoice, setInterfaceChoice] = useState(''); // 'Standard' | 'ADHD'
  const [consentGiven, setConsentGiven] = useState(false);

  // 'A' = Standard, 'B' = ADHD (B1 = kids 10-15, B2 = 15+, see isKids below)
  const [variant, setVariant] = useState('B');
  const [activeTaskPrompt, setActiveTaskPrompt] = useState('T1');

  // App Data State
  const [lists, setLists] = useState(INITIAL_DATA.lists);
  const [tasks, setTasks] = useState(INITIAL_DATA.tasks);
  const [selectedList, setSelectedList] = useState('Work');

  // Silent Background Telemetry State
  const [startTime, setStartTime] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [clicks, setClicks] = useState(0);
  const [errors, setErrors] = useState(0);
  const [backtracks, setBacktracks] = useState(0);
  const [assists, setAssists] = useState(0);

  // Form & Interaction States
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDate, setNewTaskDate] = useState('Friday');
  const [newTaskTime, setNewTaskTime] = useState(DEFAULT_TIME);
  const [newTaskReminders, setNewTaskReminders] = useState([]);
  const [newListName, setNewListName] = useState('');
  const [editingTask, setEditingTask] = useState(null);
  const [quickRemindersOpen, setQuickRemindersOpen] = useState(false); // Standard quick-add
  const [aNewListOpen, setANewListOpen] = useState(false);               // Standard sidebar

  // Standard (A) distraction state
  const [showPromoBanner, setShowPromoBanner] = useState(true);
  const [toastPopup, setToastPopup] = useState('🔔 Tip: Upgrade to TaskMaster Pro for cloud sync!');

  // ADHD wizard state
  const [adhdMode, setAdhdMode] = useState('view'); // 'view' | 'addTask' | 'addList' | 'editTask'
  const [adhdStep, setAdhdStep] = useState(1);

  // Derived flags
  const isKids = variant === 'B' && ageGroup === '10-15';   // Interface 1
  const copy = isKids ? COPY.kids : COPY.standard;
  const maxReminders = isKids ? 3 : 1;
  const interfaceTested = variant === 'A' ? 'A' : (isKids ? 'B1' : 'B2');

  // Live Timer Effect
  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  // Screening submission & start session
  const handleStartSession = (e) => {
    e.preventDefault();
    if (!participantId.trim() || !ageGroup || !interfaceChoice || !consentGiven) {
      alert('Please fill in Participant ID, Age Group, Interface, and confirm Informed Consent.');
      return;
    }
    const v = interfaceChoice === 'ADHD' ? 'B' : 'A';
    setVariant(v);

    // Fresh data for every participant (otherwise edits/locks carry over)
    setLists(INITIAL_DATA.lists);
    setTasks(seedTasks());
    setSelectedList('Work');
    setNewTaskTitle('');
    setNewTaskDate(toISO(addDays(0)));
    setNewTaskTime(v === 'B' ? DEFAULT_TIME : null);
    setQuickRemindersOpen(false);
    setANewListOpen(false);
    setNewTaskReminders([]);
    setEditingTask(null);
    setAdhdMode('view');
    setAdhdStep(1);
    setShowPromoBanner(true);

    setStartTime(new Date().toISOString());
    setElapsedSeconds(0);
    setClicks(0);
    setErrors(0);
    setBacktracks(0);
    setAssists(0);
    setTimerRunning(true);
    setScreen('tasks');
  };

  // Save session log
  const saveAndCompleteSession = () => {
    setTimerRunning(false);
    const sessionRecord = {
      participantId,
      ageGroup,
      interfaceChoice,
      variantTested: interfaceTested, // 'A' | 'B1' (ADHD 10-15) | 'B2' (ADHD 15+)
      timestamp: startTime,
      durationSeconds: elapsedSeconds,
      metrics: {
        totalClicks: clicks,
        errorsOrDistractions: errors,
        backtracks: backtracks,
        assistsNeeded: assists,
      },
    };
    const existingLogs = JSON.parse(localStorage.getItem('tm_study_logs') || '[]');
    localStorage.setItem('tm_study_logs', JSON.stringify([...existingLogs, sessionRecord]));
    setScreen('completion');
  };

  // Telemetry helpers
  const recordClick = () => setClicks((c) => c + 1);
  const recordError = () => { setClicks((c) => c + 1); setErrors((e) => e + 1); };
  const recordDistractionError = (msg) => {
    setClicks((c) => c + 1);
    setErrors((e) => e + 1);
    if (variant === 'A') setToastPopup(`⚠️ Distraction clicked: ${msg}`);
  };

  // CRUD
  const addList = (e) => {
    if (e) e.preventDefault();
    recordClick();
    if (!newListName.trim()) { setErrors((x) => x + 1); return; }
    const clean = newListName.trim();
    if (!lists.includes(clean)) setLists([...lists, clean]);
    setSelectedList(clean);
    setNewListName('');
    setANewListOpen(false);
    setAdhdMode('view');
    setAdhdStep(1);
  };

  const addTask = (e) => {
    if (e) e.preventDefault();
    recordClick();
    if (!newTaskTitle.trim()) { setErrors((x) => x + 1); return; }
    const created = {
      id: Date.now(),
      title: newTaskTitle.trim(),
      list: selectedList,
      dueDate: newTaskDate,
      dueTime: newTaskTime,          // Standard: may be null (time is optional)
      reminders: newTaskReminders,
      dtEdits: 0,
      completed: false,
    };
    setTasks([...tasks, created]);
    setNewTaskTitle('');
    setNewTaskDate(toISO(addDays(0)));
    setNewTaskTime(variant === 'B' ? DEFAULT_TIME : null);
    setNewTaskReminders([]);
    setQuickRemindersOpen(false);
    setAdhdMode('view');
    setAdhdStep(1);
  };

  const toggleComplete = (task) => {
    recordClick();
    setTasks(tasks.map((t) => (t.id === task.id ? { ...t, completed: !t.completed } : t)));
  };

  const saveEditedTask = () => {
    recordClick();
    if (!editingTask) return;
    const original = tasks.find((t) => t.id === editingTask.id);
    // ADHD interfaces: a save that changes day or time uses up the one allowed attempt
    const dateTimeChanged =
      variant === 'B' && original &&
      (original.dueDate !== editingTask.dueDate || formatTime(original.dueTime) !== formatTime(editingTask.dueTime));
    const updated = { ...editingTask, dtEdits: (original?.dtEdits || 0) + (dateTimeChanged ? 1 : 0) };
    setTasks(tasks.map((t) => (t.id === updated.id ? updated : t)));
    setSelectedList(updated.list);
    setEditingTask(null);
    setAdhdMode('view');
    setAdhdStep(1);
  };

  const currentListTasks = tasks.filter((t) => t.list === selectedList);

  // ---- ADHD wizard (shared by Add Task and Edit Task) ----
  const isEdit = adhdMode === 'editTask';
  const wizardOpen = adhdMode === 'addTask' || (isEdit && !!editingTask);
  const wizardSteps = !isEdit
    ? ['name', 'day', 'time', 'reminders']
    : (isLocked(editingTask) ? ['list', 'reminders'] : ['list', 'day', 'time', 'reminders']);
  const stepName = wizardSteps[adhdStep - 1];
  const totalSteps = wizardSteps.length;
  const isLastStep = adhdStep === totalSteps;
  const draft = isEdit ? (editingTask || {}) : { dueDate: newTaskDate, dueTime: newTaskTime, reminders: newTaskReminders };

  const updateDraft = (patch) => {
    if (isEdit) { setEditingTask((prev) => ({ ...prev, ...patch })); return; }
    if ('dueDate' in patch) setNewTaskDate(patch.dueDate);
    if ('dueTime' in patch) setNewTaskTime(patch.dueTime);
    if ('reminders' in patch) setNewTaskReminders(patch.reminders);
  };

  const wizardNext = () => {
    if (isLastStep) { if (isEdit) saveEditedTask(); else addTask(); return; }
    if (stepName === 'name' && !newTaskTitle.trim()) { recordError(); return; }
    recordClick();
    setAdhdStep((s) => s + 1);
  };
  const wizardBack = () => {
    setBacktracks((b) => b + 1);
    if (adhdStep === 1) { setAdhdMode('view'); setEditingTask(null); }
    else setAdhdStep((s) => s - 1);
  };

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', minHeight: '100vh', backgroundColor: '#F8FAFC', color: '#1E293B' }}>

      {/* ================= SCREEN 1: PARTICIPANT DETAILS & CONSENT ================= */}
      {screen === 'screening' && (
        <div style={{ maxWidth: '600px', margin: '60px auto', backgroundColor: '#FFF', padding: '32px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', border: '1px solid #E2E8F0' }}>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <h1 style={{ margin: '0 0 8px', color: '#0F172A', fontSize: '24px' }}>TaskMaster Study Session</h1>
            <p style={{ margin: 0, color: '#64748B', fontSize: '14px' }}>Please fill in your participant details before starting the tasks.</p>
          </div>

          <form onSubmit={handleStartSession} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '13px', marginBottom: '6px' }}>Participant ID / Code:</label>
              <input type="text" required placeholder="e.g., P-01" value={participantId} onChange={(e) => setParticipantId(e.target.value)} style={S.field} />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '13px', marginBottom: '6px' }}>Age Group:</label>
              <select required value={ageGroup} onChange={(e) => setAgeGroup(e.target.value)} style={S.field}>
                <option value="" disabled>Select age group…</option>
                {AGE_GROUPS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '13px', marginBottom: '6px' }}>Interface:</label>
              <select required value={interfaceChoice} onChange={(e) => setInterfaceChoice(e.target.value)} style={S.field}>
                <option value="" disabled>Select interface…</option>
                {INTERFACES.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
              </select>
            </div>

            <div style={{ backgroundColor: '#F1F5F9', padding: '12px', borderRadius: '6px', fontSize: '13px', color: '#475569', lineHeight: 1.4 }}>
              <b>Informed Consent:</b> Sessions involve completing 3 tasks on a to-do list interface. Data is recorded anonymously for research purposes. You may pause or stop at any time.
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', cursor: 'pointer' }}>
              <input type="checkbox" required checked={consentGiven} onChange={(e) => setConsentGiven(e.target.checked)} style={{ width: '18px', height: '18px' }} />
              <span>I give informed consent to participate in this study.</span>
            </label>

            <button type="submit" style={{ marginTop: '10px', padding: '12px', backgroundColor: '#2563EB', color: '#FFF', border: 'none', borderRadius: '6px', fontWeight: 700, fontSize: '16px', cursor: 'pointer' }}>
              Begin Tasks →
            </button>
          </form>

          <div style={{ marginTop: '30px', textAlign: 'center', borderTop: '1px solid #F1F5F9', paddingTop: '16px' }}>
            <button onClick={() => setScreen('researcher')} style={{ background: 'none', border: 'none', color: '#94A3B8', fontSize: '12px', cursor: 'pointer', textDecoration: 'underline' }}>
              🔒 Researcher Portal (View Logs & Export Data)
            </button>
          </div>
        </div>
      )}

      {/* ================= SCREEN 2: THE TASK INTERFACE ================= */}
      {screen === 'tasks' && (
        <div style={{ paddingBottom: '40px' }}>

          {/* Task prompt banner (wording switches for Interface 1) */}
          <div style={{ backgroundColor: '#1E293B', color: '#FFF', padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px' }}>
            <span>📋 <b>{copy.bannerLabel}</b> {copy.bannerText}</span>
            <button
              onClick={saveAndCompleteSession}
              style={{ padding: '6px 14px', backgroundColor: '#16A34A', color: '#FFF', border: 'none', borderRadius: '6px', fontWeight: 700, cursor: 'pointer', fontSize: '13px' }}
            >
              {copy.finish}
            </button>
          </div>

          {/* ================= VARIANT A: STANDARD (conventional to-do app + distractions) ================= */}
          {variant === 'A' && (
            <div style={{ maxWidth: '1200px', margin: '20px auto', padding: '0 16px' }}>
              <header style={{ backgroundColor: '#4F46E5', color: '#FFF', padding: '12px 20px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h1 style={{ margin: 0, fontSize: '20px' }}>⚡ TaskMaster Pro v4.2</h1>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => recordDistractionError('Bell Icon')} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: '#FFF', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer' }}>🔔 4</button>
                  <button onClick={() => recordDistractionError('Settings Icon')} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: '#FFF', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer' }}>⚙️</button>
                </div>
              </header>

              {showPromoBanner && (
                <div style={{ background: 'linear-gradient(90deg, #EC4899, #8B5CF6)', color: '#FFF', padding: '10px 16px', borderRadius: '8px', marginBottom: '14px', display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                  <span>🎉 <b>FLASH SALE:</b> 50% off TaskMaster AI Assistant!</span>
                  <button onClick={() => { recordClick(); setShowPromoBanner(false); }} style={{ background: 'transparent', color: '#FFF', border: '1px solid #FFF', padding: '2px 6px', borderRadius: '4px', cursor: 'pointer' }}>✕</button>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr 220px', gap: '16px' }}>
                <aside style={{ backgroundColor: '#FFF', padding: '14px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', marginBottom: '10px' }}>LISTS</div>
                  {lists.map(l => (
                    <div key={l} onClick={() => { recordClick(); setSelectedList(l); setEditingTask(null); }} style={{ padding: '8px', borderRadius: '6px', cursor: 'pointer', backgroundColor: selectedList === l ? '#EEF2FF' : 'transparent', color: selectedList === l ? '#4F46E5' : '#334155', fontWeight: selectedList === l ? 700 : 500 }}>
                      📁 {l}
                    </div>
                  ))}
                  {aNewListOpen ? (
                    <form onSubmit={addList} style={{ marginTop: '8px' }}>
                      <input type="text" autoFocus placeholder="List name" value={newListName} onChange={e => setNewListName(e.target.value)} style={{ width: '100%', padding: '6px', border: '1px solid #CBD5E1', borderRadius: '4px', boxSizing: 'border-box', marginBottom: '6px' }} />
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button type="submit" style={{ flex: 1, padding: '6px', backgroundColor: '#4F46E5', color: '#FFF', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Add</button>
                        <button type="button" onClick={() => { setBacktracks(b => b + 1); setANewListOpen(false); setNewListName(''); }} style={{ flex: 1, padding: '6px', backgroundColor: '#E2E8F0', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                      </div>
                    </form>
                  ) : (
                    <div onClick={() => { recordClick(); setANewListOpen(true); }} style={{ padding: '8px', marginTop: '4px', borderRadius: '6px', cursor: 'pointer', color: '#4F46E5', fontWeight: 600 }}>+ New List</div>
                  )}
                </aside>

                <main style={{ backgroundColor: '#FFF', padding: '16px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                  {editingTask ? (
                    /* ---- Task detail / edit view (with Back) ---- */
                    <div>
                      <button onClick={() => { setBacktracks(b => b + 1); setEditingTask(null); }} style={{ padding: '6px 12px', backgroundColor: '#E2E8F0', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>← Back</button>
                      <h2 style={{ margin: '12px 0', fontSize: '18px' }}>Edit task: {editingTask.title}</h2>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '420px' }}>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 600 }}>
                          List
                          <select value={editingTask.list} onChange={e => setEditingTask({ ...editingTask, list: e.target.value })} style={{ padding: '8px', border: '1px solid #CBD5E1', borderRadius: '4px' }}>
                            {lists.map(l => <option key={l} value={l}>{l}</option>)}
                          </select>
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 600 }}>
                          Due date
                          <input type="date" value={editingTask.dueDate || ''} onChange={e => setEditingTask({ ...editingTask, dueDate: e.target.value })} style={{ padding: '8px', border: '1px solid #CBD5E1', borderRadius: '4px' }} />
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 600 }}>
                          Time
                          <input type="time" value={timeToInput(editingTask.dueTime)} onChange={e => setEditingTask({ ...editingTask, dueTime: inputToTime(e.target.value) })} style={{ padding: '8px', border: '1px solid #CBD5E1', borderRadius: '4px' }} />
                        </label>
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Reminders</div>
                          <ReminderChecklist selected={editingTask.reminders || []} onTouch={recordClick} onChange={(r) => setEditingTask({ ...editingTask, reminders: r })} />
                        </div>
                        <button onClick={saveEditedTask} style={{ padding: '10px', backgroundColor: '#4F46E5', color: '#FFF', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 700 }}>Save changes</button>
                      </div>
                    </div>
                  ) : (
                    /* ---- List view ---- */
                    <>
                      <h2 style={{ margin: '0 0 12px', fontSize: '18px' }}>{selectedList} Tasks</h2>
                      <form onSubmit={addTask} style={{ marginBottom: '16px' }}>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          <input type="text" placeholder="Quick add task..." value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)} style={{ flex: '1 1 180px', padding: '8px', border: '1px solid #CBD5E1', borderRadius: '4px' }} />
                          <input type="date" aria-label="Due date" value={newTaskDate} onChange={e => setNewTaskDate(e.target.value)} style={{ padding: '8px', border: '1px solid #CBD5E1', borderRadius: '4px' }} />
                          <input type="time" aria-label="Due time" value={timeToInput(newTaskTime)} onChange={e => setNewTaskTime(inputToTime(e.target.value))} style={{ padding: '8px', border: '1px solid #CBD5E1', borderRadius: '4px' }} />
                          <button type="button" onClick={() => { recordClick(); setQuickRemindersOpen(o => !o); }} style={{ padding: '8px 10px', border: '1px solid #CBD5E1', borderRadius: '4px', background: newTaskReminders.length ? '#FEF3C7' : '#FFF', cursor: 'pointer' }}>
                            🔔 Reminders{newTaskReminders.length ? ` (${newTaskReminders.length})` : ''}
                          </button>
                          <button type="submit" style={{ padding: '8px 14px', backgroundColor: '#4F46E5', color: '#FFF', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>➕</button>
                        </div>
                        {quickRemindersOpen && (
                          <div style={{ marginTop: '8px', padding: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px' }}>
                            <ReminderChecklist selected={newTaskReminders} onTouch={recordClick} onChange={setNewTaskReminders} />
                          </div>
                        )}
                      </form>

                      {currentListTasks.map(task => (
                        <div key={task.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', borderBottom: '1px solid #F1F5F9' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <button onClick={() => toggleComplete(task)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '16px' }}>{task.completed ? '✅' : '⬜'}</button>
                            <div>
                              <div style={{ fontWeight: 600, textDecoration: task.completed ? 'line-through' : 'none' }}>{task.title}</div>
                              <div style={{ fontSize: '12px', color: '#64748B' }}>
                                📅 {task.dueDate ? dateLabelPlain(task.dueDate) : 'No date'}
                                {task.dueTime ? ` • ⏰ ${formatTime(task.dueTime)}` : ''} • 📁 {task.list}
                                {task.reminders.length ? ` • 🔔 ${formatReminders(task.reminders, false)}` : ''}
                              </div>
                            </div>
                          </div>
                          <button title="Edit task" aria-label="Edit task" onClick={() => { recordClick(); setEditingTask({ ...task }); }} style={{ padding: '6px', border: '1px solid #E2E8F0', borderRadius: '4px', background: '#FFF', cursor: 'pointer' }}>✏️</button>
                        </div>
                      ))}
                    </>
                  )}
                </main>

                <aside style={{ backgroundColor: '#FFF', padding: '12px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontWeight: 700, fontSize: '13px', marginBottom: '6px' }}>🔥 Leaderboard</div>
                  <button onClick={() => recordDistractionError('Leaderboard')} style={{ width: '100%', padding: '6px', fontSize: '12px', cursor: 'pointer' }}>View Global Rankings</button>
                </aside>
              </div>
            </div>
          )}

          {/* ================= VARIANT B: ADHD (B1 = kids 10-15, B2 = 15+) ================= */}
          {variant === 'B' && (
            <div style={{ maxWidth: '680px', margin: '32px auto', padding: '0 16px' }}>
              <div style={{ backgroundColor: '#FFF', padding: '16px 24px', borderRadius: '12px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                <div>
                  <h1 style={{ margin: 0, fontSize: '20px', color: '#0F172A' }}>TaskMaster Focus</h1>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748B' }}>{copy.subtitle}</p>
                </div>
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#2563EB', backgroundColor: '#EFF6FF', padding: '6px 12px', borderRadius: '20px' }}>
                  {copy.badge(currentListTasks.filter(t => t.completed).length, currentListTasks.length)}
                </span>
              </div>

              {/* ---- VIEW: lists + tasks ---- */}
              {adhdMode === 'view' && (
                <div style={{ backgroundColor: '#FFF', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid #F1F5F9' }}>
                    {lists.map(l => (
                      <button key={l} onClick={() => { recordClick(); setSelectedList(l); }} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 600, backgroundColor: selectedList === l ? '#2563EB' : '#F1F5F9', color: selectedList === l ? '#FFF' : '#475569' }}>
                        {l}
                      </button>
                    ))}
                    <button onClick={() => { recordClick(); setAdhdMode('addList'); setAdhdStep(1); }} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px dashed #94A3B8', backgroundColor: '#FFF', cursor: 'pointer' }}>{copy.newList}</button>
                  </div>

                  <button onClick={() => { recordClick(); setAdhdMode('addTask'); setAdhdStep(1); }} style={{ width: '100%', padding: '14px', backgroundColor: '#2563EB', color: '#FFF', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: 700, cursor: 'pointer', marginBottom: '20px' }}>
                    {copy.addTask(selectedList)}
                  </button>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {currentListTasks.map(task => (
                      <div key={task.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderRadius: '10px', border: '1px solid #E2E8F0', backgroundColor: task.completed ? '#F8FAFC' : '#FFF' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <input type="checkbox" checked={task.completed} onChange={() => toggleComplete(task)} style={{ width: '20px', height: '20px', cursor: 'pointer' }} />
                          <div>
                            <div style={{ fontSize: '15px', fontWeight: 600, textDecoration: task.completed ? 'line-through' : 'none' }}>{task.title}</div>
                            <div style={{ fontSize: '13px', color: '#64748B' }}>
                              {copy.due}: <b>{dueText(task, isKids)}</b> • <b>{copy.reminderLine(formatReminders(task.reminders, isKids))}</b>
                              {isLocked(task) && <> • {copy.locked}</>}
                            </div>
                          </div>
                        </div>
                        <button onClick={() => { recordClick(); setEditingTask({ ...task }); setAdhdMode('editTask'); setAdhdStep(1); }} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFF', cursor: 'pointer', fontWeight: 600 }}>
                          {copy.edit}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ---- WIZARD: Add List ---- */}
              {adhdMode === 'addList' && (
                <div style={S.card}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#2563EB', marginBottom: '8px' }}>{copy.list.step}</div>
                  <h2 style={{ margin: '0 0 16px', fontSize: '18px' }}>{copy.list.title}</h2>
                  <input type="text" autoFocus placeholder={copy.list.placeholder} value={newListName} onChange={e => setNewListName(e.target.value)} style={S.input} />
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <button onClick={() => { setBacktracks(b => b + 1); setAdhdMode('view'); }} style={{ padding: '10px 18px', borderRadius: '8px', border: '1px solid #CBD5E1', background: '#FFF', cursor: 'pointer' }}>{copy.list.cancel}</button>
                    <button onClick={addList} style={{ padding: '10px 24px', borderRadius: '8px', border: 'none', backgroundColor: '#2563EB', color: '#FFF', fontWeight: 700, cursor: 'pointer' }}>{copy.list.create}</button>
                  </div>
                </div>
              )}

              {/* ---- WIZARD: Add Task / Edit Task (name|list → day → time → reminders) ---- */}
              {wizardOpen && (
                <div style={S.card}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 700, color: '#2563EB', marginBottom: '8px' }}>
                    <span>{isEdit ? `${copy.editingLabel(editingTask.title)} • ` : ''}Step {adhdStep} of {totalSteps}</span>
                    {!isEdit && <span>{Math.round((adhdStep / totalSteps) * 100)}%</span>}
                  </div>
                  <div style={{ width: '100%', height: '8px', backgroundColor: '#E2E8F0', borderRadius: '4px', marginBottom: '24px', overflow: 'hidden' }}>
                    <div style={{ width: `${(adhdStep / totalSteps) * 100}%`, height: '100%', backgroundColor: '#2563EB' }} />
                  </div>

                  <h2 style={{ margin: '0 0 12px', fontSize: '18px' }}>
                    {copy.prefix[isEdit ? 'edit' : 'add'](adhdStep)}{copy.headings[isEdit ? 'edit' : 'add'][stepName]}
                  </h2>

                  {stepName === 'name' && (
                    <input type="text" autoFocus placeholder={copy.namePlaceholder} value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)} style={S.input} />
                  )}

                  {stepName === 'list' && (
                    <div style={{ marginBottom: '20px' }}>
                      {isLocked(editingTask) && (
                        <div style={{ padding: '10px', backgroundColor: '#FEF3C7', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' }}>🔒 {copy.lockedNote}</div>
                      )}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {lists.map(l => (
                          <button key={l} onClick={() => { recordClick(); updateDraft({ list: l }); }} style={{ ...S.choice(editingTask.list === l), textAlign: 'left' }}>📁 {l}</button>
                        ))}
                      </div>
                    </div>
                  )}

                  {stepName === 'day' && (
                    <DayPicker value={draft.dueDate} copy={copy} onPick={(d) => { recordClick(); updateDraft({ dueDate: d }); }} />
                  )}

                  {stepName === 'time' && (
                    <TimePicker value={draft.dueTime || DEFAULT_TIME} hint={copy.timeHint} onTouch={recordClick} onChange={(t) => updateDraft({ dueTime: t })} />
                  )}

                  {stepName === 'reminders' && (
                    <ReminderPicker
                      selected={draft.reminders || []}
                      max={maxReminders}
                      kids={isKids}
                      copy={copy}
                      onTouch={recordClick}
                      onLimit={recordError}
                      onChange={(r) => updateDraft({ reminders: r })}
                    />
                  )}

                  <NavRow
                    onBack={wizardBack}
                    backLabel={adhdStep === 1 ? copy.cancel : copy.back}
                    onNext={wizardNext}
                    nextLabel={isLastStep ? (isEdit ? copy.saveEdit : copy.saveTask) : copy.next}
                    final={isLastStep}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ================= SCREEN 3: COMPLETION / DEBRIEF ================= */}
      {screen === 'completion' && (
        <div style={{ maxWidth: '550px', margin: '80px auto', backgroundColor: '#FFF', padding: '32px', borderRadius: '12px', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
          <h1 style={{ color: '#16A34A', marginBottom: '12px' }}>{copy.completeTitle}</h1>
          <p style={{ color: '#475569', marginBottom: '24px', lineHeight: 1.5 }}>{copy.completeText}</p>
          <button
            onClick={() => setScreen('screening')}
            style={{ padding: '12px 24px', backgroundColor: '#2563EB', color: '#FFF', border: 'none', borderRadius: '6px', fontWeight: 700, cursor: 'pointer' }}
          >
            Start New Participant Session
          </button>
          <div style={{ marginTop: '20px' }}>
            <button onClick={() => setScreen('researcher')} style={{ background: 'none', border: 'none', color: '#2563EB', fontSize: '13px', cursor: 'pointer', textDecoration: 'underline' }}>
              Open Researcher Portal to Export Logs
            </button>
          </div>
        </div>
      )}

      {/* ================= SCREEN 4: RESEARCHER PORTAL ================= */}
      {screen === 'researcher' && (() => {
        const logs = JSON.parse(localStorage.getItem('tm_study_logs') || '[]');
        return (
          <div style={{ maxWidth: '900px', margin: '40px auto', backgroundColor: '#FFF', padding: '28px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '2px solid #E2E8F0', paddingBottom: '12px' }}>
              <h1 style={{ margin: 0, fontSize: '20px', color: '#0F172A' }}>🔒 Researcher Portal: Collected Study Logs</h1>
              <button onClick={() => setScreen('screening')} style={{ padding: '8px 14px', backgroundColor: '#475569', color: '#FFF', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>
                ← Back to App
              </button>
            </div>

            <p style={{ color: '#64748B', fontSize: '13px', marginBottom: '20px' }}>
              All participant sessions are automatically logged here in your browser storage. You can view metrics or export them for data analysis in SPSS/Python.
              Variant key: A = Standard, B1 = ADHD 10–15 (kid-friendly), B2 = ADHD 15+.
            </p>

            <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '2px solid #CBD5E1' }}>
                    <th style={{ padding: '10px' }}>ID</th>
                    <th style={{ padding: '10px' }}>Age Group</th>
                    <th style={{ padding: '10px' }}>Interface</th>
                    <th style={{ padding: '10px' }}>Variant</th>
                    <th style={{ padding: '10px' }}>Time (s)</th>
                    <th style={{ padding: '10px' }}>Clicks</th>
                    <th style={{ padding: '10px' }}>Errors</th>
                    <th style={{ padding: '10px' }}>Backtracks</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan="8" style={{ padding: '20px', textAlign: 'center', color: '#94A3B8' }}>No participant logs recorded yet. Run a session first!</td>
                    </tr>
                  ) : (
                    logs.map((log, index) => (
                      <tr key={index} style={{ borderBottom: '1px solid #E2E8F0' }}>
                        <td style={{ padding: '10px', fontWeight: 600 }}>{log.participantId}</td>
                        <td style={{ padding: '10px' }}>{log.ageGroup ?? log.participantAge}</td>
                        <td style={{ padding: '10px' }}>{log.interfaceChoice ?? log.diagnosisGroup}</td>
                        <td style={{ padding: '10px' }}>Variant {log.variantTested}</td>
                        <td style={{ padding: '10px' }}>{log.durationSeconds}s</td>
                        <td style={{ padding: '10px' }}>{log.metrics.totalClicks}</td>
                        <td style={{ padding: '10px', color: '#DC2626' }}>{log.metrics.errorsOrDistractions}</td>
                        <td style={{ padding: '10px', color: '#D97706' }}>{log.metrics.backtracks}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => {
                  const raw = localStorage.getItem('tm_study_logs') || '[]';
                  const blob = new Blob([raw], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'taskmaster_study_logs.json';
                  a.click();
                }}
                style={{ padding: '10px 18px', backgroundColor: '#2563EB', color: '#FFF', border: 'none', borderRadius: '6px', fontWeight: 700, cursor: 'pointer' }}
              >
                📥 Export Logs as JSON
              </button>
              <button
                onClick={() => {
                  if (confirm('Are you sure you want to clear all stored study logs?')) {
                    localStorage.removeItem('tm_study_logs');
                    setScreen('screening');
                  }
                }}
                style={{ padding: '10px 18px', backgroundColor: '#EF4444', color: '#FFF', border: 'none', borderRadius: '6px', fontWeight: 700, cursor: 'pointer' }}
              >
                🗑️ Clear All Logs
              </button>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
import React, { useState, useEffect } from 'react';

const GOOGLE_SHEET_URL = 'https://script.google.com/macros/s/AKfycby1XApFUeRRXnQgCVFrwTB9ormFlvVGhGa-gY9txXdVTTyknSqNxmcbvn0OxKX31Tdk/exec';

const BASE_TASKS = [
  {
    id: 'TD1',
    ui: 'todo',
    title: 'Task 1: Create Task with Time & Alarm',
    instruction: 'Create a task named "Submit report" for Friday at 14:30 with an alarm/reminder turned ON, then mark it done.'
  },
  {
    id: 'TD2',
    ui: 'todo',
    title: 'Task 2: Change Time & Label of an Existing Task',
    instruction: 'Find "Renew library books", change its time to 16:00, and move/label it under "Personal".'
  },
  {
    id: 'TD3',
    ui: 'todo',
    title: 'Task 3: Delete a Task',
    instruction: 'Delete the task "Buy groceries" from the list.'
  },
  {
    id: 'SH1',
    ui: 'shopping',
    title: 'Task 4: Filter, Select & Add to Cart',
    instruction: 'Find "Black Running Shoes" ($55, Size 9) using search or price filter and add it to your cart.'
  },
  {
    id: 'SH2',
    ui: 'shopping',
    title: 'Task 5: Apply Code, Update Quantity & Checkout',
    instruction: 'Set quantity to 2, apply discount code "FOCUS10", enter a delivery address, and place the order.'
  },
  {
    id: 'BK1',
    ui: 'booking',
    title: 'Task 6: Book Appointment with Constraints',
    instruction: 'Select "Focus Clinic", date "2026-12-10", time "10:30", enter patient name "Alex", review the summary, and confirm.'
  }
];

const STUDY_STEPS = BASE_TASKS.flatMap((task) => [
  { ...task, mode: 'standard', modeLabel: 'Standard Interface' },
  { ...task, mode: 'adapted', modeLabel: 'ADHD-Optimized Interface' }
]);

const INITIAL_TODOS = [
  { id: 1, title: 'Review quarterly metrics', label: 'Work', dueDate: 'Thursday', time: '09:00', alarm: true, completed: false },
  { id: 2, title: 'Renew library books', label: 'Work', dueDate: 'Monday', time: '11:00', alarm: true, completed: false },
  { id: 3, title: 'Buy groceries', label: 'Errands', dueDate: 'Saturday', time: '17:00', alarm: false, completed: false }
];

const PRODUCTS = [
  { id: 'p1', name: 'Black Running Shoes', brand: 'StridePro', price: 55, oldPrice: 75, size: '9', color: 'Black', rating: '4.8 (312)', badge: 'Best Seller', icon: '👟' },
  { id: 'p2', name: 'Trail Blazer Sneakers', brand: 'PeakRun', price: 85, oldPrice: 110, size: '10', color: 'Grey', rating: '4.6 (184)', badge: 'New Arrival', icon: '🥾' },
  { id: 'p3', name: 'Lightweight Gym Trainers', brand: 'AeroFit', price: 68, oldPrice: 80, size: '9', color: 'Blue', rating: '4.5 (95)', badge: 'Limited', icon: '👟' },
  { id: 'p4', name: 'Canvas Everyday Cap', brand: 'UrbanWear', price: 22, oldPrice: 30, size: 'One Size', color: 'Black', rating: '4.7 (420)', badge: 'Top Rated', icon: '🧢' }
];

const CLINICS = {
  'Focus Clinic': {
    address: '420 Wellness Ave, Suite 300',
    doctor: 'Dr. Sarah Chen, MD',
    specialty: 'General & Preventive Medicine',
    hours: 'Mon–Fri, 08:30 – 17:30',
    phone: '(555) 234-8910'
  },
  'City Health': {
    address: '115 Downtown Plaza, Floor 2',
    doctor: 'Dr. Marcus Vance, MD',
    specialty: 'Internal Medicine',
    hours: 'Mon–Sat, 09:00 – 18:00',
    phone: '(555) 890-4412'
  }
};

export default function App() {
  // Screens: 'screening' | 'task' | 'postTask' | 'endSurvey' | 'completion'
  const [screen, setScreen] = useState('screening');

  // Screening State (Name instead of Participant ID)
  const [participantName, setParticipantName] = useState('');
  const [age, setAge] = useState('');
  const [adhdStatus, setAdhdStatus] = useState('ADHD');
  const [consent, setConsent] = useState(false);

  // Step Progression
  const [stepIndex, setStepIndex] = useState(0);
  const currentStep = STUDY_STEPS[stepIndex] || STUDY_STEPS[0];
  const uiMode = currentStep.mode;

  // Silent Telemetry
  const [taskStartMs, setTaskStartMs] = useState(Date.now());
  const [clicks, setClicks] = useState(0);
  const [errors, setErrors] = useState(0);
  const [gaveUp, setGaveUp] = useState(false);
  const [taskLogs, setTaskLogs] = useState([]);

  // Per-Task Feedback
  const [difficulty, setDifficulty] = useState(5);
  const [taskComment, setTaskComment] = useState('');

  // End-of-Study Plain-Language Feedback
  const [preferredUi, setPreferredUi] = useState('ADHD-Optimized');
  const [easierUi, setEasierUi] = useState('ADHD-Optimized');
  const [lessDistractingUi, setLessDistractingUi] = useState('ADHD-Optimized');
  const [difficultBothNav, setDifficultBothNav] = useState('No');
  const [standardNavDifficulty, setStandardNavDifficulty] = useState(5);
  const [adhdNavDifficulty, setAdhdNavDifficulty] = useState(3);
  const [mentalEffort, setMentalEffort] = useState(5);
  const [overallEase, setOverallEase] = useState(7);
  const [finalComments, setFinalComments] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // To-Do App State
  const [labels, setLabels] = useState(['Work', 'Personal', 'Errands']);
  const [todos, setTodos] = useState(INITIAL_TODOS);
  const [newTitle, setNewTitle] = useState('');
  const [newLabel, setNewLabel] = useState('Work');
  const [newDate, setNewDate] = useState('Friday');
  const [newTime, setNewTime] = useState('14:30');
  const [newAlarm, setNewAlarm] = useState(true);
  const [editingTodoId, setEditingTodoId] = useState(null);
  const [editTime, setEditTime] = useState('12:00');
  const [editLabel, setEditLabel] = useState('Work');
  const [adhdTodoStep, setAdhdTodoStep] = useState(1);

  // Shopping App State
  const [searchQuery, setSearchQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState(120);
  const [cart, setCart] = useState([]);
  const [qty, setQty] = useState(1);
  const [promoCode, setPromoCode] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);
  const [address, setAddress] = useState('');
  const [orderPlaced, setOrderPlaced] = useState(false);

  // Booking App State
  const [bookingStep, setBookingStep] = useState(1);
  const [clinic, setClinic] = useState('Focus Clinic');
  const [bookingDate, setBookingDate] = useState('2026-12-10');
  const [bookingTime, setBookingTime] = useState('10:30');
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('555-0199');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  const [promoDismissed, setPromoDismissed] = useState(false);

  useEffect(() => {
    if (screen !== 'task') return;
    setTaskStartMs(Date.now());
    setClicks(0);
    setErrors(0);
    setGaveUp(false);
    setPromoDismissed(false);

    setTodos(INITIAL_TODOS);
    setNewTitle('');
    setNewLabel('Work');
    setNewDate('Friday');
    setNewTime('14:30');
    setNewAlarm(true);
    setEditingTodoId(null);
    setAdhdTodoStep(1);

    setSearchQuery('');
    setMaxPrice(120);
    setCart(currentStep.id === 'SH2' ? [PRODUCTS[0]] : []);
    setQty(1);
    setPromoCode('');
    setDiscountApplied(false);
    setAddress('');
    setOrderPlaced(false);

    setBookingStep(1);
    setClinic('Focus Clinic');
    setBookingDate('2026-12-10');
    setBookingTime('10:30');
    setPatientName('');
    setBookingConfirmed(false);
  }, [stepIndex, screen]);

  const logClick = () => setClicks((c) => c + 1);
  const logError = () => {
    setClicks((c) => c + 1);
    setErrors((e) => e + 1);
  };

  const finishCurrentStep = (abandoned = false) => {
    const durationSec = Math.max(1, Math.round((Date.now() - taskStartMs) / 1000));
    setGaveUp(abandoned);
    setTaskLogs((prev) => [
      ...prev,
      {
        taskId: currentStep.id,
        ui: currentStep.ui,
        mode: currentStep.mode,
        durationSec,
        clicks,
        errors,
        abandoned,
        difficulty: null,
        comment: ''
      }
    ]);
    setDifficulty(5);
    setTaskComment('');
    setScreen('postTask');
  };

  const handleNextAfterRating = (e) => {
    e.preventDefault();
    setTaskLogs((prev) => {
      const updated = [...prev];
      const last = updated.length - 1;
      if (last >= 0) {
        updated[last] = {
          ...updated[last],
          difficulty: Number(difficulty),
          comment: taskComment.trim()
        };
      }
      return updated;
    });

    if (stepIndex + 1 < STUDY_STEPS.length) {
      setStepIndex((i) => i + 1);
      setScreen('task');
    } else {
      setScreen('endSurvey');
    }
  };

  const saveFinalSession = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const record = {
      sessionId: `S-${Date.now()}`,
      timestamp: new Date().toISOString(),
      name: participantName.trim(),
      age,
      adhdStatus,
      finalFeedback: {
        preferredUi,
        easierUi,
        lessDistractingUi,
        difficultBothNav,
        standardNavDifficulty: Number(standardNavDifficulty),
        adhdNavDifficulty: Number(adhdNavDifficulty),
        mentalEffortWorkload: Number(mentalEffort),
        overallEaseUsability: Number(overallEase),
        finalComments: finalComments.trim()
      },
      trials: taskLogs
    };

    try {
      if (GOOGLE_SHEET_URL && !GOOGLE_SHEET_URL.includes('PASTE_YOUR_WEB_APP_URL_HERE')) {
        await fetch(GOOGLE_SHEET_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record)
        });
      }
    } catch (err) {
      console.error('Submission error:', err);
    } finally {
      setSubmitting(false);
      setScreen('completion');
    }
  };

  // To-Do Handlers
  const handleCreateTodo = () => {
    logClick();
    if (!newTitle.trim()) {
      logError();
      return;
    }
    if (!labels.includes(newLabel)) setLabels([...labels, newLabel]);
    setTodos((prev) => [
      ...prev,
      {
        id: Date.now(),
        title: newTitle.trim(),
        label: newLabel,
        dueDate: newDate,
        time: newTime,
        alarm: newAlarm,
        completed: false
      }
    ]);
    setNewTitle('');
    setAdhdTodoStep(1);
  };

  const handleSaveTodoEdit = (id) => {
    logClick();
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, time: editTime, label: editLabel } : t)));
    setEditingTodoId(null);
  };

  const handleDeleteTodo = (id) => {
    logClick();
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleTodoDone = (id) => {
    logClick();
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  const filteredProducts = PRODUCTS.filter(
    (p) => p.price <= maxPrice && p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const subtotal = cart.reduce((sum, item) => sum + item.price * qty, 0);
  const discountAmount = discountApplied ? Math.round(subtotal * 0.1 * 100) / 100 : 0;
  const finalTotal = (subtotal - discountAmount).toFixed(2);
  const selectedClinicInfo = CLINICS[clinic];

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', minHeight: '100vh', backgroundColor: '#F1F5F9', color: '#0F172A' }}>
      {/* ================= SCREEN 1: SCREENING ================= */}
      {screen === 'screening' && (
        <div style={{ maxWidth: '540px', margin: '52px auto', backgroundColor: '#FFF', padding: '32px', borderRadius: '14px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          <h1 style={{ margin: '0 0 6px', fontSize: '23px' }}>TaskMaster — Interface Study</h1>
          <p style={{ margin: '0 0 22px', color: '#475569', fontSize: '14px', lineHeight: 1.5 }}>
            You will complete 6 short tasks across 3 apps (To-Do, Shopping, and Appointment Booking). Each task is performed once on a <b>Standard</b> interface and once on an <b>ADHD-Optimized</b> interface.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!participantName.trim() || !age || !consent) return;
              setTaskLogs([]);
              setStepIndex(0);
              setScreen('task');
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}
          >
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '5px' }}>Full Name</label>
              <input
                type="text"
                required
                placeholder="Enter your name"
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '5px' }}>Age</label>
              <input
                type="number"
                required
                min="12"
                placeholder="e.g., 21"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '5px' }}>Diagnosis Group</label>
              <select
                value={adhdStatus}
                onChange={(e) => setAdhdStatus(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFF' }}
              >
                <option value="ADHD">ADHD</option>
                <option value="No Diagnosis (Typical)">No Diagnosis (Typical)</option>
              </select>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', marginTop: '4px', cursor: 'pointer' }}>
              <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>I consent to participate in this study and have my task responses recorded.</span>
            </label>

            <button type="submit" style={{ marginTop: '6px', padding: '12px', backgroundColor: '#2563EB', color: '#FFF', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '15px', cursor: 'pointer' }}>
              Begin Study →
            </button>
          </form>
        </div>
      )}

      {/* ================= SCREEN 2: ACTIVE TASK ================= */}
      {screen === 'task' && (
        <div style={{ paddingBottom: '48px' }}>
          <div style={{ backgroundColor: '#0F172A', color: '#FFF', padding: '12px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap', position: 'sticky', top: 0, zIndex: 40, boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>
            <div>
              <div style={{ fontSize: '12px', color: '#93C5FD', fontWeight: 700, letterSpacing: '0.3px' }}>
                {currentStep.title} • {currentStep.modeLabel} (Trial {stepIndex + 1} of {STUDY_STEPS.length})
              </div>
              <div style={{ fontSize: '15px', marginTop: '2px' }}>{currentStep.instruction}</div>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => finishCurrentStep(true)}
                style={{ padding: '8px 14px', backgroundColor: '#DC2626', color: '#FFF', border: 'none', borderRadius: '6px', fontWeight: 700, cursor: 'pointer', fontSize: '13px' }}
              >
                Give Up
              </button>
              <button
                onClick={() => finishCurrentStep(false)}
                style={{ padding: '8px 16px', backgroundColor: '#16A34A', color: '#FFF', border: 'none', borderRadius: '6px', fontWeight: 700, cursor: 'pointer', fontSize: '13px' }}
              >
                Complete Task ✓
              </button>
            </div>
          </div>

          {/* APP 1: TO-DO LIST */}
          {currentStep.ui === 'todo' && (
            <div style={{ maxWidth: '1120px', margin: '24px auto', padding: '0 16px' }}>
              <header style={{ backgroundColor: uiMode === 'standard' ? '#4F46E5' : '#FFFFFF', color: uiMode === 'standard' ? '#FFF' : '#0F172A', padding: '14px 22px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', border: uiMode === 'adapted' ? '1px solid #E2E8F0' : 'none', boxShadow: '0 2px 6px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <span style={{ fontSize: '20px', fontWeight: 800 }}>
                    {uiMode === 'standard' ? '⚡ TaskMaster Pro' : '✓ TaskMaster Focus'}
                  </span>
                  {uiMode === 'standard' ? (
                    <nav style={{ display: 'flex', gap: '14px', fontSize: '13px', opacity: 0.9 }}>
                      <span onClick={logError} style={{ cursor: 'pointer' }}>Dashboard</span>
                      <span onClick={logError} style={{ cursor: 'pointer' }}>Calendar</span>
                      <span onClick={logError} style={{ cursor: 'pointer' }}>Analytics</span>
                      <span onClick={logError} style={{ cursor: 'pointer' }}>Team Space</span>
                    </nav>
                  ) : (
                    <span style={{ fontSize: '12px', backgroundColor: '#EFF6FF', color: '#1D4ED8', padding: '4px 10px', borderRadius: '20px', fontWeight: 600 }}>
                      Calm Workspace
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px' }}>
                  {uiMode === 'standard' && (
                    <button onClick={logError} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: '#FFF', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer' }}>🔔 5</button>
                  )}
                  <span style={{ fontWeight: 600 }}>👤 Workspace</span>
                </div>
              </header>

              {uiMode === 'standard' && !promoDismissed && (
                <div style={{ background: 'linear-gradient(90deg, #EC4899, #8B5CF6)', color: '#FFF', padding: '10px 16px', borderRadius: '10px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                  <span onClick={logError} style={{ cursor: 'pointer' }}>🎉 <b>PRO UPGRADE:</b> Unlock AI Scheduling, Unlimited Tags & Team Sync for 50% off!</span>
                  <button onClick={() => { logClick(); setPromoDismissed(true); }} style={{ background: 'transparent', color: '#FFF', border: '1px solid #FFF', padding: '2px 8px', borderRadius: '4px', cursor: 'pointer' }}>✕</button>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: uiMode === 'standard' ? '220px 1fr 240px' : '220px 1fr', gap: '18px' }}>
                <aside style={{ backgroundColor: '#FFF', padding: '16px', borderRadius: '12px', border: '1px solid #E2E8F0', height: 'fit-content' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: '10px' }}>My Lists</div>
                  {['All Tasks', ...labels].map((l, idx) => (
                    <div key={l} style={{ padding: '8px 10px', borderRadius: '8px', marginBottom: '4px', backgroundColor: idx === 0 ? '#EFF6FF' : 'transparent', color: idx === 0 ? '#1D4ED8' : '#334155', fontWeight: idx === 0 ? 700 : 500, fontSize: '14px', display: 'flex', justifyContent: 'space-between' }}>
                      <span>{idx === 0 ? '📋' : '📁'} {l}</span>
                      <span style={{ fontSize: '12px', color: '#94A3B8' }}>
                        {idx === 0 ? todos.length : todos.filter((t) => t.label === l).length}
                      </span>
                    </div>
                  ))}
                  <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid #F1F5F9', fontSize: '12px', color: '#64748B' }}>
                    <div style={{ fontWeight: 700, marginBottom: '6px' }}>Today's Summary</div>
                    <div>• Pending: {todos.filter((t) => !t.completed).length}</div>
                    <div>• Completed: {todos.filter((t) => t.completed).length}</div>
                  </div>
                </aside>

                <main style={{ backgroundColor: '#FFF', padding: '22px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                  <h2 style={{ margin: '0 0 14px', fontSize: '18px' }}>All Tasks</h2>

                  <div style={{ padding: '16px', backgroundColor: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0', marginBottom: '20px' }}>
                    <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between' }}>
                      <span>+ Add New Task</span>
                      {uiMode === 'adapted' && <span style={{ color: '#2563EB', fontSize: '12px' }}>Step {adhdTodoStep} of 2</span>}
                    </div>

                    {uiMode === 'adapted' && adhdTodoStep === 1 ? (
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <input
                          type="text"
                          placeholder="Enter task name (e.g., Submit report)"
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                          style={{ flex: 1, minWidth: '200px', padding: '10px', borderRadius: '8px', border: '2px solid #2563EB' }}
                        />
                        <button onClick={() => { logClick(); if (newTitle.trim()) setAdhdTodoStep(2); else logError(); }} style={{ padding: '10px 18px', backgroundColor: '#2563EB', color: '#FFF', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>
                          Next: Time & Alarm →
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                        {uiMode === 'standard' && (
                          <input
                            type="text"
                            placeholder="Task name..."
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            style={{ flex: 1, minWidth: '170px', padding: '8px', borderRadius: '6px', border: '1px solid #CBD5E1' }}
                          />
                        )}
                        <select value={newDate} onChange={(e) => setNewDate(e.target.value)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #CBD5E1' }}>
                          {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d) => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                        <label style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          🕒
                          <input type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} style={{ padding: '6px', borderRadius: '6px', border: '1px solid #CBD5E1' }} />
                        </label>
                        <select value={newLabel} onChange={(e) => setNewLabel(e.target.value)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #CBD5E1' }}>
                          {labels.map((l) => <option key={l} value={l}>{l}</option>)}
                        </select>
                        <label style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                          <input type="checkbox" checked={newAlarm} onChange={(e) => setNewAlarm(e.target.checked)} />
                          🔔 Alarm
                        </label>
                        <button onClick={handleCreateTodo} style={{ padding: '8px 16px', backgroundColor: '#16A34A', color: '#FFF', border: 'none', borderRadius: '6px', fontWeight: 700, cursor: 'pointer' }}>
                          Save Task
                        </button>
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {todos.map((t) => (
                      <div key={t.id} style={{ padding: '14px', border: '1px solid #E2E8F0', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap', backgroundColor: t.completed ? '#F8FAFC' : '#FFF' }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '15px', textDecoration: t.completed ? 'line-through' : 'none', color: t.completed ? '#94A3B8' : '#0F172A' }}>
                            <input type="checkbox" checked={t.completed} onChange={() => toggleTodoDone(t.id)} style={{ marginRight: '10px', transform: 'scale(1.15)', cursor: 'pointer' }} />
                            {t.title}
                          </div>
                          <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px', marginLeft: '24px' }}>
                            <span style={{ backgroundColor: '#F1F5F9', padding: '2px 7px', borderRadius: '4px', fontWeight: 600 }}>{t.label}</span>
                             • 📅 {t.dueDate} • 🕒 <b>{t.time}</b> • {t.alarm ? '🔔 Alarm ON' : '🔕 Alarm OFF'}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => {
                              logClick();
                              setEditingTodoId(t.id);
                              setEditTime(t.time);
                              setEditLabel(t.label);
                            }}
                            style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', backgroundColor: '#FFF', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}
                          >
                            Edit Time / Label
                          </button>
                          <button
                            onClick={() => handleDeleteTodo(t.id)}
                            style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', backgroundColor: '#FEE2E2', color: '#991B1B', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}
                          >
                            Delete
                          </button>
                        </div>

                        {editingTodoId === t.id && (
                          <div style={{ width: '100%', marginTop: '10px', paddingTop: '12px', borderTop: '1px dashed #CBD5E1', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                            <label style={{ fontSize: '13px', fontWeight: 600 }}>
                              Clock Time: <input type="time" value={editTime} onChange={(e) => setEditTime(e.target.value)} style={{ padding: '4px 6px', borderRadius: '4px', border: '1px solid #CBD5E1' }} />
                            </label>
                            <label style={{ fontSize: '13px', fontWeight: 600 }}>
                              Label:{' '}
                              <select value={editLabel} onChange={(e) => setEditLabel(e.target.value)} style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #CBD5E1' }}>
                                {labels.map((l) => <option key={l} value={l}>{l}</option>)}
                              </select>
                            </label>
                            <button onClick={() => handleSaveTodoEdit(t.id)} style={{ padding: '6px 14px', backgroundColor: '#2563EB', color: '#FFF', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>
                              Save Changes
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </main>

                {uiMode === 'standard' && (
                  <aside style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ backgroundColor: '#FFF', padding: '14px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                      <div style={{ fontWeight: 700, fontSize: '13px', marginBottom: '6px' }}>🔥 Weekly Streak</div>
                      <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '10px' }}>You're ahead of 82% of users this week!</div>
                      <button onClick={logError} style={{ width: '100%', padding: '7px', borderRadius: '6px', border: '1px solid #CBD5E1', backgroundColor: '#F8FAFC', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>View Leaderboard</button>
                    </div>
                    <div style={{ backgroundColor: '#FFF', padding: '14px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                      <div style={{ fontWeight: 700, fontSize: '13px', marginBottom: '6px' }}>💬 Team Activity</div>
                      <div style={{ fontSize: '12px', color: '#64748B', lineHeight: 1.6 }}>
                        • Maya finished "Q4 Deck"<br />
                        • Ali commented on "Sprint"<br />
                        • New template pack available
                      </div>
                    </div>
                  </aside>
                )}
              </div>
            </div>
          )}

          {/* APP 2: SHOPPING SITE */}
          {currentStep.ui === 'shopping' && (
            <div style={{ maxWidth: '1160px', margin: '24px auto', padding: '0 16px' }}>
              <header style={{ backgroundColor: uiMode === 'standard' ? '#1E293B' : '#FFFFFF', color: uiMode === 'standard' ? '#FFF' : '#0F172A', padding: '14px 24px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', border: uiMode === 'adapted' ? '1px solid #E2E8F0' : 'none', boxShadow: '0 2px 6px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                  <span style={{ fontSize: '21px', fontWeight: 800, letterSpacing: '-0.5px' }}>🛍️ FocusMart</span>
                  <nav style={{ display: 'flex', gap: '16px', fontSize: '13px', opacity: 0.85 }}>
                    <span onClick={uiMode === 'standard' ? logError : undefined} style={{ cursor: 'pointer', fontWeight: 600 }}>Footwear</span>
                    <span onClick={uiMode === 'standard' ? logError : undefined} style={{ cursor: 'pointer' }}>Apparel</span>
                    <span onClick={uiMode === 'standard' ? logError : undefined} style={{ cursor: 'pointer' }}>Accessories</span>
                    {uiMode === 'standard' && <span onClick={logError} style={{ cursor: 'pointer', color: '#FDE047', fontWeight: 700 }}>🔥 Flash Deals</span>}
                  </nav>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '13px' }}>
                  <span>Orders</span>
                  <span style={{ backgroundColor: '#2563EB', color: '#FFF', padding: '6px 12px', borderRadius: '20px', fontWeight: 700 }}>
                    🛒 Cart ({cart.length > 0 ? qty : 0})
                  </span>
                </div>
              </header>

              {uiMode === 'standard' && !promoDismissed && (
                <div style={{ background: 'linear-gradient(90deg, #F97316, #EF4444)', color: '#FFF', padding: '10px 18px', borderRadius: '10px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                  <span onClick={logError} style={{ cursor: 'pointer' }}>⚡ <b>LIMITED TIME OFFER:</b> Free Express Shipping on orders over $99 + Spin the Wheel for Bonus Coupons!</span>
                  <button onClick={() => { logClick(); setPromoDismissed(true); }} style={{ background: 'transparent', color: '#FFF', border: '1px solid #FFF', padding: '2px 8px', borderRadius: '4px', cursor: 'pointer' }}>✕</button>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr 320px', gap: '18px', alignItems: 'start' }}>
                <aside style={{ backgroundColor: '#FFF', padding: '18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '12px' }}>Filter Products</div>

                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Search Keyword</label>
                  <input
                    type="text"
                    placeholder="e.g., running shoes"
                    value={searchQuery}
                    onChange={(e) => { logClick(); setSearchQuery(e.target.value); }}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #CBD5E1', marginBottom: '16px', boxSizing: 'border-box' }}
                  />

                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                    Max Price: <span style={{ color: '#2563EB' }}>${maxPrice}</span>
                  </label>
                  <input
                    type="range"
                    min="20"
                    max="120"
                    value={maxPrice}
                    onChange={(e) => { logClick(); setMaxPrice(Number(e.target.value)); }}
                    style={{ width: '100%', marginBottom: '16px' }}
                  />

                  <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '12px', fontSize: '12px', color: '#64748B' }}>
                    <div style={{ fontWeight: 700, color: '#334155', marginBottom: '6px' }}>Popular Sizes</div>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                      {['8', '9', '10', '11'].map((s) => (
                        <span key={s} style={{ padding: '4px 9px', border: '1px solid #CBD5E1', borderRadius: '4px', backgroundColor: s === '9' ? '#EFF6FF' : '#FFF' }}>{s}</span>
                      ))}
                    </div>
                    <div style={{ fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Delivery</div>
                    <div>✓ Free 2-Day Shipping</div>
                    <div>✓ 30-Day Free Returns</div>
                  </div>
                </aside>

                <main style={{ backgroundColor: '#FFF', padding: '18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <h2 style={{ margin: 0, fontSize: '18px' }}>Catalog ({filteredProducts.length} items)</h2>
                    <span style={{ fontSize: '12px', color: '#64748B' }}>Sorted by: Featured</span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '14px' }}>
                    {filteredProducts.map((prod) => (
                      <div key={prod.id} style={{ border: '1px solid #E2E8F0', borderRadius: '10px', padding: '14px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backgroundColor: '#FAFAFA' }}>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <span style={{ fontSize: '28px' }}>{prod.icon}</span>
                            {uiMode === 'standard' && (
                              <span style={{ fontSize: '11px', fontWeight: 700, backgroundColor: '#FEF3C7', color: '#B45309', padding: '3px 7px', borderRadius: '4px' }}>{prod.badge}</span>
                            )}
                          </div>
                          <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>{prod.brand}</div>
                          <div style={{ fontWeight: 700, fontSize: '15px', margin: '2px 0 4px' }}>{prod.name}</div>
                          <div style={{ fontSize: '12px', color: '#475569', marginBottom: '6px' }}>Size {prod.size} • Color: {prod.color}</div>
                          <div style={{ fontSize: '12px', color: '#D97706', marginBottom: '8px' }}>⭐ {prod.rating}</div>
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '10px' }}>
                            <span style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A' }}>${prod.price}</span>
                            {uiMode === 'standard' && (
                              <span style={{ fontSize: '12px', color: '#94A3B8', textDecoration: 'line-through' }}>${prod.oldPrice}</span>
                            )}
                          </div>
                          <button
                            onClick={() => { logClick(); setCart([prod]); }}
                            style={{ width: '100%', padding: '9px', backgroundColor: '#2563EB', color: '#FFF', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}
                          >
                            Add to Cart
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </main>

                <aside style={{ backgroundColor: '#FFF', padding: '18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                  <h3 style={{ margin: '0 0 12px', fontSize: '16px', borderBottom: '1px solid #F1F5F9', paddingBottom: '8px' }}>🛒 Order Summary</h3>

                  {cart.length === 0 ? (
                    <div style={{ fontSize: '13px', color: '#64748B', padding: '16px 0', textAlign: 'center' }}>
                      Your cart is empty. Add an item from the catalog to proceed.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div style={{ padding: '10px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                        <div style={{ fontWeight: 700, fontSize: '14px' }}>{cart[0].name}</div>
                        <div style={{ fontSize: '12px', color: '#64748B' }}>Size {cart[0].size} • ${cart[0].price} each</div>
                        <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <label style={{ fontSize: '12px', fontWeight: 600 }}>Quantity:</label>
                          <input
                            type="number"
                            min="1"
                            value={qty}
                            onChange={(e) => { logClick(); setQty(Math.max(1, Number(e.target.value))); }}
                            style={{ width: '60px', padding: '4px 6px', borderRadius: '4px', border: '1px solid #CBD5E1' }}
                          />
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '6px' }}>
                        <input
                          type="text"
                          placeholder="Promo code (FOCUS10)"
                          value={promoCode}
                          onChange={(e) => setPromoCode(e.target.value)}
                          style={{ flex: 1, padding: '7px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px' }}
                        />
                        <button
                          onClick={() => {
                            logClick();
                            if (promoCode.trim().toUpperCase() === 'FOCUS10') setDiscountApplied(true);
                            else logError();
                          }}
                          style={{ padding: '7px 12px', backgroundColor: '#334155', color: '#FFF', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '12px' }}
                        >
                          Apply
                        </button>
                      </div>

                      <div style={{ fontSize: '13px', borderTop: '1px solid #F1F5F9', paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal:</span><span>${subtotal.toFixed(2)}</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#16A34A' }}><span>Discount:</span><span>-${discountAmount.toFixed(2)}</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Shipping:</span><span>Free</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '15px', marginTop: '4px', paddingTop: '6px', borderTop: '1px solid #E2E8F0' }}>
                          <span>Total:</span><span>${finalTotal}</span>
                        </div>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Delivery Address</label>
                        <input
                          type="text"
                          placeholder="123 Main St, Apt 4B"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #CBD5E1', boxSizing: 'border-box', fontSize: '13px' }}
                        />
                      </div>

                      <button
                        onClick={() => {
                          logClick();
                          if (address.trim()) setOrderPlaced(true);
                          else logError();
                        }}
                        style={{ width: '100%', padding: '10px', backgroundColor: '#16A34A', color: '#FFF', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}
                      >
                        Place Order (${finalTotal})
                      </button>

                      {orderPlaced && (
                        <div style={{ padding: '10px', backgroundColor: '#DCFCE7', color: '#166534', borderRadius: '8px', fontSize: '13px', fontWeight: 700, textAlign: 'center' }}>
                          ✓ Order Confirmed!
                        </div>
                      )}
                    </div>
                  )}
                </aside>
              </div>
            </div>
          )}

          {/* APP 3: APPOINTMENT BOOKING */}
          {currentStep.ui === 'booking' && (
            <div style={{ maxWidth: '1040px', margin: '24px auto', padding: '0 16px' }}>
              <header style={{ backgroundColor: uiMode === 'standard' ? '#0F766E' : '#FFFFFF', color: uiMode === 'standard' ? '#FFF' : '#0F172A', padding: '14px 24px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', border: uiMode === 'adapted' ? '1px solid #E2E8F0' : 'none', boxShadow: '0 2px 6px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <span style={{ fontSize: '20px', fontWeight: 800 }}>🏥 MediBook Health Portal</span>
                  <nav style={{ display: 'flex', gap: '16px', fontSize: '13px', opacity: 0.9 }}>
                    <span style={{ fontWeight: 700 }}>Book Visit</span>
                    <span onClick={uiMode === 'standard' ? logError : undefined} style={{ cursor: 'pointer' }}>Doctors</span>
                    <span onClick={uiMode === 'standard' ? logError : undefined} style={{ cursor: 'pointer' }}>Insurance</span>
                    <span onClick={uiMode === 'standard' ? logError : undefined} style={{ cursor: 'pointer' }}>Help Center</span>
                  </nav>
                </div>
                <span style={{ fontSize: '13px', fontWeight: 600 }}>📞 24/7 Nurse Line</span>
              </header>

              {uiMode === 'standard' && !promoDismissed && (
                <div style={{ backgroundColor: '#FEF3C7', border: '1px solid #F59E0B', color: '#92400E', padding: '10px 16px', borderRadius: '10px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span onClick={logError} style={{ cursor: 'pointer' }}>📢 <b>Seasonal Flu Shots Available!</b> Walk-ins welcome Monday–Friday. Download our mobile app for lab results.</span>
                  <button onClick={() => { logClick(); setPromoDismissed(true); }} style={{ border: 'none', background: 'none', cursor: 'pointer', fontWeight: 700 }}>✕</button>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '18px', alignItems: 'start' }}>
                <main style={{ backgroundColor: '#FFF', padding: '24px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                  {uiMode === 'adapted' && (
                    <div style={{ marginBottom: '20px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 700, color: '#2563EB', marginBottom: '6px' }}>
                        <span>1. Clinic & Time</span>
                        <span>2. Patient Info</span>
                        <span>3. Review & Confirm</span>
                      </div>
                      <div style={{ width: '100%', height: '8px', backgroundColor: '#E2E8F0', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${(bookingStep / 3) * 100}%`, height: '100%', backgroundColor: '#2563EB', transition: 'width 0.2s' }} />
                      </div>
                    </div>
                  )}

                  <h2 style={{ margin: '0 0 16px', fontSize: '18px' }}>Schedule an Appointment</h2>

                  {(uiMode === 'standard' || bookingStep === 1) && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '18px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '5px' }}>Select Clinic Location</label>
                        <select value={clinic} onChange={(e) => { logClick(); setClinic(e.target.value); }} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1' }}>
                          <option value="Focus Clinic">Focus Clinic — Downtown</option>
                          <option value="City Health">City Health — Westside</option>
                        </select>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '5px' }}>Appointment Date</label>
                          <input type="date" value={bookingDate} onChange={(e) => { logClick(); setBookingDate(e.target.value); }} style={{ width: '100%', padding: '9px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '5px' }}>Preferred Time</label>
                          <input type="time" value={bookingTime} onChange={(e) => { logClick(); setBookingTime(e.target.value); }} style={{ width: '100%', padding: '9px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                        </div>
                      </div>
                    </div>
                  )}

                  {(uiMode === 'standard' || bookingStep === 2) && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '18px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '5px' }}>Patient Full Name</label>
                        <input type="text" placeholder="e.g., Alex" value={patientName} onChange={(e) => setPatientName(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '5px' }}>Contact Phone (Pre-filled)</label>
                        <input type="text" value={patientPhone} onChange={(e) => setPatientPhone(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
                      </div>
                    </div>
                  )}

                  {(uiMode === 'standard' || bookingStep === 3) && (
                    <div style={{ padding: '16px', backgroundColor: '#F8FAFC', borderRadius: '10px', border: '1px solid #CBD5E1', marginBottom: '18px', fontSize: '14px', lineHeight: 1.7 }}>
                      <div style={{ fontWeight: 700, marginBottom: '6px' }}>Appointment Review</div>
                      <div>🏥 <b>Clinic:</b> {clinic}</div>
                      <div>📅 <b>Date & Time:</b> {bookingDate} at {bookingTime}</div>
                      <div>👤 <b>Patient:</b> {patientName || '(Not entered yet)'}</div>
                      {bookingConfirmed && (
                        <div style={{ marginTop: '10px', padding: '10px', backgroundColor: '#DCFCE7', color: '#166534', borderRadius: '8px', fontWeight: 700 }}>
                          ✓ Appointment Confirmed! Reference #MB-8492
                        </div>
                      )}
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
                    {uiMode === 'adapted' && bookingStep > 1 ? (
                      <button onClick={() => { logClick(); setBookingStep((s) => s - 1); }} style={{ padding: '10px 18px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFF', cursor: 'pointer', fontWeight: 600 }}>
                        ← Back
                      </button>
                    ) : <div />}

                    {uiMode === 'adapted' && bookingStep < 3 ? (
                      <button onClick={() => { logClick(); setBookingStep((s) => s + 1); }} style={{ padding: '10px 22px', backgroundColor: '#2563EB', color: '#FFF', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>
                        Continue →
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          logClick();
                          if (patientName.trim()) setBookingConfirmed(true);
                          else logError();
                        }}
                        style={{ padding: '10px 22px', backgroundColor: '#16A34A', color: '#FFF', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}
                      >
                        Confirm Appointment
                      </button>
                    )}
                  </div>
                </main>

                <aside style={{ backgroundColor: '#FFF', padding: '18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F766E', textTransform: 'uppercase', marginBottom: '6px' }}>Selected Clinic Info</div>
                  <h3 style={{ margin: '0 0 8px', fontSize: '17px' }}>{clinic}</h3>
                  <div style={{ fontSize: '13px', color: '#475569', lineHeight: 1.7 }}>
                    <div>👨‍⚕️ <b>{selectedClinicInfo.doctor}</b></div>
                    <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '8px' }}>{selectedClinicInfo.specialty}</div>
                    <div>📍 {selectedClinicInfo.address}</div>
                    <div>🕒 {selectedClinicInfo.hours}</div>
                    <div>📞 {selectedClinicInfo.phone}</div>
                  </div>
                  <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid #F1F5F9', fontSize: '12px', color: '#64748B' }}>
                    <b>Accepted Insurance:</b> BlueCross, Aetna, UnitedHealth, Self-Pay
                  </div>
                </aside>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= SCREEN 3: POST-TASK RATING ================= */}
      {screen === 'postTask' && (
        <div style={{ maxWidth: '520px', margin: '56px auto', backgroundColor: '#FFF', padding: '28px', borderRadius: '14px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#2563EB', marginBottom: '4px' }}>
            {currentStep.modeLabel} • Trial {stepIndex + 1} of {STUDY_STEPS.length}
          </div>
          <h2 style={{ margin: '0 0 6px' }}>{currentStep.title}</h2>
          <p style={{ margin: '0 0 18px', fontSize: '13px', color: '#64748B' }}>
            Status: <b>{gaveUp ? 'Gave Up' : 'Completed'}</b>
          </p>

          <form onSubmit={handleNextAfterRating} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>
                How hard did you find this task? (0 = Very Easy, 10 = Very Hard): <b>{difficulty}</b>
              </label>
              <input type="range" min="0" max="10" value={difficulty} onChange={(e) => setDifficulty(e.target.value)} style={{ width: '100%' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748B' }}>
                <span>0 (Very Easy)</span>
                <span>5</span>
                <span>10 (Very Hard)</span>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>Comments (Optional)</label>
              <textarea
                rows="3"
                placeholder="What felt easy, confusing, or distracting?"
                value={taskComment}
                onChange={(e) => setTaskComment(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
              />
            </div>

            <button type="submit" style={{ padding: '12px', backgroundColor: '#2563EB', color: '#FFF', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>
              {stepIndex + 1 < STUDY_STEPS.length ? 'Next Task →' : 'Continue to Final Questions →'}
            </button>
          </form>
        </div>
      )}

      {/* ================= SCREEN 4: PLAIN-LANGUAGE FINAL QUESTIONS ================= */}
      {screen === 'endSurvey' && (
        <div style={{ maxWidth: '620px', margin: '40px auto', backgroundColor: '#FFF', padding: '32px', borderRadius: '14px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
          <h2 style={{ margin: '0 0 6px' }}>Final Questions About Your Experience</h2>
          <p style={{ margin: '0 0 22px', fontSize: '14px', color: '#64748B' }}>
            Please compare the two versions you just used (Standard vs. ADHD-Optimized).
          </p>

          <form onSubmit={saveFinalSession} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
                1. Which interface did you prefer overall?
              </label>
              <select value={preferredUi} onChange={(e) => setPreferredUi(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFF' }}>
                <option value="Standard">Standard Interface</option>
                <option value="ADHD-Optimized">ADHD-Optimized Interface</option>
                <option value="No preference">No preference</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
                2. Which interface did you find easier to use?
              </label>
              <select value={easierUi} onChange={(e) => setEasierUi(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFF' }}>
                <option value="Standard">Standard Interface</option>
                <option value="ADHD-Optimized">ADHD-Optimized Interface</option>
                <option value="About the same">About the same</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
                3. Which interface felt less distracting?
              </label>
              <select value={lessDistractingUi} onChange={(e) => setLessDistractingUi(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFF' }}>
                <option value="Standard">Standard Interface</option>
                <option value="ADHD-Optimized">ADHD-Optimized Interface</option>
                <option value="About the same">About the same</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
                4. Was it difficult to navigate both interfaces?
              </label>
              <select value={difficultBothNav} onChange={(e) => setDifficultBothNav(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFF' }}>
                <option value="No">No, at least one was easy to navigate</option>
                <option value="Somewhat">Somewhat difficult on both</option>
                <option value="Yes">Yes, both were difficult to navigate</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
                5. How difficult was the <b>Standard</b> interface to navigate? (0 = Very Easy, 10 = Very Difficult): <b>{standardNavDifficulty}</b>
              </label>
              <input type="range" min="0" max="10" value={standardNavDifficulty} onChange={(e) => setStandardNavDifficulty(e.target.value)} style={{ width: '100%' }} />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
                6. How difficult was the <b>ADHD-Optimized</b> interface to navigate? (0 = Very Easy, 10 = Very Difficult): <b>{adhdNavDifficulty}</b>
              </label>
              <input type="range" min="0" max="10" value={adhdNavDifficulty} onChange={(e) => setAdhdNavDifficulty(e.target.value)} style={{ width: '100%' }} />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
                7. How mentally tiring or overwhelming did the tasks feel overall? (0 = Not tiring at all, 10 = Very exhausting): <b>{mentalEffort}</b>
              </label>
              <input type="range" min="0" max="10" value={mentalEffort} onChange={(e) => setMentalEffort(e.target.value)} style={{ width: '100%' }} />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
                8. How smooth, clear, and straightforward was the overall experience? (0 = Very clunky, 10 = Very smooth): <b>{overallEase}</b>
              </label>
              <input type="range" min="0" max="10" value={overallEase} onChange={(e) => setOverallEase(e.target.value)} style={{ width: '100%' }} />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
                9. Any final thoughts or suggestions? (Optional)
              </label>
              <textarea
                rows="3"
                placeholder="Share anything else about what helped or bothered you..."
                value={finalComments}
                onChange={(e) => setFinalComments(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box' }}
              />
            </div>

            <button type="submit" disabled={submitting} style={{ padding: '12px', backgroundColor: '#16A34A', color: '#FFF', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '15px', cursor: 'pointer', opacity: submitting ? 0.7 : 1 }}>
              {submitting ? 'Submitting...' : 'Submit & Finish Study'}
            </button>
          </form>
        </div>
      )}

      {/* ================= SCREEN 5: COMPLETION ================= */}
      {screen === 'completion' && (
        <div style={{ maxWidth: '480px', margin: '72px auto', backgroundColor: '#FFF', padding: '32px', borderRadius: '14px', textAlign: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
          <h2 style={{ color: '#16A34A', marginTop: 0 }}>Thank You, {participantName}!</h2>
          <p style={{ color: '#475569', lineHeight: 1.5 }}>
            Your responses have been recorded. You may now close this window.
          </p>
          <button
            onClick={() => {
              setParticipantName('');
              setAge('');
              setConsent(false);
              setFinalComments('');
              setScreen('screening');
            }}
            style={{ marginTop: '10px', padding: '10px 20px', backgroundColor: '#2563EB', color: '#FFF', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}
          >
            Start New Session
          </button>
        </div>
      )}
    </div>
  );
}
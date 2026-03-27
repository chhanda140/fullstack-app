import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

// ── Helpers ──────────────────────────────────────────────────────────────────
const STATUS_COLORS = {
  New:    { bg: '#e8f4ff', text: '#1565c0' },
  Active: { bg: '#e8f9ef', text: '#1b5e20' },
  Won:    { bg: '#f3eeff', text: '#4a148c' },
  Lost:   { bg: '#fff3e0', text: '#e65100' },
};
const ROLE_COLORS = {
  Admin:   { bg: '#fce4ec', text: '#880e4f' },
  Manager: { bg: '#e3f2fd', text: '#0d47a1' },
  Agent:   { bg: '#e8f5e9', text: '#1b5e20' },
};

// ── Sub-components ───────────────────────────────────────────────────────────
function Badge({ label, map }) {
  const c = map[label] || { bg: '#f0f0f0', text: '#555' };
  return (
    <span style={{ background: c.bg, color: c.text, padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '500' }}>
      {label}
    </span>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={ms.overlay} onClick={onClose}>
      <div style={ms.modal} onClick={e => e.stopPropagation()}>
        <div style={ms.header}>
          <h3 style={ms.title}>{title}</h3>
          <button style={ms.close} onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function LoadingRow({ cols }) {
  return (
    <tr>
      <td colSpan={cols} style={{ textAlign: 'center', padding: '32px', color: '#aaa', fontSize: '14px' }}>
        Loading…
      </td>
    </tr>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [activeTab, setActiveTab] = useState('leads');
  const [leads,  setLeads]  = useState([]);
  const [tasks,  setTasks]  = useState([]);
  const [users,  setUsers]  = useState([]);
  const [loading, setLoading] = useState({ leads: true, tasks: true, users: true });

  const [modal, setModal] = useState(null); // { type: 'addLead' | 'addTask' | 'addUser' | 'editLead' | 'editTask' }
  const [form,  setForm]  = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // ── Fetch data ──────────────────────────────────────────────────────────────
  const fetchLeads = useCallback(async () => {
    try {
      const { data } = await api.get('/dashboard/leads');
      setLeads(data);
    } finally {
      setLoading(p => ({ ...p, leads: false }));
    }
  }, []);

  const fetchTasks = useCallback(async () => {
    try {
      const { data } = await api.get('/dashboard/tasks');
      setTasks(data);
    } finally {
      setLoading(p => ({ ...p, tasks: false }));
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const { data } = await api.get('/dashboard/users');
      setUsers(data);
    } finally {
      setLoading(p => ({ ...p, users: false }));
    }
  }, []);

  useEffect(() => { fetchLeads(); fetchTasks(); fetchUsers(); }, [fetchLeads, fetchTasks, fetchUsers]);

  // ── Logout ──────────────────────────────────────────────────────────────────
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  // ── Modal helpers ───────────────────────────────────────────────────────────
  const openModal = (type, existing = {}) => {
    setForm(existing);
    setError('');
    setModal(type);
  };
  const closeModal = () => { setModal(null); setForm({}); setError(''); };
  const handleFormChange = (field) => (e) =>
    setForm(p => ({ ...p, [field]: e.target.value }));

  // ── CRUD: Leads ─────────────────────────────────────────────────────────────
  const saveLead = async () => {
    if (!form.company) return setError('Company name is required.');
    setSaving(true);
    try {
      if (form.id) {
        const { data } = await api.put(`/dashboard/leads/${form.id}`, form);
        setLeads(p => p.map(l => l.id === data.id ? data : l));
      } else {
        const { data } = await api.post('/dashboard/leads', { ...form, status: form.status || 'New' });
        setLeads(p => [...p, data]);
      }
      closeModal();
    } catch {
      setError('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const deleteLead = async (id) => {
    if (!window.confirm('Delete this lead?')) return;
    await api.delete(`/dashboard/leads/${id}`);
    setLeads(p => p.filter(l => l.id !== id));
  };

  // ── CRUD: Tasks ─────────────────────────────────────────────────────────────
  const saveTask = async () => {
    if (!form.title) return setError('Task title is required.');
    setSaving(true);
    try {
      if (form.id) {
        const { data } = await api.put(`/dashboard/tasks/${form.id}`, form);
        setTasks(p => p.map(t => t.id === data.id ? data : t));
      } else {
        const { data } = await api.post('/dashboard/tasks', form);
        setTasks(p => [...p, data]);
      }
      closeModal();
    } catch {
      setError('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const toggleTask = async (task) => {
    const { data } = await api.put(`/dashboard/tasks/${task.id}`, { ...task, done: !task.done });
    setTasks(p => p.map(t => t.id === data.id ? data : t));
  };

  const deleteTask = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    await api.delete(`/dashboard/tasks/${id}`);
    setTasks(p => p.filter(t => t.id !== id));
  };

  // ── CRUD: Users ─────────────────────────────────────────────────────────────
  const saveUser = async () => {
    if (!form.name || !form.email) return setError('Name and email are required.');
    setSaving(true);
    try {
      const { data } = await api.post('/dashboard/users', { ...form, role: form.role || 'Agent' });
      setUsers(p => [...p, data]);
      closeModal();
    } catch {
      setError('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Remove this user?')) return;
    await api.delete(`/dashboard/users/${id}`);
    setUsers(p => p.filter(u => u.id !== id));
  };

  // ── Stats ───────────────────────────────────────────────────────────────────
  const stats = [
    { label: 'Total Leads',    value: leads.length,                         color: '#6c47ff', sub: `${leads.filter(l => l.status === 'Won').length} won` },
    { label: 'Pending Tasks',  value: tasks.filter(t => !t.done).length,    color: '#e65100', sub: `${tasks.filter(t => t.done).length} completed` },
    { label: 'Team Members',   value: users.length,                         color: '#1565c0', sub: `${users.filter(u => u.role === 'Admin').length} admin` },
    { label: 'Active Deals',   value: leads.filter(l => l.status === 'Active').length, color: '#1b5e20', sub: 'in progress' },
  ];

  const tabs = ['leads', 'tasks', 'users'];

  return (
    <div style={s.page}>
      {/* ── Navbar ── */}
      <nav style={s.nav}>
        <div style={s.navBrand}>
          <div style={s.navLogo}>FS</div>
          <span style={s.navName}>FullStack App</span>
        </div>
        <div style={s.navRight}>
          <span style={s.navUser}>👤 {user.name}</span>
          <button style={s.logoutBtn} onClick={logout}>Logout</button>
        </div>
      </nav>

      <main style={s.main}>
        {/* ── Stats ── */}
        <div style={s.statsGrid}>
          {stats.map(st => (
            <div key={st.label} style={s.statCard}>
              <div style={{ ...s.statNum, color: st.color }}>{st.value}</div>
              <div style={s.statLabel}>{st.label}</div>
              <div style={s.statSub}>{st.sub}</div>
            </div>
          ))}
        </div>

        {/* ── Tabs ── */}
        <div style={s.tabBar}>
          {tabs.map(t => (
            <button
              key={t}
              style={{ ...s.tab, ...(activeTab === t ? s.tabActive : {}) }}
              onClick={() => setActiveTab(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* ── Leads tab ── */}
        {activeTab === 'leads' && (
          <Section title="Leads" onAdd={() => openModal('addLead')} btnLabel="+ Add Lead">
            <table style={s.table}>
              <thead><tr>
                <Th>Company</Th><Th>Contact</Th><Th>Status</Th><Th>Value</Th><Th>Actions</Th>
              </tr></thead>
              <tbody>
                {loading.leads
                  ? <LoadingRow cols={5} />
                  : leads.map(l => (
                    <tr key={l.id} style={s.tr}>
                      <Td><strong>{l.company}</strong></Td>
                      <Td>{l.contact}</Td>
                      <Td><Badge label={l.status} map={STATUS_COLORS} /></Td>
                      <Td>{l.value}</Td>
                      <Td>
                        <ActionBtn onClick={() => openModal('editLead', l)}>Edit</ActionBtn>
                        <ActionBtn danger onClick={() => deleteLead(l.id)}>Delete</ActionBtn>
                      </Td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </Section>
        )}

        {/* ── Tasks tab ── */}
        {activeTab === 'tasks' && (
          <Section title="Tasks" onAdd={() => openModal('addTask')} btnLabel="+ Add Task">
            <table style={s.table}>
              <thead><tr>
                <Th>Task</Th><Th>Due</Th><Th>Status</Th><Th>Actions</Th>
              </tr></thead>
              <tbody>
                {loading.tasks
                  ? <LoadingRow cols={4} />
                  : tasks.map(t => (
                    <tr key={t.id} style={s.tr}>
                      <Td>
                        <span style={{ textDecoration: t.done ? 'line-through' : 'none', color: t.done ? '#aaa' : '#111' }}>
                          {t.title}
                        </span>
                      </Td>
                      <Td>{t.due}</Td>
                      <Td>
                        <button style={{ ...s.toggleBtn, background: t.done ? '#e8f9ef' : '#fff8e1', color: t.done ? '#1b5e20' : '#e65100' }}
                          onClick={() => toggleTask(t)}>
                          {t.done ? '✓ Done' : '○ Pending'}
                        </button>
                      </Td>
                      <Td>
                        <ActionBtn onClick={() => openModal('editTask', t)}>Edit</ActionBtn>
                        <ActionBtn danger onClick={() => deleteTask(t.id)}>Delete</ActionBtn>
                      </Td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </Section>
        )}

        {/* ── Users tab ── */}
        {activeTab === 'users' && (
          <Section title="Team Members" onAdd={() => openModal('addUser')} btnLabel="+ Add User">
            <table style={s.table}>
              <thead><tr>
                <Th>Name</Th><Th>Role</Th><Th>Email</Th><Th>Actions</Th>
              </tr></thead>
              <tbody>
                {loading.users
                  ? <LoadingRow cols={4} />
                  : users.map(u => (
                    <tr key={u.id} style={s.tr}>
                      <Td><strong>{u.name}</strong></Td>
                      <Td><Badge label={u.role} map={ROLE_COLORS} /></Td>
                      <Td style={{ color: '#555' }}>{u.email}</Td>
                      <Td><ActionBtn danger onClick={() => deleteUser(u.id)}>Remove</ActionBtn></Td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </Section>
        )}
      </main>

      {/* ── Modals ── */}
      {(modal === 'addLead' || modal === 'editLead') && (
        <Modal title={modal === 'editLead' ? 'Edit Lead' : 'Add Lead'} onClose={closeModal}>
          {error && <p style={ms.error}>{error}</p>}
          <FormField label="Company Name" value={form.company || ''} onChange={handleFormChange('company')} placeholder="Acme Corp" />
          <FormField label="Contact Person" value={form.contact || ''} onChange={handleFormChange('contact')} placeholder="John Doe" />
          <FormField label="Deal Value" value={form.value || ''} onChange={handleFormChange('value')} placeholder="₹1,00,000" />
          <div style={ms.field}>
            <label style={ms.label}>Status</label>
            <select style={ms.input} value={form.status || 'New'} onChange={handleFormChange('status')}>
              {['New', 'Active', 'Won', 'Lost'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <ModalActions onCancel={closeModal} onSave={saveLead} saving={saving} />
        </Modal>
      )}

      {(modal === 'addTask' || modal === 'editTask') && (
        <Modal title={modal === 'editTask' ? 'Edit Task' : 'Add Task'} onClose={closeModal}>
          {error && <p style={ms.error}>{error}</p>}
          <FormField label="Task Title" value={form.title || ''} onChange={handleFormChange('title')} placeholder="Follow up with client" />
          <FormField label="Due Date" value={form.due || ''} onChange={handleFormChange('due')} placeholder="Today / Tomorrow / Friday" />
          <ModalActions onCancel={closeModal} onSave={saveTask} saving={saving} />
        </Modal>
      )}

      {modal === 'addUser' && (
        <Modal title="Add Team Member" onClose={closeModal}>
          {error && <p style={ms.error}>{error}</p>}
          <FormField label="Full Name" value={form.name || ''} onChange={handleFormChange('name')} placeholder="Jane Smith" />
          <FormField label="Email" value={form.email || ''} onChange={handleFormChange('email')} placeholder="jane@company.com" type="email" />
          <div style={ms.field}>
            <label style={ms.label}>Role</label>
            <select style={ms.input} value={form.role || 'Agent'} onChange={handleFormChange('role')}>
              {['Admin', 'Manager', 'Agent'].map(r => <option key={r}>{r}</option>)}
            </select>
          </div>
          <ModalActions onCancel={closeModal} onSave={saveUser} saving={saving} />
        </Modal>
      )}
    </div>
  );
}

// ── Small helpers ─────────────────────────────────────────────────────────────
const Section = ({ title, onAdd, btnLabel, children }) => (
  <div style={s.section}>
    <div style={s.sectionHeader}>
      <h3 style={s.sectionTitle}>{title}</h3>
      <button style={s.addBtn} onClick={onAdd}>{btnLabel}</button>
    </div>
    <div style={{ overflowX: 'auto' }}>{children}</div>
  </div>
);

const Th = ({ children }) => <th style={s.th}>{children}</th>;
const Td = ({ children, style }) => <td style={{ ...s.td, ...style }}>{children}</td>;
const ActionBtn = ({ children, onClick, danger }) => (
  <button onClick={onClick} style={{ ...s.actionBtn, ...(danger ? s.actionBtnDanger : {}) }}>
    {children}
  </button>
);

const FormField = ({ label, value, onChange, placeholder, type = 'text' }) => (
  <div style={ms.field}>
    <label style={ms.label}>{label}</label>
    <input style={ms.input} type={type} value={value} onChange={onChange} placeholder={placeholder} />
  </div>
);

const ModalActions = ({ onCancel, onSave, saving }) => (
  <div style={ms.actions}>
    <button style={ms.cancelBtn} onClick={onCancel}>Cancel</button>
    <button style={{ ...ms.saveBtn, opacity: saving ? 0.7 : 1 }} onClick={onSave} disabled={saving}>
      {saving ? 'Saving…' : 'Save'}
    </button>
  </div>
);

// ── Styles ────────────────────────────────────────────────────────────────────
const s = {
  page:         { minHeight: '100vh', background: '#f0f2f5', fontFamily: 'inherit' },
  nav:          { background: '#fff', height: '60px', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 1px 6px rgba(0,0,0,0.07)', position: 'sticky', top: 0, zIndex: 100 },
  navBrand:     { display: 'flex', alignItems: 'center', gap: '10px' },
  navLogo:      { width: '34px', height: '34px', background: '#6c47ff', borderRadius: '8px', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: '700' },
  navName:      { fontWeight: '700', fontSize: '17px', color: '#111' },
  navRight:     { display: 'flex', alignItems: 'center', gap: '16px' },
  navUser:      { fontSize: '14px', color: '#555', fontWeight: '500' },
  logoutBtn:    { padding: '7px 16px', border: '1.5px solid #e0e0e0', borderRadius: '8px', background: 'transparent', fontSize: '13px', color: '#555', fontWeight: '500' },
  main:         { maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' },
  statsGrid:    { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '28px' },
  statCard:     { background: '#fff', borderRadius: '14px', padding: '22px 24px', boxShadow: '0 1px 6px rgba(0,0,0,0.06)' },
  statNum:      { fontSize: '34px', fontWeight: '700', lineHeight: 1 },
  statLabel:    { fontSize: '13px', color: '#555', marginTop: '6px', fontWeight: '500' },
  statSub:      { fontSize: '12px', color: '#aaa', marginTop: '3px' },
  tabBar:       { display: 'flex', gap: '4px', marginBottom: '20px', background: '#fff', padding: '6px', borderRadius: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', width: 'fit-content' },
  tab:          { padding: '8px 22px', border: 'none', borderRadius: '8px', background: 'transparent', fontSize: '14px', color: '#777', fontWeight: '500', transition: 'all 0.15s' },
  tabActive:    { background: '#6c47ff', color: '#fff' },
  section:      { background: '#fff', borderRadius: '14px', padding: '24px', boxShadow: '0 1px 6px rgba(0,0,0,0.06)' },
  sectionHeader:{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' },
  sectionTitle: { fontSize: '17px', fontWeight: '600', color: '#111' },
  addBtn:       { padding: '8px 18px', background: '#6c47ff', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '600' },
  table:        { width: '100%', borderCollapse: 'collapse' },
  th:           { textAlign: 'left', padding: '10px 14px', fontSize: '12px', color: '#999', textTransform: 'uppercase', letterSpacing: '0.04em', borderBottom: '1.5px solid #f0f0f0', fontWeight: '500' },
  td:           { padding: '13px 14px', fontSize: '14px', borderBottom: '1px solid #f7f7f7', color: '#222', verticalAlign: 'middle' },
  tr:           { transition: 'background 0.1s' },
  actionBtn:    { padding: '4px 12px', border: '1px solid #e0e0e0', borderRadius: '6px', background: '#fafafa', fontSize: '12px', color: '#444', marginRight: '6px', fontWeight: '500' },
  actionBtnDanger: { color: '#c53030', borderColor: '#ffd0d0', background: '#fff8f8' },
  toggleBtn:    { padding: '4px 12px', border: 'none', borderRadius: '20px', fontSize: '12px', fontWeight: '500', cursor: 'pointer' },
};

const ms = {
  overlay:   { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' },
  modal:     { background: '#fff', borderRadius: '16px', padding: '28px', width: '100%', maxWidth: '460px', boxShadow: '0 8px 40px rgba(0,0,0,0.18)' },
  header:    { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  title:     { fontSize: '18px', fontWeight: '700', color: '#111' },
  close:     { background: 'none', border: 'none', fontSize: '18px', color: '#aaa', cursor: 'pointer', lineHeight: 1 },
  field:     { marginBottom: '16px' },
  label:     { display: 'block', fontSize: '13px', fontWeight: '500', color: '#444', marginBottom: '6px' },
  input:     { width: '100%', padding: '10px 13px', border: '1.5px solid #e0e0e0', borderRadius: '8px', fontSize: '14px', background: '#fafafa', outline: 'none' },
  actions:   { display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '24px' },
  cancelBtn: { padding: '9px 20px', border: '1.5px solid #e0e0e0', borderRadius: '8px', background: '#fff', fontSize: '14px', color: '#555', fontWeight: '500' },
  saveBtn:   { padding: '9px 24px', background: '#6c47ff', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600' },
  error:     { background: '#fff0f0', color: '#c53030', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px', border: '1px solid #ffd0d0' },
};

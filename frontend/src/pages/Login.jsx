import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm]       = useState({ email: '', password: '' });
  const [errors, setErrors]   = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.email)
      e.email = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(form.email))
      e.email = 'Enter a valid email address.';
    if (!form.password)
      e.password = 'Password cannot be empty.';
    return e;
  };

  const handleChange = (field) => (e) => {
    setForm({ ...form, [field]: e.target.value });
    if (errors[field]) setErrors({ ...errors, [field]: '' });
    setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setLoading(true);
    setApiError('');
    try {
      const { data } = await api.post('/auth/login', form);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/dashboard');
    } catch (err) {
      setApiError(err.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.left}>
        <div style={s.brand}>
          <div style={s.logo}>FS</div>
          <h1 style={s.brandName}>FullStack App</h1>
          <p style={s.brandSub}>Manage your leads, tasks, and team — all in one place.</p>
        </div>
        <div style={s.features}>
          {['Real-time dashboard', 'Secure JWT auth', 'Full CRUD operations'].map(f => (
            <div key={f} style={s.feature}>
              <span style={s.featureDot} /> {f}
            </div>
          ))}
        </div>
      </div>

      <div style={s.right}>
        <div style={s.card}>
          <h2 style={s.title}>Welcome back</h2>
          <p style={s.subtitle}>Sign in to your account to continue</p>

          {apiError && (
            <div style={s.apiError}>
              <span style={s.errorIcon}>!</span> {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div style={s.field}>
              <label style={s.label}>Email address</label>
              <input
                style={{ ...s.input, ...(errors.email ? s.inputError : {}) }}
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange('email')}
                autoComplete="email"
              />
              {errors.email && <span style={s.fieldError}>{errors.email}</span>}
            </div>

            <div style={s.field}>
              <label style={s.label}>Password</label>
              <input
                style={{ ...s.input, ...(errors.password ? s.inputError : {}) }}
                type="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange('password')}
                autoComplete="current-password"
              />
              {errors.password && <span style={s.fieldError}>{errors.password}</span>}
            </div>

            <button
              type="submit"
              style={{ ...s.btn, opacity: loading ? 0.75 : 1 }}
              disabled={loading}
            >
              {loading ? (
                <span style={s.spinner}>Signing in…</span>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <p style={s.hint}>
            Test credentials: <strong>test@example.com</strong> / <strong>password123</strong>
          </p>
        </div>
      </div>
    </div>
  );
}

const s = {
  page:       { display: 'flex', minHeight: '100vh' },
  left:       { flex: 1, background: 'linear-gradient(135deg, #6c47ff 0%, #4f35cc 100%)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px 56px', color: '#fff' },
  brand:      { marginBottom: '48px' },
  logo:       { width: '56px', height: '56px', background: 'rgba(255,255,255,0.2)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: '700', marginBottom: '20px' },
  brandName:  { fontSize: '28px', fontWeight: '700', marginBottom: '10px' },
  brandSub:   { fontSize: '16px', color: 'rgba(255,255,255,0.75)', lineHeight: 1.5 },
  features:   { display: 'flex', flexDirection: 'column', gap: '14px' },
  feature:    { display: 'flex', alignItems: 'center', gap: '10px', fontSize: '15px', color: 'rgba(255,255,255,0.85)' },
  featureDot: { width: '8px', height: '8px', borderRadius: '50%', background: 'rgba(255,255,255,0.6)', flexShrink: 0 },
  right:      { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', background: '#f0f2f5' },
  card:       { background: '#fff', borderRadius: '16px', padding: '44px 40px', width: '100%', maxWidth: '420px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' },
  title:      { fontSize: '26px', fontWeight: '700', color: '#111', marginBottom: '6px' },
  subtitle:   { fontSize: '14px', color: '#888', marginBottom: '28px' },
  field:      { marginBottom: '18px' },
  label:      { display: 'block', fontSize: '13px', fontWeight: '500', color: '#444', marginBottom: '6px' },
  input:      { width: '100%', padding: '11px 14px', border: '1.5px solid #e0e0e0', borderRadius: '10px', fontSize: '15px', outline: 'none', transition: 'border-color 0.2s', background: '#fafafa' },
  inputError: { borderColor: '#e53e3e', background: '#fff8f8' },
  fieldError: { display: 'block', fontSize: '12px', color: '#e53e3e', marginTop: '5px' },
  apiError:   { display: 'flex', alignItems: 'center', gap: '10px', background: '#fff0f0', border: '1px solid #ffd0d0', color: '#c53030', borderRadius: '10px', padding: '11px 14px', fontSize: '13px', marginBottom: '20px' },
  errorIcon:  { width: '20px', height: '20px', borderRadius: '50%', background: '#e53e3e', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700', flexShrink: 0 },
  btn:        { width: '100%', padding: '13px', background: '#6c47ff', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: '600', transition: 'opacity 0.2s', marginTop: '6px' },
  spinner:    { display: 'inline-block' },
  hint:       { marginTop: '20px', fontSize: '12px', color: '#aaa', textAlign: 'center' },
};

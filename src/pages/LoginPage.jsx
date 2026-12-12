import { useState } from 'react';
import { Lock, Phone } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export function LoginPage({ onLogin }) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!phoneNumber.trim() || !password) {
      setError('Please enter phone number and password.');
      return;
    }

    if (isSupabaseConfigured) {
      setLoading(true);
      const { data, error: queryError } = await supabase
        .from('Users')
        .select('phone_number, password')
        .eq('phone_number', phoneNumber.trim())
        .maybeSingle();
      setLoading(false);

      if (queryError) {
        setError(`Login error: ${queryError.message}`);
        return;
      }

      if (!data || data.password !== password) {
        setError('Invalid phone number or password.');
        return;
      }
    }

    onLogin({ phone_number: phoneNumber.trim() });
  };

  return (
    <div className="login-shell">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>ennedsol.on</h1>
        <p className="login-subtitle">Sign in to manage masters</p>

        <div className="form-group">
          <label htmlFor="phone_number">Phone Number</label>
          <div className="input-with-icon">
            <Phone size={16} />
            <input
              id="phone_number"
              type="text"
              required
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="Enter phone number"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <div className="input-with-icon">
            <Lock size={16} />
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </div>
        </div>

        {error && <p className="error-text">{error}</p>}

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
    </div>
  );
}

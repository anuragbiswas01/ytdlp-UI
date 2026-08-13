import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Button } from '../components/common/Button.jsx';
import { Input } from '../components/common/Input.jsx';
import { Card } from '../components/common/Card.jsx';
import { Video, User, Lock, UserPlus } from 'lucide-react';

export function Register() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      await register(username, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-[var(--bg-main)] font-normal">
      <Card className="w-full max-w-md">
        <div className="text-center mb-6 font-normal">
          <div className="w-13 h-13 mx-auto mb-3 bg-[var(--brand-secondary)] rounded-full flex items-center justify-center text-[var(--brand-primary)]">
            <Video size={28} />
          </div>
          <h2 className="text-2xl font-normal text-[var(--text-primary)]">Create Account</h2>
          <p className="text-xs text-[var(--text-secondary)] mt-1 font-normal">Register to manage video downloads</p>
        </div>

        {error && (
          <div className="bg-[var(--status-danger-bg)] text-[var(--status-danger)] p-3 rounded-lg text-xs font-normal mb-4 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 font-normal">
          <Input
            label="Username"
            icon={User}
            placeholder="Choose a username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <Input
            label="Password"
            type="password"
            icon={Lock}
            placeholder="Create password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Input
            label="Confirm Password"
            type="password"
            icon={Lock}
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <Button type="submit" variant="primary" fullWidth disabled={loading} icon={UserPlus}>
            {loading ? 'Creating Account...' : 'Register'}
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-[var(--border-color)] flex justify-center gap-2 text-xs text-[var(--text-secondary)] font-normal">
          <span>Already have an account?</span>
          <Link to="/login" className="text-[var(--brand-primary)] font-normal hover:underline">
            Sign In
          </Link>
        </div>
      </Card>
    </div>
  );
}

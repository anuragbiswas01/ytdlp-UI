import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Button } from '../components/common/Button.jsx';
import { Input } from '../components/common/Input.jsx';
import { Card } from '../components/common/Card.jsx';
import { Video, User, Lock, ArrowRight } from 'lucide-react';

export function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Login failed');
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
          <h2 className="text-2xl font-normal text-[var(--text-primary)]">Welcome Back</h2>
          <p className="text-xs text-[var(--text-secondary)] mt-1 font-normal">Sign in to your YT-DLP downloader account</p>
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
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <Input
            label="Password"
            type="password"
            icon={Lock}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button type="submit" variant="primary" fullWidth disabled={loading} icon={ArrowRight}>
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-[var(--border-color)] flex justify-center gap-2 text-xs text-[var(--text-secondary)] font-normal">
          <span>Don't have an account?</span>
          <Link to="/register" className="text-[var(--brand-primary)] font-normal hover:underline">
            Create Account
          </Link>
        </div>
      </Card>
    </div>
  );
}

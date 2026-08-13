import express from 'express';
import bcrypt from 'bcryptjs';
import { runQuery, getQuery } from '../database.js';
import { generateToken, authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Register new user
router.post('/register', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  if (username.trim().length < 3) {
    return res.status(400).json({ error: 'Username must be at least 3 characters' });
  }

  if (password.length < 4) {
    return res.status(400).json({ error: 'Password must be at least 4 characters' });
  }

  try {
    const existingUser = await getQuery('SELECT id FROM users WHERE username = ?', [username.trim()]);
    if (existingUser) {
      return res.status(400).json({ error: 'Username already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // First user becomes admin automatically
    const userCountRow = await getQuery('SELECT COUNT(*) as count FROM users');
    const role = (userCountRow && userCountRow.count === 0) ? 'admin' : 'user';

    const result = await runQuery(
      'INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)',
      [username.trim(), passwordHash, role]
    );

    const userId = result.lastInsertRowid;

    // Create default user settings
    await runQuery(
      'INSERT INTO user_settings (user_id, encrypt_filename, mask_extension, default_quality) VALUES (?, 0, 0, ?)',
      [userId, 'best']
    );

    const user = { id: userId, username: username.trim(), role };
    const token = generateToken(user);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// Login user
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  try {
    const user = await getQuery('SELECT * FROM users WHERE username = ?', [username.trim()]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const userData = { id: user.id, username: user.username, role: user.role };
    const token = generateToken(userData);

    res.json({
      message: 'Login successful',
      token,
      user: userData
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// Get current logged-in user profile
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await getQuery('SELECT id, username, role, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const settings = await getQuery('SELECT encrypt_filename, mask_extension, default_quality FROM user_settings WHERE user_id = ?', [req.user.id]);

    res.json({
      user,
      settings: settings || { encrypt_filename: 0, mask_extension: 0, default_quality: 'best' }
    });
  } catch (err) {
    res.status(500).json({ error: 'Error fetching profile' });
  }
});

// Update user settings
router.put('/settings', authenticateToken, async (req, res) => {
  const { encrypt_filename, mask_extension, default_quality } = req.body;

  try {
    const existing = await getQuery('SELECT id FROM user_settings WHERE user_id = ?', [req.user.id]);

    if (existing) {
      await runQuery(`
        UPDATE user_settings 
        SET encrypt_filename = ?, mask_extension = ?, default_quality = ?, updated_at = CURRENT_TIMESTAMP
        WHERE user_id = ?
      `, [encrypt_filename ? 1 : 0, mask_extension ? 1 : 0, default_quality || 'best', req.user.id]);
    } else {
      await runQuery(`
        INSERT INTO user_settings (user_id, encrypt_filename, mask_extension, default_quality)
        VALUES (?, ?, ?, ?)
      `, [req.user.id, encrypt_filename ? 1 : 0, mask_extension ? 1 : 0, default_quality || 'best']);
    }

    res.json({ message: 'Settings updated successfully' });
  } catch (err) {
    console.error('Settings update error:', err);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

export default router;

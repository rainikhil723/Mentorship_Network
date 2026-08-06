import React, { useState } from 'react';
import API from '../services/api';
import { useNavigate, Link } from 'react-router-dom';

function Register() {
  // Required fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Student');
  
  // Extra fields
  const [college, setCollege] = useState('');
  const [company, setCompany] = useState('');
  const [experience, setExperience] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post('/auth/register', { 
        name, 
        email, 
        password, 
        role,
        college,
        company,
        experience,
        location
      });
      
      alert('Registration Successful! Please login.');
      navigate('/login');
    } catch (error) {
      alert(error.response?.data?.message || 'Registration failed!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: '480px' }}>
        <div className="auth-logo">
          <div className="flex justify-center mb-6">
            <img src="/logo.png" alt="App Logo" className="h-20 object-contain" />
          </div>
          <p className="auth-subtitle">Create your account and start your mentorship journey</p>
        </div>

        <form onSubmit={handleRegister} className="auth-form">
          {/* --- REQUIRED FIELDS --- */}
          <p className="form-section-title">Basic Info</p>

          <div className="form-group">
            <label>Full Name</label>
            <input 
              type="text" 
              placeholder="John Doe" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              required 
              className="input"
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input 
              type="email" 
              placeholder="you@example.com" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              className="input"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              className="input"
            />
          </div>
          
          <div className="form-group">
            <label>I am a</label>
            <select 
              value={role} 
              onChange={(e) => setRole(e.target.value)} 
              className="select"
            >
              <option value="Student">Student</option>
              <option value="Alumni">Alumni / Mentor</option> 
            </select>
          </div>

          {/* --- EXTRA FIELDS --- */}
          <p className="form-section-title">Professional Info (Optional)</p>

          <div className="form-group">
            <label>College / University</label>
            <input 
              type="text" 
              placeholder="e.g. DTU, IIT Delhi" 
              value={college} 
              onChange={(e) => setCollege(e.target.value)} 
              className="input"
            />
          </div>
          
          <div className="form-group">
            <label>Company</label>
            <input 
              type="text" 
              placeholder="e.g. Microsoft, Google" 
              value={company} 
              onChange={(e) => setCompany(e.target.value)} 
              className="input"
            />
          </div>

          <div className="form-group">
            <label>Experience</label>
            <input 
              type="text" 
              placeholder="e.g. 4 years" 
              value={experience} 
              onChange={(e) => setExperience(e.target.value)} 
              className="input"
            />
          </div>

          <div className="form-group">
            <label>Location</label>
            <input 
              type="text" 
              placeholder="e.g. New Delhi, India" 
              value={location} 
              onChange={(e) => setLocation(e.target.value)} 
              className="input"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account →'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}

export default Register;
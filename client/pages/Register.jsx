import React, { useState } from 'react';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';

function Register() {
  // Required fields (Zaruri)
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Student');
  
  // Extra fields (Optional in DB, but form mein ab available hain)
  const [college, setCollege] = useState('');
  const [company, setCompany] = useState('');
  const [experience, setExperience] = useState('');
  const [location, setLocation] = useState('');

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      // Ab hum saara data backend ko bhej rahe hain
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
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '400px', margin: 'auto' }}>
      <h2>Create an Account</h2>
      <form onSubmit={handleRegister}>
        
        {/* --- REQUIRED FIELDS --- */}
        <h4>Basic Info (Required)</h4>
        <input type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required style={{ width: '100%', marginBottom: '10px' }}/>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: '100%', marginBottom: '10px' }}/>
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: '100%', marginBottom: '10px' }}/>
        
        <select value={role} onChange={(e) => setRole(e.target.value)} style={{ width: '100%', marginBottom: '20px', padding: '5px' }}>
          <option value="Student">Student</option>
          <option value="Alumni">Alumni</option> 
        </select>

        {/* --- EXTRA FIELDS --- */}
        <h4>Professional Info (Optional)</h4>
        <input type="text" placeholder="College Name (e.g. DTU)" value={college} onChange={(e) => setCollege(e.target.value)} style={{ width: '100%', marginBottom: '10px' }}/>
        
        {/* Agar role Alumni hai, tabhi Company aur Experience zyada sense banate hain, par hum sabko option de rahe hain */}
        <input type="text" placeholder="Company (e.g. Microsoft)" value={company} onChange={(e) => setCompany(e.target.value)} style={{ width: '100%', marginBottom: '10px' }}/>
        <input type="text" placeholder="Experience (e.g. 4 years)" value={experience} onChange={(e) => setExperience(e.target.value)} style={{ width: '100%', marginBottom: '10px' }}/>
        <input type="text" placeholder="Location (e.g. New Delhi, India)" value={location} onChange={(e) => setLocation(e.target.value)} style={{ width: '100%', marginBottom: '20px' }}/>

        <button type="submit" style={{ width: '100%', padding: '10px' }}>Register</button>
      </form>
    </div>
  );
}

export default Register;
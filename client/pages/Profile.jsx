import React, { useState, useEffect } from 'react';
import { getUserProfile, updateUserProfile, getAIAdvice } from '../services/api';

const Profile = () => {
    const [formData, setFormData] = useState({
        name: '',
        bio: '',
        profileImage: '',
        skills: ''
    });
    const [loading, setLoading] = useState(true);
    const [aiLoading, setAiLoading] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await getUserProfile();
                const user = res.data.data;
                setFormData({
                    name: user.name || '',
                    bio: user.bio || '',
                    profileImage: user.profileImage || '',
                    skills: user.skills ? user.skills.join(', ') : ''
                });
                setLoading(false);
            } catch (error) {
                console.error(error);
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Form Submit Handler
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Convert skills string back to array before saving
            const updatedData = {
                ...formData,
                skills: formData.skills.split(',').map(skill => skill.trim())
            };
            await updateUserProfile(updatedData);
            setMessage('Profile Updated Successfully!');
        } catch (error) {
            setMessage('Error updating profile');
        }
    };

    // AI Bio Generator
    const generateBioWithAI = async () => {
        if (!formData.skills) {
            alert("Please enter some skills first so AI can write a good bio!");
            return;
        }
        setAiLoading(true);
        try {
            const prompt = `Write a professional 3-sentence LinkedIn-style bio for a mentorship platform. My skills are: ${formData.skills}. Do not use quotes or introductory text, just give me the bio.`;
            const res = await getAIAdvice(prompt);
            setFormData(prev => ({ ...prev, bio: res.data.advice }));
        } catch (error) {
            alert("AI generation failed. Try again.");
        } finally {
            setAiLoading(false);
        }
    };

    if (loading) return <div>Loading Profile...</div>;

    return (
        <div style={{ maxWidth: '600px', margin: '40px auto', fontFamily: 'sans-serif' }}>
            <h2>My Profile</h2>
            {message && <p style={{ color: 'green' }}>{message}</p>}
            
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                <img 
                    src={formData.profileImage || 'https://via.placeholder.com/150'} 
                    alt="Profile" 
                    style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover' }}
                />
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div>
                    <label>Name:</label>
                    <input type="text" name="name" value={formData.name} onChange={handleChange} style={{ width: '100%', padding: '8px' }} required />
                </div>
                
                <div>
                    <label>Profile Image URL:</label>
                    <input type="text" name="profileImage" value={formData.profileImage} onChange={handleChange} placeholder="Paste image link here" style={{ width: '100%', padding: '8px' }} />
                </div>

                <div>
                    <label>Skills (comma separated):</label>
                    <input type="text" name="skills" value={formData.skills} onChange={handleChange} placeholder="e.g. React, Node.js, Python" style={{ width: '100%', padding: '8px' }} />
                </div>

                <div>
                    <label>Bio:</label>
                    <textarea name="bio" value={formData.bio} onChange={handleChange} rows="4" style={{ width: '100%', padding: '8px' }}></textarea>
                    
                    {/* AI MAGIC BUTTON */}
                    <button type="button" onClick={generateBioWithAI} disabled={aiLoading} style={{ background: '#7e22ce', color: 'white', border: 'none', padding: '8px 15px', cursor: 'pointer', marginTop: '10px', borderRadius: '5px' }}>
                        {aiLoading ? 'AI is thinking...' : '✨ Generate Professional Bio with AI'}
                    </button>
                </div>

                <button type="submit" style={{ background: '#10b981', color: 'white', border: 'none', padding: '10px', fontSize: '16px', cursor: 'pointer', borderRadius: '5px' }}>
                    Save Profile
                </button>
            </form>
        </div>
    );
};

export default Profile;
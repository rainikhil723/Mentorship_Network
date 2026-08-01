import React, { useState, useEffect, useContext } from 'react';
import { getUserProfile, updateUserProfile, getAIAdvice } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { UserAvatarSafe, isValidImage } from '../components/DashboardLayout';

const Profile = () => {
    const { userData: contextUser, setUserData: setContextUser } = useContext(AuthContext);
    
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
                    name: user?.name || '',
                    bio: user?.bio || '',
                    profileImage: user?.profileImage || user?.profilePicture || '',
                    skills: user?.skills ? user.skills.join(', ') : ''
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
            
            // Update context so topbar/sidebar reflect changes
            if (setContextUser && contextUser) {
                setContextUser(prev => ({
                    ...prev,
                    name: updatedData.name,
                    bio: updatedData.bio,
                    skills: updatedData.skills,
                    profileImage: updatedData.profileImage
                }));
            }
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

    if (loading) {
        return (
            <div className="profile-page">
                <div className="profile-header-card" style={{ opacity: 0.5 }}>
                    <div className="skeleton" style={{ width: '110px', height: '110px', borderRadius: '50%', margin: '0 auto 14px' }} />
                    <div className="skeleton" style={{ width: '200px', height: '20px', margin: '0 auto 8px' }} />
                    <div className="skeleton" style={{ width: '100px', height: '14px', margin: '0 auto' }} />
                </div>
            </div>
        );
    }

    // Build display user for the avatar component
    const displayUser = {
        name: formData.name,
        profilePicture: formData.profileImage,
        profileImage: formData.profileImage,
        role: contextUser?.role
    };

    // Parse skills for pill display
    const parsedSkills = formData.skills
        ? formData.skills.split(',').map(s => s.trim()).filter(Boolean)
        : [];

    return (
        <div className="profile-page">
            {/* ===== PROFILE HEADER CARD ===== */}
            <div className="profile-header-card animate-fade-in-up">
                {displayUser.profilePicture && isValidImage(displayUser.profilePicture) && (
                    <div className="blur-bg" style={{ backgroundImage: `url(${displayUser.profilePicture})` }} />
                )}
                <div className="blur-overlay" />
                <UserAvatarSafe user={displayUser} size="2xl" />
                <h2>{formData.name || 'Your Name'}</h2>
                <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.9rem', maxWidth: '500px', margin: '0 auto' }}>
                    {formData.bio || 'Add a bio to tell others about yourself'}
                </p>
                <span className="role-badge">{contextUser?.role || 'Member'}</span>
                
                {parsedSkills.length > 0 && (
                    <div className="profile-skills-display" style={{ justifyContent: 'center', marginTop: '14px' }}>
                        {parsedSkills.slice(0, 6).map((skill, i) => (
                            <span key={i} className="pill" style={{ background: 'rgba(255,255,255,0.15)', color: '#fff' }}>{skill}</span>
                        ))}
                    </div>
                )}
            </div>

            {/* ===== EDIT FORM ===== */}
            <div className="profile-form-card animate-fade-in-up delay-1">
                {message && (
                    <div style={{ 
                        padding: '12px 18px', 
                        background: message.includes('Error') ? 'var(--color-danger-light)' : 'var(--color-success-light)', 
                        color: message.includes('Error') ? 'var(--color-danger)' : 'var(--color-success)', 
                        borderRadius: 'var(--radius-md)', 
                        marginBottom: '20px',
                        fontSize: '0.875rem',
                        fontWeight: '500'
                    }}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="profile-form">
                    <div className="form-group">
                        <label>Full Name</label>
                        <input 
                            type="text" 
                            name="name" 
                            value={formData.name} 
                            onChange={handleChange} 
                            className="input" 
                            required 
                        />
                    </div>
                    
                    <div className="form-group">
                        <label>Profile Image URL</label>
                        <input 
                            type="text" 
                            name="profileImage" 
                            value={formData.profileImage} 
                            onChange={handleChange} 
                            placeholder="Paste image link here" 
                            className="input" 
                        />
                        {formData.profileImage && (
                            <div style={{ marginTop: '8px', padding: '12px', background: 'rgba(0,0,0,0.02)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--color-border)' }}>
                                <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Image Preview:</p>
                                <img 
                                    src={formData.profileImage} 
                                    alt="Preview" 
                                    style={{ maxWidth: '100px', maxHeight: '100px', borderRadius: '50%', objectFit: 'cover' }}
                                    onError={(e) => {
                                        e.target.style.display = 'none';
                                        e.target.nextSibling.style.display = 'block';
                                    }}
                                />
                                <div style={{ display: 'none', color: 'var(--color-danger)', fontSize: '0.8rem', fontWeight: '500' }}>
                                    ⚠️ Invalid image link. Make sure you are pasting a direct image link (e.g. ends in .jpg or .png) and not a webpage link.
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="form-group">
                        <label>Skills (comma separated)</label>
                        <input 
                            type="text" 
                            name="skills" 
                            value={formData.skills} 
                            onChange={handleChange} 
                            placeholder="e.g. React, Node.js, Python" 
                            className="input" 
                        />
                    </div>

                    <div className="form-group">
                        <label>Bio</label>
                        <textarea 
                            name="bio" 
                            value={formData.bio} 
                            onChange={handleChange} 
                            rows="4" 
                            className="textarea"
                            placeholder="Tell mentors/students about yourself..."
                        />
                        
                        {/* AI MAGIC BUTTON */}
                        <button 
                            type="button" 
                            onClick={generateBioWithAI} 
                            disabled={aiLoading} 
                            className="btn btn-accent btn-sm"
                            style={{ marginTop: '10px', alignSelf: 'flex-start' }}
                        >
                            {aiLoading ? '✨ AI is thinking...' : '✨ Generate Professional Bio with AI'}
                        </button>
                    </div>

                    <button type="submit" className="btn btn-success btn-block btn-lg">
                        💾 Save Profile
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Profile;
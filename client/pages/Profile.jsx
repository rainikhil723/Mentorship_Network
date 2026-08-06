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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* ===== LEFT COLUMN: PROFILE CARD OVERVIEW ===== */}
            <div className="lg:col-span-5 relative z-10">
                <div className="glass-card rounded-3xl p-8 flex flex-col items-center text-center relative overflow-hidden h-full">
                    <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
                    
                    <div className="relative w-36 h-36 mb-6 z-10">
                        <UserAvatarSafe user={displayUser} size="2xl" />
                    </div>

                    <h2 className="font-headline-lg text-2xl font-bold text-on-surface mb-2 relative z-10">
                        {formData.name || 'Your Name'}
                    </h2>
                    
                    <span className="inline-block px-5 py-1.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-md text-sm font-semibold mb-6 relative z-10 border border-primary-fixed-dim">
                        {contextUser?.role || 'Member'}
                    </span>

                    <p className="font-body-md text-sm text-on-surface-variant leading-relaxed mb-8 relative z-10">
                        {formData.bio || 'Add a bio to tell others about yourself'}
                    </p>

                    {parsedSkills.length > 0 && (
                        <div className="flex flex-wrap justify-center gap-2 relative z-10">
                            {parsedSkills.map((skill, i) => (
                                <span
                                    key={i}
                                    className="px-4 py-2 rounded-full bg-white/60 border border-white/80 text-on-surface font-label-md text-xs font-medium shadow-xs backdrop-blur-sm"
                                >
                                    {skill}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* ===== RIGHT COLUMN: EDIT FORM ===== */}
            <div className="lg:col-span-7 relative z-10">
                <div className="glass-card rounded-3xl p-8 h-full">
                    <h3 className="font-headline-md text-xl font-semibold text-on-surface mb-6 border-b border-outline-variant/30 pb-4">
                        Edit Profile
                    </h3>

                    {message && (
                        <div className={`p-4 rounded-xl font-label-md text-sm mb-6 ${
                            message.includes('Error')
                                ? 'bg-error-container/30 border border-error/30 text-error'
                                : 'bg-primary-container/30 border border-primary/30 text-primary'
                        }`}>
                            {message}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Full Name */}
                        <div>
                            <label className="block font-label-md text-sm text-on-surface-variant mb-2 font-medium">Full Name</label>
                            <input 
                                type="text" 
                                name="name" 
                                value={formData.name} 
                                onChange={handleChange} 
                                className="w-full bg-white/40 border border-white/60 rounded-xl px-4 py-3 text-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all shadow-xs" 
                                required 
                            />
                        </div>
                        
                        {/* Profile Image URL */}
                        <div>
                            <label className="block font-label-md text-sm text-on-surface-variant mb-2 font-medium">Profile Image URL</label>
                            <input 
                                type="text" 
                                name="profileImage" 
                                value={formData.profileImage} 
                                onChange={handleChange} 
                                placeholder="Paste image link here" 
                                className="w-full bg-white/40 border border-white/60 rounded-xl px-4 py-3 text-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all shadow-xs" 
                            />
                            {formData.profileImage && (
                                <div className="mt-3 p-3 bg-white/30 rounded-xl border border-white/50 space-y-2">
                                    <p className="text-xs text-on-surface-variant font-medium">Image Preview:</p>
                                    <img 
                                        src={formData.profileImage} 
                                        alt="Preview" 
                                        className="w-16 h-16 rounded-full object-cover border border-white shadow-sm"
                                        onError={(e) => {
                                            e.target.style.display = 'none';
                                            if (e.target.nextSibling) e.target.nextSibling.style.display = 'block';
                                        }}
                                    />
                                    <div className="hidden text-error text-xs font-medium">
                                        <span className="material-symbols-outlined text-sm align-middle mr-1">warning</span> Invalid image link. Direct image URL required.
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Skills */}
                        <div>
                            <label className="block font-label-md text-sm text-on-surface-variant mb-2 font-medium">Skills (comma separated)</label>
                            <input 
                                type="text" 
                                name="skills" 
                                value={formData.skills} 
                                onChange={handleChange} 
                                placeholder="e.g. React, Node.js, Python" 
                                className="w-full bg-white/40 border border-white/60 rounded-xl px-4 py-3 text-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all shadow-xs" 
                            />
                        </div>

                        {/* Bio */}
                        <div>
                            <label className="block font-label-md text-sm text-on-surface-variant mb-2 font-medium">Bio</label>
                            <textarea 
                                name="bio" 
                                value={formData.bio} 
                                onChange={handleChange} 
                                rows={5} 
                                className="w-full bg-white/40 border border-white/60 rounded-xl px-4 py-3 text-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all resize-y shadow-xs"
                                placeholder="Tell mentors/students about yourself..."
                            />
                            
                            {/* AI MAGIC BUTTON */}
                            <div className="mt-3">
                                <button 
                                    type="button" 
                                    onClick={generateBioWithAI} 
                                    disabled={aiLoading} 
                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-primary to-tertiary text-white font-label-md text-xs font-bold hover:opacity-90 transition-all shadow-md cursor-pointer border border-tertiary/30 disabled:opacity-50"
                                >
                                    <span className="material-symbols-outlined text-sm">magic_button</span>
                                    {aiLoading ? 'AI is thinking...' : 'Generate Professional Bio'}
                                </button>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-outline-variant/30 flex justify-end">
                            <button
                                type="submit"
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-primary hover:bg-primary/90 text-white font-label-md text-sm font-semibold transition-all shadow-lg hover:shadow-xl cursor-pointer"
                            >
                                <span className="material-symbols-outlined text-lg">save</span>
                                Save Profile
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Profile;
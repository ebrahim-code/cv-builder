import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useCVStore from '../store/useCVStore';

const degreeCategories = {
  "Engineering & Technology": [
    "BSc in Computer Science",
    "BSc in Software Engineering",
    "BSc in Information Systems",
    "BSc in Information Technology",
    "BSc in Civil Engineering",
    "BSc in Mechanical Engineering",
    "BSc in Electrical & Computer Engineering",
    "BSc in Architecture",
    "BSc in Chemical Engineering",
    "BSc in Biomedical Engineering"
  ],
  "Health & Medical Sciences": [
    "MD (Doctor of Medicine)",
    "BSc in Nursing",
    "BSc in Public Health (HO)",
    "BSc in Pharmacy",
    "BSc in Medical Laboratory Science",
    "BSc in Midwifery",
    "DVM (Doctor of Veterinary Medicine)"
  ],
  "Business & Economics": [
    "BA in Accounting and Finance",
    "BA in Business Management",
    "BA in Economics",
    "BA in Marketing Management",
    "BA in Public Administration"
  ],
  "Social Sciences & Humanities": [
    "LLB (Law)",
    "BA in Sociology",
    "BA in Psychology",
    "BA in Political Science & Int. Relations",
    "BA in English Language & Literature",
    "BA in History and Heritage Management"
  ],
  "Natural & Computational Sciences": [
    "BSc in Biology",
    "BSc in Chemistry",
    "BSc in Physics",
    "BSc in Mathematics",
    "BSc in Statistics",
    "BSc in Geology"
  ],
  "Agriculture & Environmental Sciences": [
    "BSc in Agriculture",
    "BSc in Natural Resource Management",
    "BSc in Plant Science",
    "BSc in Animal Science"
  ]
};

const commonSkills = [
  "Leadership", "Teamwork", "Communication", "Problem Solving", "Time Management", 
  "Project Management", "Data Analysis", "Customer Service", "Public Speaking",
  "React", "Node.js", "Python", "Java", "AutoCAD", "Microsoft Excel", "Accounting",
  "Digital Marketing", "SEO", "Graphic Design", "Nursing", "Research", "Networking"
];

const ethiopianUniversities = [
  "Addis Ababa University (AAU)",
  "Adama Science and Technology University (ASTU)",
  "Addis Ababa Science and Technology University (AASTU)",
  "Bahir Dar University (BDU)",
  "Hawassa University (HU)",
  "Jimma University (JU)",
  "Mekelle University (MU)",
  "Haramaya University (HrU)",
  "Gondar University (GU)",
  "Arba Minch University (AMU)",
  "Dire Dawa University (DDU)",
  "Wollo University (WU)",
  "St. Mary's University",
  "Unity University",
  "Rift Valley University",
  "Other"
];

const CVBuilder = () => {
  const { cvData, updateCVData, saveCVData, fetchCVData, isLoading } = useCVStore();
  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCVData();
  }, []);

  const [isGenerating, setIsGenerating] = useState(false);

  const handleNext = async () => {
    if (step === 3) {
      setIsGenerating(true);
      // Auto-generate experience descriptions if empty
      let newExp = [...(cvData.experience || [])];
      let updated = false;
      const token = localStorage.getItem('token');
      
      for (let i = 0; i < newExp.length; i++) {
        if (newExp[i].role && !newExp[i].description) {
          try {
            const res = await fetch('http://localhost:5000/api/ai/generate-experience', {
              method: 'POST',
              headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
              body: JSON.stringify({ prompt: `${newExp[i].role} at ${newExp[i].company || 'a company'}` })
            });
            const data = await res.json();
            if(res.ok) {
              newExp[i].description = data.result.replace(/\*/g, '•');
              updated = true;
            }
          } catch(e) {}
        }
      }
      if (updated) updateCVData('experience', newExp);

      // Auto-generate About Me if empty
      if (!cvData.personalInfo?.aboutMe) {
        const roles = newExp.map(e => e.role).join(', ') || 'Professional';
        try {
          const res = await fetch('http://localhost:5000/api/ai/generate-about', {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: `A professional summary for a ${roles}` })
          });
          const data = await res.json();
          if(res.ok) {
            updateCVData('personalInfo', { ...cvData.personalInfo, aboutMe: data.result });
          }
        } catch(e) {}
      }
      setIsGenerating(false);
    }

    if (step < 4) {
      setStep(step + 1);
    } else {
      const success = await saveCVData();
      if (success) {
        navigate('/checkout');
      }
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white mb-4">Personal Information</h3>
            
            {/* Photo Upload */}
            <div className="flex items-center gap-4 mb-4">
              <div className="w-20 h-20 rounded-full bg-slate-800 border-2 border-slate-600 overflow-hidden flex items-center justify-center">
                {cvData.personalInfo?.photoUrl ? (
                  <img src={cvData.personalInfo.photoUrl} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl">👤</span>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Profile Photo</label>
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files[0];
                    if(!file) return;
                    const formData = new FormData();
                    formData.append('photo', file);
                    try {
                      const token = localStorage.getItem('token');
                      const res = await fetch('http://localhost:5000/api/upload/photo', {
                        method: 'POST',
                        headers: { Authorization: `Bearer ${token}` },
                        body: formData
                      });
                      const data = await res.json();
                      if(res.ok) {
                        updateCVData('personalInfo', { ...cvData.personalInfo, photoUrl: data.photoUrl });
                      } else alert(data.message);
                    } catch(err) { alert('Upload failed'); }
                  }}
                  className="text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-500/20 file:text-blue-400 hover:file:bg-blue-500/30"
                />
              </div>
            </div>

            <input 
              type="text" placeholder="Full Name" 
              value={cvData.personalInfo?.fullName || ''}
              onChange={(e) => updateCVData('personalInfo', { ...cvData.personalInfo, fullName: e.target.value })}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500"
            />
            <input 
              type="email" placeholder="Email" 
              value={cvData.personalInfo?.email || ''}
              onChange={(e) => updateCVData('personalInfo', { ...cvData.personalInfo, email: e.target.value })}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500"
            />
            <input 
              type="text" placeholder="Phone Number" 
              value={cvData.personalInfo?.phone || ''}
              onChange={(e) => updateCVData('personalInfo', { ...cvData.personalInfo, phone: e.target.value })}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500"
            />
            
            {/* About Me with AI */}
            <div className="relative">
              <label className="block text-sm font-medium text-slate-300 mb-1 mt-4">About Me (Auto-generated based on Experience)</label>
              <textarea 
                rows="4"
                placeholder="Write a short summary about yourself... or leave blank to auto-generate!"
                value={cvData.personalInfo?.aboutMe || ''}
                onChange={(e) => updateCVData('personalInfo', { ...cvData.personalInfo, aboutMe: e.target.value })}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-cyan-500"
              />
            </div>
          </div>
        );
      case 2:
        const educationArray = Array.isArray(cvData.education) ? cvData.education : [];
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-white">Education</h3>
              <button 
                onClick={() => {
                  const newEdu = [...educationArray, { id: Date.now(), degreeSelect: '', degree: '', universitySelect: '', university: '', year: '', cgpa: '' }];
                  updateCVData('education', newEdu);
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors"
              >
                + Add Education
              </button>
            </div>

            {educationArray.length === 0 ? (
              <div className="text-slate-400 text-center p-6 border-2 border-dashed border-slate-700 rounded-xl">
                No education added yet. Click the button above to add a degree.
              </div>
            ) : (
              educationArray.map((edu, index) => (
                <div key={edu.id || index} className="p-4 bg-slate-800/50 border border-slate-700 rounded-xl space-y-4 relative">
                  <button 
                    onClick={() => {
                      const newEdu = cvData.education.filter((_, i) => i !== index);
                      updateCVData('education', newEdu);
                    }}
                    className="absolute top-4 right-4 text-slate-500 hover:text-red-400"
                  >
                    🗑️
                  </button>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">Degree / Field of Study</label>
                      <select
                        value={edu.degreeSelect || ''}
                        onChange={(e) => {
                          const newEdu = [...cvData.education];
                          newEdu[index].degreeSelect = e.target.value;
                          if (e.target.value !== 'Other') newEdu[index].degree = e.target.value;
                          else newEdu[index].degree = '';
                          updateCVData('education', newEdu);
                        }}
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500 mb-2"
                      >
                        <option value="">Select Degree...</option>
                        {Object.entries(degreeCategories).map(([category, degrees]) => (
                          <optgroup key={category} label={category} className="bg-slate-800 text-cyan-400 font-bold">
                            {degrees.map(d => <option key={d} value={d} className="text-white font-normal">{d}</option>)}
                          </optgroup>
                        ))}
                        <option value="Other" className="bg-slate-800 text-white font-bold">Other (Specify)</option>
                      </select>
                      {edu.degreeSelect === 'Other' && (
                        <input 
                          type="text" placeholder="Specify your degree" 
                          value={edu.degree || ''}
                          onChange={(e) => {
                            const newEdu = [...cvData.education];
                            newEdu[index].degree = e.target.value;
                            updateCVData('education', newEdu);
                          }}
                          className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500"
                        />
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">University / Institution</label>
                      <select
                        value={edu.universitySelect || ''}
                        onChange={(e) => {
                          const newEdu = [...cvData.education];
                          newEdu[index].universitySelect = e.target.value;
                          if (e.target.value !== 'Other') newEdu[index].university = e.target.value;
                          else newEdu[index].university = '';
                          updateCVData('education', newEdu);
                        }}
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500 mb-2"
                      >
                        <option value="">Select University...</option>
                        {ethiopianUniversities.map(u => <option key={u} value={u}>{u}</option>)}
                      </select>
                      {edu.universitySelect === 'Other' && (
                        <input 
                          type="text" placeholder="Specify your university" 
                          value={edu.university || ''}
                          onChange={(e) => {
                            const newEdu = [...cvData.education];
                            newEdu[index].university = e.target.value;
                            updateCVData('education', newEdu);
                          }}
                          className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500"
                        />
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">Graduation Year</label>
                      <select
                        value={edu.year || ''}
                        onChange={(e) => {
                          const newEdu = [...cvData.education];
                          newEdu[index].year = e.target.value;
                          updateCVData('education', newEdu);
                        }}
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500"
                      >
                        <option value="">Select Year...</option>
                        {Array.from({ length: 40 }, (_, i) => new Date().getFullYear() - i + 5).map(y => (
                          <option key={y} value={y}>{y}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">CGPA (Optional)</label>
                      <input 
                        type="text" placeholder="e.g. 3.85" 
                        value={edu.cgpa || ''}
                        onChange={(e) => {
                          const newEdu = [...cvData.education];
                          newEdu[index].cgpa = e.target.value;
                          updateCVData('education', newEdu);
                        }}
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        );
      case 3:
        const experienceArray = Array.isArray(cvData.experience) ? cvData.experience : [];
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-white">Work Experience</h3>
              <button 
                onClick={() => {
                  const newExp = [...experienceArray, { id: Date.now(), role: '', company: '', duration: '', description: '' }];
                  updateCVData('experience', newExp);
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors"
              >
                + Add Role
              </button>
            </div>
            
            {experienceArray.length === 0 ? (
              <div className="text-slate-400 text-center p-6 border-2 border-dashed border-slate-700 rounded-xl">
                No experience added yet. Click the button above to add a role.
              </div>
            ) : (
              experienceArray.map((exp, index) => (
                <div key={exp.id || index} className="p-4 bg-slate-800/50 border border-slate-700 rounded-xl space-y-4 relative">
                  <button 
                    onClick={() => {
                      const newExp = cvData.experience.filter((_, i) => i !== index);
                      updateCVData('experience', newExp);
                    }}
                    className="absolute top-4 right-4 text-slate-500 hover:text-red-400"
                  >
                    🗑️
                  </button>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">Job Title / Role</label>
                      <input 
                        type="text" placeholder="e.g. Sales Representative" 
                        value={exp.role || ''}
                        onChange={(e) => {
                          const newExp = [...cvData.experience];
                          newExp[index].role = e.target.value;
                          updateCVData('experience', newExp);
                        }}
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">Company / Organization</label>
                      <input 
                        type="text" placeholder="e.g. Wardiere Inc." 
                        value={exp.company || ''}
                        onChange={(e) => {
                          const newExp = [...cvData.experience];
                          newExp[index].company = e.target.value;
                          updateCVData('experience', newExp);
                        }}
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Duration</label>
                    <input 
                      type="text" placeholder="e.g. Jul 2020 - Present" 
                      value={exp.duration || ''}
                      onChange={(e) => {
                        const newExp = [...cvData.experience];
                        newExp[index].duration = e.target.value;
                        updateCVData('experience', newExp);
                      }}
                      className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="relative">
                    <label className="block text-sm font-medium text-slate-300 mb-1">Description (Auto-generated if left blank)</label>
                    <textarea 
                      rows="4" placeholder="Describe your achievements... or leave blank to auto-generate!" 
                      value={exp.description || ''}
                      onChange={(e) => {
                        const newExp = [...cvData.experience];
                        newExp[index].description = e.target.value;
                        updateCVData('experience', newExp);
                      }}
                      className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        );
      case 4:
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white mb-4">Skills & Download</h3>
            
            <p className="text-slate-400 mb-2">Select your skills from the list:</p>
            <div className="flex flex-wrap gap-2 mb-4 p-4 bg-slate-900/30 border border-slate-700/50 rounded-xl max-h-[250px] overflow-y-auto">
              {commonSkills.map(skill => {
                const skillsArray = Array.isArray(cvData.skills) ? cvData.skills : [];
                const isSelected = skillsArray.some(s => s.trim().toLowerCase() === skill.toLowerCase());
                return (
                  <button
                    key={skill}
                    onClick={() => {
                      let newSkills = [...skillsArray];
                      if (isSelected) {
                        newSkills = newSkills.filter(s => s.trim().toLowerCase() !== skill.toLowerCase());
                      } else {
                        newSkills.push(skill);
                      }
                      updateCVData('skills', newSkills.filter(s => s.trim() !== ''));
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-colors ${
                      isSelected 
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.2)]' 
                        : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '}{skill}
                  </button>
                );
              })}
            </div>

            <p className="text-slate-400 mt-4">Or type custom skills manually (comma separated):</p>
            <input 
              type="text" placeholder="e.g. AutoCAD, Python, Event Planning" 
              value={Array.isArray(cvData.skills) ? cvData.skills.join(', ') : cvData.skills || ''}
              onChange={(e) => {
                const newSkills = e.target.value.split(',').map(s => s.trim());
                updateCVData('skills', newSkills);
              }}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-cyan-500"
            />
            
            <div className="pt-8 border-t border-slate-700/50 mt-8">
              <h4 className="text-lg font-bold text-white mb-4">Ready to go?</h4>
              <button 
                onClick={async () => {
                  try {
                    await saveCVData();
                    const token = localStorage.getItem('token');
                    const response = await fetch('http://localhost:5000/api/generate/cv', {
                      headers: { Authorization: `Bearer ${token}` }
                    });
                    if (!response.ok) throw new Error('Download failed');
                    const blob = await response.blob();
                    const url = window.URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.setAttribute('download', 'cv-master.pdf');
                    document.body.appendChild(link);
                    link.click();
                    link.parentNode.removeChild(link);
                  } catch (err) {
                    alert('Error generating PDF');
                  }
                }}
                className="w-full px-6 py-4 rounded-xl bg-green-500 hover:bg-green-400 text-slate-900 font-bold shadow-[0_0_15px_rgba(34,197,94,0.3)] transition-all uppercase tracking-wide flex justify-center items-center gap-2"
              >
                <span>📥</span> Download PDF Instantly
              </button>
            </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-8 glass-card border border-cyan-500/20 shadow-[0_0_30px_rgba(6,182,212,0.05)] backdrop-blur-xl">
      <div className="flex justify-between items-center mb-8 border-b border-white/5 pb-4">
        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-500 font-serif tracking-wide uppercase">
          Build Your CV
        </h2>
        <span className="text-cyan-400 font-bold bg-cyan-500/10 px-4 py-1 rounded-full border border-cyan-500/20">Step {step} of 4</span>
      </div>

      {renderStep()}

      <div className="mt-10 flex justify-between">
        <button 
          onClick={() => setStep(step - 1)} 
          disabled={step === 1}
          className="px-6 py-3 rounded-xl border border-slate-600 text-slate-300 hover:bg-slate-800 disabled:opacity-50 uppercase tracking-wide text-sm font-bold"
        >
          Back
        </button>
        <button 
          onClick={handleNext}
          disabled={isLoading || isGenerating}
          className="px-8 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold uppercase tracking-wide text-sm shadow-[0_0_15px_rgba(6,182,212,0.3)] transition-all"
        >
          {step === 4 ? (isLoading ? 'Saving...' : 'Save & Continue to Checkout') : (isGenerating ? 'AI Generating...' : 'Next Step')}
        </button>
      </div>
    </div>
  );
};

export default CVBuilder;

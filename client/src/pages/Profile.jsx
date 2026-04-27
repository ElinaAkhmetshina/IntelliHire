import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { getUser, updateUser, changePassword } from '../api/users';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { id } = useParams();
  const { user: me, updateUserInContext } = useAuth();
  const isOwner = me?._id === id;

  const [profile, setProfile]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [message, setMessage]   = useState('');
  const [tab, setTab]           = useState('info');
  const [avatarPreview, setAvatarPreview] = useState(null);

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm();
  const { fields: eduFields, append: addEdu, remove: removeEdu } = useFieldArray({ control, name: 'education' });
  const { fields: expFields, append: addExp, remove: removeExp } = useFieldArray({ control, name: 'experience' });

  const pwForm = useForm();

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await getUser(id);
        setProfile(data.user);
        reset({
          firstName:  data.user.firstName,
          lastName:   data.user.lastName,
          phone:      data.user.phone,
          age:        data.user.age || '',
          gender:     data.user.gender || '',
          company:    data.user.company || '',
          skills:     (data.user.skills || []).join(', '),
          education:  data.user.education || [],
          experience: data.user.experience || [],
        });
      } catch { /* handle */ }
      finally { setLoading(false); }
    };
    load();
  }, [id]);

  const onSave = async (data) => {
    setSaving(true);
    setMessage('');
    try {
      const fd = new FormData();
      const skillsArr = data.skills.split(',').map(s => s.trim()).filter(Boolean);

      Object.entries({ ...data, skills: undefined }).forEach(([k, v]) => {
        if (k === 'education' || k === 'experience') {
          fd.append(k, JSON.stringify(v));
        } else if (v !== undefined && v !== '') {
          fd.append(k, v);
        }
      });
      skillsArr.forEach(s => fd.append('skills[]', s));

      if (data.avatar?.[0]) fd.append('avatar', data.avatar[0]);

      const res = await updateUser(id, fd);
      setProfile(res.data.user);
      if (isOwner) updateUserInContext(res.data.user);
      setMessage('Profile updated successfully.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  const onChangePassword = async (data) => {
    try {
      await changePassword(id, data);
      setMessage('Password changed successfully.');
      pwForm.reset();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Password change failed.');
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!profile) return <div className="text-center py-20 text-gray-500">User not found.</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="card flex items-center gap-6 mb-6">
        <div className="relative">
          {avatarPreview || profile.avatarUrl ? (
            <img src={avatarPreview || profile.avatarUrl} alt="avatar"
              className="w-20 h-20 rounded-full object-cover border-2 border-brand-100" />
          ) : (
            <div className="w-20 h-20 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center text-2xl font-semibold">
              {profile.firstName?.[0]}{profile.lastName?.[0]}
            </div>
          )}
        </div>
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            {profile.firstName} {profile.lastName}
          </h1>
          <p className="text-sm text-gray-500">{profile.email}</p>
          <span className={`mt-1 inline-block text-xs px-2 py-0.5 rounded-full font-medium
            ${profile.role === 'hr' ? 'bg-purple-50 text-purple-700' : 'bg-brand-50 text-brand-700'}`}>
            {profile.role === 'hr' ? 'HR / Recruiter' : 'Job applicant'}
          </span>
        </div>
      </div>

      {message && (
        <div className="mb-4 text-sm px-4 py-3 rounded-lg bg-green-50 border border-green-200 text-green-700">
          {message}
        </div>
      )}

      {/* Tabs — only show edit tabs to owner */}
      {isOwner && (
        <div className="flex gap-1 mb-6 border-b border-gray-200">
          {['info', 'experience', 'password'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm capitalize transition-colors border-b-2 -mb-px
                ${tab === t ? 'border-brand-500 text-brand-600 font-medium' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {t}
            </button>
          ))}
        </div>
      )}

      {/* TAB: Info */}
      {(tab === 'info' || !isOwner) && (
        <form onSubmit={handleSubmit(onSave)} className="card space-y-5">
          {isOwner && (
            <div>
              <label className="label">Profile photo</label>
              <input type="file" accept="image/*"
                {...register('avatar')}
                onChange={e => {
                  const f = e.target.files[0];
                  if (f) setAvatarPreview(URL.createObjectURL(f));
                }}
                className="text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-sm file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100" />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">First name</label>
              <input className="input" disabled={!isOwner}
                {...register('firstName', { required: 'Required' })} />
            </div>
            <div>
              <label className="label">Last name</label>
              <input className="input" disabled={!isOwner}
                {...register('lastName', { required: 'Required' })} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Phone</label>
              <input className="input" disabled={!isOwner} {...register('phone')} />
            </div>
            <div>
              <label className="label">Age</label>
              <input type="number" className="input" disabled={!isOwner} {...register('age')} />
            </div>
          </div>

          <div>
            <label className="label">Gender</label>
            <select className="input" disabled={!isOwner} {...register('gender')}>
              <option value="">Prefer not to say</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </div>

          {profile.role === 'hr' && (
            <div>
              <label className="label">Company</label>
              <input className="input" disabled={!isOwner} {...register('company')} />
            </div>
          )}

          <div>
            <label className="label">Skills <span className="text-gray-400 font-normal">(comma-separated)</span></label>
            <input className="input" disabled={!isOwner}
              placeholder="React, Node.js, Python…"
              {...register('skills')} />
          </div>

          {isOwner && (
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          )}
        </form>
      )}

      {/* TAB: Experience & Education */}
      {tab === 'experience' && isOwner && (
        <form onSubmit={handleSubmit(onSave)} className="space-y-6">
          {/* Education */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-medium text-gray-900">Education</h2>
              <button type="button" onClick={() => addEdu({})} className="btn-secondary text-xs px-3 py-1.5">
                + Add
              </button>
            </div>
            {eduFields.map((field, i) => (
              <div key={field.id} className="border border-gray-100 rounded-lg p-4 mb-3 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Institution</label>
                    <input className="input" {...register(`education.${i}.institution`)} />
                  </div>
                  <div>
                    <label className="label">Degree</label>
                    <input className="input" {...register(`education.${i}.degree`)} />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="label">Field</label>
                    <input className="input" {...register(`education.${i}.field`)} />
                  </div>
                  <div>
                    <label className="label">From</label>
                    <input type="number" className="input" {...register(`education.${i}.from`)} />
                  </div>
                  <div>
                    <label className="label">To</label>
                    <input type="number" className="input" placeholder="or leave blank" {...register(`education.${i}.to`)} />
                  </div>
                </div>
                <button type="button" onClick={() => removeEdu(i)} className="text-xs text-red-500 hover:underline">
                  Remove
                </button>
              </div>
            ))}
          </div>

          {/* Experience */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-medium text-gray-900">Work experience</h2>
              <button type="button" onClick={() => addExp({})} className="btn-secondary text-xs px-3 py-1.5">
                + Add
              </button>
            </div>
            {expFields.map((field, i) => (
              <div key={field.id} className="border border-gray-100 rounded-lg p-4 mb-3 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Company</label>
                    <input className="input" {...register(`experience.${i}.company`)} />
                  </div>
                  <div>
                    <label className="label">Title</label>
                    <input className="input" {...register(`experience.${i}.title`)} />
                  </div>
                </div>
                <div>
                  <label className="label">Description</label>
                  <textarea rows={2} className="input" {...register(`experience.${i}.desc`)} />
                </div>
                <div className="grid grid-cols-3 gap-3 items-end">
                  <div>
                    <label className="label">From</label>
                    <input type="number" className="input" {...register(`experience.${i}.from`)} />
                  </div>
                  <div>
                    <label className="label">To</label>
                    <input type="number" className="input" {...register(`experience.${i}.to`)} />
                  </div>
                  <label className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                    <input type="checkbox" {...register(`experience.${i}.current`)} />
                    Current
                  </label>
                </div>
                <button type="button" onClick={() => removeExp(i)} className="text-xs text-red-500 hover:underline">
                  Remove
                </button>
              </div>
            ))}
          </div>

          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      )}

      {/* TAB: Password */}
      {tab === 'password' && isOwner && (
        <form onSubmit={pwForm.handleSubmit(onChangePassword)} className="card space-y-4">
          <h2 className="font-medium text-gray-900 mb-2">Change password</h2>
          <div>
            <label className="label">Current password</label>
            <input type="password" className="input"
              {...pwForm.register('currentPassword', { required: 'Required' })} />
          </div>
          <div>
            <label className="label">New password</label>
            <input type="password" className="input"
              {...pwForm.register('newPassword', { required: 'Required', minLength: { value: 6, message: 'Min 6 characters' } })} />
          </div>
          <button type="submit" className="btn-primary">Update password</button>
        </form>
      )}
    </div>
  );
};

export default Profile;

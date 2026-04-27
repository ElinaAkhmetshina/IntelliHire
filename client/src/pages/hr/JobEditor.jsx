import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { createJob, getJob, updateJob } from '../../api/jobs';

const JobEditor = () => {
  const { id } = useParams();               // present when editing
  const isEdit  = Boolean(id);
  const navigate = useNavigate();

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm({
    defaultValues: { requirements: [{ value: '' }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'requirements' });

  const [loading, setLoading] = useState(isEdit);
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState('');

  useEffect(() => {
    if (!isEdit) return;
    const load = async () => {
      try {
        const { data } = await getJob(id);
        const job = data.job;
        reset({
          title:       job.title,
          description: job.description,
          location:    job.location,
          status:      job.status,
          salaryMin:   job.salaryRange?.min || '',
          salaryMax:   job.salaryRange?.max || '',
          currency:    job.salaryRange?.currency || 'USD',
          requirements: (job.requirements || []).map(r => ({ value: r })),
        });
      } catch { setError('Failed to load job.'); }
      finally  { setLoading(false); }
    };
    load();
  }, [id]);

  const onSubmit = async (data) => {
    setSaving(true);
    setError('');
    try {
      const payload = {
        title:       data.title,
        description: data.description,
        location:    data.location,
        status:      data.status,
        requirements: data.requirements.map(r => r.value).filter(Boolean),
        salaryRange: {
          min:      data.salaryMin ? Number(data.salaryMin) : undefined,
          max:      data.salaryMax ? Number(data.salaryMax) : undefined,
          currency: data.currency || 'USD',
        },
      };

      if (isEdit) {
        await updateJob(id, payload);
      } else {
        await createJob(payload);
      }

      navigate('/hr/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold text-gray-900 mb-8">
        {isEdit ? 'Edit job posting' : 'Post a new job'}
      </h1>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-5">
        <div>
          <label className="label">Job title</label>
          <input className="input" placeholder="e.g. Senior React Developer"
            {...register('title', { required: 'Job title is required' })} />
          {errors.title && <p className="error-text">{errors.title.message}</p>}
        </div>

        <div>
          <label className="label">Description</label>
          <textarea rows={5} className="input" placeholder="Describe the role, team, and what success looks like…"
            {...register('description', { required: 'Description is required' })} />
          {errors.description && <p className="error-text">{errors.description.message}</p>}
        </div>

        {/* Requirements */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="label mb-0">Requirements</label>
            <button type="button" onClick={() => append({ value: '' })}
              className="text-xs text-brand-600 hover:underline">
              + Add requirement
            </button>
          </div>
          <div className="space-y-2">
            {fields.map((field, i) => (
              <div key={field.id} className="flex gap-2">
                <input className="input flex-1" placeholder={`Requirement ${i + 1}`}
                  {...register(`requirements.${i}.value`)} />
                {fields.length > 1 && (
                  <button type="button" onClick={() => remove(i)}
                    className="text-red-400 hover:text-red-600 text-lg leading-none px-1">
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Location</label>
            <input className="input" placeholder="Remote, New York, etc."
              {...register('location')} />
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" {...register('status')}>
              <option value="open">Open</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>

        {/* Salary */}
        <div>
          <label className="label">Salary range <span className="text-gray-400 font-normal">(optional)</span></label>
          <div className="grid grid-cols-3 gap-3">
            <input type="number" className="input" placeholder="Min"
              {...register('salaryMin')} />
            <input type="number" className="input" placeholder="Max"
              {...register('salaryMax')} />
            <select className="input" {...register('currency')}>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="KZT">KZT</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Post job'}
          </button>
          <button type="button" onClick={() => navigate('/hr/dashboard')} className="btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default JobEditor;

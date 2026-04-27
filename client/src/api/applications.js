import api from './axiosInstance';
// Add this line here - it's the perfect place!
export const getApplicationById = (id) => api.get(`/applications/${id}`);

// Applicant submits resume (FormData with file)
export const applyToJob = (formData) =>
  api.post('/applications', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

// Applicant views their own applications
export const getMyApplications = () => api.get('/applications/my');

// HR views all applicants for a job
export const getApplicantsForJob = (jobId) => api.get(`/applications/job/${jobId}`);

// HR triggers AI screening for all applicants
export const screenAllApplicants = (jobId, force = false) =>
  api.post(`/applications/job/${jobId}/screen`, { force });

// HR updates application status
export const updateStatus = (id, status) => api.patch(`/applications/${id}/status`, { status });

// HR requests AI summary for one applicant
export const summariseApplicant = (id) => api.post(`/applications/${id}/summarise`);

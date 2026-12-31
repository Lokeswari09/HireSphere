export async function seedScreening(app, headers, {
  resumeText = 'Experienced Node.js engineer with TypeScript and PostgreSQL',
  jobSkills = ['Node.js', 'TypeScript'],
  title = 'Backend Engineer',
} = {}) {
  const dept = await app.handle({ method: 'POST', path: '/api/departments', headers, body: { name: 'Engineering' } });
  const job = await app.handle({
    method: 'POST', path: '/api/jobs', headers,
    body: { title, departmentId: dept.body.id, skills: jobSkills },
  });
  await app.handle({ method: 'POST', path: `/api/jobs/${job.body.id}/publish`, headers });
  const candidate = await app.handle({
    method: 'POST', path: '/api/candidates', headers,
    body: { fullName: 'Ada Lovelace', email: `ada-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com` },
  });
  const resume = await app.handle({
    method: 'POST', path: `/api/candidates/${candidate.body.id}/resumes`, headers,
    body: { fileName: 'ada.txt', mimeType: 'text/plain', sizeBytes: resumeText.length, text: resumeText },
  });
  const application = await app.handle({
    method: 'POST', path: '/api/applications', headers,
    body: { candidateId: candidate.body.id, jobId: job.body.id },
  });
  return { job: job.body, candidate: candidate.body, resume: resume.body, application: application.body };
}

let seq = 0;

export async function seedInterview(app, headers, { durationMinutes = 60, scheduledAt = '2027-02-01T10:00:00.000Z' } = {}) {
  seq += 1;
  const dept = await app.handle({ method: 'POST', path: '/api/departments', headers, body: { name: 'Engineering' } });
  const job = await app.handle({
    method: 'POST', path: '/api/jobs', headers,
    body: { title: 'Backend Engineer', departmentId: dept.body.id, skills: ['Node.js'] },
  });
  await app.handle({ method: 'POST', path: `/api/jobs/${job.body.id}/publish`, headers });
  const candidate = await app.handle({
    method: 'POST', path: '/api/candidates', headers,
    body: { fullName: 'Ada Lovelace', email: `ada-${seq}@example.com` },
  });
  const application = await app.handle({
    method: 'POST', path: '/api/applications', headers,
    body: { candidateId: candidate.body.id, jobId: job.body.id },
  });
  const interviewer = await app.handle({
    method: 'POST', path: '/api/auth/register',
    body: { name: 'Interviewer', email: `interviewer-${seq}@example.com`, password: 'strong-password-1', role: 'interviewer' },
  });
  const interview = await app.handle({
    method: 'POST', path: '/api/interviews', headers,
    body: {
      applicationId: application.body.id,
      interviewerId: interviewer.body.user.id,
      scheduledAt,
      durationMinutes,
      type: 'video',
      location: 'https://meet.example.com/room',
    },
  });
  return {
    dept: dept.body, job: job.body, candidate: candidate.body,
    application: application.body, interviewer: interviewer.body.user, interview: interview.body,
  };
}

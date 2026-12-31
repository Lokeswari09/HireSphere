import { loadConfig } from './core/config.js';
import { createClock } from './core/clock.js';
import { createLogger } from './core/logger.js';
import { createStore } from './storage/store.js';
import { createApp as createHttpApp } from './http/app.js';
import { createAuthService } from './services/auth-service.js';
import { registerAuthRoutes } from './api/auth-routes.js';
import { createAuthMiddleware } from './http/middleware/rbac.js';
import { createSecurityHeadersMiddleware } from './http/middleware/security-headers.js';
import { createRequestContextMiddleware } from './http/middleware/request-context.js';
import { createRateLimitMiddleware } from './http/middleware/rate-limit.js';
import { createCorsMiddleware } from './http/middleware/cors.js';

import { registerDepartmentRoutes } from './api/department-routes.js';
import { registerJobRoutes } from './api/job-routes.js';
import { registerJobSearchRoutes } from './api/job-search-routes.js';

import { registerCandidateRoutes } from './api/candidate-routes.js';
import { registerCandidateNotesRoutes } from './api/candidate-notes-routes.js';
import { registerCandidateResumeRoutes } from './api/candidate-resume-routes.js';
import { registerCandidatePrivacyRoutes } from './api/candidate-privacy-routes.js';
import { registerApplicationRoutes } from './api/application-routes.js';
import { registerPipelineRoutes } from './api/pipeline-routes.js';
import { registerResumeProfileRoutes } from './api/resume-profile-routes.js';
import { registerSkillsRoutes } from './api/skills-routes.js';
import { registerJobMatchRoutes } from './api/job-match-routes.js';
import { registerScreeningRulesRoutes } from './api/screening-rules-routes.js';
import { registerScreeningEvaluationRoutes } from './api/screening-evaluation-routes.js';
import { registerScreeningBreakdownRoutes } from './api/screening-breakdown-routes.js';
import { registerResumeDedupeRoutes } from './api/resume-dedupe-routes.js';
import { registerScreeningAuditRoutes } from './api/screening-audit-routes.js';
import { registerInterviewRoutes } from './api/interview-routes.js';
import { registerInterviewFeedbackRoutes } from './api/interview-feedback-routes.js';
import { registerInterviewSummaryRoutes } from './api/interview-summary-routes.js';
import { registerInterviewCalendarRoutes } from './api/interview-calendar-routes.js';
import { registerInterviewReminderRoutes } from './api/interview-reminder-routes.js';
import { registerInterviewReportRoutes } from './api/interview-report-routes.js';
import { registerEmployeeRoutes } from './api/employee-routes.js';
import { registerEmployeeDirectoryRoutes } from './api/employee-directory-routes.js';
import { registerOrgChartRoutes } from './api/org-chart-routes.js';
import { registerOnboardingChecklistRoutes } from './api/onboarding-checklist-routes.js';
import { registerEmployeeContactRoutes } from './api/employee-contact-routes.js';
import { registerCompensationRoutes } from './api/compensation-routes.js';
import { registerLeaveRoutes } from './api/leave-routes.js';
import { registerPerformanceReviewRoutes } from './api/performance-review-routes.js';
import { registerOffboardingRoutes } from './api/offboarding-routes.js';
import { registerFunnelAnalyticsRoutes } from './api/funnel-analytics-routes.js';
export const PUBLIC_PATHS = Object.freeze(['/api/auth/register', '/api/auth/login']);

export function createApplication(options = {}) {
  const config = options.config ?? loadConfig(options.env ?? {});
  const clock = options.clock ?? createClock();
  const logger = options.logger ?? createLogger({
    level: config.nodeEnv === 'test' ? 'error' : 'info',
    sink: config.nodeEnv === 'test' ? () => {} : undefined,
  });
  const persistPath = config.persist ? `${config.dataDir}/store.json` : null;
  const store = options.store ?? createStore({ clock, persistPath });
  if (config.persist) store.load();

  const app = createHttpApp({ context: { config, clock, logger, store, services: {} } });
  app.context.services.auth = createAuthService({ store, config, clock });
  app.use(createRequestContextMiddleware({ logger, clock }));
  app.use(createCorsMiddleware({ allowedOrigins: config.corsOrigins }));
  app.use(createSecurityHeadersMiddleware({ nodeEnv: config.nodeEnv }));
  app.use(createRateLimitMiddleware({
    max: config.rateLimitMax,
    windowMs: config.rateLimitWindowMs,
    clock,
  }));
  app.use(createAuthMiddleware(app.context.services.auth, { publicPaths: PUBLIC_PATHS }));
  registerAuthRoutes(app);
  registerDepartmentRoutes(app);
  registerJobRoutes(app);
  registerJobSearchRoutes(app);
  registerCandidateRoutes(app);
  registerCandidateNotesRoutes(app);
  registerCandidateResumeRoutes(app);
  registerCandidatePrivacyRoutes(app);
  registerApplicationRoutes(app);
  registerPipelineRoutes(app);
  registerResumeProfileRoutes(app);
  registerSkillsRoutes(app);
  registerJobMatchRoutes(app);
  registerScreeningRulesRoutes(app);
  registerScreeningEvaluationRoutes(app);
  registerScreeningBreakdownRoutes(app);
  registerResumeDedupeRoutes(app);
  registerScreeningAuditRoutes(app);
  registerInterviewRoutes(app);
  registerInterviewFeedbackRoutes(app);
  registerInterviewSummaryRoutes(app);
  registerInterviewCalendarRoutes(app);
  registerInterviewReminderRoutes(app);
  registerInterviewReportRoutes(app);
  registerEmployeeRoutes(app);
  registerEmployeeDirectoryRoutes(app);
  registerOrgChartRoutes(app);
  registerOnboardingChecklistRoutes(app);
  registerEmployeeContactRoutes(app);
  registerCompensationRoutes(app);
  registerLeaveRoutes(app);
  registerPerformanceReviewRoutes(app);
  registerOffboardingRoutes(app);
  registerFunnelAnalyticsRoutes(app);
  return app;
}

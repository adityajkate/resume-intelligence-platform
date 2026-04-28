import { useMemo, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Copy, RefreshCcw } from 'lucide-react';
import { PageShell } from '../components/layout/PageShell';
import { InsightPanel } from '../components/resume/InsightPanel';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PanelSkeleton } from '../components/ui/Skeleton';
import { StatCard } from '../components/ui/StatCard';
import { Tabs } from '../components/ui/Tabs';
import { Textarea } from '../components/ui/Textarea';
import { Input } from '../components/ui/Input';
import { insightsApi, intelligenceApi } from '../lib/api';
import { useSession } from '../hooks/useSession';

const tabs = ['Overview', 'Skills', 'ATS', 'Matcher', 'Rewrite', 'Career', 'Cover Letter', 'Compare'];

export function DashboardPage() {
  const { activeSession, sessions, setActiveSession } = useSession();
  const [activeTab, setActiveTab] = useState('Overview');
  const [jobDescription, setJobDescription] = useState('');
  const [rewriteText, setRewriteText] = useState('');
  const [coverRole, setCoverRole] = useState('Product Engineer');
  const [coverCompany, setCoverCompany] = useState('Acme');

  const insightsQuery = useQuery({
    queryKey: ['insights', activeSession],
    queryFn: () => insightsApi.analyze(activeSession as string),
    enabled: Boolean(activeSession),
  });

  const refreshMutation = useMutation({ mutationFn: () => insightsApi.analyze(activeSession as string, true), onSuccess: () => insightsQuery.refetch() });
  const matchMutation = useMutation({ mutationFn: () => intelligenceApi.match(activeSession as string, jobDescription) });
  const rewriteMutation = useMutation({ mutationFn: () => intelligenceApi.rewrite(activeSession as string, rewriteText) });
  const careerQuery = useQuery({ queryKey: ['career', activeSession], queryFn: () => intelligenceApi.careerPath(activeSession as string), enabled: Boolean(activeSession && activeTab === 'Career') });
  const compareMutation = useMutation({ mutationFn: () => intelligenceApi.compare(sessions.slice(0, 3)) });
  const coverMutation = useMutation({ mutationFn: () => intelligenceApi.coverLetter(activeSession as string, coverRole, coverCompany) });

  const insights = insightsQuery.data;
  const atsTone = useMemo(() => {
    const score = insights?.ats_compatibility_score ?? 0;
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'error';
  }, [insights]);

  if (!activeSession) {
    return (
      <PageShell>
        <Card>
          <p className="text-muted dark:text-muted">Upload a resume first to unlock the dashboard.</p>
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <h1 className="font-display text-display-md font-normal text-ink dark:text-on-dark">
            Resume Intelligence Report
          </h1>
          <p className="mt-3 text-body-md text-body dark:text-muted">
            Active session: <span className="font-mono text-link">{activeSession}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {sessions.map((id) => (
            <button key={id} onClick={() => setActiveSession(id)}>
              <Badge tone={id === activeSession ? 'active' : 'filter'}>{id.slice(0, 8)}</Badge>
            </button>
          ))}
          <Button variant="secondary" onClick={() => refreshMutation.mutate()}>
            <RefreshCcw className="h-4 w-4" /> Refresh
          </Button>
        </div>
      </div>

      <Tabs tabs={tabs} active={activeTab} onChange={setActiveTab} />

      <div className="mt-8">
        {insightsQuery.isLoading && (
          <Card>
            <PanelSkeleton />
          </Card>
        )}
        {insightsQuery.error && (
          <Card>
            <p className="text-signature-coral">{(insightsQuery.error as Error).message}</p>
          </Card>
        )}
        {insights && activeTab === 'Overview' && (
          <div className="space-y-8">
            <div className="grid gap-6 md:grid-cols-4">
              <StatCard label="ATS Score" value={`${insights.ats_compatibility_score}/100`} detail="Compatibility estimate" />
              <StatCard label="Experience" value={insights.inferred_experience_level} />
              <StatCard label="Role Fits" value={insights.top_roles_fit.length} />
              <StatCard label="Rating" value={insights.overall_rating || 'N/A'} />
            </div>
            <Card elevated>
              <p className="text-body-md font-medium text-muted mb-4">Professional Summary</p>
              <p className="text-lg leading-relaxed text-ink dark:text-on-dark">{insights.professional_summary}</p>
            </Card>
            <div className="grid gap-6 lg:grid-cols-2">
              <InsightPanel title="Strengths" items={insights.strengths} />
              <InsightPanel title="Weaknesses" items={insights.weaknesses} />
            </div>
          </div>
        )}
        {insights && activeTab === 'Skills' && (
          <Card className="space-y-8">
            <InsightPanel title="Technical Skills" items={insights.categorized_skills.technical} />
            <InsightPanel title="Soft Skills" items={insights.categorized_skills.soft} />
            <InsightPanel title="Top Role Fits" items={insights.top_roles_fit} />
            <InsightPanel title="Certifications" items={insights.certifications} />
          </Card>
        )}
        {insights && activeTab === 'ATS' && (
          <Card className="space-y-6">
            <Badge tone={atsTone}>ATS {insights.ats_compatibility_score}/100</Badge>
            <InsightPanel title="ATS Feedback" items={insights.ats_feedback} />
            <InsightPanel title="Missing Keywords" items={insights.missing_keywords} />
            <InsightPanel title="Improvement Suggestions" items={insights.improvement_suggestions} />
          </Card>
        )}
        {activeTab === 'Matcher' && (
          <Card className="space-y-6">
            <Textarea
              label="Job Description"
              value={jobDescription}
              onChange={(event) => setJobDescription(event.target.value)}
              placeholder="Paste a full job description here…"
            />
            <Button disabled={!jobDescription || matchMutation.isPending} onClick={() => matchMutation.mutate()}>
              Compare Resume
            </Button>
            {matchMutation.data && (
              <div className="space-y-6">
                <StatCard label="Match Score" value={`${matchMutation.data.match_score}/100`} />
                <InsightPanel title="Matching Keywords" items={matchMutation.data.matching_keywords} />
                <InsightPanel title="Missing Keywords" items={matchMutation.data.missing_keywords} />
                <Card>
                  <p className="text-body-md font-medium text-muted mb-3">Tailored Summary</p>
                  <p className="leading-relaxed text-ink dark:text-on-dark">{matchMutation.data.summary_rewrite_suggestion}</p>
                </Card>
              </div>
            )}
          </Card>
        )}
        {activeTab === 'Rewrite' && (
          <Card className="space-y-6">
            <Textarea
              label="Bullet or Section"
              value={rewriteText}
              onChange={(event) => setRewriteText(event.target.value)}
              placeholder="Paste a resume bullet or section to improve…"
            />
            <Button disabled={!rewriteText || rewriteMutation.isPending} onClick={() => rewriteMutation.mutate()}>
              Rewrite
            </Button>
            {rewriteMutation.data && (
              <div className="space-y-4">
                {rewriteMutation.data.alternatives.map((item, index) => (
                  <Card key={item} elevated>
                    <p className="text-body-md font-medium text-muted mb-3">Alternative {index + 1}</p>
                    <p className="leading-relaxed text-ink dark:text-on-dark">{item}</p>
                  </Card>
                ))}
              </div>
            )}
          </Card>
        )}
        {activeTab === 'Career' && (
          <Card className="space-y-6">
            {careerQuery.isLoading && <PanelSkeleton />}
            {careerQuery.data?.roadmap.map((step) => (
              <Card key={step.step} elevated>
                <Badge tone="info">
                  Step {step.step} · {step.timeline}
                </Badge>
                <h3 className="mt-4 font-display text-title-md font-medium text-ink dark:text-on-dark">
                  {step.target_role}
                </h3>
                <p className="mt-3 text-body-md text-body dark:text-muted">{step.rationale}</p>
                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  <InsightPanel title="Skills" items={step.skills_to_acquire} />
                  <InsightPanel title="Certifications" items={step.certifications} />
                </div>
              </Card>
            ))}
          </Card>
        )}
        {activeTab === 'Cover Letter' && (
          <Card className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Input label="Job Title" value={coverRole} onChange={(event) => setCoverRole(event.target.value)} />
              <Input label="Company" value={coverCompany} onChange={(event) => setCoverCompany(event.target.value)} />
            </div>
            <Button onClick={() => coverMutation.mutate()} disabled={coverMutation.isPending}>
              Generate Cover Letter
            </Button>
            {coverMutation.data && (
              <Card elevated>
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-body-md font-medium text-muted">Generated Letter</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigator.clipboard.writeText(coverMutation.data.cover_letter)}
                  >
                    <Copy className="h-4 w-4" /> Copy
                  </Button>
                </div>
                <p className="whitespace-pre-wrap leading-relaxed text-ink dark:text-on-dark">
                  {coverMutation.data.cover_letter}
                </p>
              </Card>
            )}
          </Card>
        )}
        {activeTab === 'Compare' && (
          <Card className="space-y-6">
            <p className="text-body-md text-muted">
              Comparison uses up to your three stored sessions. Current count: {sessions.length}
            </p>
            <Button disabled={sessions.length < 2 || compareMutation.isPending} onClick={() => compareMutation.mutate()}>
              Compare Resumes
            </Button>
            {compareMutation.data && (
              <div className="space-y-6">
                <InsightPanel
                  title="Category Winners"
                  items={Object.entries(compareMutation.data.winner_by_category).map(([k, v]) => `${k}: ${v}`)}
                />
                <Card elevated>
                  <p className="text-body-md font-medium text-muted mb-3">Recommendation</p>
                  <p className="leading-relaxed text-ink dark:text-on-dark">{compareMutation.data.recommendation}</p>
                </Card>
                <pre className="overflow-auto rounded bg-surface-dark p-6 font-mono text-xs text-muted">
                  {JSON.stringify(compareMutation.data.side_by_side, null, 2)}
                </pre>
              </div>
            )}
          </Card>
        )}
      </div>
    </PageShell>
  );
}

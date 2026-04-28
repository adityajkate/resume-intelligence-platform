import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { PageShell } from '../components/layout/PageShell';
import { JobCard } from '../components/jobs/JobCard';
import { JobFilters } from '../components/jobs/JobFilters';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PanelSkeleton } from '../components/ui/Skeleton';
import { jobsApi } from '../lib/api';
import { useSession } from '../hooks/useSession';
import type { JobType } from '../types/api';

export function JobsPage() {
  const { activeSession } = useSession();
  const [query, setQuery] = useState('Software Engineer');
  const [location, setLocation] = useState('United States');
  const [jobType, setJobType] = useState<JobType>('remote');
  const [page, setPage] = useState(1);
  const [enabled, setEnabled] = useState(false);

  const searchQuery = useQuery({
    queryKey: ['jobs', query, location, jobType, page],
    queryFn: () => jobsApi.search({ query, location, job_type: jobType, page, limit: 10 }),
    enabled,
  });
  const suggestedMutation = useMutation({ mutationFn: () => jobsApi.suggested(activeSession as string, location, 1, 10) });
  const result = suggestedMutation.data || searchQuery.data;

  return (
    <PageShell>
      <div className="mb-12">
        <h1 className="font-display text-display-md font-normal text-ink dark:text-on-dark">Find matched roles</h1>
        <p className="mt-4 text-body-md text-body dark:text-muted">Job discovery powered by JSearch and Adzuna</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <div className="space-y-6 sticky top-24 self-start">
          <JobFilters
            query={query}
            location={location}
            jobType={jobType}
            onQuery={setQuery}
            onLocation={setLocation}
            onJobType={setJobType}
            onSearch={() => {
              setEnabled(true);
              setPage(1);
              searchQuery.refetch();
            }}
          />
          <Card>
            <p className="mb-4 text-body-md text-muted">Use the top role fit extracted from your resume.</p>
            <Button
              className="w-full"
              variant="secondary"
              disabled={!activeSession || suggestedMutation.isPending}
              onClick={() => suggestedMutation.mutate()}
            >
              Suggested Jobs
            </Button>
          </Card>
        </div>

        <section className="space-y-6">
          {(searchQuery.isLoading || suggestedMutation.isPending) && <PanelSkeleton />}
          {result && (
            <p className="text-body-md font-medium text-muted">
              Provider: {result.provider}
              {result.fallback_used ? ' · fallback used' : ''}
            </p>
          )}
          {result?.jobs.length ? (
            result.jobs.map((job) => (
              <JobCard key={`${job.source}-${job.title}-${job.company}-${job.apply_url}`} job={job} />
            ))
          ) : (
            <Card>
              <p className="text-body-md text-muted">Run a search to populate job cards.</p>
            </Card>
          )}
          {result && (
            <div className="flex justify-between">
              <Button variant="secondary" disabled={page === 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>
                Previous
              </Button>
              <Button variant="secondary" onClick={() => setPage((value) => value + 1)}>
                Next
              </Button>
            </div>
          )}
        </section>
      </div>
    </PageShell>
  );
}

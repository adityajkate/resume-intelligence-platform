import { ExternalLink, MapPin } from 'lucide-react';
import type { JobResult } from '../../types/api';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

export function JobCard({ job }: { job: JobResult }) {
  return (
    <Card interactive className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row">
        <div>
          <h3 className="font-display text-title-md font-medium text-ink dark:text-on-dark">{job.title}</h3>
          <p className="mt-2 text-body-md text-muted">{job.company}</p>
        </div>
        <Badge tone="info">{job.source}</Badge>
      </div>
      <div className="flex flex-wrap gap-2 text-body-md text-muted">
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-4 w-4" />
          {job.location}
        </span>
        {job.job_type && <Badge>{job.job_type}</Badge>}
        {job.salary && <Badge tone="success">{job.salary}</Badge>}
      </div>
      <p className="line-clamp-4 text-body-md leading-relaxed text-body dark:text-muted">{job.description}</p>
      {job.apply_url && (
        <Button onClick={() => window.open(job.apply_url, '_blank', 'noopener,noreferrer')}>
          Apply <ExternalLink className="h-4 w-4" />
        </Button>
      )}
    </Card>
  );
}

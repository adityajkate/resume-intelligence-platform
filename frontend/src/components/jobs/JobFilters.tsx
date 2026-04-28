import type { JobType } from '../../types/api';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

const jobTypes: JobType[] = ['remote', 'onsite', 'hybrid', 'internship', 'parttime', 'fulltime'];

interface JobFiltersProps {
  query: string;
  location: string;
  jobType: JobType;
  onQuery: (value: string) => void;
  onLocation: (value: string) => void;
  onJobType: (value: JobType) => void;
  onSearch: () => void;
}

export function JobFilters({ query, location, jobType, onQuery, onLocation, onJobType, onSearch }: JobFiltersProps) {
  return (
    <aside className="space-y-6 rounded-lg border border-hairline bg-canvas p-6 dark:bg-surface-dark">
      <div>
        <h2 className="font-display text-title-md font-medium text-ink dark:text-on-dark">Filters</h2>
        <p className="mt-2 text-body-md text-muted">Tune the job search parameters</p>
      </div>
      <Input label="Role" value={query} onChange={(event) => onQuery(event.target.value)} placeholder="Frontend Engineer" />
      <Input label="Location" value={location} onChange={(event) => onLocation(event.target.value)} placeholder="United States" />
      <label className="block space-y-2">
        <span className="block text-body-md font-medium text-ink dark:text-on-dark">Job Type</span>
        <select
          className="h-11 w-full rounded-sm border border-hairline bg-canvas px-4 py-2 text-body-md text-ink outline-none transition-colors duration-300 hover:border-body focus-visible:border-info-border focus-visible:shadow-button-focus dark:bg-surface-dark dark:text-on-dark dark:border-border-strong"
          value={jobType}
          onChange={(event) => onJobType(event.target.value as JobType)}
        >
          {jobTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </label>
      <Button className="w-full" onClick={onSearch}>
        Search Jobs
      </Button>
    </aside>
  );
}

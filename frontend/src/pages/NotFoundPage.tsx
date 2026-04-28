import { Link } from 'react-router-dom';
import { PageShell } from '../components/layout/PageShell';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export function NotFoundPage() {
  return (
    <PageShell>
      <Card className="text-center py-16">
        <h1 className="font-display text-display-md font-normal text-ink dark:text-on-dark">Page not found</h1>
        <p className="mt-4 text-body-md text-muted">The route you requested does not exist.</p>
        <Link to="/">
          <Button className="mt-8">Return Home</Button>
        </Link>
      </Card>
    </PageShell>
  );
}

import { useMutation, useQuery } from '@tanstack/react-query';
import { CheckCircle2, Loader2, Trash2, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageShell } from '../components/layout/PageShell';
import { ResumeDropzone } from '../components/resume/ResumeDropzone';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { resumeApi } from '../lib/api';
import { addStoredSession, removeStoredSession } from '../lib/storage';
import { useSession } from '../hooks/useSession';

function SessionCard({ sessionId }: { sessionId: string }) {
  const statusQuery = useQuery({
    queryKey: ['resume-status', sessionId],
    queryFn: () => resumeApi.status(sessionId),
    refetchInterval: (query) => (query.state.data?.status === 'processing' ? 2000 : false),
  });
  const deleteMutation = useMutation({
    mutationFn: () => resumeApi.delete(sessionId),
    onSettled: () => removeStoredSession(sessionId),
  });

  const status = statusQuery.data?.status ?? 'processing';
  const tone = status === 'ready' ? 'success' : status === 'failed' ? 'error' : 'warning';

  return (
    <Card className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <div className="flex items-center gap-3">
          {status === 'ready' && <CheckCircle2 className="h-5 w-5 text-success" />}
          {status === 'failed' && <XCircle className="h-5 w-5 text-signature-coral" />}
          {status === 'processing' && <Loader2 className="h-5 w-5 animate-spin text-link" />}
          <h3 className="font-display text-title-md font-medium text-ink dark:text-on-dark">
            {statusQuery.data?.original_filename ?? sessionId}
          </h3>
        </div>
        <p className="mt-2 text-body-md text-muted">Chunks: {statusQuery.data?.chunk_count ?? 0}</p>
        {statusQuery.data?.error && (
          <p className="mt-2 text-body-md text-signature-coral">{statusQuery.data.error}</p>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Badge tone={tone}>{status}</Badge>
        {status === 'ready' && (
          <Link to="/dashboard">
            <Button size="sm">Open</Button>
          </Link>
        )}
        <Button variant="ghost" size="sm" onClick={() => deleteMutation.mutate()}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}

export function UploadPage() {
  const { sessions } = useSession();
  const uploadMutation = useMutation({
    mutationFn: async (files: File[]) => {
      if (files.length === 1) return { sessions: [await resumeApi.upload(files[0])] };
      return resumeApi.uploadMany(files);
    },
    onSuccess: (response) => response.sessions.forEach((session) => addStoredSession(session.session_id)),
  });

  return (
    <PageShell>
      <div className="mb-12">
        <h1 className="font-display text-display-md font-normal text-ink dark:text-on-dark">
          Create a resume intelligence session
        </h1>
        <p className="mt-4 max-w-3xl text-body-md text-body dark:text-muted">
          Each resume receives a unique UUID session, FAISS vector index, and metadata file. Sessions expire after 24 hours.
        </p>
      </div>

      <ResumeDropzone onFiles={(files) => uploadMutation.mutate(files)} disabled={uploadMutation.isPending} />

      {uploadMutation.error && (
        <p className="mt-4 text-body-md text-signature-coral">{(uploadMutation.error as Error).message}</p>
      )}

      <section className="mt-16 space-y-6">
        <h2 className="font-display text-title-lg font-medium text-ink dark:text-on-dark">Recent Sessions</h2>
        {sessions.length ? (
          sessions.map((sessionId) => <SessionCard key={sessionId} sessionId={sessionId} />)
        ) : (
          <Card>
            <p className="text-body-md text-muted">No sessions yet. Upload a resume to begin.</p>
          </Card>
        )}
      </section>
    </PageShell>
  );
}

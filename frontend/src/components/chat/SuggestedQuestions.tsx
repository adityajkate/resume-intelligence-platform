import { Badge } from '../ui/Badge';

const questions = [
  'What are my strongest role fits?',
  'How can I improve my ATS score?',
  'Which skills are missing for senior roles?',
  'Summarize my resume in five bullets.',
];

export function SuggestedQuestions({ onPick }: { onPick: (question: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {questions.map((question) => (
        <button key={question} onClick={() => onPick(question)}>
          <Badge tone="filter">{question}</Badge>
        </button>
      ))}
    </div>
  );
}

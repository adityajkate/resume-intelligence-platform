import { useDropzone } from 'react-dropzone';
import { UploadCloud } from 'lucide-react';
import { cn } from '../../lib/cn';

const MAX_SIZE = 10 * 1024 * 1024;

interface ResumeDropzoneProps {
  onFiles: (files: File[]) => void;
  multiple?: boolean;
  disabled?: boolean;
}

export function ResumeDropzone({ onFiles, multiple = true, disabled }: ResumeDropzoneProps) {
  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    disabled,
    multiple,
    maxFiles: multiple ? 3 : 1,
    maxSize: MAX_SIZE,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    onDropAccepted: onFiles,
  });

  return (
    <div>
      <div
        {...getRootProps()}
        className={cn(
          'flex min-h-80 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-hairline bg-surface-soft p-12 text-center transition-colors duration-300',
          isDragActive && 'border-link bg-link/5',
          disabled && 'cursor-not-allowed opacity-50',
        )}
      >
        <input {...getInputProps()} />
        <UploadCloud className="mb-6 h-16 w-16 text-ink dark:text-on-dark" />
        <h2 className="font-display text-title-lg font-medium text-ink dark:text-on-dark">
          Drop your resume here
        </h2>
        <p className="mt-3 max-w-xl text-body-md leading-relaxed text-body dark:text-muted">
          Upload PDF or DOCX files up to 10 MB. You can upload up to three resumes for comparison mode.
        </p>
        <p className="mt-6 text-body-md font-medium text-muted">PDF · DOCX · 10MB max</p>
      </div>
      {fileRejections.length > 0 && (
        <div className="mt-4 rounded-lg border border-signature-coral/30 bg-signature-coral/10 p-4 text-body-md text-signature-coral">
          {fileRejections.map((rejection) => (
            <p key={rejection.file.name}>
              {rejection.file.name}: {rejection.errors.map((error) => error.message).join(', ')}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

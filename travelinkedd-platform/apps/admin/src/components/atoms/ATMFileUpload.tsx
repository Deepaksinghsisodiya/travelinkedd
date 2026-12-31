import React, { useCallback } from 'react';
import { useDropzone, type Accept } from 'react-dropzone';
import { UploadCloud } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface ATMFileUploadProps {
  label?: string;
  accept?: Accept;
  multiple?: boolean;
  maxSizeBytes?: number;
  onFilesSelected: (files: File[]) => void;
  helperText?: string;
}

export const ATMFileUpload: React.FC<ATMFileUploadProps> = ({
  label,
  accept,
  multiple = false,
  maxSizeBytes = 10 * 1024 * 1024,
  onFilesSelected,
  helperText = 'Drag & drop files here or click to browse (max 10 MB)',
}) => {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFilesSelected(acceptedFiles);
      }
    },
    [onFilesSelected]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    multiple,
    maxSize: maxSizeBytes,
  });

  return (
    <div className="space-y-1.5">
      {label && <p className="text-xs font-medium text-ink">{label}</p>}
      <div
        {...getRootProps()}
        className={cn(
          'border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors',
          isDragActive
            ? 'border-primary bg-primary/5'
            : 'border-line bg-surface hover:border-primary/60'
        )}
      >
        <input {...getInputProps()} />
        <UploadCloud className="h-7 w-7 text-primary mx-auto mb-2" />
        <p className="text-sm font-medium text-ink">
          {isDragActive ? 'Drop files to upload' : 'Upload File'}
        </p>
        <p className="text-xs text-muted mt-1">{helperText}</p>
      </div>
    </div>
  );
};

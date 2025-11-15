'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload } from 'lucide-react';
import { toast } from 'sonner';
import { uploadFileToStorage, type UploadOptions } from '@/lib/api/upload';

interface FileUploadProps {
  onChange: (url: string) => void;
  /** Type of file being uploaded */
  type?: UploadOptions['type']
  /** Optional ID for organizing files (event ID, user ID, etc.) */
  id?: string
  /** Optional album ID for gallery images */
  albumId?: string
  /** Maximum file size in bytes (default: 8MB) */
  maxSize?: number
  /** Allowed MIME types */
  allowedTypes?: string[]
}

export function FileUpload({ 
  onChange, 
  type = 'gallery',
  id,
  albumId,
  maxSize = 8 * 1024 * 1024, // 8MB default
  allowedTypes
}: FileUploadProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    try {
      setIsLoading(true);
      setUploadProgress(0);

      const url = await uploadFileToStorage(file, {
        type,
        id,
        albumId,
        maxSize,
        allowedTypes,
        onProgress: (progress) => {
          setUploadProgress(progress);
        }
      });

      onChange(url);
      toast.success('Success', {
        description: 'File uploaded successfully',
      });
    } catch (error: any) {
      toast.error('Error', {
        description: error.message || 'Failed to upload file',
      });
    } finally {
      setIsLoading(false);
      setUploadProgress(0);
    }
  }, [onChange, type, id, albumId, maxSize, allowedTypes]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: allowedTypes 
      ? Object.fromEntries(allowedTypes.map(type => [type, []]))
      : {
          'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
          'application/pdf': ['.pdf']
        },
    maxFiles: 1,
    maxSize,
  });

  return (
    <div
      {...getRootProps()}
      className={`
        border-2 border-dashed rounded-lg p-6 cursor-pointer
        transition-colors duration-200 ease-in-out
        ${isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'}
        hover:border-primary hover:bg-primary/5
      `}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center justify-center gap-2 text-center">
        <Upload className={`h-10 w-10 ${isDragActive ? 'text-primary' : 'text-muted-foreground/50'}`} />
        <div className="text-lg font-medium">
          {isLoading ? (
            `Uploading... ${uploadProgress > 0 ? `${Math.round(uploadProgress)}%` : ''}`
          ) : isDragActive ? (
            'Drop your file here'
          ) : (
            'Drag and drop your files here or click to browse'
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          You can upload 1 file (up to {Math.round(maxSize / 1024 / 1024)} MB)
        </p>
        {isLoading && uploadProgress > 0 && (
          <div className="w-full bg-muted rounded-full h-2 mt-2">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
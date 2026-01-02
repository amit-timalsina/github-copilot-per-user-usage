'use client';

import { useState, useCallback } from 'react';
import { Upload } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface FileUploadProps {
  onUpload: (content: string, licensedUsers?: number) => void;
}

export default function FileUpload({ onUpload }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [licensedUsers, setLicensedUsers] = useState<string>('');

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      processFile(file);
    }
  }, [licensedUsers]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  }, [licensedUsers]);

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const totalLicensed = licensedUsers ? parseInt(licensedUsers) : undefined;
      onUpload(content, totalLicensed);
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Upload GitHub Copilot Usage Data</CardTitle>
          <CardDescription>
            Upload a JSONL file containing GitHub Copilot usage data (28-day export)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="licensedUsers" className="text-sm font-medium">
              Total Licensed Users (Optional)
            </label>
            <Input
              id="licensedUsers"
              type="number"
              placeholder="e.g., 100"
              value={licensedUsers}
              onChange={(e) => setLicensedUsers(e.target.value)}
              className="max-w-xs"
            />
            <p className="text-xs text-muted-foreground">
              Enter the total number of licensed users to calculate inactive users
            </p>
          </div>

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
              border-2 border-dashed rounded-lg p-12 text-center cursor-pointer
              transition-colors
              ${isDragging 
                ? 'border-primary bg-primary/10' 
                : 'border-muted-foreground/25 hover:border-primary/50'
              }
            `}
          >
            <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg font-medium mb-2">
              Drag and drop your JSONL file here
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              or click to browse
            </p>
            <label htmlFor="file-upload">
              <Button asChild>
                <span>Select File</span>
              </Button>
            </label>
            <input
              id="file-upload"
              type="file"
              accept=".jsonl,.json,.txt"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          <div className="text-xs text-muted-foreground space-y-1">
            <p>ℹ️ Supported format: JSONL (JSON Lines)</p>
            <p>ℹ️ Each line should be a valid JSON object</p>
            <p>ℹ️ File should contain GitHub Copilot usage data from GitHub Enterprise</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

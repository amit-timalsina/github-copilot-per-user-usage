'use client';

import { useState } from 'react';
import { ParsedData } from '@/types/copilot';
import { processData } from '@/lib/dataProcessor';
import FileUpload from '@/components/FileUpload';
import DashboardOverview from '@/components/DashboardOverview';
import UserTable from '@/components/UserTable';
import Analytics from '@/components/Analytics';

export default function Home() {
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);
  const [totalLicensedUsers, setTotalLicensedUsers] = useState<number>(0);

  const handleFileUpload = (content: string, licensedUsers?: number) => {
    const data = processData(content, licensedUsers);
    setParsedData(data);
    if (licensedUsers) {
      setTotalLicensedUsers(licensedUsers);
    }
  };

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">GitHub Copilot Usage Dashboard</h1>
          <p className="text-muted-foreground">
            Analyze GitHub Copilot usage across your organization
          </p>
        </div>

        {!parsedData ? (
          <FileUpload onUpload={handleFileUpload} />
        ) : (
          <div className="space-y-8">
            {parsedData.errors.length > 0 && (
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                <h3 className="font-semibold text-destructive mb-2">
                  Parsing Errors ({parsedData.errors.length})
                </h3>
                <ul className="text-sm text-destructive/80 list-disc list-inside">
                  {parsedData.errors.slice(0, 5).map((error, i) => (
                    <li key={i}>{error}</li>
                  ))}
                  {parsedData.errors.length > 5 && (
                    <li>... and {parsedData.errors.length - 5} more</li>
                  )}
                </ul>
              </div>
            )}

            <DashboardOverview orgSummary={parsedData.orgSummary} />
            
            <Analytics userSummaries={parsedData.userSummaries} />
            
            <UserTable 
              userSummaries={parsedData.userSummaries}
              onReset={() => setParsedData(null)}
            />
          </div>
        )}
      </div>
    </main>
  );
}

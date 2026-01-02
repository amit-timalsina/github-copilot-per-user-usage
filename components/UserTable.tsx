'use client';

import { useState, useMemo } from 'react';
import { UserSummary } from '@/types/copilot';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Download, RefreshCw, Search } from 'lucide-react';
import { exportToCSV, downloadCSV } from '@/lib/dataProcessor';

interface UserTableProps {
  userSummaries: UserSummary[];
  onReset: () => void;
}

export default function UserTable({ userSummaries, onReset }: UserTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState<string>('all');

  const filteredUsers = useMemo(() => {
    return userSummaries.filter(user => {
      const matchesSearch = user.user_login.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filterLevel === 'all' || user.engagement_level === filterLevel;
      return matchesSearch && matchesFilter;
    });
  }, [userSummaries, searchTerm, filterLevel]);

  const handleExport = () => {
    const csv = exportToCSV(filteredUsers);
    downloadCSV(csv, `copilot-users-${new Date().toISOString().split('T')[0]}.csv`);
  };

  const getEngagementBadge = (level: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      Power: 'default',
      Regular: 'secondary',
      Light: 'outline',
      Inactive: 'destructive'
    };
    return <Badge variant={variants[level] || 'outline'}>{level}</Badge>;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>User Details ({filteredUsers.length} users)</CardTitle>
          <div className="flex gap-2">
            <Button onClick={handleExport} variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
            <Button onClick={onReset} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Upload New File
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex gap-4 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by username..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant={filterLevel === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterLevel('all')}
            >
              All
            </Button>
            <Button
              variant={filterLevel === 'Power' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterLevel('Power')}
            >
              Power
            </Button>
            <Button
              variant={filterLevel === 'Regular' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterLevel('Regular')}
            >
              Regular
            </Button>
            <Button
              variant={filterLevel === 'Light' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterLevel('Light')}
            >
              Light
            </Button>
            <Button
              variant={filterLevel === 'Inactive' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterLevel('Inactive')}
            >
              Inactive
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Level</TableHead>
                <TableHead className="text-right">Interactions</TableHead>
                <TableHead className="text-right">Generations</TableHead>
                <TableHead className="text-right">Acceptances</TableHead>
                <TableHead className="text-right">Accept %</TableHead>
                <TableHead className="text-right">Days Active</TableHead>
                <TableHead>Primary IDE</TableHead>
                <TableHead>Primary Lang</TableHead>
                <TableHead className="text-center">Chat</TableHead>
                <TableHead className="text-center">Agent</TableHead>
                <TableHead>Last Active</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={12} className="text-center text-muted-foreground">
                    No users found
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => (
                  <TableRow key={user.user_id}>
                    <TableCell className="font-medium">
                      {user.user_login}
                      <div className="text-xs text-muted-foreground">
                        ID: {user.user_id}
                      </div>
                    </TableCell>
                    <TableCell>{getEngagementBadge(user.engagement_level)}</TableCell>
                    <TableCell className="text-right">{user.total_interactions.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{user.total_generations.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{user.total_acceptances.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{user.acceptance_rate}%</TableCell>
                    <TableCell className="text-right">{user.days_active}</TableCell>
                    <TableCell>{user.primary_ide}</TableCell>
                    <TableCell>{user.primary_language}</TableCell>
                    <TableCell className="text-center">
                      {user.used_chat ? '✓' : '—'}
                    </TableCell>
                    <TableCell className="text-center">
                      {user.used_agent ? '✓' : '—'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {user.last_active_date}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

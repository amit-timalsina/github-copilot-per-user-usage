'use client';

import { OrgSummary } from '@/types/copilot';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Activity, CheckCircle, TrendingUp, Code, Monitor } from 'lucide-react';

interface DashboardOverviewProps {
  orgSummary: OrgSummary;
}

export default function DashboardOverview({ orgSummary }: DashboardOverviewProps) {
  const stats = [
    {
      title: 'Total Licensed Users',
      value: orgSummary.total_licensed_users.toLocaleString(),
      icon: Users,
      description: 'Users with Copilot license',
      color: 'text-blue-500'
    },
    {
      title: 'Active Users',
      value: orgSummary.active_users.toLocaleString(),
      icon: Activity,
      description: `${orgSummary.activity_rate}% of licensed users`,
      color: 'text-green-500'
    },
    {
      title: 'Inactive Users',
      value: orgSummary.inactive_users.toLocaleString(),
      icon: Users,
      description: 'No activity in period',
      color: 'text-orange-500'
    },
    {
      title: 'Total Generations',
      value: orgSummary.total_generations.toLocaleString(),
      icon: Code,
      description: 'Code suggestions generated',
      color: 'text-purple-500'
    },
    {
      title: 'Acceptance Rate',
      value: `${orgSummary.avg_acceptance_rate}%`,
      icon: CheckCircle,
      description: 'Avg. suggestions accepted',
      color: 'text-cyan-500'
    },
    {
      title: 'Top IDE',
      value: orgSummary.top_ide,
      icon: Monitor,
      description: 'Most used IDE',
      color: 'text-indigo-500'
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Organization Overview</h2>
          <p className="text-sm text-muted-foreground">
            {orgSummary.report_start_day} to {orgSummary.report_end_day}
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Engagement Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">
                {orgSummary.engagement_distribution.power}
              </div>
              <div className="text-sm text-muted-foreground">Power Users</div>
              <div className="text-xs text-muted-foreground">100+ generations</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">
                {orgSummary.engagement_distribution.regular}
              </div>
              <div className="text-sm text-muted-foreground">Regular Users</div>
              <div className="text-xs text-muted-foreground">10-99 generations</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">
                {orgSummary.engagement_distribution.light}
              </div>
              <div className="text-sm text-muted-foreground">Light Users</div>
              <div className="text-xs text-muted-foreground">1-9 generations</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600">
                {orgSummary.engagement_distribution.inactive}
              </div>
              <div className="text-sm text-muted-foreground">Inactive</div>
              <div className="text-xs text-muted-foreground">0 generations</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

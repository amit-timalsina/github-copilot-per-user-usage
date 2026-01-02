'use client';

import { UserSummary } from '@/types/copilot';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface AnalyticsProps {
  userSummaries: UserSummary[];
}

export default function Analytics({ userSummaries }: AnalyticsProps) {
  // Language distribution
  const languageData = getLanguageDistribution(userSummaries);
  
  // IDE distribution
  const ideData = getIDEDistribution(userSummaries);
  
  // Feature usage
  const featureData = getFeatureDistribution(userSummaries);

  // Top users
  const topUsers = userSummaries
    .sort((a, b) => b.total_generations - a.total_generations)
    .slice(0, 10)
    .map(u => ({
      name: u.user_login,
      generations: u.total_generations
    }));

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#a28bff', '#ff6b9d'];

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Analytics</h2>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Top Users */}
        <Card>
          <CardHeader>
            <CardTitle>Top 10 Active Users</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topUsers}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  fontSize={12}
                />
                <YAxis />
                <Tooltip />
                <Bar dataKey="generations" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Language Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Language Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={languageData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} (${((percent || 0) * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {languageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* IDE Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>IDE Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={ideData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="users" fill="#82ca9d" name="Users" />
                <Bar dataKey="generations" fill="#8884d8" name="Generations" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Feature Usage */}
        <Card>
          <CardHeader>
            <CardTitle>Feature Usage</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={featureData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="generations" fill="#ffc658" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function getLanguageDistribution(userSummaries: UserSummary[]) {
  const languageMap = new Map<string, number>();
  
  userSummaries.forEach(user => {
    Object.entries(user.language_breakdown).forEach(([lang, count]) => {
      languageMap.set(lang, (languageMap.get(lang) || 0) + count);
    });
  });

  return Array.from(languageMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
}

function getIDEDistribution(userSummaries: UserSummary[]) {
  const ideMap = new Map<string, { users: Set<number>, generations: number }>();
  
  userSummaries.forEach(user => {
    Object.entries(user.ide_breakdown).forEach(([ide, count]) => {
      const current = ideMap.get(ide) || { users: new Set(), generations: 0 };
      current.users.add(user.user_id);
      current.generations += count;
      ideMap.set(ide, current);
    });
  });

  return Array.from(ideMap.entries())
    .map(([name, data]) => ({ 
      name, 
      users: data.users.size,
      generations: data.generations 
    }))
    .sort((a, b) => b.generations - a.generations);
}

function getFeatureDistribution(userSummaries: UserSummary[]) {
  const featureMap = new Map<string, number>();
  
  userSummaries.forEach(user => {
    Object.entries(user.feature_breakdown).forEach(([feature, count]) => {
      featureMap.set(feature, (featureMap.get(feature) || 0) + count);
    });
  });

  return Array.from(featureMap.entries())
    .map(([name, generations]) => ({ name, generations }))
    .sort((a, b) => b.generations - a.generations);
}

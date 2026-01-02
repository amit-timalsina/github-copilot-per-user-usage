import { CopilotEntry, UserSummary, OrgSummary, ParsedData, EngagementLevel, DailyActivity } from '@/types/copilot';

/**
 * Parse JSONL file content into array of CopilotEntry objects
 */
export function parseJSONL(content: string): { entries: CopilotEntry[], errors: string[] } {
  const lines = content.trim().split('\n');
  const entries: CopilotEntry[] = [];
  const errors: string[] = [];

  lines.forEach((line, index) => {
    if (!line.trim()) return; // Skip empty lines
    
    try {
      const entry = JSON.parse(line) as CopilotEntry;
      entries.push(entry);
    } catch (error) {
      errors.push(`Error parsing line ${index + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  });

  return { entries, errors };
}

/**
 * Aggregate entries by user to create user summaries
 */
export function aggregateByUser(entries: CopilotEntry[]): UserSummary[] {
  const userMap = new Map<number, CopilotEntry[]>();

  // Group entries by user_id
  entries.forEach(entry => {
    const userEntries = userMap.get(entry.user_id) || [];
    userEntries.push(entry);
    userMap.set(entry.user_id, userEntries);
  });

  // Process each user's entries
  const userSummaries: UserSummary[] = [];
  
  userMap.forEach((userEntries, userId) => {
    const summary = createUserSummary(userEntries);
    userSummaries.push(summary);
  });

  return userSummaries;
}

/**
 * Create a user summary from their entries
 */
function createUserSummary(entries: CopilotEntry[]): UserSummary {
  const firstEntry = entries[0];
  
  let total_interactions = 0;
  let total_generations = 0;
  let total_acceptances = 0;
  let total_loc_added = 0;
  let total_loc_deleted = 0;
  let total_loc_suggested_add = 0;
  let total_loc_suggested_delete = 0;
  let used_chat = false;
  let used_agent = false;

  const ideMap = new Map<string, number>();
  const languageMap = new Map<string, number>();
  const featureMap = new Map<string, number>();
  const dailyActivityMap = new Map<string, DailyActivity>();

  // Aggregate metrics
  entries.forEach(entry => {
    total_interactions += entry.user_initiated_interaction_count;
    total_generations += entry.code_generation_activity_count;
    total_acceptances += entry.code_acceptance_activity_count;
    total_loc_added += entry.loc_added_sum;
    total_loc_deleted += entry.loc_deleted_sum;
    total_loc_suggested_add += entry.loc_suggested_to_add_sum;
    total_loc_suggested_delete += entry.loc_suggested_to_delete_sum;

    if (entry.used_chat) used_chat = true;
    if (entry.used_agent) used_agent = true;

    // IDE breakdown
    entry.totals_by_ide.forEach(ide => {
      const current = ideMap.get(ide.ide) || 0;
      ideMap.set(ide.ide, current + ide.code_generation_activity_count);
    });

    // Language breakdown
    entry.totals_by_language_feature.forEach(lf => {
      const current = languageMap.get(lf.language) || 0;
      languageMap.set(lf.language, current + lf.code_generation_activity_count);
    });

    // Feature breakdown
    entry.totals_by_feature.forEach(feature => {
      const current = featureMap.get(feature.feature) || 0;
      featureMap.set(feature.feature, current + feature.code_generation_activity_count);
    });

    // Daily activity
    dailyActivityMap.set(entry.day, {
      date: entry.day,
      interactions: entry.user_initiated_interaction_count,
      generations: entry.code_generation_activity_count,
      acceptances: entry.code_acceptance_activity_count
    });
  });

  // Find primary IDE (most used)
  let primary_ide = 'Unknown';
  let maxIdeCount = 0;
  ideMap.forEach((count, ide) => {
    if (count > maxIdeCount) {
      maxIdeCount = count;
      primary_ide = ide;
    }
  });

  // Find primary language (most used)
  let primary_language = 'Unknown';
  let maxLangCount = 0;
  languageMap.forEach((count, language) => {
    if (count > maxLangCount) {
      maxLangCount = count;
      primary_language = language;
    }
  });

  // Calculate dates
  const dates = entries.map(e => e.day).sort();
  const first_active_date = dates[0];
  const last_active_date = dates[dates.length - 1];
  const days_active = new Set(dates).size;

  // Calculate acceptance rate
  const acceptance_rate = total_generations > 0 
    ? Math.round((total_acceptances / total_generations) * 100 * 10) / 10 
    : 0;

  // Determine engagement level
  const engagement_level = determineEngagementLevel(total_generations);

  // Convert maps to objects
  const ide_breakdown: Record<string, number> = {};
  ideMap.forEach((count, ide) => { ide_breakdown[ide] = count; });

  const language_breakdown: Record<string, number> = {};
  languageMap.forEach((count, lang) => { language_breakdown[lang] = count; });

  const feature_breakdown: Record<string, number> = {};
  featureMap.forEach((count, feature) => { feature_breakdown[feature] = count; });

  const daily_activity = Array.from(dailyActivityMap.values()).sort((a, b) => 
    a.date.localeCompare(b.date)
  );

  return {
    user_id: firstEntry.user_id,
    user_login: firstEntry.user_login,
    total_interactions,
    total_generations,
    total_acceptances,
    acceptance_rate,
    days_active,
    first_active_date,
    last_active_date,
    primary_ide,
    primary_language,
    used_chat,
    used_agent,
    engagement_level,
    total_loc_added,
    total_loc_deleted,
    total_loc_suggested_add,
    total_loc_suggested_delete,
    ide_breakdown,
    language_breakdown,
    feature_breakdown,
    daily_activity
  };
}

/**
 * Determine user engagement level based on total generations
 */
function determineEngagementLevel(totalGenerations: number): EngagementLevel {
  if (totalGenerations === 0) return 'Inactive';
  if (totalGenerations >= 100) return 'Power';
  if (totalGenerations >= 10) return 'Regular';
  return 'Light';
}

/**
 * Calculate organization-wide summary
 */
export function calculateOrgSummary(
  userSummaries: UserSummary[],
  totalLicensedUsers: number,
  entries: CopilotEntry[]
): OrgSummary {
  const activeUsers = userSummaries.filter(u => u.engagement_level !== 'Inactive').length;
  const inactiveUsers = totalLicensedUsers - activeUsers;

  const total_generations = userSummaries.reduce((sum, u) => sum + u.total_generations, 0);
  const total_acceptances = userSummaries.reduce((sum, u) => sum + u.total_acceptances, 0);

  const avg_acceptance_rate = total_generations > 0
    ? Math.round((total_acceptances / total_generations) * 100 * 10) / 10
    : 0;

  const activity_rate = totalLicensedUsers > 0
    ? Math.round((activeUsers / totalLicensedUsers) * 100 * 10) / 10
    : 0;

  // Find top IDE
  const ideMap = new Map<string, number>();
  userSummaries.forEach(user => {
    Object.entries(user.ide_breakdown).forEach(([ide, count]) => {
      ideMap.set(ide, (ideMap.get(ide) || 0) + count);
    });
  });
  const top_ide = Array.from(ideMap.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Unknown';

  // Find top language
  const languageMap = new Map<string, number>();
  userSummaries.forEach(user => {
    Object.entries(user.language_breakdown).forEach(([lang, count]) => {
      languageMap.set(lang, (languageMap.get(lang) || 0) + count);
    });
  });
  const top_language = Array.from(languageMap.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Unknown';

  // Get report dates
  const firstEntry = entries[0];
  const report_start_day = firstEntry?.report_start_day || '';
  const report_end_day = firstEntry?.report_end_day || '';

  // Engagement distribution
  const engagement_distribution = {
    power: userSummaries.filter(u => u.engagement_level === 'Power').length,
    regular: userSummaries.filter(u => u.engagement_level === 'Regular').length,
    light: userSummaries.filter(u => u.engagement_level === 'Light').length,
    inactive: inactiveUsers
  };

  return {
    total_licensed_users: totalLicensedUsers,
    active_users: activeUsers,
    inactive_users: inactiveUsers,
    activity_rate,
    total_generations,
    total_acceptances,
    avg_acceptance_rate,
    top_ide,
    top_language,
    report_start_day,
    report_end_day,
    engagement_distribution
  };
}

/**
 * Process JSONL content and return complete parsed data
 */
export function processData(content: string, totalLicensedUsers?: number): ParsedData {
  const { entries, errors } = parseJSONL(content);
  const userSummaries = aggregateByUser(entries);
  
  // If totalLicensedUsers not provided, assume all active users are licensed
  const licensedUsers = totalLicensedUsers || userSummaries.length;
  
  const orgSummary = calculateOrgSummary(userSummaries, licensedUsers, entries);

  return {
    entries,
    userSummaries,
    orgSummary,
    errors
  };
}

/**
 * Export user summaries to CSV
 */
export function exportToCSV(userSummaries: UserSummary[]): string {
  const headers = [
    'User Login',
    'User ID',
    'Engagement Level',
    'Total Interactions',
    'Total Generations',
    'Total Acceptances',
    'Acceptance Rate (%)',
    'Days Active',
    'First Active',
    'Last Active',
    'Primary IDE',
    'Primary Language',
    'Used Chat',
    'Used Agent',
    'LOC Added',
    'LOC Deleted'
  ];

  const rows = userSummaries.map(user => [
    user.user_login,
    user.user_id.toString(),
    user.engagement_level,
    user.total_interactions.toString(),
    user.total_generations.toString(),
    user.total_acceptances.toString(),
    user.acceptance_rate.toString(),
    user.days_active.toString(),
    user.first_active_date,
    user.last_active_date,
    user.primary_ide,
    user.primary_language,
    user.used_chat ? 'Yes' : 'No',
    user.used_agent ? 'Yes' : 'No',
    user.total_loc_added.toString(),
    user.total_loc_deleted.toString()
  ]);

  const csv = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');

  return csv;
}

/**
 * Download CSV file
 */
export function downloadCSV(csv: string, filename: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

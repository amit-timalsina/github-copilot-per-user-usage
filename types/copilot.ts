// Raw data types from GitHub Copilot JSONL export

export interface LastKnownVersion {
  sampled_at: string;
  plugin?: string;
  plugin_version?: string;
  ide_version?: string;
}

export interface TotalsByIDE {
  ide: string;
  user_initiated_interaction_count: number;
  code_generation_activity_count: number;
  code_acceptance_activity_count: number;
  loc_suggested_to_add_sum: number;
  loc_suggested_to_delete_sum: number;
  loc_added_sum: number;
  loc_deleted_sum: number;
  last_known_plugin_version?: LastKnownVersion;
  last_known_ide_version?: LastKnownVersion;
}

export interface TotalsByFeature {
  feature: string;
  user_initiated_interaction_count: number;
  code_generation_activity_count: number;
  code_acceptance_activity_count: number;
  loc_suggested_to_add_sum: number;
  loc_suggested_to_delete_sum: number;
  loc_added_sum: number;
  loc_deleted_sum: number;
}

export interface TotalsByLanguageFeature {
  language: string;
  feature: string;
  code_generation_activity_count: number;
  code_acceptance_activity_count: number;
  loc_suggested_to_add_sum: number;
  loc_suggested_to_delete_sum: number;
  loc_added_sum: number;
  loc_deleted_sum: number;
}

export interface TotalsByLanguageModel {
  language: string;
  model: string;
  code_generation_activity_count: number;
  code_acceptance_activity_count: number;
  loc_suggested_to_add_sum: number;
  loc_suggested_to_delete_sum: number;
  loc_added_sum: number;
  loc_deleted_sum: number;
}

export interface TotalsByModelFeature {
  model: string;
  feature: string;
  user_initiated_interaction_count: number;
  code_generation_activity_count: number;
  code_acceptance_activity_count: number;
  loc_suggested_to_add_sum: number;
  loc_suggested_to_delete_sum: number;
  loc_added_sum: number;
  loc_deleted_sum: number;
}

export interface CopilotEntry {
  report_start_day: string;
  report_end_day: string;
  day: string;
  enterprise_id: string;
  user_id: number;
  user_login: string;
  user_initiated_interaction_count: number;
  code_generation_activity_count: number;
  code_acceptance_activity_count: number;
  totals_by_ide: TotalsByIDE[];
  totals_by_feature: TotalsByFeature[];
  totals_by_language_feature: TotalsByLanguageFeature[];
  totals_by_language_model: TotalsByLanguageModel[];
  totals_by_model_feature: TotalsByModelFeature[];
  used_agent: boolean;
  used_chat: boolean;
  loc_suggested_to_add_sum: number;
  loc_suggested_to_delete_sum: number;
  loc_added_sum: number;
  loc_deleted_sum: number;
}

// Processed/aggregated types

export type EngagementLevel = 'Power' | 'Regular' | 'Light' | 'Inactive';

export interface UserSummary {
  user_id: number;
  user_login: string;
  total_interactions: number;
  total_generations: number;
  total_acceptances: number;
  acceptance_rate: number;
  days_active: number;
  first_active_date: string;
  last_active_date: string;
  primary_ide: string;
  primary_language: string;
  used_chat: boolean;
  used_agent: boolean;
  engagement_level: EngagementLevel;
  total_loc_added: number;
  total_loc_deleted: number;
  total_loc_suggested_add: number;
  total_loc_suggested_delete: number;
  ide_breakdown: Record<string, number>; // IDE name -> generation count
  language_breakdown: Record<string, number>; // Language -> generation count
  feature_breakdown: Record<string, number>; // Feature -> generation count
  daily_activity: DailyActivity[];
}

export interface DailyActivity {
  date: string;
  interactions: number;
  generations: number;
  acceptances: number;
}

export interface OrgSummary {
  total_licensed_users: number;
  active_users: number;
  inactive_users: number;
  activity_rate: number; // active / total * 100
  total_generations: number;
  total_acceptances: number;
  avg_acceptance_rate: number;
  top_ide: string;
  top_language: string;
  report_start_day: string;
  report_end_day: string;
  engagement_distribution: {
    power: number;
    regular: number;
    light: number;
    inactive: number;
  };
}

export interface ParsedData {
  entries: CopilotEntry[];
  userSummaries: UserSummary[];
  orgSummary: OrgSummary;
  errors: string[];
}

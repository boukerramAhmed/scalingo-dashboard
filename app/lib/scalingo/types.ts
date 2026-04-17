export type ScalingoApp = {
  id: string;
  name: string;
  region: string;
  status: string;
  url?: string;
  git_url?: string;
  created_at: string;
  updated_at: string;
  last_deployed_at?: string | null;
  owner?: { username?: string; email?: string };
  stack?: { name?: string; description?: string };
  project?: { id: string; name: string } | null;
};

export type ScalingoProject = {
  id: string;
  name: string;
  default?: boolean;
  created_at: string;
  updated_at: string;
  owner?: {
    id?: string;
    username?: string;
    email?: string;
  };
};

export type ScalingoVariable = {
  id?: string;
  name: string;
  value: string;
};

export type ScalingoEvent = {
  id: string;
  type: string;
  created_at: string;
  user?: { username?: string; email?: string };
  type_data?: Record<string, unknown>;
};

export type ScalingoContainer = {
  id?: string;
  name: string;
  amount: number;
  size: string;
};

export type Pagination = {
  current_page: number;
  total_pages?: number;
  total_count?: number;
  next_page?: number | null;
  prev_page?: number | null;
};

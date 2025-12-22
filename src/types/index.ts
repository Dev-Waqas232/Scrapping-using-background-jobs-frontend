export type Status = "pending" | "processing" | "completed" | "failed";

export interface Doc {
  id: string;
  original_file_name: string;
  modified_file_name: string;
  status: Status;
  created_at: string;
  updated_at: string;
}

export interface Url {
  id: string;
  original_link: string;
  status: Status;
  created_at: string;
  updated_at: string;
}

// Shared interface for node data
export interface NodeData {
  label: string;
  description?: string;
  icon?: string;
  expanded?: boolean;
  config?: any;
}

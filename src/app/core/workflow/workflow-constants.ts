import { NodeType } from './workflow-manager';

export const NODE_TYPE_CONFIG: Record<NodeType, {
  color: string;
  icon: string;
  label: string;
  description: string;
}> = {
  audience: {
    color: '#3b5fe0',
    icon: 'users',
    label: 'Audience',
    description: 'Target segment',
  },
  filter: {
    color: '#e07b24',
    icon: 'filter',
    label: 'Filter',
    description: 'Apply conditions',
  },
  split: {
    color: '#8b45d6',
    icon: 'git-fork',
    label: 'Split',
    description: 'A/B test traffic',
  },
  action: {
    color: '#1a9a6b',
    icon: 'zap',
    label: 'Action',
    description: 'Send email / SMS',
  },
  wait: {
    color: '#d4a017',
    icon: 'clock',
    label: 'Wait',
    description: 'Delay execution',
  },
  end: {
    color: '#6b7280',
    icon: 'circle-stop',
    label: 'End',
    description: 'Terminate flow',
  },
};

export const NODE_WIDTH = 192;
export const NODE_HEIGHT = 68;
export const CONNECTOR_RADIUS = 7;

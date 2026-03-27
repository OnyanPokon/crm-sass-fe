export const STATUS_TYPES = {
  INSTANT: 'INSTANT',
  SCHEDULED: 'SCHEDULED',
  RECURRING: 'RECURRING'
} as const;

export const STATUS_STATUS = {
  PENDING: 'PENDING',
  SENT: 'SENT',
  FAILED: 'FAILED',
  SUCCESS: 'SUCCESS'
} as const;

export const MESSAGE_TYPE = {
  TEXT: 'text',
  IMAGE: 'image',
  VIDEO: 'video',
  VOICE: 'voice',
  FILE: 'file'
} as const;

export default { STATUS_TYPES, STATUS_STATUS, MESSAGE_TYPE };

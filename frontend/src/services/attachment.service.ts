import { request } from './client';

export type AttachmentPresign = { filename: string; content_type: string; size: number };
export type AttachmentInfo = { id: string; filename: string; content_type: string; size: number };
export type PresignedAttachment = { attachment_id: string; upload_url: string; expires_in: number };

export const attachmentService = {
  presign: (payload: AttachmentPresign) =>
    request<PresignedAttachment>('/attachments/presign', { method: 'POST', body: JSON.stringify(payload) }),
  get: (id: string) => request<AttachmentInfo>(`/attachments/${encodeURIComponent(id)}`),
};

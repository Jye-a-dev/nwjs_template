import { z } from 'zod';

export {
  PingRequestSchema,
  PingResponseSchema,
  SystemInfoRequestSchema,
  SystemInfoResponseSchema,
} from '@/shared/ipc-contracts';

export const PingFormSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập nội dung ping')
    .max(120, 'Nội dung tối đa 120 ký tự'),
});

export type PingFormValues = z.infer<typeof PingFormSchema>;

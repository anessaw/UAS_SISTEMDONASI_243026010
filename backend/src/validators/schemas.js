const { z } = require('zod');

const roleEnum = z.enum(['Koordinator', 'Relawan', 'Donatur']);
const publicRegisterRoleEnum = z.enum(['Donatur', 'Relawan']);
const statusEnum = z.enum(['pending', 'success', 'gagal']);

const passwordPolicy = z.string()
  .min(8, 'Password minimal 8 karakter')
  .regex(/[A-Z]/, 'Password wajib memiliki huruf besar')
  .regex(/[a-z]/, 'Password wajib memiliki huruf kecil')
  .regex(/[0-9]/, 'Password wajib memiliki angka')
  .regex(/[^A-Za-z0-9]/, 'Password wajib memiliki simbol');

const loginSchema = z.object({
  email: z.string().email('Format email tidak valid').max(100),
  password: z.string().min(1, 'Password wajib diisi'),
  role: roleEnum
});

const registerSchema = z.object({
  name: z.string().min(3, 'Nama minimal 3 karakter').max(100),
  email: z.string().email('Format email tidak valid').max(100),
  password: passwordPolicy,
  role: publicRegisterRoleEnum,
  phone: z.string().max(20).optional().nullable(),
  address: z.string().max(500).optional().nullable()
});

const registerDonorSchema = registerSchema.omit({ role: true });

const userSchema = z.object({
  name: z.string().min(3).max(100),
  email: z.string().email().max(100),
  password: passwordPolicy.optional().or(z.literal('')),
  role: roleEnum,
  phone: z.string().max(20).optional().nullable(),
  address: z.string().max(500).optional().nullable()
});

const profileSchema = z.object({
  name: z.string().min(3, 'Nama minimal 3 karakter').max(100),
  email: z.string().email('Format email tidak valid').max(100),
  phone: z.string().max(20).optional().nullable(),
  address: z.string().max(500).optional().nullable(),
  password: passwordPolicy.optional().or(z.literal(''))
});

const programSchema = z.object({
  name: z.string().min(3).max(150),
  description: z.string().min(5),
  target_amount: z.coerce.number().positive(),
  location: z.string().max(150).optional().nullable(),
  photo_url: z.string().max(500).optional().nullable(),
  start_date: z.string().min(8),
  end_date: z.string().min(8)
}).refine((data) => new Date(data.end_date) >= new Date(data.start_date), {
  message: 'Tanggal selesai tidak boleh lebih awal dari tanggal mulai',
  path: ['end_date']
});

const donationSchema = z.object({
  program_id: z.coerce.number().int().positive(),
  amount: z.coerce.number().positive(),
  payment_method: z.string().min(3).max(50)
});

const donationStatusSchema = z.object({ status: statusEnum });

const reportSchema = z.object({
  program_id: z.coerce.number().int().positive(),
  title: z.string().min(3).max(150),
  description: z.string().min(5),
  activity_date: z.string().min(8, 'Tanggal kegiatan wajib diisi'),
  photo_url: z.string().max(500).optional().nullable()
});

const financialReportSchema = z.object({
  program_id: z.coerce.number().int().positive(),
  total_expense: z.coerce.number().min(0),
  report_date: z.string().min(8),
  description: z.string().min(5)
});

module.exports = {
  roleEnum,
  publicRegisterRoleEnum,
  statusEnum,
  loginSchema,
  registerSchema,
  registerDonorSchema,
  userSchema,
  profileSchema,
  programSchema,
  donationSchema,
  donationStatusSchema,
  reportSchema,
  financialReportSchema
};

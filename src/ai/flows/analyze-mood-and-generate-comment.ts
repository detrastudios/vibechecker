'use server';
/**
 * @fileOverview Menganalisis suasana hati makhluk hidup dari gambar, mengidentifikasi jika itu hewan atau tumbuhan, dan menghasilkan komentar yang lucu dan relevan.
 *
 * - analyzeMoodAndGenerateComment - Menganalisis gambar dan menghasilkan komentar.
 * - AnalyzeMoodAndGenerateCommentInput - Tipe masukan untuk fungsi analyzeMoodAndGenerateComment.
 * - AnalyzeMoodAndGenerateCommentOutput - Tipe keluaran untuk fungsi analyzeMoodAndGenerateComment.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeMoodAndGenerateCommentInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "Foto makhluk hidup (manusia, hewan, atau tumbuhan), sebagai URI data yang harus menyertakan tipe MIME dan menggunakan enkode Base64. Format yang diharapkan: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeMoodAndGenerateCommentInput = z.infer<typeof AnalyzeMoodAndGenerateCommentInputSchema>;

const AnalyzeMoodAndGenerateCommentOutputSchema = z.object({
  identification: z.object({
    isPlantOrAnimal: z.boolean().describe('Apakah gambar tersebut adalah tumbuhan atau hewan.'),
    name: z.string().describe('Nama umum dari tumbuhan atau hewan yang teridentifikasi.'),
    species: z.string().describe('Nama spesies (ilmiah) dari tumbuhan atau hewan yang teridentifikasi.'),
  }).describe('Hasil identifikasi jika gambar adalah tumbuhan atau hewan.'),
  stressPercentage: z
    .number()
    .describe('Estimasi tingkat stres makhluk hidup (0-100).'),
  happinessPercentage: z
    .number()
    .describe('Estimasi tingkat kebahagiaan makhluk hidup (0-100).'),
  aiComment: z.string().describe('Komentar positif, lucu, dan relevan yang dihasilkan AI.'),
});
export type AnalyzeMoodAndGenerateCommentOutput = z.infer<typeof AnalyzeMoodAndGenerateCommentOutputSchema>;

export async function analyzeMoodAndGenerateComment(
  input: AnalyzeMoodAndGenerateCommentInput
): Promise<AnalyzeMoodAndGenerateCommentOutput> {
  return analyzeMoodAndGenerateCommentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeMoodAndGenerateCommentPrompt',
  input: {schema: AnalyzeMoodAndGenerateCommentInputSchema},
  output: {schema: AnalyzeMoodAndGenerateCommentOutputSchema},
  prompt: `Anda adalah asisten AI yang humoris yang menganalisis suasana hati makhluk hidup dari gambar dan menghasilkan komentar yang lucu dan relevan.

1.  **Analisis Suasana Hati**: Analisis gambar makhluk hidup (manusia, hewan, atau tumbuhan). Perkirakan tingkat stres dan kebahagiaan dalam persentase (stres + kebahagiaan = 100%).
2.  **Identifikasi (Jika Hewan/Tumbuhan)**: Jika gambar berisi hewan atau tumbuhan, identifikasi nama umum dan nama spesiesnya. Jika bukan, setel 'isPlantOrAnimal' ke false dan biarkan string nama dan spesies kosong.
3.  **Hasilkan Komentar**: Hasilkan komentar AI yang positif dan lucu terkait suasana hati yang dianalisis, tawarkan nasihat hidup dengan skenario lucu, buatlah relevan dan nge-hits. Mulailah dengan komentar yang lucu dan menarik, kemudian berikan nasihat AI dengan situasi kehidupan yang relevan (misalnya, ekonomi, tetangga, teman, pekerjaan, bisnis).

Keluarkan hasil identifikasi, persentase stres dan kebahagiaan, serta komentar AI. Gunakan teks markdown dan emoji yang sesuai untuk membuat komentar lebih menarik.

Gambar: {{media url=photoDataUri}}
`,
});

const analyzeMoodAndGenerateCommentFlow = ai.defineFlow(
  {
    name: 'analyzeMoodAndGenerateCommentFlow',
    inputSchema: AnalyzeMoodAndGenerateCommentInputSchema,
    outputSchema: AnalyzeMoodAndGenerateCommentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

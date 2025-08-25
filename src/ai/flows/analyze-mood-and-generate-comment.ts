'use server';
/**
 * @fileOverview Analyzes the mood of a living being from an image and generates a humorous, relatable comment.
 *
 * - analyzeMoodAndGenerateComment - Analyzes the image and generates a comment.
 * - AnalyzeMoodAndGenerateCommentInput - The input type for the analyzeMoodAndGenerateComment function.
 * - AnalyzeMoodAndGenerateCommentOutput - The return type for the analyzeMoodAndGenerateComment function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeMoodAndGenerateCommentInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a living being (human, animal, or plant), as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeMoodAndGenerateCommentInput = z.infer<typeof AnalyzeMoodAndGenerateCommentInputSchema>;

const AnalyzeMoodAndGenerateCommentOutputSchema = z.object({
  stressPercentage: z
    .number()
    .describe('The estimated stress level of the living being (0-100).'),
  happinessPercentage: z
    .number()
    .describe('The estimated happiness level of the living being (0-100).'),
  aiComment: z.string().describe('A positive, humorous, and relatable AI-generated comment.'),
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
  prompt: `You are a humorous AI assistant that analyzes the mood of living beings from images and generates funny, relatable comments.

Analyze the image of the living being. Estimate the stress and happiness levels as percentages (stress + happiness = 100%).
Generate a positive and humorous AI comment related to the analyzed mood, offering life advice with funny scenarios, making it relatable and ngehok.
Start with a funny, engaging comment, then provide AI advice with relatable life situations (e.g., economy, neighbors, friends, work, business).

Output the stress and happiness percentages and the AI comment. Use markdown text and appropriate emojis to make the comment more engaging.

Image: {{media url=photoDataUri}}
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

// Prioritize Urgent Requests
'use server';
/**
 * @fileOverview An AI agent that analyzes incoming contact form submissions and prioritizes urgent requests.
 *
 * - prioritizeUrgentRequests - A function that prioritizes urgent requests based on contact form submissions.
 * - PrioritizeUrgentRequestsInput - The input type for the prioritizeUrgentRequests function.
 * - PrioritizeUrgentRequestsOutput - The return type for the prioritizeUrgentRequests function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PrioritizeUrgentRequestsInputSchema = z.object({
  submissionText: z.string().describe('The contact form submission text.'),
});
export type PrioritizeUrgentRequestsInput = z.infer<typeof PrioritizeUrgentRequestsInputSchema>;

const PrioritizeUrgentRequestsOutputSchema = z.object({
  isUrgent: z.boolean().describe('Whether the request is urgent or not.'),
  urgencyReason: z.string().describe('The reason why the request is urgent, if applicable.'),
});
export type PrioritizeUrgentRequestsOutput = z.infer<typeof PrioritizeUrgentRequestsOutputSchema>;

export async function prioritizeUrgentRequests(input: PrioritizeUrgentRequestsInput): Promise<PrioritizeUrgentRequestsOutput> {
  return prioritizeUrgentRequestsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'prioritizeUrgentRequestsPrompt',
  input: {schema: PrioritizeUrgentRequestsInputSchema},
  output: {schema: PrioritizeUrgentRequestsOutputSchema},
  prompt: `You are a customer support AI assistant. Your task is to analyze incoming contact form submissions and determine if they are urgent.
  A request is considered urgent if it contains critical issues that need immediate attention, such as service outages, security breaches, or significant business impact.

  Analyze the following submission text:
  {{submissionText}}

  Based on the submission text, determine if the request is urgent. If it is, explain the reason for the urgency.
  Return a JSON object with the following format:
  {
    "isUrgent": true or false,
    "urgencyReason": "Reason for urgency, if applicable. Otherwise, leave blank."
  }`,
});

const prioritizeUrgentRequestsFlow = ai.defineFlow(
  {
    name: 'prioritizeUrgentRequestsFlow',
    inputSchema: PrioritizeUrgentRequestsInputSchema,
    outputSchema: PrioritizeUrgentRequestsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

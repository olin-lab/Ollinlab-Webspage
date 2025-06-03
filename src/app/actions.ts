
// src/app/actions.ts
'use server';

import { contactFormSchema, ContactFormValues } from '@/lib/schemas';
import { prioritizeUrgentRequests, PrioritizeUrgentRequestsInput } from '@/ai/flows/prioritize-urgent-requests';
import { suggestUseCases, SuggestUseCasesInput } from '@/ai/flows/suggest-use-cases';

export async function handleContactSubmission(values: ContactFormValues) {
  const validatedFields = contactFormSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid input.", success: false, isUrgent: false, reason: "" };
  }

  const { name, email, message } = validatedFields.data;
  const submissionText = `Name: ${name}\nEmail: ${email}\nMessage: ${message}`;

  try {
    const aiInput: PrioritizeUrgentRequestsInput = { submissionText };
    const result = await prioritizeUrgentRequests(aiInput);
    // TODO: Save the contact message to a database or send an email here
    console.log("Contact form submitted:", { name, email, message, aiPrioritization: result });
    return { success: true, isUrgent: result.isUrgent, reason: result.urgencyReason || "" };
  } catch (error) {
    console.error("Error processing contact submission:", error);
    return { error: "Failed to process your request. Please try again.", success: false, isUrgent: false, reason: "" };
  }
}

export async function getAIUseCases() {
  const input: SuggestUseCasesInput = {
    companyDescription: "Grafalia specializes in advanced document parsing and structuring unstructured data into valuable, actionable insights. We help businesses unlock the potential hidden within their documents, improving efficiency and decision-making.",
    industryTrends: "Current trends include the increasing demand for automated data extraction from diverse document formats (PDFs, scans, images), the need for AI-powered classification and understanding of document content, and the growing importance of data security and compliance in document processing. Businesses are looking for solutions that can handle complex layouts, multilingual documents, and provide structured output compatible with various downstream systems."
  };

  try {
    const result = await suggestUseCases(input);
    return result.useCaseSuggestions;
  } catch (error) {
    let errorMessage = "An unknown error occurred while fetching AI use cases.";
    let errorStack;

    if (error instanceof Error) {
      errorMessage = error.message;
      errorStack = error.stack;
    } else if (typeof error === 'string') {
      errorMessage = error;
    } else if (typeof error === 'object' && error !== null) {
      // Attempt to get a message property or stringify
      errorMessage = (error as {message?: string}).message || JSON.stringify(error);
    }
    
    console.error(
        "Error fetching AI use cases. Details:",
        `Message: ${errorMessage}`,
        errorStack ? `Stack: ${errorStack}` : "No stack available.",
        "Raw error object:", error
    );
    return [];
  }
}


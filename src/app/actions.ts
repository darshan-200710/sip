"use server";

import { adjustSipAmount, type DynamicSipAdjustmentInput } from "@/ai/flows/dynamic-sip-adjustment";

export async function getDynamicSipAdjustment(input: DynamicSipAdjustmentInput) {
  try {
    const result = await adjustSipAmount(input);
    return { success: true, data: result };
  } catch (error) {
    console.error("Error in getDynamicSipAdjustment:", error);
    let errorMessage = "An unknown error occurred while getting the SIP adjustment from AI.";
    if (error instanceof Error) {
        errorMessage = error.message;
    }
    return { success: false, error: errorMessage };
  }
}

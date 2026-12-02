import "server-only";

import type { z } from "zod";

import { getDb } from "@/db/client";
import type { Actor } from "@/modules/auth/policy";

import {
  adminAssistantOverview,
  type ChatReply,
  chatMessageInput,
  feedbackInput,
  handleVisitorQuestion,
  recordAssistantFeedback,
} from "./service";

export const adminAssistantData = (actor: Actor) => adminAssistantOverview(getDb(), actor);
export const submitAssistantFeedback = (input: z.output<typeof feedbackInput>) =>
  recordAssistantFeedback(getDb(), input);
export const askVisitorAssistant = (
  input: z.output<typeof chatMessageInput>,
  ip: string,
): Promise<ChatReply> => handleVisitorQuestion(getDb(), input, ip);

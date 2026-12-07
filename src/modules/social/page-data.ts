import "server-only";

import { getDb } from "@/db/client";

import { listAdminSocialPosts, listPublicSocialPosts } from "./service";

export const publicSocialPosts = (platform?: string) => listPublicSocialPosts(getDb(), platform);
export const adminSocialPosts = () => listAdminSocialPosts(getDb());

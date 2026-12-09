import "server-only";

import { getDb } from "@/db/client";
import { isStaticDataMode } from "@/modules/shared/static-mode";
import { staticPublicSocialPosts } from "@/modules/shared/static-store";

import { listAdminSocialPosts, listPublicSocialPosts } from "./service";

export const publicSocialPosts = async (platform?: string) =>
  isStaticDataMode() ? staticPublicSocialPosts(platform) : listPublicSocialPosts(getDb(), platform);
export const adminSocialPosts = () => listAdminSocialPosts(getDb());

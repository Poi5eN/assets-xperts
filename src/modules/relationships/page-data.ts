import "server-only";

import { isStaticDataMode } from "@/modules/shared/static-mode";
import { staticPublicRelationships } from "@/modules/shared/static-store";

import * as service from "./service";

export const publicRelationships = async () =>
  isStaticDataMode() ? staticPublicRelationships() : service.listPublicRelationships();
export const adminRelationships = () => service.listAdminRelationships();

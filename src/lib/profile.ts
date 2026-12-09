import profileJson from "@content/profile.json";
import { profileSchema } from "@/content/profile.schema";

export const profile = profileSchema.parse(profileJson);

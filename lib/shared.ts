// Shared schemas, types and helpers used by both client and server code.
// This file must stay free of Node-only or React-only imports so it can be
// loaded everywhere.

import { z } from "zod";

// ---------------------------------------------------------------------------
// Generic / Common
// ---------------------------------------------------------------------------

export const emptyInputSchema = z.object({}).strict();

export const apiErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
});

// ---------------------------------------------------------------------------
// Roles
// ---------------------------------------------------------------------------

const ROLE_ORDER = { VIEWER: 0, EDITOR: 1, OWNER: 2 } as const;
export const roleSchema = z.enum(["VIEWER", "EDITOR", "OWNER"]);
export type Role = z.infer<typeof roleSchema>;

export function hasMinimumRole(role: Role, minimum: Role): boolean {
  return ROLE_ORDER[role] >= ROLE_ORDER[minimum];
}

// ---------------------------------------------------------------------------
// Auth & Environment
// ---------------------------------------------------------------------------

export const authEnvironmentSchema = z.object({
  BETTER_AUTH_URL: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().min(1),
  GOOGLE_CLIENT_ID: z.string().optional().default(""),
  GOOGLE_CLIENT_SECRET: z.string().optional().default(""),
  GITHUB_CLIENT_ID: z.string().optional().default(""),
  GITHUB_CLIENT_SECRET: z.string().optional().default(""),
  BETTER_AUTH_API_KEY: z.string().optional().default(""),
});

export function safeReturnPath(path: string | undefined): string {
  if (!path || !path.startsWith("/") || path.startsWith("//")) {
    return "/projects";
  }
  return path;
}

export const authQuerySchema = z.record(z.string(), z.string());

export const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password.").max(128),
  callbackURL: z.string().optional(),
  rememberMe: z.boolean().optional(),
});
export const authSignInSchema = signInSchema;

export const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter your name.")
    .max(80, "Name must be at most 80 characters."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(10, "Password must be at least 10 characters.")
    .max(128, "Password must be at most 128 characters."),
  callbackURL: z.string().optional(),
});
export const authSignUpSchema = signUpSchema;

export const authSocialSignInSchema = z.object({
  provider: z.enum(["google", "github"]),
  callbackURL: z.string().optional(),
});

// ---------------------------------------------------------------------------
// Project IDs & Params
// ---------------------------------------------------------------------------

export const projectIdSchema = z.string().min(1).max(100);

export const projectParamsSchema = z.object({
  projectId: projectIdSchema,
});

export const itemParamsSchema = z.object({
  projectId: projectIdSchema,
  itemId: z.string().min(1).max(100),
});

export const itemPageParamsSchema = itemParamsSchema;

export const inviteParamsSchema = z.object({
  code: z.string().min(1).max(100),
});

export const imageParamsSchema = z.object({
  projectId: projectIdSchema,
  itemId: z.string().min(1).max(100),
  imageKey: z.string().min(1).max(120),
});

// ---------------------------------------------------------------------------
// Code Languages & Editor Settings
// ---------------------------------------------------------------------------

export const codeLanguages = [
  { id: "javascript", label: "JavaScript" },
  { id: "python", label: "Python" },
  { id: "cpp", label: "C++" },
  { id: "java", label: "Java" },
] as const;

export const executableLanguageSchema = z.enum([
  "python",
  "javascript",
  "cpp",
  "java",
]);
export type CodeLanguage = z.infer<typeof executableLanguageSchema>;

export const codeFontSizeSchema = z.coerce.number().int().min(10).max(28);
export const codeStdinSchema = z.string().max(64 * 1024);

// ---------------------------------------------------------------------------
// Tree Items
// ---------------------------------------------------------------------------

const itemTypeSchema = z.enum(["PAGE", "CODE", "FOLDER"]);

export const treeItemSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  parentId: z.string().nullable(),
  type: itemTypeSchema,
  title: z.string(),
  language: executableLanguageSchema.nullable(),
  order: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type TreeItem = z.infer<typeof treeItemSchema>;

export const createItemSchema = z.object({
  parentId: z.string().min(1).max(100).nullable().default(null),
  type: itemTypeSchema,
  title: z
    .string()
    .trim()
    .min(1, "Enter a title.")
    .max(120, "Title must be at most 120 characters."),
  language: executableLanguageSchema.nullable().optional(),
});
export type CreateItemInput = z.infer<typeof createItemSchema>;

export const updateItemSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("rename"),
    title: z
      .string()
      .trim()
      .min(1, "Enter a title.")
      .max(120, "Title must be at most 120 characters."),
  }),
  z.object({
    action: z.literal("language"),
    language: executableLanguageSchema,
  }),
  z.object({
    action: z.literal("move"),
    parentId: z.string().min(1).max(100).nullable(),
    index: z.number().int().min(0),
  }),
]);
export type UpdateItemInput = z.infer<typeof updateItemSchema>;

export const itemResponseSchema = z.object({
  item: treeItemSchema,
});

export const itemsResponseSchema = z.object({
  items: z.array(treeItemSchema),
});

export const deleteItemsResponseSchema = z.object({
  deletedIds: z.array(z.string()),
});

// ---------------------------------------------------------------------------
// Projects & Invites
// ---------------------------------------------------------------------------

export const projectSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  role: roleSchema,
  createdAt: z.string(),
});
export type ProjectSummary = z.infer<typeof projectSummarySchema>;

export const projectDetailsSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: roleSchema,
  createdAt: z.string(),
  members: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      image: z.string().nullable(),
      role: roleSchema,
    }),
  ),
});
export type ProjectDetails = z.infer<typeof projectDetailsSchema>;

export const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter a project name.")
    .max(80, "Project name must be at most 80 characters."),
});
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export const updateProjectSchema = createProjectSchema;

export const projectsResponseSchema = z.object({
  projects: z.array(projectSummarySchema),
});

export const createdProjectResponseSchema = z.object({
  project: projectSummarySchema,
});

export const projectResponseSchema = z.object({
  project: projectDetailsSchema,
});

export const createInviteSchema = z.object({
  role: z.enum(["EDITOR", "VIEWER"]),
  expiresInDays: z.number().int().min(1).max(30),
});
export type CreateInviteInput = z.infer<typeof createInviteSchema>;

export const inviteResponseSchema = z.object({
  invite: z.object({
    code: z.string(),
    role: roleSchema,
    expiresAt: z.string(),
    url: z.string(),
  }),
});

export const invitePreviewResponseSchema = z.object({
  invite: z.object({
    projectId: z.string(),
    projectName: z.string(),
    role: roleSchema,
    expiresAt: z.string(),
    isMember: z.boolean(),
  }),
});

export const joinInviteResponseSchema = z.object({
  projectId: z.string(),
  role: roleSchema,
});

// ---------------------------------------------------------------------------
// Realtime Presence
// ---------------------------------------------------------------------------

const COLORS = [
  "#e57373",
  "#f06292",
  "#ba68c8",
  "#9575cd",
  "#7986cb",
  "#64b5f6",
  "#4fc3f7",
  "#4dd0e1",
  "#4db6ac",
  "#81c784",
  "#aed581",
  "#dce775",
  "#fff176",
  "#ffd54f",
  "#ffb74d",
  "#ff8a65",
];

export function userColor(userId: string): string {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = (hash * 31 + userId.charCodeAt(i)) | 0;
  }
  return COLORS[Math.abs(hash) % COLORS.length]!;
}

export const realtimeUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string(),
  image: z.string().nullish(),
});
export type RealtimeUser = z.infer<typeof realtimeUserSchema>;

export function realtimeUser(user: {
  id: string;
  name: string;
  image?: string | null | undefined;
}): RealtimeUser {
  return {
    id: user.id,
    name: user.name.trim().slice(0, 80) || "Collaborator",
    color: userColor(user.id),
    ...(user.image !== undefined ? { image: user.image } : {}),
  };
}

export const awarenessStateSchema = z.object({
  user: realtimeUserSchema,
});

export const realtimeDocumentNameSchema = z
  .string()
  .min(1)
  .regex(/^item:.+$/);

export type PresenceMember = {
  user: RealtimeUser;
  itemIds: string[];
  viewingOverview: boolean;
};

export const presenceUpdateSchema = z.object({
  projectId: z.string().min(1),
  itemId: z.string().nullable(),
});

export const presenceUpdateAckSchema = z.union([
  z.object({ ok: z.literal(true) }),
  z.object({
    ok: z.literal(false),
    error: z.object({ code: z.string(), message: z.string() }),
  }),
]);
export type PresenceUpdateAck = z.infer<typeof presenceUpdateAckSchema>;

export const projectPresenceSchema = z.object({
  projectId: z.string(),
  users: z.array(
    z.object({
      user: realtimeUserSchema,
      itemIds: z.array(z.string()),
      viewingOverview: z.boolean(),
    }),
  ),
});
export type ProjectPresence = z.infer<typeof projectPresenceSchema>;

// ---------------------------------------------------------------------------
// Chat
// ---------------------------------------------------------------------------

export const chatMessageSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  body: z.string(),
  createdAt: z.string(),
  user: z.object({
    id: z.string(),
    name: z.string(),
    color: z.string(),
  }),
});
export type ChatMessage = z.infer<typeof chatMessageSchema>;

export const chatSendSchema = z.object({
  projectId: z.string().min(1),
  clientMessageId: z.string().min(1).max(100),
  body: z.string().min(1).max(2000),
});
export type ChatSend = z.infer<typeof chatSendSchema>;

export const chatSendAckSchema = z.union([
  z.object({ ok: z.literal(true), message: chatMessageSchema }),
  z.object({
    ok: z.literal(false),
    error: z.object({ code: z.string(), message: z.string() }),
    retryAfter: z.number().optional(),
  }),
]);
export type ChatSendAck = z.infer<typeof chatSendAckSchema>;

export const chatTypingSchema = z.object({
  projectId: z.string().min(1),
  typing: z.boolean(),
});

export const chatTypingEventSchema = z.object({
  projectId: z.string(),
  users: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      color: z.string(),
    }),
  ),
});
export type ChatTypingEvent = z.infer<typeof chatTypingEventSchema>;

export const chatHistoryQuerySchema = z.object({
  before: z.string().min(1).max(100).optional(),
});

export const chatHistoryResponseSchema = z.object({
  messages: z.array(chatMessageSchema),
  nextCursor: z.string().nullable(),
});

// ---------------------------------------------------------------------------
// Code Runs
// ---------------------------------------------------------------------------

export const MAX_RUN_OUTPUT_BYTES = 64 * 1024;
export const RUN_DEADLINE_MS = 30_000;
export const RUN_LEASE_MS = 60_000;

export const runInputSchema = z.object({
  projectId: projectIdSchema,
  itemId: z.string().min(1).max(100),
  language: executableLanguageSchema,
  sourceCode: z.string().max(256 * 1024),
  stdin: codeStdinSchema,
});
export type RunInput = z.infer<typeof runInputSchema>;

export const runSchema = z.object({
  id: z.string(),
  itemId: z.string(),
  userId: z.string(),
  userName: z.string(),
  language: z.string(),
  sourceCode: z.string(),
  stdin: z.string(),
  status: z.enum(["RUNNING", "FINISHED", "FAILED"]),
  statusLabel: z.string(),
  judge0Status: z.number().nullable().optional().default(null),
  stdout: z.string().nullable(),
  stderr: z.string().nullable(),
  compileOutput: z.string().nullable(),
  exitCode: z.number().nullable(),
  durationMs: z.number().nullable(),
  outputTruncated: z.boolean(),
  createdAt: z.string(),
  finishedAt: z.string().nullable(),
});
export type CodeRun = z.infer<typeof runSchema>;

export const runResponseSchema = z.object({
  run: runSchema,
});

export const runHistoryQuerySchema = z.object({
  before: z.string().min(1).max(100).optional(),
});

export const runHistoryResponseSchema = z.object({
  runs: z.array(runSchema),
  nextCursor: z.string().nullable(),
});

export const runEventSchema = z.object({
  projectId: z.string(),
  itemId: z.string(),
  runId: z.string(),
  changedAt: z.string(),
});
export type RunEvent = z.infer<typeof runEventSchema>;

// ---------------------------------------------------------------------------
// Image Uploads
// ---------------------------------------------------------------------------

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
] as const;

export const imageUploadHeadersSchema = z.object({
  contentType: z
    .string()
    .refine((ct) => ct.startsWith("multipart/form-data"), {
      message: "Send a multipart/form-data request.",
    }),
  contentLength: z.coerce
    .number()
    .max(MAX_IMAGE_BYTES + 65536)
    .optional(),
});

export const imageUploadFormSchema = z.object({
  file: z.instanceof(File),
});

export const imageUploadInputSchema = z.object({
  name: z.string().min(1).max(255),
  type: z.enum(ALLOWED_IMAGE_TYPES),
  size: z.number().min(1).max(MAX_IMAGE_BYTES),
});

export const imageUploadResponseSchema = z.object({
  url: z.string(),
});

// ---------------------------------------------------------------------------
// Link Safety
// ---------------------------------------------------------------------------

export function safeLinkUrl(url: string): string | undefined {
  if (url.startsWith("/")) {
    // Reject protocol-relative URLs.
    if (url.startsWith("//")) return undefined;
    return url;
  }
  if (url.startsWith("mailto:")) return url;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:")
      return undefined;
    if (parsed.username || parsed.password) return undefined;
    return url;
  } catch {
    return undefined;
  }
}

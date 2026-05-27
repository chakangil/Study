const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

const TOKEN_KEY = "auth_token";

export interface LoginUser {
  user_id: number;
  email: string;
  name: string;
}

export interface LoginResult {
  token: string;
  user: LoginUser;
}

export interface MeUser {
  user_id: number;
  email: string;
  name: string;
  created_at: string;
}

export interface Subject {
  subject_id: number;
  user_id: number;
  subject_name: string;
  learning_goal: string;
  learning_style: string;
  created_at: string;
}

interface ApiErrorBody {
  error?: string | { code?: string; details?: unknown };
  message?: string;
  success?: boolean;
}

export interface Document {
  documentId: number;
  subjectId: number | null;
  title: string;
  originalFilename: string;
  fileType: string;
  fileSize: number | null;
  processingStatus: string;
  createdAt: string;
  processedAt: string | null;
  duration: number | null;
  thumbnailPath: string | null;
}

interface DocumentsListData {
  totalCount: number;
  documents: Document[];
}

interface DocumentsListResponse {
  success: boolean;
  message: string;
  data?: DocumentsListData;
}

export interface UploadDocumentInput {
  file: File;
  subjectId: number | string;
  title?: string;
}

export interface UploadDocumentResult {
  documentId: number;
  subjectId: number | null;
  title: string;
  processingStatus: string;
  originalFilename: string;
  fileSize: number | null;
}

interface UploadDocumentResponse {
  success: boolean;
  message: string;
  data?: UploadDocumentResult;
}

export interface DocumentContentResult {
  blob: Blob;
  contentType: string | null;
  filename: string | null;
}

function parseContentDispositionFilename(
  disposition: string | null
): string | null {
  if (!disposition) return null;

  const utf8Match = disposition.match(/filename\*=UTF-8''([^;\n]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1]);
    } catch {
      return utf8Match[1];
    }
  }

  const match = disposition.match(/filename="?([^";\n]+)"?/i);
  return match?.[1] ?? null;
}

function parseApiErrorMessage(
  data: ApiErrorBody,
  fallback: string
): string {
  if (typeof data.error === "string") {
    return data.error;
  }
  return data.message ?? fallback;
}

function getApiErrorCode(data: ApiErrorBody): string | undefined {
  if (typeof data.error === "object" && data.error?.code) {
    return data.error.code;
  }
  return undefined;
}

function throwApiError(data: ApiErrorBody, fallback: string): never {
  const code = getApiErrorCode(data);
  const message = parseApiErrorMessage(data, fallback);
  throw new Error(code ? `${message} (${code})` : message);
}

function getApiBaseUrl(): string {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not defined");
  }
  return API_BASE_URL;
}

export async function login(
  email: string,
  password: string
): Promise<LoginResult> {
  const response = await fetch(`${getApiBaseUrl()}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  const data = (await response.json()) as LoginResult & ApiErrorBody;

  if (!response.ok) {
    const errorMessage = data.error ?? "로그인에 실패했습니다.";
    throw new Error(errorMessage);
  }

  return { token: data.token, user: data.user };
}

export function saveToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function removeToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
}

export function getAuthHeaders(): Record<string, string> {
  const token = getToken();
  if (!token) {
    return {};
  }
  return {
    Authorization: `Bearer ${token}`,
  };
}

export async function getMe(): Promise<MeUser> {
  const token = getToken();
  if (!token) {
    throw new Error("로그인이 필요합니다.");
  }

  const response = await fetch(`${getApiBaseUrl()}/users/me`, {
    method: "GET",
    headers: {
      ...getAuthHeaders(),
    },
  });

  const data = (await response.json()) as MeUser & ApiErrorBody;

  if (!response.ok) {
    const errorMessage = data.error ?? "사용자 정보를 불러오지 못했습니다.";
    throw new Error(errorMessage);
  }

  return data;
}

export async function getSubjects(): Promise<Subject[]> {
  const token = getToken();
  if (!token) {
    throw new Error("로그인이 필요합니다.");
  }

  const response = await fetch(`${getApiBaseUrl()}/subjects`, {
    method: "GET",
    headers: {
      ...getAuthHeaders(),
    },
  });

  const data = (await response.json()) as Subject[] & ApiErrorBody;

  if (!response.ok) {
    const errorMessage =
      data.error ?? data.message ?? "과목 목록을 불러오지 못했습니다.";
    throw new Error(errorMessage);
  }

  return data as Subject[];
}

export async function getSubject(
  subjectId: number | string
): Promise<Subject> {
  const token = getToken();
  if (!token) {
    throw new Error("로그인이 필요합니다.");
  }

  const response = await fetch(`${getApiBaseUrl()}/subjects/${subjectId}`, {
    method: "GET",
    headers: {
      ...getAuthHeaders(),
    },
  });

  const data = (await response.json()) as Subject & ApiErrorBody;

  if (!response.ok) {
    const errorMessage =
      data.error ?? data.message ?? "과목 정보를 불러오지 못했습니다.";
    throw new Error(errorMessage);
  }

  return data;
}

export type LearningGoal = 'A_PLUS' | 'EXAM' | 'BASIC';
export type LearningStyle = 'PDF' | 'VIDEO' | 'AUDIO';

export interface CreateSubjectInput {
  subject_name: string;
  learning_goal: LearningGoal;
  learning_style: LearningStyle;
}

export interface UpdateSubjectInput {
  subject_name?: string;
  learning_goal?: LearningGoal;
  learning_style?: LearningStyle;
}

export async function createSubject(
  input: CreateSubjectInput
): Promise<Subject> {
  const token = getToken();
  if (!token) {
    throw new Error("로그인이 필요합니다.");
  }

  const response = await fetch(`${getApiBaseUrl()}/subjects`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(input),
  });

  const data = (await response.json()) as Subject & ApiErrorBody;

  if (!response.ok) {
    const errorMessage =
      data.error ?? data.message ?? "과목 생성에 실패했습니다.";
    throw new Error(errorMessage);
  }

  return data;
}

export async function updateSubject(
  subjectId: number | string,
  input: UpdateSubjectInput
): Promise<Subject> {
  const token = getToken();
  if (!token) {
    throw new Error("로그인이 필요합니다.");
  }

  const response = await fetch(`${getApiBaseUrl()}/subjects/${subjectId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(input),
  });

  const data = (await response.json()) as Subject & ApiErrorBody;

  if (!response.ok) {
    const errorMessage =
      data.error ?? data.message ?? "과목 수정에 실패했습니다.";
    throw new Error(errorMessage);
  }

  return data;
}

export async function deleteSubject(
  subjectId: number | string
): Promise<void> {
  const token = getToken();
  if (!token) {
    throw new Error("로그인이 필요합니다.");
  }

  const response = await fetch(`${getApiBaseUrl()}/subjects/${subjectId}`, {
    method: "DELETE",
    headers: {
      ...getAuthHeaders(),
    },
  });

  if (response.status === 204) {
    return;
  }

  let errorMessage = "과목 삭제에 실패했습니다.";

  try {
    const data = (await response.json()) as ApiErrorBody;
    errorMessage = data.error ?? data.message ?? errorMessage;
  } catch {
    // empty or non-JSON body
  }

  if (!response.ok) {
    throw new Error(errorMessage);
  }
}

export async function getDocumentsBySubject(
  subjectId: number | string
): Promise<Document[]> {
  const token = getToken();
  if (!token) {
    throw new Error("로그인이 필요합니다.");
  }

  const response = await fetch(
    `${getApiBaseUrl()}/documents?subjectId=${subjectId}`,
    {
      method: "GET",
      headers: {
        ...getAuthHeaders(),
      },
    }
  );

  const data = (await response.json()) as DocumentsListResponse & ApiErrorBody;

  if (!response.ok) {
    throw new Error(
      parseApiErrorMessage(data, "문서 목록을 불러오지 못했습니다.")
    );
  }

  if (!data.success || !data.data) {
    throw new Error(data.message ?? "문서 목록을 불러오지 못했습니다.");
  }

  return data.data.documents;
}

export async function uploadDocument(
  input: UploadDocumentInput
): Promise<UploadDocumentResult> {
  const token = getToken();
  if (!token) {
    throw new Error("로그인이 필요합니다.");
  }

  const title =
    input.title?.trim() ||
    input.file.name.replace(/\.[^/.]+$/, "") ||
    input.file.name;

  const formData = new FormData();
  formData.append("file", input.file);
  formData.append("subjectId", String(input.subjectId));
  formData.append("title", title);

  const response = await fetch(`${getApiBaseUrl()}/documents`, {
    method: "POST",
    headers: {
      ...getAuthHeaders(),
    },
    body: formData,
  });

  const data = (await response.json()) as UploadDocumentResponse & ApiErrorBody;

  if (!response.ok) {
    throw new Error(
      parseApiErrorMessage(data, "문서 업로드에 실패했습니다.")
    );
  }

  if (!data.success || !data.data) {
    throw new Error(data.message ?? "문서 업로드에 실패했습니다.");
  }

  return data.data;
}

export async function getDocumentContent(
  documentId: number | string
): Promise<DocumentContentResult> {
  const token = getToken();
  if (!token) {
    throw new Error("로그인이 필요합니다.");
  }

  const response = await fetch(
    `${getApiBaseUrl()}/documents/${documentId}/content`,
    {
      method: "GET",
      headers: {
        ...getAuthHeaders(),
      },
    }
  );

  if (!response.ok) {
    const contentType = response.headers.get("content-type") ?? "";

    if (contentType.includes("application/json")) {
      const data = (await response.json()) as ApiErrorBody;
      throw new Error(
        parseApiErrorMessage(data, "문서 내용을 불러오지 못했습니다.")
      );
    }

    throw new Error("문서 내용을 불러오지 못했습니다.");
  }

  const blob = await response.blob();

  return {
    blob,
    contentType: response.headers.get("content-type"),
    filename: parseContentDispositionFilename(
      response.headers.get("content-disposition")
    ),
  };
}

interface DeleteDocumentResponse {
  success: boolean;
  message: string;
  data?: {
    deletedDocumentId: number;
  };
}

export async function deleteDocument(
  documentId: number | string
): Promise<number> {
  const token = getToken();
  if (!token) {
    throw new Error("로그인이 필요합니다.");
  }

  const response = await fetch(`${getApiBaseUrl()}/documents/${documentId}`, {
    method: "DELETE",
    headers: {
      ...getAuthHeaders(),
    },
  });

  if (response.status === 204) {
    return Number(documentId);
  }

  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    const data = (await response.json()) as DeleteDocumentResponse & ApiErrorBody;

    if (!response.ok) {
      throw new Error(
        parseApiErrorMessage(data, "문서 삭제에 실패했습니다.")
      );
    }

    if (data.success) {
      return data.data?.deletedDocumentId ?? Number(documentId);
    }

    throw new Error(data.message ?? "문서 삭제에 실패했습니다.");
  }

  if (!response.ok) {
    throw new Error("문서 삭제에 실패했습니다.");
  }

  return Number(documentId);
}

export interface CreateChunkInput {
  content: string;
  chunkOrder: number;
  pageNumber?: number | null;
  startTimeOffset?: number | null;
  endTimeOffset?: number | null;
  startCharOffset?: number | null;
  endCharOffset?: number | null;
}

export interface Chunk {
  chunkId: number;
  documentId: number;
  content: string;
  chunkOrder: number;
  startTimeOffset: number | null;
  endTimeOffset: number | null;
  pageNumber: number | null;
  charCount: number | null;
  createdAt: string;
  startCharOffset: number | null;
  endCharOffset: number | null;
}

export interface CreateChunksResult {
  documentId: number;
  count: number;
  chunks: Chunk[];
}

interface CreateChunksResponse {
  success: boolean;
  message: string;
  data?: CreateChunksResult;
}

export async function createChunks(
  documentId: number | string,
  chunks: CreateChunkInput[]
): Promise<CreateChunksResult> {
  const token = getToken();
  if (!token) {
    throw new Error("로그인이 필요합니다.");
  }

  const response = await fetch(`${getApiBaseUrl()}/chunks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify({
      documentId,
      chunks,
    }),
  });

  const data = (await response.json()) as CreateChunksResponse & ApiErrorBody;

  if (!response.ok) {
    throw new Error(parseApiErrorMessage(data, "청크 생성에 실패했습니다."));
  }

  if (!data.success || !data.data) {
    throw new Error(data.message ?? "청크 생성에 실패했습니다.");
  }

  return data.data;
}

export interface Summary {
  summaryId: number;
  documentId: number;
  chunkId: number | null;
  summaryText: string;
  summaryType: string;
  keywords: string[];
  createdAt: string;
  startTimeOffset?: number;
  endTimeOffset?: number;
}

export interface GenerateSummariesResult {
  documentId: number;
  overallSummaryId: number;
  sectionSummaryIds: number[];
  sectionCount: number;
}

export interface SummariesByDocumentResult {
  documentId: number;
  summaries: Summary[];
}

interface GenerateSummariesResponse {
  success: boolean;
  message: string;
  data?: GenerateSummariesResult;
}

interface SummariesListResponse {
  success: boolean;
  message: string;
  data?: SummariesByDocumentResult;
}

export async function generateSummaries(
  documentId: number | string
): Promise<GenerateSummariesResult> {
  const token = getToken();
  if (!token) {
    throw new Error("로그인이 필요합니다.");
  }

  const response = await fetch(`${getApiBaseUrl()}/summaries/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify({ documentId }),
  });

  const data = (await response.json()) as GenerateSummariesResponse & ApiErrorBody;

  if (!response.ok) {
    const code = getApiErrorCode(data);
    if (code === "CHUNKS_NOT_FOUND") {
      throw new Error("먼저 청크를 생성해 주세요.");
    }
    throw new Error(
      parseApiErrorMessage(data, "요약 생성에 실패했습니다.")
    );
  }

  if (!data.success || !data.data) {
    throw new Error(data.message ?? "요약 생성에 실패했습니다.");
  }

  return data.data;
}

export async function getSummariesByDocument(
  documentId: number | string,
  type?: "overall" | "section"
): Promise<SummariesByDocumentResult> {
  const token = getToken();
  if (!token) {
    throw new Error("로그인이 필요합니다.");
  }

  const params = new URLSearchParams({ documentId: String(documentId) });
  if (type) {
    params.set("type", type);
  }

  const response = await fetch(
    `${getApiBaseUrl()}/summaries?${params.toString()}`,
    {
      method: "GET",
      headers: {
        ...getAuthHeaders(),
      },
    }
  );

  const data = (await response.json()) as SummariesListResponse & ApiErrorBody;

  if (!response.ok) {
    throw new Error(
      parseApiErrorMessage(data, "요약 목록을 불러오지 못했습니다.")
    );
  }

  if (!data.success || !data.data) {
    throw new Error(data.message ?? "요약 목록을 불러오지 못했습니다.");
  }

  return data.data;
}

export interface QuizBatchItem {
  question: string;
  options: string[];
  answer: string;
  explanation?: string;
  difficulty_level?: number;
  concept_name?: string;
  chunk_id?: number | null;
}

export interface CreateQuizBatchOptions {
  quiz_topic?: string;
  chunk_id?: number | null;
}

export interface CreateQuizBatchResult {
  documentId: number;
  createdCount: number;
  quizIds: number[];
}

export interface Quiz {
  quizId: number;
  documentId: number;
  chunkId: number | null;
  quizTopic: string | null;
  conceptName: string | null;
  question: string;
  options: string[];
  answer: string;
  explanation: string | null;
  difficultyLevel: number;
  createdAt: string;
}

export interface QuizzesByDocumentResult {
  documentId: number;
  quizzes: Quiz[];
}

interface CreateQuizBatchResponse {
  success: boolean;
  message: string;
  data?: CreateQuizBatchResult;
}

interface QuizzesListResponse {
  success: boolean;
  message: string;
  data?: QuizzesByDocumentResult;
}

export async function createQuizBatch(
  documentId: number | string,
  quizzes: QuizBatchItem[],
  options?: CreateQuizBatchOptions
): Promise<CreateQuizBatchResult> {
  const token = getToken();
  if (!token) {
    throw new Error("로그인이 필요합니다.");
  }

  const body: Record<string, unknown> = {
    document_id: Number(documentId),
    quizzes,
  };

  if (options?.quiz_topic !== undefined) {
    body.quiz_topic = options.quiz_topic;
  }
  if (options?.chunk_id !== undefined) {
    body.chunk_id = options.chunk_id;
  }

  const response = await fetch(`${getApiBaseUrl()}/quizzes/batch`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(body),
  });

  const data = (await response.json()) as CreateQuizBatchResponse & ApiErrorBody;

  if (!response.ok) {
    const code = getApiErrorCode(data);
    const message = parseApiErrorMessage(data, "퀴즈 저장에 실패했습니다.");
    throw new Error(code ? `${message} (${code})` : message);
  }

  if (!data.success || !data.data) {
    throw new Error(data.message ?? "퀴즈 저장에 실패했습니다.");
  }

  return data.data;
}

export async function getQuizzesByDocument(
  documentId: number | string
): Promise<QuizzesByDocumentResult> {
  const token = getToken();
  if (!token) {
    throw new Error("로그인이 필요합니다.");
  }

  const params = new URLSearchParams({
    document_id: String(documentId),
  });

  const response = await fetch(
    `${getApiBaseUrl()}/quizzes?${params.toString()}`,
    {
      method: "GET",
      headers: {
        ...getAuthHeaders(),
      },
    }
  );

  const data = (await response.json()) as QuizzesListResponse & ApiErrorBody;

  if (!response.ok) {
    const code = getApiErrorCode(data);
    const message = parseApiErrorMessage(data, "퀴즈 목록을 불러오지 못했습니다.");
    throw new Error(code ? `${message} (${code})` : message);
  }

  if (!data.success || !data.data) {
    throw new Error(data.message ?? "퀴즈 목록을 불러오지 못했습니다.");
  }

  return data.data;
}

export interface QuizSession {
  session_id: number;
  user_id: number;
  subject_id: number;
  status: string;
  total_questions: number;
  correct_count: number;
  accuracy_rate: number;
  total_time_seconds: number;
  started_at: string;
  finished_at: string | null;
}

interface CreateQuizSessionResponse {
  success: boolean;
  message: string;
  data?: { session_id: number };
}

interface CreateQuizResultResponse {
  success: boolean;
  message: string;
  data?: { result_id: number };
}

interface FinishQuizSessionResponse {
  success: boolean;
  message: string;
  data?: QuizSession;
}

export async function createQuizSession(
  subjectId: number,
  totalQuestions: number
): Promise<{ session_id: number }> {
  const token = getToken();
  if (!token) {
    throw new Error("로그인이 필요합니다.");
  }

  const response = await fetch(`${getApiBaseUrl()}/quiz-sessions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify({
      subject_id: subjectId,
      total_questions: totalQuestions,
    }),
  });

  const data = (await response.json()) as CreateQuizSessionResponse & ApiErrorBody;

  if (!response.ok) {
    throwApiError(data, "퀴즈 세션 생성에 실패했습니다.");
  }

  if (!data.success || data.data?.session_id === undefined) {
    throw new Error(data.message ?? "퀴즈 세션 생성에 실패했습니다.");
  }

  return { session_id: data.data.session_id };
}

export async function createQuizResult(
  sessionId: number,
  quizId: number,
  selectedAnswer: string
): Promise<{ result_id: number }> {
  const token = getToken();
  if (!token) {
    throw new Error("로그인이 필요합니다.");
  }

  const response = await fetch(`${getApiBaseUrl()}/quiz-results`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify({
      session_id: sessionId,
      quiz_id: quizId,
      selected_answer: selectedAnswer,
    }),
  });

  const data = (await response.json()) as CreateQuizResultResponse & ApiErrorBody;

  if (!response.ok) {
    throwApiError(data, "답안 저장에 실패했습니다.");
  }

  if (!data.success || data.data?.result_id === undefined) {
    throw new Error(data.message ?? "답안 저장에 실패했습니다.");
  }

  return { result_id: data.data.result_id };
}

export async function finishQuizSession(sessionId: number): Promise<QuizSession> {
  const token = getToken();
  if (!token) {
    throw new Error("로그인이 필요합니다.");
  }

  const response = await fetch(
    `${getApiBaseUrl()}/quiz-sessions/${sessionId}/finish`,
    {
      method: "POST",
      headers: {
        ...getAuthHeaders(),
      },
    }
  );

  const data = (await response.json()) as FinishQuizSessionResponse & ApiErrorBody;

  if (!response.ok) {
    throwApiError(data, "퀴즈 세션 완료 처리에 실패했습니다.");
  }

  if (!data.success || !data.data) {
    throw new Error(data.message ?? "퀴즈 세션 완료 처리에 실패했습니다.");
  }

  return data.data;
}

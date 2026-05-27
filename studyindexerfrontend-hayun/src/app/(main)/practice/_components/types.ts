export type PracticeQuizSetStatus = 'completed' | 'incomplete';

export type PracticeQuizSet = {
  id: string | number;
  title: string;
  subjectName: string;
  createdAt: string;
  status: PracticeQuizSetStatus;
  statusLabel: '완료' | '미완료';
  difficulty: number;
  documentId?: number;
  subjectId?: number;
  isFromApi?: boolean;
  totalQuestions?: number;
};

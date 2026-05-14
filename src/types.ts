export interface StudyMaterial {
  id: string;
  title: string;
  type: 'link' | 'note' | 'file';
  subject: string;
  content: string;
  createdAt: number;
}

export interface ScheduleItem {
  id: string;
  day: 'Segunda' | 'Terça' | 'Quarta' | 'Quinta' | 'Sexta' | 'Sábado' | 'Domingo';
  startTime: string;
  endTime: string;
  subject: string;
  activity: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/// <reference types="vite/client" />
import axios from 'axios';
import type {
  CareerPathResponse,
  ChatMessage,
  CompareResponse,
  CoverLetterResponse,
  JobSearchRequest,
  JobSearchResponse,
  MatchResponse,
  MultiUploadResponse,
  ResumeInsights,
  StatusResponse,
  UploadResponse,
  RewriteResponse,
} from '../types/api';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60_000,
});

export const resumeApi = {
  async upload(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post<UploadResponse>('/resume/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async uploadMany(files: File[]): Promise<MultiUploadResponse> {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    const { data } = await api.post<MultiUploadResponse>('/resume/upload-multiple', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async status(sessionId: string): Promise<StatusResponse> {
    const { data } = await api.get<StatusResponse>(`/resume/status/${sessionId}`);
    return data;
  },
  async delete(sessionId: string): Promise<void> {
    await api.delete(`/resume/${sessionId}`);
  },
};

export const insightsApi = {
  async analyze(sessionId: string, forceRefresh = false): Promise<ResumeInsights> {
    const { data } = await api.post<ResumeInsights>('/insights/analyze', { session_id: sessionId, force_refresh: forceRefresh });
    return data;
  },
  async cached(sessionId: string): Promise<ResumeInsights> {
    const { data } = await api.get<ResumeInsights>(`/insights/${sessionId}`);
    return data;
  },
};

export const chatApi = {
  async ask(sessionId: string, question: string, chatHistory: ChatMessage[]): Promise<string> {
    const { data } = await api.post<{ answer: string }>('/chat/ask', {
      session_id: sessionId,
      question,
      chat_history: chatHistory,
    });
    return data.answer;
  },
  async streamAsk(
    sessionId: string,
    question: string,
    chatHistory: ChatMessage[],
    onToken: (token: string) => void,
  ): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/chat/ask/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId, question, chat_history: chatHistory }),
    });
    if (!response.ok || !response.body) throw new Error(`Streaming failed: ${response.status}`);
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split('\n\n');
      buffer = events.pop() || '';
      for (const event of events) {
        const line = event.split('\n').find((item) => item.startsWith('data: '));
        if (!line) continue;
        const payload = JSON.parse(line.slice(6));
        if (payload.error) throw new Error(payload.error);
        if (payload.token) onToken(payload.token);
      }
    }
  },
};

export const jobsApi = {
  async search(payload: JobSearchRequest): Promise<JobSearchResponse> {
    const { data } = await api.post<JobSearchResponse>('/jobs/search', payload);
    return data;
  },
  async suggested(sessionId: string, location: string, page: number, limit: number): Promise<JobSearchResponse> {
    const { data } = await api.post<JobSearchResponse>(`/jobs/suggested/${sessionId}`, null, {
      params: { location, page, limit },
    });
    return data;
  },
};

export const intelligenceApi = {
  async match(sessionId: string, jobDescription: string): Promise<MatchResponse> {
    const { data } = await api.post<MatchResponse>('/intelligence/match', {
      session_id: sessionId,
      job_description: jobDescription,
    });
    return data;
  },
  async rewrite(sessionId: string, text: string): Promise<RewriteResponse> {
    const { data } = await api.post<RewriteResponse>('/intelligence/rewrite', { session_id: sessionId, text });
    return data;
  },
  async careerPath(sessionId: string): Promise<CareerPathResponse> {
    const { data } = await api.post<CareerPathResponse>('/intelligence/career-path', { session_id: sessionId });
    return data;
  },
  async compare(sessionIds: string[]): Promise<CompareResponse> {
    const { data } = await api.post<CompareResponse>('/intelligence/compare', { session_ids: sessionIds });
    return data;
  },
  async coverLetter(sessionId: string, jobTitle: string, companyName: string): Promise<CoverLetterResponse> {
    const { data } = await api.post<CoverLetterResponse>('/intelligence/cover-letter', {
      session_id: sessionId,
      job_title: jobTitle,
      company_name: companyName,
    });
    return data;
  },
};

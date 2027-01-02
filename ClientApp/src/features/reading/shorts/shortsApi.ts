import axios from "axios";

import { BASE_PATH } from "@/services/openapi/base";

export const SHORTS_BATCH_SIZE = 12;

export type ShortNote = {
  id: string;
  text: string;
  chapterTitle: string;
  createdAt: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
};

export type ShortsBatch = {
  notes: ShortNote[];
  total: number;
  cycled: boolean;
};

export async function loadShortsNotes(excludeIds: string[]): Promise<ShortsBatch> {
  const response = await axios.post<ShortsBatch>(`${BASE_PATH}/api/reading/shorts`, {
    excludeIds,
  });
  return response.data;
}

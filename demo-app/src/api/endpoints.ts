// One function for each API path. The screens call these, so a path change is
// a change in this file only.

import { api } from "./client.ts";
import type {
  Application,
  Bootstrap,
  ExtractedProof,
  ExtractReply,
  Level,
  Passport,
  Proof,
} from "./types.ts";

export function getBootstrap(): Promise<Bootstrap> {
  return api.get<Bootstrap>("/bootstrap");
}

export function applyToShift(shiftId: string): Promise<Application> {
  return api.post<Application>("/applications", { shiftId });
}

export function markShiftWorked(shiftId: string): Promise<Application> {
  return api.post<Application>("/worked", { shiftId });
}

export function extractFromTranscript(
  shiftId: string,
  transcript: string,
): Promise<ExtractReply> {
  return api.post<ExtractReply>("/extract", { shiftId, transcript });
}

export function sendProof(input: {
  shiftId: string;
  skill: string;
  statement: string;
  level: Level;
}): Promise<{ proof: Proof; extracted: ExtractedProof }> {
  return api.post<{ proof: Proof; extracted: ExtractedProof }>("/proofs", input);
}

export function confirmProof(
  id: string,
  input: { by: string; level?: Level; witnessNote?: string },
): Promise<{ proof: Proof }> {
  return api.post<{ proof: Proof }>(`/proofs/${encodeURIComponent(id)}/confirm`, input);
}

export function declineProof(id: string): Promise<{ proof: Proof }> {
  return api.post<{ proof: Proof }>(`/proofs/${encodeURIComponent(id)}/decline`);
}

export function setActingSupervisor(name: string): Promise<{ actingSupervisor: string }> {
  return api.post<{ actingSupervisor: string }>("/acting-supervisor", { name });
}

export function createShare(): Promise<{ token: string }> {
  return api.post<{ token: string }>("/shares");
}

export function getSharedPassport(token: string): Promise<Passport> {
  return api.get<Passport>(`/shares/${encodeURIComponent(token)}`);
}

export function resetDemo(): Promise<Bootstrap> {
  return api.post<Bootstrap>("/reset");
}

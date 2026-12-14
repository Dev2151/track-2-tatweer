// The statement model is not part of this site. The app is one static page, so
// the words stay as the worker said them and this returns null.

export interface StatementFix {
  said: string;
  write: string;
}

export interface StatementRecord {
  said: string;
  text: string;
  words: number;
  fixes: StatementFix[];
  changed: boolean;
  verified: boolean;
  reason?: string;
}

export async function statementOf(_text: string): Promise<StatementRecord | null> {
  return null;
}

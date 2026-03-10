import { vi } from 'vitest';

export class Database {
  constructor(filename: string) {
    // Mock database
  }

  run(sql: string) {
    // Mock run for initialization
    return undefined;
  }

  prepare(sql: string) {
    return {
      run: vi.fn(),
      get: vi.fn(),
      all: vi.fn(),
    };
  }

  close() {
    // Mock close
  }
}

export default Database;

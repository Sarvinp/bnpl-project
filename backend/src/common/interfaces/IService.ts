// Base interface for all services

export interface IService {
  initialize(): Promise<void>;
  shutdown(): Promise<void>;
  isHealthy(): boolean;
}


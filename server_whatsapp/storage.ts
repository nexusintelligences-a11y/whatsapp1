import type { InsertConfiguration, Configuration } from "@shared/schema";

// Interface for storage operations
export interface IStorage {
  // Configuration methods
  getConfiguration(userIdWhatsapp: string): Promise<Configuration | undefined>;
  setConfiguration(config: InsertConfiguration): Promise<Configuration>;
}

// In-memory storage implementation
export class MemStorage implements IStorage {
  private configurations: Map<string, Configuration> = new Map();
  private configId = 1;

  async getConfiguration(userIdWhatsapp: string): Promise<Configuration | undefined> {
    return this.configurations.get(userIdWhatsapp);
  }

  async setConfiguration(config: InsertConfiguration): Promise<Configuration> {
    const configuration: Configuration = {
      id: this.configId++,
      userIdWhatsapp: config.userIdWhatsapp || "default",
      apiUrlWhatsapp: config.apiUrlWhatsapp,
      apiKeyWhatsapp: config.apiKeyWhatsapp,
      instanceWhatsapp: config.instanceWhatsapp,
      updatedAtWhatsapp: new Date(),
    };
    
    this.configurations.set(configuration.userIdWhatsapp, configuration);
    return configuration;
  }
}

export const storage: IStorage = new MemStorage();

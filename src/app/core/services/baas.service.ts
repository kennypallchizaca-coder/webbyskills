import { Injectable } from '@angular/core';
import { environment } from '@env/environment';

/**
 * Skill 11: BaaS Integration
 * Abstracts the interaction with Firebase/Supabase or custom BaaS.
 */
@Injectable({
  providedIn: 'root'
})
export class BaasService {
  private readonly baseUrl = environment.baasUrl;

  async queryCollection<T>(collection: string): Promise<T[]> {
    // Mock BaaS logic (e.g. Firestore / Supabase query)
    console.log(`Querying BaaS collection: ${collection} at ${this.baseUrl}`);
    return [];
  }
}

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TemplateApiService {
  private http = inject(HttpClient);
  private base = '/api/templates';

  getAll(): Observable<any[]> {
    return this.http.get<any[]>(this.base);
  }

  getById(id: string): Observable<any> {
    return this.http.get(`${this.base}/${id}`);
  }

  create(data: { name: string; category: string; data: any }): Observable<any> {
    return this.http.post(this.base, data);
  }

  update(id: string, data: any): Observable<any> {
    return this.http.put(`${this.base}/${id}`, data);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  exportPdf(data: any): Observable<Blob> {
    return this.http.post('/api/export/pdf', data, { responseType: 'blob' });
  }
}

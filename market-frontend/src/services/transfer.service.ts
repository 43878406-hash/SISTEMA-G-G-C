import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../environments/environment';
import { Observable } from 'rxjs';

export interface TransferDto {
  id?: number;
  stallId: number;
  stallName?: string;
  ownerName?: string;
  ownerDni?: string;
  amount: number;
  date?: string;
}

export interface TransferRequestDto {
  stallId: number;
  amount: number;
  ownerName: string;
  ownerDni: string;
}

@Injectable({
  providedIn: 'root'
})
export class TransferService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}api/traspaso`;

  getAll(): Observable<TransferDto[]> {
    return this.http.get<TransferDto[]>(this.API_URL);
  }

  create(data: TransferRequestDto): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(this.API_URL, data);
  }
}

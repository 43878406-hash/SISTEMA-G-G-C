import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { BehaviorSubject, catchError, map, Observable, of, switchMap } from 'rxjs';
import { TransferDto, TransferService } from '../../services/transfer.service';

@Component({
  selector: 'app-duenos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './duenos.html',
  styleUrl: './duenos.scss',
})
export class Duenos implements OnInit {

  private transferService = inject(TransferService);

  private refresh$ = new BehaviorSubject<void>(undefined);

  duenos$!: Observable<TransferDto[] | null>;

  ngOnInit(): void {
    this.loadDuenos();
  }

  loadDuenos() {
    this.duenos$ = this.refresh$.pipe(
      switchMap(() => this.transferService.getAll()),
      map(list => this.buildCurrentOwners(list)),
      catchError(err => {
        console.log(err);
        return of([]);
      })
    );
  }

  reload() {
    this.refresh$.next();
  }

  private buildCurrentOwners(list: TransferDto[]): TransferDto[] {
    const porPuesto = new Map<number, TransferDto>();

    for (const t of list) {
      if (t.stallId == null) continue;
      const anterior = porPuesto.get(t.stallId);
      if (!anterior) {
        porPuesto.set(t.stallId, t);
        continue;
      }
      const fecha = t.date ? Date.parse(t.date) : NaN;
      const fechaAnterior = anterior.date ? Date.parse(anterior.date) : NaN;
      if (Number.isNaN(fecha) || Number.isNaN(fechaAnterior) || fecha >= fechaAnterior) {
        porPuesto.set(t.stallId, t);
      }
    }

    return [...porPuesto.values()].sort((a, b) =>
      (a.stallName ?? '').localeCompare(b.stallName ?? '')
    );
  }
}

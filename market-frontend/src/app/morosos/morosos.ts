import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { BehaviorSubject, catchError, forkJoin, Observable, of, switchMap } from 'rxjs';
import { DebtsService, DebtResponseDTO } from '../../services/debts.service';
import { StallService } from '../../services/stall.service';
import { PuestoDto } from '../shared/models/PuestoDto';
import { RouterModule } from '@angular/router';

interface MorosoStat {
  stallId: number | null;
  stallName: string;
  ownerName: string | null;
  debts: number;
  total: number;
}

@Component({
  selector: 'app-morosos',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './morosos.html',
  styleUrl: './morosos.scss',
})
export class Morosos implements OnInit {

  private debtService = inject(DebtsService);
  private stallService = inject(StallService);

  private refresh$ = new BehaviorSubject<void>(undefined);

  morosos$!: Observable<MorosoStat[] | null>;

  ngOnInit(): void {
    this.loadMorosos();
  }

  loadMorosos() {
    this.morosos$ = this.refresh$.pipe(
      switchMap(() => forkJoin({
        deudas: this.debtService.getAllDebts().pipe(catchError(() => of<DebtResponseDTO[]>([]))),
        puestos: this.stallService.getAll().pipe(catchError(() => of<PuestoDto[]>([])))
      })),
      switchMap(({ deudas, puestos }) => of(this.buildMorosos(deudas, puestos)))
    );
  }

  reload() {
    this.refresh$.next();
  }

  private buildMorosos(deudas: DebtResponseDTO[], puestos: PuestoDto[]): MorosoStat[] {
    const puestosPorNombre = new Map(puestos.map(p => [p.name, p]));
    const grupos = new Map<string, MorosoStat>();

    for (const d of deudas) {
      if (d.paid) continue;
      const puesto = puestosPorNombre.get(d.stallName);
      const grupo = grupos.get(d.stallName) ?? {
        stallId: puesto?.id ?? null,
        stallName: d.stallName,
        ownerName: puesto?.ownerName ?? null,
        debts: 0,
        total: 0
      };
      grupo.debts++;
      grupo.total += Number(d.amount ?? 0);
      grupos.set(d.stallName, grupo);
    }

    return [...grupos.values()].sort((a, b) => b.total - a.total);
  }
}

import { Component, inject, OnInit } from '@angular/core';
import { StallService } from '../../services/stall.service';
import { Observable, BehaviorSubject, switchMap, catchError, of, tap } from 'rxjs';
import { PuestoDto } from '../shared/models/PuestoDto';
import { Router, RouterModule } from '@angular/router';
import Swal from 'sweetalert2';
import { swal } from '../shared/util/SwalService';
import { CommonModule } from '@angular/common';
import { DashboardService, DashboardStats } from '../../services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {

  private stallService = inject(StallService);
  private dashboardService = inject(DashboardService);
  private router = inject(Router);

  private refresh$ = new BehaviorSubject<void>(undefined);

  puestos$!: Observable<PuestoDto[]>;
  stats$!: Observable<DashboardStats | null>;

  ngOnInit(): void {
    this.loadPuestos();
    this.loadStats();
  }

  loadPuestos() {
    this.puestos$ = this.refresh$.pipe(
      switchMap(() => this.stallService.getAll()),
      catchError(() => of([]))
    );
  }

  loadStats() {
    this.stats$ = this.refresh$.pipe(
      switchMap(() => this.dashboardService.getStats()),
      catchError(() => of(null))
    );
  }

  reload() {
    this.refresh$.next();
  }

  seleccionarPuesto(puesto: any) {
    this.router.navigate(['/puesto', puesto.id]);
  }

  createPuesto() {
    swal.fire({
      title: 'Nuevo puesto',
      html:
        `<label class="swal-label" for="puesto-name">Nombre del puesto</label>
       <input id="puesto-name" class="swal2-input" placeholder="Nombre del puesto" autocomplete="off">`,
      showCancelButton: true,
      confirmButtonText: 'Guardar',
      preConfirm: () => {
        const name = (document.getElementById('puesto-name') as HTMLInputElement).value;
        if (!name) {
          Swal.showValidationMessage('El nombre es obligatorio');
        }
        return { name };
      }
    }).then(result => {
      if (!result.isConfirmed) return;

      this.stallService.create(result.value).pipe(
        tap(() => {
          this.reload();
          swal.fire({ title: 'Puesto creado', icon: 'success' });
        }),
        catchError(err => {
          swal.fire('Error', err.error?.message || err.error || 'Error al crear', 'error');
          return of(null);
        })
      ).subscribe();
    });
  }

  editPuesto(puesto: any) {
    swal.fire({
      title: 'Editar puesto',
      html:
        `<label class="swal-label" for="puesto-name">Nombre del puesto</label>
       <input id="puesto-name" class="swal2-input" value="${puesto.name}" placeholder="Nombre del puesto" autocomplete="off">`,
      showCancelButton: true,
      confirmButtonText: 'Actualizar',
      preConfirm: () => {
        const name = (document.getElementById('puesto-name') as HTMLInputElement).value;
        if (!name) {
          Swal.showValidationMessage('El nombre es obligatorio');
        }
        return { name };
      }
    }).then(result => {
      if (!result.isConfirmed) return;

      this.stallService.update(puesto.id, result.value).pipe(
        tap(() => {
          this.reload();
          swal.fire({ title: 'Puesto actualizado', icon: 'success' });
        }),
        catchError(err => {
          swal.fire('Error', err.error?.message || err.error || 'Error al actualizar', 'error');
          return of(null);
        })
      ).subscribe();
    });
  }

  deletePuesto(puesto: any) {
    swal.fire({
      title: '¿Eliminar puesto?',
      text: `Se eliminará ${puesto.name}`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar'
    }).then(result => {
      if (!result.isConfirmed) return;

      this.stallService.delete(puesto.id).pipe(
        tap(() => {
          this.reload();
          swal.fire('Eliminado', 'Puesto eliminado', 'success');
        }),
        catchError(err => {
          swal.fire('Error', err.error?.message || err.error || 'No se pudo eliminar', 'error');
          return of(null);
        })
      ).subscribe();
    });
  }
}
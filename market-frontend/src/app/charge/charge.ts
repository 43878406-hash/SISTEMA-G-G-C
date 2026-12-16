import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { ChargeService } from '../../services/charge.service';
import { BehaviorSubject, catchError, Observable, of, switchMap, tap } from 'rxjs';
import { SwalService, swal } from '../shared/util/SwalService';

@Component({
  selector: 'app-charge',
  imports: [CommonModule],
  templateUrl: './charge.html',
  styleUrl: './charge.scss',
})
export class Charge implements OnInit {

  private chargeService = inject(ChargeService);
  private swal = inject(SwalService);

  private refresh$ = new BehaviorSubject<void>(undefined);
  charges$!: Observable<any[]>;

  ngOnInit(): void {
    this.loadCharges();
  }

  loadCharges() {
    this.charges$ = this.refresh$.pipe(
      switchMap(() => this.chargeService.getAll()),
      catchError(err => {
        console.log(err);
        return of([]);
      })
    );
  }

  createCharge() {
    swal.fire({
      title: 'Nuevo cargo',
      html:
        `<label class="swal-label" for="name">Nombre</label>
       <input id="name" class="swal2-input" placeholder="Nombre" autocomplete="off">
       <label class="swal-label" for="description">Descripción</label>
       <input id="description" class="swal2-input" placeholder="Descripción" autocomplete="off">
       <label class="swal-label" for="amount">Monto (S/)</label>
       <input id="amount" type="number" class="swal2-input" placeholder="Monto (S/)" min="0" step="0.01">`,
      showCancelButton: true,
      confirmButtonText: 'Guardar',
      preConfirm: () => {
        const name = (document.getElementById('name') as HTMLInputElement).value;
        const description = (document.getElementById('description') as HTMLInputElement).value;
        const amount = Number((document.getElementById('amount') as HTMLInputElement).value);

        if (Number.isNaN(amount) || amount < 0) {
          swal.showValidationMessage('Ingrese un monto válido mayor o igual a 0');
          return;
        }

        return { name, description, amount };
      }
    }).then(result => {
      if (result.isConfirmed) {
        this.chargeService.create(result.value).pipe(
          tap(() => {
            this.reload();
            this.swal.success('Creado', 'Cargo registrado');
          }),
          catchError(err => {
            this.swal.error('Error', err.error?.message || 'Error al crear');
            return of(null);
          })
        ).subscribe();
      }
    });
  }

  editCharge(c: any) {
    swal.fire({
      title: 'Editar cargo',
      html:
        `<label class="swal-label" for="name">Nombre</label>
       <input id="name" class="swal2-input" value="${c.name}" autocomplete="off">
       <label class="swal-label" for="description">Descripción</label>
       <input id="description" class="swal2-input" value="${c.description}" autocomplete="off">
       <label class="swal-label" for="amount">Monto (S/)</label>
       <input id="amount" type="number" class="swal2-input" value="${c.amount ?? ''}" placeholder="Monto (S/)" min="0" step="0.01">`,
      showCancelButton: true,
      confirmButtonText: 'Actualizar',
      preConfirm: () => {
        const name = (document.getElementById('name') as HTMLInputElement).value;
        const description = (document.getElementById('description') as HTMLInputElement).value;
        const amount = Number((document.getElementById('amount') as HTMLInputElement).value);

        if (Number.isNaN(amount) || amount < 0) {
          swal.showValidationMessage('Ingrese un monto válido mayor o igual a 0');
          return;
        }

        return { name, description, amount };
      }
    }).then(result => {
      if (result.isConfirmed) {

        this.chargeService.update(c.id, result.value).pipe(
          tap(() => {
            this.reload();
            this.swal.success('Actualizado', 'Cargo actualizado');
          }),
          catchError(err => {
            this.swal.warning('No se pudo actualizar', err.error?.message);
            return of(null);
          })
        ).subscribe();
      }
    });
  }

  deleteCharge(c: any) {
    swal.fire({
      title: '¿Eliminar cargo?',
      text: `Se eliminará ${c.name}`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar'
    }).then(result => {
      if (result.isConfirmed) {
        this.chargeService.delete(c.id).pipe(
          tap(() => {
            this.reload();
            this.swal.success('Eliminado', 'Cargo eliminado');
          }),
          catchError(err => {
            this.swal.error('No permitido', err.error?.message);
            return of(null);
          })
        ).subscribe();
      }
    });
  }

  reload() {
    this.refresh$.next();
  }
}

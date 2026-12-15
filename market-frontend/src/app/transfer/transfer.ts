import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { BehaviorSubject, catchError, Observable, of, switchMap, tap } from 'rxjs';
import Swal from 'sweetalert2';
import { TransferDto, TransferService } from '../../services/transfer.service';
import { StallService } from '../../services/stall.service';
import { PuestoDto } from '../shared/models/PuestoDto';
import { SwalService, swal } from '../shared/util/SwalService';

@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './transfer.html',
  styleUrl: './transfer.scss',
})
export class Transfer implements OnInit {

  private transferService = inject(TransferService);
  private stallService = inject(StallService);
  private swal = inject(SwalService);

  private refresh$ = new BehaviorSubject<void>(undefined);
  transfers$!: Observable<TransferDto[]>;
  stalls: PuestoDto[] = [];

  ngOnInit(): void {
    this.loadTransfers();
    this.loadStalls();
  }

  loadTransfers() {
    this.transfers$ = this.refresh$.pipe(
      switchMap(() => this.transferService.getAll()),
      catchError(err => {
        console.log(err);
        return of([]);
      })
    );
  }

  loadStalls() {
    this.stallService.getAll().pipe(
      catchError(() => of([]))
    ).subscribe(stalls => this.stalls = stalls);
  }

  createTransfer() {
    if (this.stalls.length === 0) {
      this.swal.warning('Sin puestos', 'Primero registra un puesto.');
      return;
    }

    const options = this.stalls
      .map(s => `<option value="${s.id}">Puesto ${s.name} (Dueño: ${s.ownerName ?? '-'})</option>`)
      .join('');

    swal.fire({
      title: 'Nuevo traspaso',
      html:
        `<label class="swal-label" for="stallId">Puesto</label>
        <select id="stallId" class="swal2-select">
          <option value="">Seleccione un puesto</option>
          ${options}
        </select>
        <label class="swal-label" for="ownerName">Nombre del nuevo dueño</label>
        <input id="ownerName" class="swal2-input" placeholder="Nombre del nuevo dueño" autocomplete="off">
        <label class="swal-label" for="ownerDni">DNI</label>
        <input id="ownerDni" class="swal2-input" placeholder="DNI (8 dígitos)" autocomplete="off" maxlength="8">
        <label class="swal-label" for="amount">Monto de venta (S/)</label>
        <input id="amount" type="number" class="swal2-input" placeholder="Monto de venta (S/)" min="0" step="0.01">`,
      showCancelButton: true,
      confirmButtonText: 'Registrar',
      cancelButtonText: 'Cancelar',
      preConfirm: () => {
        const stallId = Number((document.getElementById('stallId') as HTMLSelectElement).value);
        const ownerName = (document.getElementById('ownerName') as HTMLInputElement).value.trim();
        const ownerDni = (document.getElementById('ownerDni') as HTMLInputElement).value.trim();
        const amount = Number((document.getElementById('amount') as HTMLInputElement).value);

        if (!stallId) {
          Swal.showValidationMessage('Seleccione un puesto');
          return;
        }
        if (!ownerName || ownerName.length < 3) {
          Swal.showValidationMessage('Ingrese el nombre del nuevo dueño (mínimo 3 caracteres)');
          return;
        }
        if (!/^\d{8}$/.test(ownerDni)) {
          Swal.showValidationMessage('El DNI debe tener 8 dígitos');
          return;
        }
        if (!amount || amount <= 0) {
          Swal.showValidationMessage('El monto debe ser mayor a 0');
          return;
        }

        return { stallId, ownerName, ownerDni, amount };
      }
    }).then(result => {
      if (result.isConfirmed) {
        this.transferService.create(result.value).pipe(
          tap((res) => {
            this.reload();
            this.loadStalls();
            this.swal.success('Traspaso registrado', res?.message || 'Traspaso realizado con éxito');
          }),
          catchError(err => {
            const message = typeof err.error === 'string' ? err.error : (err.error?.message || 'Error al registrar el traspaso');
            this.swal.error('Error', message);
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

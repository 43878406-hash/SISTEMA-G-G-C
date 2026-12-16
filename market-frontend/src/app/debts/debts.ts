import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, catchError, Observable, of, switchMap, take } from 'rxjs';
import { DebtsService } from '../../services/debts.service';
import { ChargeService } from '../../services/charge.service';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';
import { swal } from '../shared/util/SwalService';
import { PaymentService } from '../../services/payment.service';
import { MonthLabel } from '../shared/enum/Meses';
import { StallService } from '../../services/stall.service';
import { AccountService } from '../../services/account.service';
import { PuestoDto } from '../shared/models/PuestoDto';

@Component({
  selector: 'app-debts',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './debts.html',
  styleUrl: './debts.scss',
})
export class Debts implements OnInit {

  private debtService = inject(DebtsService);
  private chargeService = inject(ChargeService);
  private paymentService = inject(PaymentService);
  private stallService = inject(StallService);
  private accountService = inject(AccountService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  MonthMonthLabel = MonthLabel;
  puesto: PuestoDto | null = null;
  account: any;
  stallId!: number;

  private refresh$ = new BehaviorSubject<void>(undefined);

  debts$!: Observable<any[]>;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('stallId'));
    if (!id) {
      this.router.navigate(['/dashboard']);
      return;
    }

    this.stallId = id;
    this.loadPuesto();
    this.loadAccount();
    this.loadDebts();
  }

  loadPuesto() {
    this.stallService.getById(this.stallId).pipe(
      catchError(() => {
        this.router.navigate(['/dashboard']);
        return of(null);
      })
    ).subscribe(p => this.puesto = p);
  }

  loadAccount() {
    this.accountService.getAccount(this.stallId).pipe(
      catchError(() => of(null))
    ).subscribe(account => this.account = account);
  }

  loadDebts() {
    this.debts$ = this.refresh$.pipe(
      switchMap(() => this.debtService.getDebtsByStall(this.stallId)),
      catchError(err => {
        console.error(err);
        return of([]);
      })
    );
  }

  reload() {
    this.refresh$.next();
  }

  payDebt(debt: any) {
    if (!this.account?.id) {
      swal.fire('Error', 'No se encontró la cuenta del puesto', 'error');
      return;
    }

    swal.fire({
      title: '¿Confirmar pago?',
      text: `Se pagará S/ ${debt.amount}`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, pagar',
      cancelButtonText: 'Cancelar'
    }).then(result => {
      if (result.isConfirmed) {
        const request = {
          debtId: debt.id,
          accountId: this.account.id,
          description: `Pago de ${debt.chargeName}`
        };

        this.paymentService.create(request).subscribe({
          next: () => {
            swal.fire('Pagado', 'La deuda fue pagada correctamente', 'success');
            this.reload();
          },
          error: (err: any) => {
            const message = err.error?.message || 'No se pudo realizar el pago';
            swal.fire('Error', message, 'error');
          }
        });
      }
    });
  }

  payAllDebts() {
    swal.fire({
      title: '¿Pagar todas las deudas?',
      text: 'Se pagarán todas las deudas pendientes del puesto usando el saldo de la cuenta.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, pagar todo',
      cancelButtonText: 'Cancelar'
    }).then(result => {
      if (!result.isConfirmed) return;

      this.paymentService.payAllByStall(this.stallId).subscribe({
        next: () => {
          swal.fire('Pagado', 'Todas las deudas pendientes fueron pagadas', 'success');
          this.reload();
        },
        error: (err: any) => {
          const message = err.error?.message || err.error || 'No se pudo realizar el pago';
          swal.fire('Error', message, 'error');
        }
      });
    });
  }

  createDebt() {
    const currentYear = new Date().getFullYear();
    this.chargeService.getAll().pipe(take(1)).subscribe(charges => {

      swal.fire({
        title: 'Nueva deuda',
        html: `
        <div class="debt-modal">
          <div class="debt-field">
            <label class="debt-label">Cargo</label>
            <select id="charge" class="debt-input">
              <option value="">Seleccione un cargo</option>
              ${charges.map((c: any) =>
          `<option value="${c.id}">${c.name}</option>`
        ).join('')}
            </select>
          </div>

          <div class="debt-field">
            <label class="debt-label">Año</label>
            <input id="year" type="number" class="debt-input" value="${currentYear}" min="${currentYear}">
          </div>

          <div class="debt-field">
            <label class="debt-label">Mes</label>
            <select id="month" class="debt-input">
              <option value="">Seleccione mes</option>
              ${Object.entries(this.MonthMonthLabel)
            .map(([key, label]) => `<option value="${key}">${label}</option>`)
            .join('')}
            </select>
          </div>

          <div class="debt-field">
            <label class="debt-label">Monto (S/)</label>
            <input id="amount" type="number" class="debt-input" placeholder="0.00">
          </div>
        </div>
      `,
        confirmButtonText: 'Registrar',
        showCancelButton: true,
        focusConfirm: false,
        didOpen: () => {
          const select = document.getElementById('charge') as HTMLSelectElement | null;
          const amountInput = document.getElementById('amount') as HTMLInputElement | null;
          select?.addEventListener('change', () => {
            const cargo = charges.find((c: any) => String(c.id) === select.value);
            if (amountInput && cargo && cargo.amount != null) {
              amountInput.value = String(cargo.amount);
            }
          });
        },

        preConfirm: () => {
          const chargeId = (document.getElementById('charge') as HTMLSelectElement).value;
          const year = Number((document.getElementById('year') as HTMLInputElement).value);
          const month = Number((document.getElementById('month') as HTMLSelectElement).value);
          const amount = Number((document.getElementById('amount') as HTMLInputElement).value);

          if (!chargeId) {
            Swal.showValidationMessage('Debe seleccionar un cargo');
            return;
          }

          if (!year) {
            Swal.showValidationMessage('Debe ingresar un año');
            return;
          }

          if (year < currentYear) {
            Swal.showValidationMessage(`El año no puede ser menor a ${currentYear}`);
            return;
          }

          if (!month) {
            Swal.showValidationMessage('Debe seleccionar un mes');
            return;
          }

          if (month < 1 || month > 12) {
            Swal.showValidationMessage('Mes inválido');
            return;
          }

          if (!amount || amount <= 0) {
            Swal.showValidationMessage('El monto debe ser mayor a 0');
            return;
          }

          return { chargeId, year, month, amount };
        }

      }).then(result => {
        if (result.isConfirmed) {
          const debt = {
            ...result.value,
            stallId: this.stallId
          };

          this.debtService.createDebt(debt).subscribe({
            next: () => {
              swal.fire('Registrado', 'Deuda creada correctamente', 'success');
              this.reload();
            },
            error: (err: any) => {
              const message = err.error?.message || 'No se pudo registrar la deuda';
              swal.fire('Error', message, 'error');
            }
          });
        }
      });
    });
  }

  back() {
    this.router.navigate(['/puesto', this.stallId]);
  }
}
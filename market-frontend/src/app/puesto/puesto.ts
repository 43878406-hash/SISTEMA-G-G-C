import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { TransactionService } from '../../services/transaction.service';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, catchError, Observable, of, switchMap, tap, throwError } from 'rxjs';
import { AccountService } from '../../services/account.service';
import { TransactionType } from '../shared/enum/TransactionType';
import { TransactionDto } from '../shared/dto/TransactionDto';
import Swal from 'sweetalert2';
import { swal } from '../shared/util/SwalService';
import { StallService } from '../../services/stall.service';
import { PuestoDto } from '../shared/models/PuestoDto';

export const TransactionTypeLabel: Record<TransactionType, string> = {
  [TransactionType.INCOME]: 'Ingreso',
  [TransactionType.EXPENSE]: 'Egreso'
};

@Component({
  selector: 'app-puesto',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './puesto.html',
  styleUrl: './puesto.scss',
})
export class Puesto implements OnInit {

  private accountService = inject(AccountService);
  private transactionService = inject(TransactionService);
  private stallService = inject(StallService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  puesto: PuestoDto | null = null;
  stallId!: number;
  accountId?: number;
  showBalance = false;
  TransactionTypeLabel = TransactionTypeLabel;

  private refreshAccount$ = new BehaviorSubject<void>(undefined);
  private refreshTransactions$ = new BehaviorSubject<void>(undefined);

  account$!: Observable<any>;
  transactions$!: Observable<TransactionDto[]>;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.router.navigate(['/dashboard']);
      return;
    }

    this.stallId = id;
    this.loadPuesto();
    this.loadAccount();
    this.loadTransacciones();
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
    this.account$ = this.refreshAccount$.pipe(
      switchMap(() => this.accountService.getAccount(this.stallId)),
      tap((acc: any) => this.accountId = acc?.id),
      catchError(err => {
        console.error(err);
        return of(null);
      })
    );
  }

  loadTransacciones() {
    this.transactions$ = this.refreshTransactions$.pipe(
      switchMap(() => this.transactionService.getTransactions(this.stallId)),
      tap(data => console.log('TRANSACCIONES:', data)),
      catchError(err => {
        console.error(err);
        return of([]);
      })
    );
  }

  createIncome() {
    swal.fire({
      title: 'Nuevo ingreso',
      html: `
        <label class="swal-label" for="amount">Monto</label>
        <input id="amount" type="number" min="1" class="swal2-input" placeholder="Monto">
        <label class="swal-label" for="description">Descripción</label>
        <input id="description" class="swal2-input" placeholder="Descripción">
      `,
      showCancelButton: true,
      confirmButtonText: 'Guardar',
      cancelButtonText: 'Cancelar',
      preConfirm: () => {
        const amount = Number((document.getElementById('amount') as HTMLInputElement).value);
        const description = (document.getElementById('description') as HTMLInputElement).value;

        if (!amount || amount <= 0) {
          Swal.showValidationMessage('Ingrese un monto válido mayor a 0');
          return;
        }

        if (!description.trim()) {
          Swal.showValidationMessage('La descripción es obligatoria');
          return;
        }

        return { amount, description };
      }

    }).then(result => {
      if (!result.isConfirmed) return;

      const { amount, description } = result.value;

      this.accountService.getAccount(this.stallId).pipe(
        switchMap(account => {
          if (!account) {
            swal.fire('Error', 'No se encontró la cuenta', 'error');
            return throwError(() => new Error('Cuenta no encontrada'));
          }

          const dto = {
            accountId: account.id,
            amount,
            type: TransactionType.INCOME,
            description
          };

          return this.transactionService.createTransaction(dto);
        }),

        tap(() => {
          swal.fire('Éxito', 'Ingreso registrado correctamente', 'success');
          this.refreshAccount$.next();
          this.refreshTransactions$.next();
        }),

        catchError(err => {
          console.error(err);
          swal.fire('Error', err.error?.message || 'Error al registrar ingreso', 'error');
          return of(null);
        })

      ).subscribe();
    });
  }

  goToDeudas() {
    this.router.navigate(['/deudas', this.stallId]);
  }

  toggleBalance() {
    this.showBalance = !this.showBalance;
  }
}
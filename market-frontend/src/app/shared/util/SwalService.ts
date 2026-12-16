import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

/**
 * Instancia compartida de SweetAlert2 con textos de botón por defecto en
 * español. Solo fija los valores por defecto: cualquier llamada que defina
 * confirmButtonText/cancelButtonText conserva sus textos actuales.
 */
export const swal = Swal.mixin({
    confirmButtonText: 'Aceptar',
    cancelButtonText: 'Cancelar',
    denyButtonText: 'No'
});

@Injectable({
    providedIn: 'root'
})
export class SwalService {

    success(title: string, text: string) {
        return swal.fire({
            icon: 'success',
            title,
            text
        });
    }

    error(title: string, text: string) {
        return swal.fire({
            icon: 'error',
            title,
            text
        });
    }

    warning(title: string, text: string) {
        return swal.fire({
            icon: 'warning',
            title,
            text
        });
    }

    // Se conserva sin uso por ahora: los sitios actuales de confirmación
    // definen sus propios textos ('Sí, eliminar', 'Sí, pagar', etc.) y
    // adoptar este método cambiaría esos textos.
    confirm(title: string, text: string = '¿Estás seguro?') {
        return swal.fire({
            title,
            text,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí',
            cancelButtonText: 'Cancelar'
        });
    }

    // Se conserva sin uso por ahora: su preConfirm siempre devuelve true,
    // incompatible con las validaciones actuales de cada formulario.
    input(title: string, html: string) {
        return swal.fire({
            title,
            html,
            showCancelButton: true,
            confirmButtonText: 'Aceptar',
            preConfirm: () => true
        });
    }
}

import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ItinerarioService } from './itinerario.service';
import { DatosViaje, Itinerario } from './itinerario.model';
import { Formulario } from './formulario/formulario';
import { Resultado } from './resultado/resultado';

@Component({
  selector: 'app-root',
  imports: [Formulario, Resultado],
  templateUrl: './app.html',
})
export class App {
  private servicio = inject(ItinerarioService);
  private ultimosDatos: DatosViaje | null = null;

  cargando = signal(false);
  error = signal('');
  itinerario = signal<Itinerario | null>(null);

  generar(datos: DatosViaje) {
    this.ultimosDatos = datos;
    this.cargando.set(true);
    this.error.set('');
    this.itinerario.set(null);

    this.servicio.generar(datos).subscribe({
      next: (resp) => {
        this.itinerario.set(resp);
        this.cargando.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.mensajeError(err));
        this.cargando.set(false);
      },
    });
  }

  reintentar() {
    if (this.ultimosDatos) {
      this.generar(this.ultimosDatos);
    }
  }

  private mensajeError(err: HttpErrorResponse): string {
    if (err.status === 0) {
      return 'No se pudo conectar con el servidor. Comprueba que el backend está en marcha.';
    }
    if (err.status === 400) {
      return err.error?.error ?? 'Los datos enviados no son correctos.';
    }
    if (err.status >= 500) {
      return err.error?.error ?? 'La IA no pudo generar el itinerario. Inténtalo de nuevo.';
    }
    return 'Ha ocurrido un error inesperado.';
  }
}

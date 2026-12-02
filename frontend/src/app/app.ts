import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ItinerarioService } from './itinerario.service';
import { Itinerario } from './itinerario.model';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
})
export class App {
  private servicio = inject(ItinerarioService);

  interesesDisponibles = ['cultura', 'gastronomía', 'naturaleza', 'playa', 'vida nocturna', 'aventura'];

  destino = '';
  dias = 3;
  presupuesto = 400;
  intereses: string[] = [];

  cargando = signal(false);
  error = signal('');
  itinerario = signal<Itinerario | null>(null);

  cambiarInteres(interes: string, marcado: boolean) {
    this.intereses = marcado
      ? [...this.intereses, interes]
      : this.intereses.filter((i) => i !== interes);
  }

  generar() {
    this.cargando.set(true);
    this.error.set('');
    this.itinerario.set(null);

    this.servicio
      .generar({
        destino: this.destino,
        dias: this.dias,
        presupuesto: this.presupuesto,
        intereses: this.intereses,
      })
      .subscribe({
        next: (resp) => {
          this.itinerario.set(resp);
          this.cargando.set(false);
        },
        error: (err: HttpErrorResponse) => {
          this.error.set(err.error?.error ?? 'No se pudo conectar con el servidor.');
          this.cargando.set(false);
        },
      });
  }
}
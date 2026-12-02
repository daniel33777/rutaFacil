import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DatosViaje, Itinerario } from './itinerario.model';

@Injectable({ providedIn: 'root' })
export class ItinerarioService {
  private http = inject(HttpClient);
  private url = 'http://localhost:3000/api/itinerario';

  generar(datos: DatosViaje): Observable<Itinerario> {
    return this.http.post<Itinerario>(this.url, datos);
  }
}
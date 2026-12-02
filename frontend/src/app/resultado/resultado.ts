import { Component, input } from '@angular/core';
import { Itinerario } from '../itinerario.model';

@Component({
  selector: 'app-resultado',
  templateUrl: './resultado.html',
  styleUrl: './resultado.css',
})
export class Resultado {
  itinerario = input.required<Itinerario>();
}

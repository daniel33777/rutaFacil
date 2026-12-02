import { Component, input, output } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { DatosViaje } from '../itinerario.model';

function destinoValido(control: AbstractControl): ValidationErrors | null {
  const longitud = (control.value ?? '').trim().length;
  return longitud >= 2 && longitud <= 80 ? null : { destino: true };
}

function alMenosUno(control: AbstractControl): ValidationErrors | null {
  const valor = control.value as string[];
  return valor && valor.length > 0 ? null : { vacio: true };
}

@Component({
  selector: 'app-formulario',
  imports: [ReactiveFormsModule],
  templateUrl: './formulario.html',
  styleUrl: './formulario.css',
})
export class Formulario {
  cargando = input(false);
  enviar = output<DatosViaje>();

  interesesDisponibles = ['cultura', 'gastronomía', 'naturaleza', 'playa', 'vida nocturna', 'aventura'];

  form = new FormGroup({
    destino: new FormControl('', { nonNullable: true, validators: [destinoValido] }),
    dias: new FormControl<number | null>(3, [Validators.required, Validators.min(1), Validators.max(7), Validators.pattern(/^\d+$/)]),
    presupuesto: new FormControl<number | null>(400, [Validators.required, Validators.min(50), Validators.max(100000)]),
    intereses: new FormControl<string[]>([], { nonNullable: true, validators: [alMenosUno] }),
  });

  mostrarError(campo: 'destino' | 'dias' | 'presupuesto' | 'intereses'): boolean {
    const control = this.form.controls[campo];
    return control.invalid && (control.touched || control.dirty);
  }

  estaMarcado(interes: string): boolean {
    return this.form.controls.intereses.value.includes(interes);
  }

  cambiarInteres(interes: string, marcado: boolean) {
    const control = this.form.controls.intereses;
    const actuales = control.value;
    control.setValue(marcado ? [...actuales, interes] : actuales.filter((i) => i !== interes));
    control.markAsTouched();
    control.markAsDirty();
  }

  enviarFormulario() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const valores = this.form.getRawValue();
    this.enviar.emit({
      destino: valores.destino.trim(),
      dias: Number(valores.dias),
      presupuesto: Number(valores.presupuesto),
      intereses: valores.intereses,
    });
  }
}

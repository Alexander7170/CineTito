import { Component, inject, signal } from '@angular/core';
import { FormatoService } from '../../../services/formato.service';
import { FormatoModel } from '../../../models/formato.model';
import { RouterLink } from '@angular/router';
@Component({
  imports: [RouterLink],
  selector: 'app-valores-formatos',
  styleUrl: './valores-formatos.scss',
  templateUrl: './valores-formatos.html',
})
export class ValoresFormatos {
  
  private readonly formatosService = inject(FormatoService);
  protected isLoading = signal(false);
  protected formatos = signal<FormatoModel[]|null>(null);

  public async setFormatos(){
    
    this.formatos.set(await this.formatosService.getFormatosConValores());
  
  }

  async ngOnInit(){
    try{
      this.isLoading.set(true);
      await this.setFormatos();
    }
    finally{
      this.isLoading.set(false);
    }
  }

}

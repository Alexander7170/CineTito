import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { LogService } from '../../../services/log.service';
import { LogVisualizacion } from '../../../models/log.model';
import { Cargando } from '../../../components/cargando/cargando';
import { AccionLogPipe } from '../../../pipes';

@Component({
  imports: [DatePipe, Cargando, AccionLogPipe],
  selector: 'app-panel-log',
  styleUrl: './panel-log.scss',
  templateUrl: './panel-log.html',
})
export class PanelLog {

  private readonly logService = inject(LogService);

  protected logs = signal<LogVisualizacion[]>([]);
  protected isLoadingInit = signal(true);

  async ngOnInit(){
    this.logs.set(await this.logService.getLogs());
    this.isLoadingInit.set(false);
  }
}

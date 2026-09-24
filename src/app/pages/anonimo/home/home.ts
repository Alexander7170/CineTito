import { Component } from '@angular/core';
import { FormLogin } from '../../../components/form-login/form-login';
@Component({
  imports: [FormLogin],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home {}

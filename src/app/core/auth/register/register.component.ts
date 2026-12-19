
import { Component, inject, OnInit, signal, WritableSignal } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { AuthService } from '../services/authentication/auth.service';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent implements OnInit {

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  errorMessage: WritableSignal<string> = signal<string>('');
  isLoading: WritableSignal<boolean> = signal<boolean>(false);

  flag: boolean = true;

  registerForm!: FormGroup;

  ngOnInit(): void {
    this.registerFormInitialization();
  }

  registerFormInitialization(): void {
    this.registerForm = this.fb.group(
      {
        name: [null, [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(20)
        ]],

        email: [null, [
          Validators.required,
          Validators.email
        ]],

        password: [null, [
          Validators.required,
          Validators.pattern(/^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[!@#$%^&*]).{8,}$/)
        ]],

        rePassword: [null, [
          Validators.required
        ]],

        phone: [null, [
          Validators.required,
          Validators.pattern(/^(\+20|0|0020)?1[0125][0-9]{8}$/)
        ]],
      },
      { validators: this.handleConfirmPassword }
    );
  }

  handleConfirmPassword(group: AbstractControl) {
    return group.get('password')?.value === group.get('rePassword')?.value
      ? null
      : { mismatch: true };
  }

  submitRegisterForm(): void {

    if (this.registerForm.valid) {

      this.isLoading.set(true);
      this.errorMessage.set('');

      this.authService.sendRegisterData(this.registerForm.value).subscribe({

        next: (res) => {

          this.isLoading.set(false);

          if (res.message === 'success') {

            this.registerForm.reset();

            Swal.fire({
              icon: 'success',
              title: 'Registration Successful',
              text: 'Your account has been created successfully!',
            });

            this.router.navigate(['/login']);
          }
        },

        error: (err) => {

          console.log(err);

          this.isLoading.set(false);

          this.errorMessage.set(
            err.error?.message || 'Something went wrong!'
          );

          Swal.fire({
            icon: 'error',
            title: 'Registration Failed',
            text: err.error?.message || 'Something went wrong!',
          });
        },
      });

    } else {

      this.registerForm.markAllAsTouched();

      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: 'Please check your information!',
      });
    }
  }

  togglePasswordType(): void {
    this.flag = !this.flag;
  }
}
